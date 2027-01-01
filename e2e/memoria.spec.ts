import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrir, bloque, codigo, ejecutar, memoria } from './cuaderno.ts';

/**
 * Lo que se ve y se pulsa en la memoria. Que cada botón dé lo que debe lo mira
 * `pruebas/operaciones.mjs`, que los pulsa todos.
 */
const uno = (page: Page, nombre: string) =>
	memoria(page).getByRole('button', { name: new RegExp(`^${nombre} `) });
const pulsar = (page: Page, nombre: string) =>
	memoria(page)
		.getByRole('button', { name: new RegExp(`^${nombre}`) })
		.click();
/** En un teléfono, al pulsar un botón se ve el cuaderno: hay que volver a la memoria. */
const irAMemoria = async (page: Page, isMobile: boolean) => {
	if (isMobile) await page.getByRole('button', { name: 'Memoria', exact: true }).click();
};

test('con lo que da un botón se puede seguir @telefono', async ({ page, isMobile }) => {
	test.slow(); // descarga sympy
	await abrir(page, ['A = [[2, 1], [5, 3]]']);
	await ejecutar(page, 1);
	await irAMemoria(page, isMobile);
	await uno(page, 'A').click();
	await pulsar(page, 'Inversa');
	await expect(codigo(page, 2)).toContainText('A_inversa = Matrix(A).inv()');
	await expect(bloque(page, 2).locator('.valor')).toContainText('-5', { timeout: 90_000 });

	await irAMemoria(page, isMobile);
	await expect(memoria(page).getByRole('status')).toHaveText(
		'Hecho: A_inversa está en la memoria.'
	);
	await pulsar(page, 'Seguir con A_inversa');
	await expect(uno(page, 'A_inversa')).toHaveAttribute('aria-expanded', 'true');
	await expect(uno(page, 'A_inversa')).toContainText('2 × 2');
	await expect(memoria(page).getByRole('table', { name: 'Matriz de 2 por 2' })).toContainText('-5');
	await pulsar(page, 'Trasponer');
	await expect(codigo(page, 3)).toContainText('A_inversa_traspuesta = A_inversa.T');
});

test('el bloque nuevo cae debajo de lo que usa', async ({ page }) => {
	await abrir(page, ['a = 1', 'v = [3, 1, 2]', 'b = 2']);
	for (const lugar of [1, 2, 3]) await ejecutar(page, lugar);
	// El cursor está arriba, y `v` se define más abajo.
	await codigo(page, 1).click();
	await uno(page, 'v').click();
	await pulsar(page, 'Ordenar');
	await expect(codigo(page, 3)).toContainText('v_en_orden = ');
	await expect(bloque(page, 3).locator('.valor')).toHaveText('[1, 2, 3]');
	// Si ya se está más abajo, se queda donde se está.
	await codigo(page, 4).click();
	await pulsar(page, 'Sumas acumuladas');
	await expect(codigo(page, 5)).toContainText('v_acumulada = ');
});

test('cada cosa se ve como es', async ({ page }) => {
	test.slow(); // descarga sympy y numpy
	await abrir(page, [
		'from fractions import Fraction\nq = [[Fraction(1, 2), 1], [0, 4]]\nz = 3 + 4j\ns = {1, 2}',
		'from sympy import symbols, sin\nx = symbols("x")\nf = x**2 * sin(x)',
		'import numpy as np\nr = np.roots([1, 0, 1])\nn = np.array([3, 1, 2])'
	]);
	for (const lugar of [1, 2, 3]) await ejecutar(page, lugar);
	await expect(uno(page, 'n')).toContainText('ndarray de 3', { timeout: 90_000 });

	await uno(page, 'q').click();
	await expect(memoria(page).getByRole('table')).toContainText('1/2');
	await expect(memoria(page).getByRole('img', { name: /^q lleva el cuadrado/ })).toBeVisible();
	await uno(page, 'z').click();
	await expect(memoria(page)).toContainText('Está a 5 del cero, con un ángulo de 53,13°.');
	await uno(page, 'r').click();
	await expect(memoria(page).getByRole('img', { name: 'r: 2 números complejos' })).toBeVisible();
	await uno(page, 'n').click();
	await expect(memoria(page).getByRole('img', { name: 'n: 3 números, entre 1 y 3' })).toBeVisible();
	await uno(page, 'f').click();
	await expect(memoria(page).locator('math')).toBeVisible();
	await expect(memoria(page).getByRole('button', { name: /^Derivarla/ })).toContainText(
		/f_derivada = diff\(f, x\)$/
	);
	// sympy solo dibuja de verdad si encuentra matplotlib.
	await pulsar(page, 'Dibujarla');
	await expect(bloque(page, 4).locator('.salida').getByRole('img')).toBeVisible({
		timeout: 90_000
	});
	await expect(uno(page, 'f')).toContainText('fórmula');
	// Lo que se trae con `import` no se mezcla con lo que uno define.
	await expect(memoria(page)).toContainText('Traído con import: Fraction, symbols, sin, np');
	await expect(uno(page, 'sin')).toHaveCount(0);
	await uno(page, 's').click();
	await expect(memoria(page).getByRole('button', { name: /^Todas las parejas/ })).toBeVisible();
});

test('la memoria es accesible @telefono', async ({ page, isMobile }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['z = 3 + 4j\nv = [3, 1, 2]']);
	await ejecutar(page, 1);
	await irAMemoria(page, isMobile);
	await uno(page, 'z').click();
	await pulsar(page, 'Su conjugado');
	await expect(bloque(page, 2).locator('.valor')).toHaveText('(3-4j)');
	await irAMemoria(page, isMobile);
	await expect(memoria(page).getByRole('button', { name: /^Seguir con/ })).toBeVisible();
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
	}
});
