/** Ver paso a paso lo que se escribe en el laboratorio: una función, un bucle o un algoritmo. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { queSeguir, ultimaLlamada } from '../src/lib/crear/leer.ts';
import { contarCambio, type Dicho } from '../src/lib/pasos.ts';
import { abrir, bloque, ejecutar, memoria } from './cuaderno.ts';

const BURBUJA = `def burbuja(xs):
    for i in range(len(xs)):
        for j in range(len(xs) - 1 - i):
            if xs[j] > xs[j + 1]:
                xs[j], xs[j + 1] = xs[j + 1], xs[j]
    return xs

datos = [5, 2, 9]
burbuja(datos)`;
const FACTORIAL =
	'def factorial(n):\n    if n == 0:\n        return 1\n    return n * factorial(n - 1)';
const COLLATZ = `n = 6
pasos = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    pasos += 1
pasos`;

const tarjeta = (page: Page) => page.getByRole('region', { name: /paso a paso$/ });
const frase = (page: Page) => tarjeta(page).locator('.frase');
const siguiente = (page: Page) => tarjeta(page).getByRole('button', { name: 'Siguiente' });
const linea = (page: Page) => tarjeta(page).locator('.linea.activa .numero');
async function avanzar(page: Page, veces: number) {
	for (let i = 0; i < veces; i++) await siguiente(page).click();
}
async function verPasos(page: Page, lugar: number) {
	await bloque(page, lugar)
		.getByRole('button', { name: `Ver paso a paso el bloque ${lugar}` })
		.click();
}

test('se sabe qué se puede seguir de un bloque', () => {
	const que = (codigo: string) => queSeguir(codigo, ['mcd']);
	expect(que('a = 3\nmcd(a, 6)')).toEqual({ nombre: 'mcd', codigo: 'mcd(a, 6)', antes: 'a = 3' });
	expect(que('print(mcd(4, 6))')?.codigo).toBe('mcd(4, 6)');
	expect(que('r = mcd(mcd(4, 6), 8)')?.codigo).toBe('mcd(mcd(4, 6), 8)');
	expect(que(`${FACTORIAL}\nk = 3\nfactorial(k)`)).toEqual({
		nombre: 'factorial',
		codigo: 'factorial(k)',
		antes: 'k = 3'
	});
	expect(que(COLLATZ)).toEqual({ nombre: null, codigo: COLLATZ, antes: '' });
	for (const nada of ['x = 5', FACTORIAL, 'mcd(4, 6', 'mcd', '[mcd(x, 6) for x in [1]]', ''])
		expect(que(nada), nada).toBeNull();
	// Desde la memoria: la última que se puede repetir fuera de donde está.
	const codigo = 'mcd(1, 2)\nx = 9\nmcd(x, 3)\nfor n in [4]:\n    mcd(n, 6)';
	expect(ultimaLlamada(codigo, ['mcd'])?.codigo).toBe('mcd(x, 3)');
});

test('cuenta qué le pasó a cada variable', () => {
	const lista = (...casillas: string[]): Dicho => ({ texto: `[${casillas.join(', ')}]`, casillas });
	const decir = (antes: Dicho | undefined, ahora: Dicho) =>
		contarCambio('x', antes, ahora)
			.map(({ textos, codigos }) => textos.map((t, i) => t + (codigos[i] ?? '')).join(''))
			.join(' ');
	expect(decir(undefined, { texto: '3' })).toBe('x vale 3.');
	expect(decir({ texto: '3' }, { texto: '4' })).toBe('x pasa de 3 a 4.');
	expect(decir(lista('1', '2'), lista('2', '1'))).toBe('x[0] pasa de 1 a 2. x[1] pasa de 2 a 1.');
	expect(decir({ texto: '[]' }, lista('7'))).toBe('Se añade 7 a x.');
	expect(decir(lista('7', '8'), lista('7'))).toBe('Sale 8 de x.');
	expect(decir(lista('7'), { texto: '[]' })).toBe('Sale 7 de x.');
	expect(decir(lista('1', '2', '3'), lista('4', '5', '6'))).toBe('Cambia x.');
	const matriz = (...filas: string[][]): Dicho => ({ texto: '[[…]]', filas });
	expect(decir(matriz(['0', '0'], ['0', '0']), matriz(['0', '0'], ['3', '0']))).toBe(
		'x[1][0] pasa de 0 a 3.'
	);
});

test('una función, con los datos que escribe su bloque @telefono', async ({ page }) => {
	await abrir(page, [BURBUJA]);
	// Sin haberlo ejecutado: la función tiene que estar en la memoria, y se ejecuta antes.
	await verPasos(page, 1);
	await expect(tarjeta(page).getByLabel('Llamada')).toHaveValue('burbuja(datos)');
	await expect(frase(page)).toHaveText('Empieza burbuja([5, 2, 9]).');
	await expect(linea(page)).toHaveText('2');
	await avanzar(page, 3);
	await expect(frase(page)).toHaveText('xs[j] > xs[j + 1] se cumple.');
	const casillas = tarjeta(page).getByRole('region', { name: 'xs, en casillas' });
	await expect(casillas.locator('.apuntada')).toHaveText('5');
	await expect(casillas.locator('.marcas')).toHaveText(/^\s*j\s*$/);
	await siguiente(page).click();
	await expect(frase(page)).toHaveText('xs[0] pasa de 5 a 2. xs[1] pasa de 2 a 5.');
	await expect(casillas.locator('.cambio')).toHaveText(['2', '5']);
	// Código, dibujo, variables y mandos, a la vista a la vez.
	for (const parte of [linea(page), casillas, tarjeta(page).locator('dl'), siguiente(page)])
		await expect(parte).toBeInViewport({ ratio: 0.9 });
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
	await tarjeta(page).getByRole('button', { name: 'Cerrar' }).click();
	await expect(tarjeta(page)).toHaveCount(0);
});

test('se cambian los datos, y la memoria no se toca', async ({ page }) => {
	await abrir(page, [BURBUJA]);
	await verPasos(page, 1);
	const llamada = tarjeta(page).getByLabel('Llamada');
	await llamada.fill('burbuja([3, 1])');
	await llamada.press('Enter');
	await expect(frase(page)).toHaveText('Empieza burbuja([3, 1]).');
	await llamada.fill('burbuja(nada)');
	await llamada.press('Enter');
	await expect(tarjeta(page).getByRole('status')).toContainText("name 'nada' is not defined");
	await llamada.fill('burbuja(["a", 1])');
	await llamada.press('Enter');
	await tarjeta(page).getByRole('slider', { name: 'Paso' }).press('End');
	await expect(frase(page)).toHaveText('Aquí falla.');
	await expect(linea(page)).toHaveText('4');
	await expect(tarjeta(page)).toContainText('TypeError');
	await expect(memoria(page).getByRole('button', { name: /^datos/ })).toContainText('[2, 5, 9]');
});

test('desde la memoria, una función que se llama a sí misma', async ({ page }) => {
	await abrir(page, [FACTORIAL]);
	await ejecutar(page, 1);
	await memoria(page)
		.getByRole('button', { name: /^factorial/ })
		.click();
	await memoria(page).getByRole('button', { name: 'Ver paso a paso' }).click();
	// No se sabe con qué datos: el cursor espera entre los paréntesis.
	await expect(tarjeta(page).getByLabel('Llamada')).toBeFocused();
	await expect(tarjeta(page)).toContainText('Pide n.');
	await page.keyboard.type('2');
	await page.keyboard.press('Enter');
	const llamadas = tarjeta(page).getByLabel('Llamadas a medias');
	await expect(llamadas.locator('code')).toHaveText(['factorial(2)']);
	await avanzar(page, 5);
	await expect(llamadas.locator('code')).toHaveText([
		'factorial(2)',
		'factorial(1)',
		'factorial(0)'
	]);
	await avanzar(page, 2);
	await expect(frase(page)).toHaveText('Devuelve 1.');
	await tarjeta(page).getByRole('slider', { name: 'Paso' }).press('End');
	await expect(frase(page)).toHaveText('Devuelve 2.');
	await expect(llamadas.locator('code')).toHaveText(['factorial(2)']);
});

test('un bucle suelto, línea a línea y vuelta por vuelta', async ({ page }) => {
	await abrir(page, [COLLATZ]);
	await verPasos(page, 1);
	await expect(frase(page)).toHaveText('Empieza.');
	// Nada de lo que hace queda en el cuaderno.
	await expect(memoria(page)).toContainText('Nada tuyo todavía');
	// Tocar una línea lleva a la próxima vez que pasa por ella.
	const septima = tarjeta(page).locator('.linea').nth(6);
	await septima.click();
	await expect(tarjeta(page).locator('dl')).toHaveText(/n\s*3\s*pasos\s*1/);
	await septima.click();
	await expect(tarjeta(page).locator('dl')).toHaveText(/n\s*5\s*pasos\s*3/);
	await tarjeta(page).getByText('Vuelta por vuelta').click();
	const filas = tarjeta(page).getByRole('region', { name: 'Tabla vuelta por vuelta' });
	await expect(filas.locator('tbody tr')).toHaveCount(8);
	await expect(filas.locator('tbody tr').nth(2)).toHaveText(/3\s*10\s*2/);
	await tarjeta(page).getByRole('slider', { name: 'Paso' }).press('End');
	await expect(frase(page)).toHaveText('Da 8.');
});

test('un algoritmo de la librería lleva a su ficha', async ({ page }) => {
	await abrir(page, ['mcd(48, 18)', 'x = 5']);
	await expect(bloque(page, 2).getByRole('button', { name: /Ver paso a paso/ })).toHaveCount(0);
	await verPasos(page, 1);
	await expect(frase(page)).toHaveText('Empieza mcd(48, 18).');
	await tarjeta(page).getByRole('link', { name: 'Con su dibujo, en la ficha' }).click();
	await expect(page).toHaveURL(/\/fichas\/[\w-]+\/ejecutar/);
});

test('una función con yield dice cómo pedirle los valores', async ({ page }) => {
	await abrir(page, ['def baja(n):\n    while n:\n        yield n\n        n -= 1\n\nbaja(2)']);
	await verPasos(page, 1);
	await tarjeta(page).getByRole('button', { name: 'Seguir list(baja(2))' }).click();
	await avanzar(page, 2);
	await expect(frase(page)).toHaveText('Entrega 2 y espera.');
});

test('lo que no termina se para solo, y Python sigue vivo', async ({ page }) => {
	await abrir(page, [
		'def sube(n):\n    while n > 0:\n        n = n + 1\n\nx = 1',
		'def cae(n):\n    return cae(n + 1)'
	]);
	await ejecutar(page, 1);
	await ejecutar(page, 2);
	const abrirDesdeMemoria = async (nombre: string) => {
		await memoria(page)
			.getByRole('button', { name: new RegExp(`^${nombre}`) })
			.click();
		await memoria(page).getByRole('button', { name: 'Ver paso a paso' }).click();
		await page.keyboard.type('1');
		await page.keyboard.press('Enter');
	};
	await abrirDesdeMemoria('sube');
	await expect(tarjeta(page)).toContainText('no había terminado', { timeout: 20_000 });
	await expect(tarjeta(page)).toContainText('1 de 2000');
	await abrirDesdeMemoria('cae');
	await expect(frase(page)).toHaveText('Empieza cae(1).', { timeout: 20_000 });
	await expect(tarjeta(page).getByLabel('Llamadas a medias')).toBeVisible();
	await expect(memoria(page).getByRole('button', { name: /^x/ })).toContainText('1');
	await ejecutar(page, 1);
});
