/** El algoritmo oficial de cada ficha y sus variantes: en la ficha, en Consulta y en el laboratorio. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrir, bloque, codigo, consulta, ejecutar, panel } from './cuaderno.ts';

const oficial = (page: Page) => page.getByRole('region', { name: 'El algoritmo de esta ficha' });
const fila = (page: Page, datos: string) =>
	page.getByRole('row').filter({ has: page.getByText(datos, { exact: true }) });

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', (error) => errores.push(String(error)));
});
test.afterEach(() => expect(errores).toEqual([]));

test('el algoritmo oficial está a la vista en todos los pasos @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/a-mano');
	await expect(oficial(page)).toContainText('El algoritmo: mcd(a, b)');
	await expect(oficial(page).getByText('resto = a % b')).toBeHidden();
	await oficial(page).getByText('Ver el código').click();
	await expect(oficial(page).getByText('resto = a % b')).toBeVisible();
	// Al cambiar de paso sigue abierto.
	await page.getByRole('link', { name: 'Cambiar', exact: true }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · Cambiar');
	await expect(oficial(page).getByText('resto = a % b')).toBeVisible();

	// Si el título promete más de uno, se dice cuáles son.
	await page.goto('fichas/suma-transpuesta-y-traza/a-mano');
	await expect(oficial(page)).toContainText('transpuesta(a)');
	await oficial(page).getByRole('link', { name: 'traza' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('traza(a)');
});

test('una variante se compara con la oficial y se lleva al laboratorio @telefono', async ({
	page
}) => {
	await page.goto('fichas/multiplicacion-campesina/variantes');
	await expect(page.getByRole('table', { name: 'El trabajo de las dos' })).toHaveCount(0);
	// Al contestar se miden las dos con los datos de la ficha.
	const respuesta = page.getByRole('textbox').last();
	await respuesta.fill('-15');
	await respuesta.press('Enter');
	await expect(page.getByText('Es lo que debería dar, y lo que da la oficial')).toBeVisible();
	await respuesta.fill('0');
	await respuesta.press('Enter');
	await expect(page.locator('.veredicto')).toHaveText('Sí, es 0.');
	await expect(fila(page, '1000, 7')).toContainText(/10\s+3\s+7000/);

	// Con otros números se añade una fila, y se ve si no dan lo mismo.
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('3');
	await page.getByRole('textbox', { name: 'b', exact: true }).fill('-5');
	await page.getByRole('button', { name: 'Medir con estos' }).click();
	await expect(fila(page, '3, -5')).toContainText('El algoritmo: -15');
	await expect(fila(page, '3, -5')).toContainText('La variante: 0');
	await page.getByRole('textbox', { name: 'b', exact: true }).fill('[1]');
	await page.getByRole('button', { name: 'Medir con estos' }).click();
	await expect(page.locator('.aviso')).toContainText('no es un número');
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);

	await page.getByRole('button', { name: 'Llevar las dos al laboratorio' }).click();
	await expect(codigo(page, 1)).toContainText(
		'from algoritmos.variantes import multiplicar_corto_primero'
	);
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('(-15, 0)');
});

test('también se miden con listas @telefono', async ({ page }) => {
	await page.goto('fichas/regla-de-horner/variantes');
	await expect(page.getByRole('status').first()).toContainText('Python listo');
	await page.getByRole('button', { name: 'Medir las dos' }).first().click();
	await expect(fila(page, '[2, -5, 4, -1], 3')).toContainText(/4\s+6\s+20/);
	const lista = page.getByRole('textbox', { name: 'coeficientes', exact: true });
	await expect(lista).toHaveValue('[2, -5, 4, -1]');
	await lista.fill('[1, 0, 2]');
	await page.getByRole('textbox', { name: 'x', exact: true }).fill('10');
	await page.getByRole('button', { name: 'Medir con estos' }).click();
	await expect(fila(page, '[1, 0, 2], 10')).toContainText(/3\s+3\s+102/);
	await lista.fill('1, 0, 2');
	await page.getByRole('button', { name: 'Medir con estos' }).click();
	await expect(page.locator('.aviso')).toBeVisible();
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});

test('también se miden con funciones @telefono', async ({ page }) => {
	await page.goto('fichas/biseccion/variantes');
	await expect(page.getByRole('status').first()).toContainText('Python listo');
	await page.getByRole('button', { name: 'Medir las dos' }).first().click();
	await expect(fila(page, 'lambda hora: 4 - 0.02 * hora**3, 0, 8')).toContainText(/74\s+94/);
	await page.getByRole('textbox', { name: 'f', exact: true }).fill('lambda x: x - 3');
	await page.getByRole('button', { name: 'Medir con estos' }).click();
	await expect(fila(page, 'lambda x: x - 3, 0, 8')).toContainText(/74\s+\d+/);
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});

test('si una no termina, se dice', async ({ page }) => {
	await page.goto('fichas/raiz-cuadrada-entera/variantes');
	await page.getByRole('button', { name: 'Medir las dos' }).first().click();
	await expect(fila(page, '10000')).toContainText(/14\s+100\s+100/);
	await page.getByRole('textbox', { name: 'n', exact: true }).fill('1000000000000000');
	await page.getByRole('button', { name: 'Medir con este' }).click();
	// La para el tope de pasos. En un ordenador ocupado llega antes el de tiempo, y también se dice.
	const enorme = fila(page, '1000000000000000');
	const tarde = page.getByText('Tardaba demasiado y lo detuve');
	await expect(enorme.or(tarde)).toContainText(/La variante: no terminó|Tardaba demasiado/);
	if (await enorme.isVisible()) await expect(enorme).toContainText('más de');
});

test('una tabla se parte entre filas, y deja ver lo que se mide @telefono', async ({ page }) => {
	await page.goto('fichas/juego-de-la-vida/variantes');
	await page.getByRole('button', { name: 'Medir las dos' }).first().click();
	const medida = fila(page, '[[0, 1, 1, 0], [0, 1, 1, 0], [0, 0, 0, 0], [0, 0, 0, 0]]');
	await expect(medida).toContainText(/144\s+128\s+4 filas de 4/);
	await expect(medida.getByText('128')).toBeInViewport();
	for (const renglon of await medida.locator('.datos span').all()) {
		const { width, height } = (await renglon.boundingBox())!;
		expect(width).toBeGreaterThan(height * 3); // entera, en un solo renglón
	}
	// El tablero se puede cambiar: aquí, uno donde todas viven.
	await page
		.getByRole('textbox', { name: 'tablero', exact: true })
		.first()
		.fill('[[1, 1], [1, 1]]');
	await page.getByRole('button', { name: 'Medir con este' }).first().click();
	await expect(fila(page, '[[1, 1], [1, 1]]')).toContainText(/36\s+32\s+\[\[0, 0\], \[0, 0\]\]/);
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});

test('las variantes están en Consulta', async ({ page }) => {
	await page.goto('consulta');
	await page.getByRole('searchbox', { name: 'Buscar en Consulta' }).fill('mcd_restando');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/consulta\/algoritmo\/mcd#mcd_restando$/);
	const abierta = page.locator('details[open]');
	await expect(abierta).toContainText('from algoritmos.variantes import mcd_restando');
	await abierta.getByRole('link').click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · Variantes');
});

test('en el laboratorio se proponen y se siguen con el cursor', async ({ page }) => {
	await abrir(page, ['']);
	await codigo(page, 1).pressSequentially('from algoritmos.variantes import mcd_r');
	await expect(page.getByRole('listbox')).toContainText('mcd_restando');
	await page.keyboard.press('Tab');
	await panel(page, 'Consulta').click();
	await codigo(page, 1).getByText('mcd_restando').click();
	await expect(consulta(page).locator('.titulo')).toHaveText('mcd(a, b)');
	await expect(consulta(page).locator('details[open] summary')).toContainText('mcd_restando');
});

test('lo que se guardó con el nombre de antes no se pierde', async ({ page }) => {
	await page.addInitScript(() => {
		if (localStorage.getItem('algoritmos')) return;
		const mio = 'def potencia(base, exp):\n    # la mía\n    return base ** exp';
		const datos = { formato: 1, codigos: { 'potencia-rapida': mio }, fichas: {}, ultima: null };
		localStorage.setItem(
			'algoritmos',
			JSON.stringify({ ...datos, cuaderno: [], archivos: {}, problema: null })
		);
	});
	await page.goto('fichas/potencia-rapida/cambiar');
	const editor = page.getByRole('textbox', { name: 'Tu código' });
	await expect(editor).toContainText('def mi_potencia(base, exp):');
	await expect(editor).toContainText('# la mía');
	await page.getByRole('button', { name: 'Comprobar' }).click();
	await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');
});

test('el paso «Variantes» es accesible', async ({ page }) => {
	await page.goto('fichas/euclides/variantes');
	await page.getByRole('button', { name: 'Medir las dos' }).first().click();
	await expect(fila(page, '89, 55')).toBeVisible();
	await page.getByText('Ver el código').click();
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
	}
});
