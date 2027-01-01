/** El paso «En la práctica»: la librería que se usa, cuánto se gana y qué límites quita. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bloque, codigo, ejecutar } from './cuaderno.ts';

/** Abre el paso y espera a que Python esté listo: antes, los botones todavía no contestan. */
async function abrirPractica(page: Page, ficha: string) {
	await page.goto(`fichas/${ficha}/en-la-practica`);
	await expect(page.getByRole('status').first()).toContainText('Python listo');
}
const apuesta = (page: Page, pregunta: string) => page.getByRole('group', { name: pregunta });
const medida = (page: Page) => page.getByRole('table', { name: /^Lo que tarda cada una/ }).first();

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', (error) => errores.push(String(error)));
});
test.afterEach(() => expect(errores).toEqual([]));

test('se apuesta cuánto se gana, se mide y se lleva al laboratorio @telefono', async ({ page }) => {
	await abrirPractica(page, 'euclides');
	await expect(medida(page)).toHaveCount(0);
	const pregunta = apuesta(page, 'Con números de 3000 cifras');
	await pregunta.getByRole('button', { name: 'Más lenta' }).click();
	await expect(page.locator('.veredicto')).toHaveText(
		/^Aquí es .+ veces más rápida\. Tú dijiste «más lenta»\.$/
	);
	await expect(medida(page).getByRole('row')).toHaveCount(5);
	await expect(pregunta.getByRole('button', { name: 'Más lenta' })).toBeDisabled();

	// Con otro tamaño se añade una fila en su sitio, y el veredicto sigue siendo el de la pregunta.
	const veredicto = await page.locator('.veredicto').textContent();
	await page.getByRole('spinbutton', { name: 'Cifras' }).fill('500');
	await page.getByRole('button', { name: 'Medir', exact: true }).click();
	await expect(medida(page).getByRole('rowheader')).toHaveText([
		'10',
		'100',
		'500',
		'1000',
		'3000'
	]);
	await expect(page.locator('.veredicto')).toHaveText(veredicto ?? '');
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);

	await page.getByRole('button', { name: 'Llevar la medida al laboratorio' }).click();
	await expect(codigo(page, 1)).toContainText('math.gcd(a, b)');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText(/3000/);
	await expect(bloque(page, 1).locator('.aviso')).toHaveCount(0);
});

test('una cadena de nodos se puede medir, y Python aguanta', async ({ page }) => {
	await abrirPractica(page, 'lista-enlazada');
	await apuesta(page, 'Con 800 números').getByRole('button', { name: 'Más lenta' }).click();
	await expect(page.locator('.veredicto')).toHaveText(/^Aquí es .+ veces más rápida\./);
	await page.getByRole('spinbutton', { name: 'Números' }).fill('900');
	await page.getByRole('button', { name: 'Medir', exact: true }).click();
	await expect(medida(page).getByRole('rowheader')).toHaveText(['5', '100', '800', '900']);
});

test('también se dice cuando la librería pierde', async ({ page }) => {
	await abrirPractica(page, 'multiplicacion-campesina');
	await apuesta(page, 'cuánto más rápida será aquí la de gmpy2')
		.getByRole('button', { name: 'Medir sin apostar' })
		.click();
	await expect(page.locator('.veredicto')).toHaveText(/^Aquí es .+ veces más lenta\.$/);
});

test('cada límite se ejecuta y dice qué pasa con él @telefono', async ({ page }) => {
	await abrirPractica(page, 'raiz-cuadrada-entera');
	const limite = (caso: string) =>
		page.getByRole('listitem').filter({ has: page.getByText(caso, { exact: true }) });
	await expect(limite('math.isqrt(0.5)')).toContainText('raiz(0.5) no llegaba al final');
	await expect(page.getByText('El límite sigue, pero ahora avisa')).toHaveCount(0);
	await limite('math.isqrt(0.5)').getByRole('button').click();
	await expect(limite('math.isqrt(0.5)')).toContainText('TypeError');
	await expect(limite('math.isqrt(0.5)')).toContainText('El límite sigue, pero ahora avisa');
	const nuevo = 'int(math.sqrt(4503599761588224))';
	await limite(nuevo).getByRole('button').click();
	await expect(limite(nuevo)).toContainText('67108865');
	await expect(limite(nuevo)).toContainText('Este límite es nuevo');
});

test('se dice si antes no cabía, y si la librería tampoco lo resuelve', async ({ page }) => {
	await abrirPractica(page, 'criba-de-eratostenes');
	const limite = (caso: string) =>
		page.getByRole('listitem').filter({ has: page.getByText(caso, { exact: true }) });
	const lejos = 'list(primerange(1000000000, 1000000100))';
	await expect(limite(lejos)).toContainText('criba(1000000000) no cabía en la memoria');
	await limite(lejos).getByRole('button').click();
	await expect(limite(lejos)).toContainText('1000000007, 1000000009');

	// La función que se mide se prepara en la ficha, y también se lleva al laboratorio.
	await apuesta(page, 'Para tener todos los primos')
		.getByRole('button', { name: 'Medir sin apostar' })
		.click();
	await expect(page.locator('.veredicto')).toHaveText(/^Aquí es .+ veces más rápida\.$/);
	await page.getByRole('button', { name: 'Llevar la medida al laboratorio' }).click();
	await expect(codigo(page, 1)).toContainText('def criba_rapida(n):');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText(/100000/);
	await expect(bloque(page, 1).locator('.aviso')).toHaveCount(0);

	await abrirPractica(page, 'divisores-y-numeros-perfectos');
	await expect(limite('divisors(0)')).toContainText('divisores(0) daba []');
	await limite('divisors(0)').getByRole('button').click();
	await expect(limite('divisors(0)')).toContainText('Este no lo quita');
});

test('los ejemplos se cambian y se ejecutan en la página', async ({ page }) => {
	await abrirPractica(page, 'euclides');
	await page.getByRole('button', { name: 'Probarlo aquí' }).last().click();
	const editor = page.getByLabel('Código del ejemplo');
	await expect(page.locator('.valor')).toHaveText('1000');
	await editor.fill('import math\n\nassert mcd(48, -18) == math.gcd(48, -18), (48, -18)');
	await page.getByRole('button', { name: 'Ejecutar', exact: true }).last().click();
	await expect(page.getByText('AssertionError: (48, -18)')).toBeVisible();
});

test('desde Consulta se llega a la ficha, y de la ficha a Consulta', async ({ page }) => {
	await page.goto('consulta/algoritmo/mcd');
	await page.getByRole('link', { name: 'Cuánto se gana y qué límites quita' }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · En la práctica');
	await page.getByRole('main').getByRole('link', { name: 'fractions' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('fractions');
	// La ficha habla de su algoritmo, y no de los que lo acompañan.
	await page.goto('consulta/algoritmo/buscar');
	await expect(page.getByRole('heading', { name: 'Lo que trae Python' })).toBeVisible();
	await expect(page.getByRole('link', { name: 'Cuánto se gana' })).toHaveCount(0);
});

test('el paso «En la práctica» es accesible', async ({ page }) => {
	await abrirPractica(page, 'euclides');
	await apuesta(page, 'Con números de 3000 cifras')
		.getByRole('button', { name: 'Unas 10 veces' })
		.click();
	await expect(page.locator('.veredicto')).toBeVisible();
	await page.getByRole('button', { name: 'Ejecutar math.gcd(48, -18)' }).click();
	await expect(page.getByText('Este límite desaparece')).toBeVisible();
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
	}
});
