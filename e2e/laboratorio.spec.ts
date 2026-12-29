import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const bloque = (page: Page, lugar: number) =>
	page.getByRole('region', { name: `Bloque ${lugar}`, exact: true });
const codigo = (page: Page, lugar: number) =>
	page.getByRole('textbox', { name: `Código del bloque ${lugar}`, exact: true });
const definido = (page: Page) => page.getByRole('region', { name: 'Lo que hay definido' });

async function ejecutar(page: Page, lugar: number) {
	await page.getByRole('button', { name: `Ejecutar el bloque ${lugar}`, exact: true }).click();
}

/** Abre el laboratorio con estos bloques. */
async function abrir(page: Page, ...codigos: string[]) {
	await page.addInitScript((codigos) => {
		if (localStorage.getItem('algoritmos')) return;
		const cuaderno = codigos.map((codigo, i) => ({ id: i + 1, codigo }));
		const datos = { formato: 1, codigos: {}, fichas: {}, ultima: null, cuaderno, problema: null };
		localStorage.setItem('algoritmos', JSON.stringify(datos));
	}, codigos);
	await page.goto('laboratorio');
	await expect(page.locator('.cm-content')).toHaveCount(codigos.length);
}

test('calcula con los algoritmos y enseña lo definido @telefono', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('main').getByRole('link', { name: 'Laboratorio' }).click();
	await expect(page.getByText('from algoritmos import *')).toBeVisible();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('6');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('[[5, 5], [5, 10]]');
	await expect(bloque(page, 2).getByRole('table', { name: 'Matriz de 2 por 2' })).toBeVisible();
	await expect(bloque(page, 2).locator('.orden')).toContainText('[2]');

	await definido(page)
		.getByRole('button', { name: /^A list/ })
		.click();
	await expect(definido(page).getByRole('img', { name: /A lleva el cuadrado/ })).toBeVisible();
	await definido(page).getByText('Los algoritmos: 21').click();
	await expect(definido(page).getByRole('link', { name: /Ver la ficha de mcd/ })).toBeVisible();
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('un valor no cambia hasta que se vuelve a ejecutar su bloque', async ({ page }) => {
	await abrir(page, 'a = 2', 'b = a + 1', 'b');
	for (const lugar of [1, 2, 3]) await ejecutar(page, lugar);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('3');
	await codigo(page, 1).fill('a = 10');
	await ejecutar(page, 1);
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.orden')).toContainText('[5]');
	await expect(bloque(page, 3).locator('.valor')).toHaveText('3');
	await ejecutar(page, 2);
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('11');
});

test('explica los errores y dónde están', async ({ page }) => {
	await abrir(
		page,
		'def dividir(n):\n    return 1 / n',
		'print("antes")\ndividir(0)',
		'input()',
		'falta'
	);
	await ejecutar(page, 1);
	await ejecutar(page, 2);
	const salida = bloque(page, 2).locator('.salida');
	await expect(salida).toContainText('antes');
	await expect(salida).toContainText('Línea 2 del bloque [1]. En esa línea se divide entre 0.');
	await expect(salida).toContainText('ZeroDivisionError: division by zero');
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.salida')).toContainText('no se puede preguntar con');
	await ejecutar(page, 4);
	await expect(bloque(page, 4).locator('.salida')).toContainText('ejecuta antes el bloque');
});

test('se detiene a mano y se recupera', async ({ page }) => {
	await abrir(page, 'x = 5\nx', 'while True:\n    x = x + 1', 'x');
	for (const lugar of [1, 2, 3]) await ejecutar(page, lugar);
	await expect(bloque(page, 2)).toContainText('Ejecutando…');
	await expect(bloque(page, 3)).toContainText('En espera');
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(bloque(page, 2)).toContainText('Detenido');
	await expect(page.getByText('Python se detuvo')).toBeVisible();
	await expect(bloque(page, 1).locator('.valor')).toHaveText('5'); // se ve, pero ya no existe
	await expect(bloque(page, 1).locator('.orden')).not.toContainText('[1]');
	await ejecutar(page, 3);
	await expect(bloque(page, 3)).toContainText('Usas un nombre que no existe');

	await codigo(page, 2).fill('x = x + 1');
	await page.getByRole('button', { name: 'Reiniciar y ejecutar todo' }).click();
	await expect(bloque(page, 3).locator('.valor')).toHaveText('6');
	await expect(page.getByText('Python se detuvo')).toHaveCount(0);
});

test('un bloque borrado mientras se ejecuta se puede detener', async ({ page }) => {
	await abrir(page, 'while True:\n    pass', '1 + 1');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Ejecutando…');
	await page.getByRole('button', { name: 'Borrar el bloque 1' }).click();
	await expect(codigo(page, 1)).toHaveText('1 + 1');
	await page.getByRole('button', { name: 'Detener' }).click();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('2');
	await expect(page.getByRole('button', { name: 'Detener' })).toBeDisabled();
});

test('ejecutar todo se para en el primer fallo', async ({ page }) => {
	await abrir(page, '1 + 1', '1 / 0', '2 + 2');
	await page.getByRole('button', { name: 'Reiniciar y ejecutar todo' }).click();
	await expect(bloque(page, 2)).toContainText('se divide entre 0');
	await expect(page.getByRole('button', { name: 'Detener' })).toBeDisabled();
	await expect(bloque(page, 3).locator('.salida')).toBeEmpty();
});

test('los bloques se añaden, se borran y se guardan', async ({ page }) => {
	await abrir(page, 'uno = 1');
	await codigo(page, 1).press('Shift+Enter');
	await expect(codigo(page, 2)).toBeFocused();
	await page.keyboard.type('uno + 1');
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(bloque(page, 2).locator('.valor')).toHaveText('2');
	await expect(codigo(page, 2)).toBeFocused();
	await page.keyboard.press('Control+Enter');
	await expect(bloque(page, 2).locator('.orden')).toContainText('[3]');

	await page.getByRole('button', { name: 'Añadir un bloque debajo del 1' }).click();
	await expect(codigo(page, 2)).toBeFocused();
	await page.keyboard.type('medio');
	await page.getByRole('button', { name: 'Borrar el bloque 1' }).click();
	await expect(codigo(page, 1)).toHaveText('medio');
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(codigo(page, 1)).toHaveText('uno = 1');

	await page.reload();
	await expect(page.locator('.cm-content')).toHaveText(['uno = 1', 'medio', 'uno + 1']);
	await expect(page.locator('.valor')).toHaveCount(0); // no se ejecuta nada solo
});

test('una matriz se escribe en una cuadrícula', async ({ page }) => {
	await abrir(page, '');
	await page.getByRole('button', { name: 'Escribir una matriz' }).click();
	await page.getByRole('spinbutton', { name: 'Columnas' }).fill('3');
	await page.getByRole('textbox', { name: 'Fila 0, columna 0' }).fill('1/2');
	await page.getByRole('textbox', { name: 'Fila 1, columna 2' }).fill('hola');
	await expect(page.getByText('«hola» no es un número')).toBeVisible();
	await page.getByRole('textbox', { name: 'Fila 1, columna 2' }).fill('-3');
	await page.getByRole('textbox', { name: 'Fila 0, columna 2' }).press('Enter');
	await expect(page.getByRole('textbox', { name: 'Fila 1, columna 0' })).toBeFocused();
	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	// Se escribe el código, se ejecuta y queda un bloque para usarla.
	await expect(codigo(page, 1)).toHaveText('A = [[1/2, 0, 0], [0, 0, -3]]');
	await expect(codigo(page, 2)).toBeFocused();
	await expect(definido(page).getByRole('button', { name: /^A list/ })).toBeVisible();
	await page.getByRole('button', { name: 'Escribir una matriz' }).click();
	await expect(page.getByRole('textbox', { name: 'Nombre' })).toHaveValue('B');
});

test('las fichas llevan su código al laboratorio', async ({ page }) => {
	await page.goto('fichas/euclides/ejecutar');
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('100');
	await page.getByRole('button', { name: 'Abrir en el laboratorio' }).click();
	await expect(codigo(page, 3)).toHaveText('mcd(100, 18)');
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('2');
	await page.goBack();
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('100');
	await page.getByRole('button', { name: 'Abrir en el laboratorio' }).click();
	await expect(page.locator('.cm-content')).toHaveCount(3); // el mismo no se repite

	await page.goto('fichas/vectores/cambiar');
	await expect(page.getByRole('button', { name: 'Llevar mi versión' })).toHaveCount(0);
	await page
		.getByRole('textbox', { name: 'Tu código' })
		.fill('def distancia_cuadrada(u, v):\n    return sum((a - b) ** 2 for a, b in zip(u, v))');
	await page.getByRole('button', { name: 'Comprobar' }).click();
	await page.getByRole('button', { name: 'Llevar mi versión al laboratorio' }).click();
	await expect(codigo(page, 4)).toContainText('def distancia_cuadrada(u, v):');
});

test('el problema de una etapa se resuelve en el laboratorio', async ({ page }) => {
	await page.goto('aprender/3');
	await page.getByRole('button', { name: 'Resolver en el laboratorio' }).click();
	const problema = page.getByRole('region', { name: 'Caminos en una red' });
	await expect(problema.getByRole('img', { name: /Red de cinco puntos/ })).toBeVisible();
	await expect(codigo(page, 3)).toContainText('red = [');
	await problema.getByRole('button', { name: 'Comprobar' }).click();
	await expect(problema).toContainText('Todavía no hay ninguna variable que se llame respuesta');

	await page.getByRole('button', { name: 'Añadir un bloque', exact: true }).click();
	await codigo(page, 4).fill('dos = producto(red, red)\nrespuesta = dos[0][4]');
	await ejecutar(page, 3);
	await ejecutar(page, 4);
	await expect(bloque(page, 4).locator('.orden')).toContainText('[2]');
	await problema.getByRole('button', { name: 'Comprobar' }).click();
	await expect(problema).toContainText('Todavía no: respuesta vale 1.');
	await expect(problema).not.toContainText('Por eso multiplicar matrices cuenta caminos');

	await codigo(page, 4).fill('dos = producto(red, red)\nrespuesta = producto(dos, dos)[0][4]');
	await ejecutar(page, 4);
	await expect(bloque(page, 4).locator('.orden')).toContainText('[3]');
	await problema.getByRole('button', { name: 'Comprobar' }).click();
	await expect(problema).toContainText('Sí: respuesta vale 6.');
	await expect(problema).toContainText('Por eso multiplicar matrices cuenta caminos');

	await problema.getByRole('button', { name: 'Cerrar' }).click();
	await expect(problema).toHaveCount(0);
	await page.goto('aprender/3');
	await expect(page.getByText('Resuelto', { exact: true })).toBeVisible();
});

test('mide lo que tarda cada método', async ({ page }) => {
	await page.goto('fichas/subarreglo-maximo/entender');
	await page.getByRole('button', { name: 'Abrir en el laboratorio' }).click();
	await expect(codigo(page, 3)).toContainText('time.perf_counter()');
	await ejecutar(page, 3);
	await expect(bloque(page, 3)).toContainText(/Con los totales: \d+ en [\d.e-]+ s/);
	await expect(bloque(page, 3).locator('.tiempo')).toHaveText(/^Tardó [\d,]+ m?s$/);
});

test('el cuaderno se baja como un archivo de Python que funciona solo', async ({ page }) => {
	await abrir(page, 'A = [[2, 1], [1, 3]]', 'print(producto(A, A))');
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar como .py' }).click();
	const archivo = await descarga;
	expect(archivo.suggestedFilename()).toBe('cuaderno.py');
	const codigo = await readFile(await archivo.path(), 'utf8');
	// producto usa transpuesta y producto_escalar: van también, y nada más.
	expect(codigo.match(/^def \w+/gm)).toEqual([
		'def producto_escalar',
		'def transpuesta',
		'def producto'
	]);
	const salida = execFileSync('python3', [await archivo.path()], { encoding: 'utf8' });
	expect(salida).toBe('[[5, 5], [5, 10]]\n');
});

test('las fichas y el laboratorio no se estorban', async ({ page }) => {
	await abrir(page, 'x = 5', 'x');
	await ejecutar(page, 1);
	await expect(definido(page)).toContainText('x int');
	await page.getByRole('link', { name: 'Aprender' }).click();
	await page.getByRole('link', { name: 'Repetir y decidir' }).click();
	await page.getByRole('link', { name: 'Algoritmo de Euclides' }).click();
	await page.getByRole('link', { name: 'Ejecutar', exact: true }).click();
	await expect(page.locator('.frase')).toBeVisible();
	await page.getByRole('link', { name: 'Laboratorio', exact: true }).click();
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('5');
});

test('avisa al descargar una librería y corta lo muy largo', async ({ page }) => {
	await abrir(page, 'import numpy as np\nint(np.arange(5).sum())', 'list(range(3000))');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Descargando numpy');
	await expect(bloque(page, 1).locator('.valor')).toHaveText('10');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).not.toContainText('2999');
	await bloque(page, 2).getByRole('button', { name: 'Ver la salida entera' }).click();
	await expect(bloque(page, 2).locator('.valor')).toContainText('2999');
});

test('enseña las gráficas de matplotlib debajo de su bloque', async ({ page }) => {
	test.slow(); // descarga 13 MB
	await abrir(page, 'import matplotlib.pyplot as plt\nplt.plot([1, 4, 9])\nplt.show()', '1 + 1');
	await ejecutar(page, 1);
	const grafica = bloque(page, 1).getByRole('img', { name: 'Gráfica 1 del bloque 1' });
	await expect(grafica).toBeVisible({ timeout: 60_000 });
	expect(await grafica.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(400);
	await expect(bloque(page, 1)).not.toContainText('Warning');
	await page.setViewportSize({ width: 390, height: 844 });
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('2');
	await expect(bloque(page, 2).getByRole('img')).toHaveCount(0);
});

test('el laboratorio es accesible', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, 'A = [[2, 1], [1, 3]]\nA', 'v = [3, -1, 2]', '1 / 0');
	await page.evaluate(() => {
		const datos = JSON.parse(localStorage.getItem('algoritmos')!);
		localStorage.setItem('algoritmos', JSON.stringify({ ...datos, problema: 3 }));
	});
	await page.reload();
	await page.getByRole('button', { name: 'Reiniciar y ejecutar todo' }).click();
	await expect(bloque(page, 3)).toContainText('se divide entre 0');
	await page.getByRole('button', { name: 'Escribir una matriz' }).click();
	for (const nombre of [/^A list/, /^v list/]) {
		await definido(page).getByRole('button', { name: nombre }).click();
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	}
});
