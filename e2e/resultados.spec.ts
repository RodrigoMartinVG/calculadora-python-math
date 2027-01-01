/** Lo que se ve y se puede hacer con lo que da un bloque: copiarlo, bajarlo y leerlo bien. */
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { abrir, abrirCosa, bloque, codigo, cosa, ejecutar, memoria, opcion } from './cuaderno.ts';

const VENTAS = 'día;producto;precio\nlunes;"pan; integral";1,5\nmartes;"dijo ""café""";12,25\n';

async function bajado(page: Page, pulsar: () => Promise<void>) {
	const espera = page.waitForEvent('download');
	await pulsar();
	const archivo = await espera;
	return { nombre: archivo.suggestedFilename(), datos: await readFile(await archivo.path()) };
}

const traer = (page: Page, name: string, contenido: unknown) =>
	page.locator('input[type=file]').setInputFiles({
		name,
		mimeType: 'application/json',
		buffer: Buffer.from(typeof contenido === 'string' ? contenido : JSON.stringify(contenido))
	});

/**
 * El Chromium de las pruebas no deja usar el portapapeles si no se le da permiso; el Chrome de
 * verdad, sí. Safari deja escribir en él, pero no leerlo sin preguntar. Dice si se puede leer.
 */
async function dejarCopiar(navegador: string, context: BrowserContext) {
	if (navegador !== 'chromium') return false;
	await context.grantPermissions(['clipboard-read', 'clipboard-write']);
	return true;
}

test('copia el valor, lo que se imprimió o el error', async ({ page, browserName, context }) => {
	const seLee = await dejarCopiar(browserName, context);
	await abrir(page, ['print("hola")\n[1, 2]', 'print("solo esto")', '1 / 0', 'x = 5']);
	for (const [lugar, que, texto] of [
		[1, 'el valor', '[1, 2]'],
		[2, 'lo que imprimió', 'solo esto\n'],
		[3, 'el error', 'ZeroDivisionError: division by zero']
	] as const) {
		await ejecutar(page, lugar);
		await bloque(page, lugar)
			.getByRole('button', { name: `Copiar ${que} del bloque ${lugar}` })
			.click();
		await expect(bloque(page, lugar).getByText('Copiado')).toBeAttached();
		if (seLee) expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(texto);
	}
	await ejecutar(page, 4);
	await expect(bloque(page, 4).locator('.tiempo')).toBeVisible();
	await expect(bloque(page, 4).getByRole('button', { name: /^Copiar/ })).toHaveCount(0);
});

test('una gráfica se copia y se baja como PNG o como SVG', async ({
	page,
	browserName,
	context
}) => {
	await dejarCopiar(browserName, context);
	await abrir(page, [
		'import matplotlib.pyplot as plt\nplt.plot([1, 4, 9])\nplt.title("Cuadrados")'
	]);
	await ejecutar(page, 1);
	const grafica = (que: string) => page.getByRole('button', { name: que });
	await expect(page.getByRole('img', { name: 'Gráfica 1 del bloque 1' })).toBeVisible({
		timeout: 60_000
	});
	await grafica('Copiar la gráfica 1 del bloque 1').click();
	await expect(page.locator('figure').getByText('Copiado')).toBeAttached();
	// El objeto que devuelve matplotlib no le sirve a nadie: arriba no hay nada que copiar.
	await expect(bloque(page, 1).getByRole('button', { name: /^Copiar el valor/ })).toHaveCount(0);

	const png = await bajado(page, () => grafica('Bajar la gráfica 1 del bloque 1 como PNG').click());
	expect(png.nombre).toBe('grafica_1_del_bloque_1.png');
	expect(png.datos.subarray(1, 4).toString()).toBe('PNG');
	const svg = await bajado(page, () => grafica('Bajar la gráfica 1 del bloque 1 como SVG').click());
	expect(svg.nombre).toBe('grafica_1_del_bloque_1.svg');
	expect(svg.datos.toString()).toMatch(/<svg [\s\S]*<\/svg>\s*$/);

	// Sin Python no hay de dónde sacar el dibujo, pero la imagen sigue.
	await page.getByRole('button', { name: 'Reiniciar' }).click();
	await expect(grafica('Bajar la gráfica 1 del bloque 1 como SVG')).toBeDisabled();
	await expect(grafica('Bajar la gráfica 1 del bloque 1 como PNG')).toBeEnabled();
});

test('una fórmula de sympy se ve como en un libro', async ({ page }) => {
	await abrir(page, [
		'from sympy import *\nx = symbols("x")\nsolve(x**2 - x - 1, x)',
		'Piecewise((x**2, x < 0), (sin(x), True))',
		'Symbol("<img src=x onerror=document.title=1>") + sqrt(x)',
		'x',
		'import numpy as np\nnp.array([[1, 2], [3, 4]])'
	]);
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('math msqrt')).toHaveCount(2, { timeout: 60_000 });
	await expect(bloque(page, 1).locator('.valor')).toHaveText('[1/2 - sqrt(5)/2, 1/2 + sqrt(5)/2]');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('math')).toContainText('si');
	await expect(bloque(page, 2).locator('math')).not.toContainText('otherwise');
	// Un nombre no puede colar nada en la página.
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('math')).toBeVisible();
	await expect(bloque(page, 3).locator('.salida img')).toHaveCount(0);
	await expect(page).toHaveTitle(/Laboratorio/);
	// Lo que no gana nada se queda como estaba.
	await ejecutar(page, 4);
	await expect(bloque(page, 4).locator('.valor')).toHaveText('x');
	await expect(bloque(page, 4).locator('math')).toHaveCount(0);
	await ejecutar(page, 5);
	await expect(bloque(page, 5)).toContainText('ndarray 2 × 2', { timeout: 60_000 });
	await expect(bloque(page, 5).getByRole('table', { name: 'Matriz de 2 por 2' })).toBeVisible();

	// Y las 900 cosas que trae `import *` no tapan lo que uno define.
	await expect(memoria(page).getByRole('listitem')).toHaveCount(1);
	await expect(memoria(page)).toContainText('Traído con import: np.');
	await expect(memoria(page)).toContainText('Y todo lo de sympy, que trajo import *.');
});

test('las notas llevan fórmulas entre dólares @telefono', async ({ page }) => {
	await abrir(page, ['']);
	await page.getByRole('button', { name: 'Añadir una nota al final' }).click();
	await page
		.getByRole('textbox', { name: 'Texto de la nota 2' })
		.fill('Las raíces de $ax^2 + bx + c$, de $5 a $10:\n\n$$x = \\frac{-b}{2a}$$\n\n$\\nada{$');
	await page.keyboard.press('Escape');
	const nota = page.locator('#bloque-2 .texto');
	await expect(nota.locator('math')).toHaveCount(2);
	await expect(nota.locator('math[display=block] mfrac')).toHaveCount(1);
	await expect(nota).toContainText('de $5 a $10:');
	// Lo que no se entiende se ve tal como se escribió.
	await expect(nota.locator('code.aviso')).toHaveText('$\\nada{$');
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('un .csv se ve como una tabla, y se lee con lo que dice @telefono', async ({ page }) => {
	await abrir(page, [''], { 'ventas.csv': VENTAS, 'datos.json': '[{"a": 1}, {"a": 2}]' });
	await abrirCosa(page, 'ventas.csv');
	const tabla = page.getByRole('region', { name: 'Tabla de ventas.csv' });
	await expect(tabla.getByRole('columnheader')).toHaveText(['día', 'producto', 'precio']);
	await expect(tabla.getByRole('row').nth(1).getByRole('cell')).toHaveText([
		'lunes',
		'pan; integral',
		'1,5'
	]);
	await expect(page.getByText('2 filas y 3 columnas, separadas por puntos y coma')).toBeVisible();
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);

	// Al cambiar el texto cambia la tabla.
	await page.getByRole('button', { name: 'Texto', exact: true }).click();
	await page
		.getByRole('textbox', { name: 'Contenido de ventas.csv' })
		.fill(`${VENTAS}jueves;té;3\n`);
	await page.getByRole('button', { name: 'Tabla', exact: true }).click();
	await expect(tabla.getByRole('row')).toHaveCount(4);

	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(codigo(page, 1)).toContainText('csv.DictReader(archivo, delimiter=";")');
	await ejecutar(page, 1);
	const suya = bloque(page, 1).getByRole('region', { name: /^Tabla/ });
	await expect(suya.getByRole('row').nth(2).getByRole('cell')).toHaveText([
		'martes',
		'dijo "café"',
		'12,25'
	]);
	await expect(bloque(page, 1)).toContainText('list 3 × 3');

	await abrirCosa(page, 'datos.json');
	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await ejecutar(page, 2);
	await expect(bloque(page, 2).getByRole('region', { name: /^Tabla/ })).toBeVisible();
});

/** Ejecuta un cuaderno de Jupyter fuera de la web, celda a celda, y da lo que imprime. */
const EJECUTOR = `
import json, sys, pathlib
nombres = {}
for celda in json.load(open(sys.argv[1]))["cells"]:
    codigo = "".join(celda["source"])
    if celda["cell_type"] == "code" and codigo.startswith("%%writefile "):
        orden, _, contenido = codigo.partition("\\n")
        pathlib.Path(orden.split()[1]).write_text(contenido)
    elif celda["cell_type"] == "code":
        exec(codigo, nombres)
`;

test('un cuaderno se baja para Jupyter con sus resultados, y se vuelve a abrir', async ({
	page
}) => {
	const usa = 'from areas import area\nprint(area(3), mcd(12, 18))\narea(2)';
	await abrir(page, [usa, 'sin_ejecutar = 1'], {
		'areas.py': 'from algoritmos import potencia\n\ndef area(lado):\n    return potencia(lado, 2)\n'
	});
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('4');
	const { nombre, datos } = await bajado(page, () => opcion(page, 'Bajar para Jupyter'));
	expect(nombre).toBe('cuaderno_1.ipynb');
	const { cells, nbformat, nbformat_minor } = JSON.parse(datos.toString());
	expect([nbformat, nbformat_minor]).toEqual([4, 5]);
	expect(new Set(cells.map(({ id }: { id: string }) => id)).size).toBe(cells.length);
	expect(cells.at(-2)).toMatchObject({
		execution_count: 1,
		outputs: [
			{ output_type: 'stream', text: ['9 6\n'] },
			{ output_type: 'execute_result', data: { 'text/plain': ['4'] } }
		]
	});
	expect(cells.at(-1)).toMatchObject({ execution_count: null, outputs: [] });

	const carpeta = mkdtempSync(join(tmpdir(), 'jupyter-'));
	await writeFile(join(carpeta, nombre), datos);
	await writeFile(join(carpeta, 'ejecutor.py'), EJECUTOR);
	const salida = execFileSync('python3', ['ejecutor.py', nombre], {
		cwd: carpeta,
		encoding: 'utf8'
	});
	expect(salida).toBe('9 6\n');

	// De vuelta aquí, sin las celdas que solo hacían falta allí.
	await traer(page, nombre, datos.toString());
	await expect(cosa(page, 'Cuaderno 1 2')).toBeVisible();
	await expect(page.locator('.cm-content')).toHaveCount(2);
	await expect(codigo(page, 1)).toContainText('print(area(3), mcd(12, 18))');
	await expect(page.getByRole('alert')).toHaveCount(0);
});

test('abre un cuaderno de Jupyter de otra persona', async ({ page }) => {
	await abrir(page, ['x = 1']);
	const celdas = [
		{ cell_type: 'markdown', metadata: {}, source: ['# Prueba\n', 'Con $x^2$.'] },
		{
			cell_type: 'code',
			metadata: {},
			execution_count: 3,
			outputs: [{ output_type: 'stream', name: 'stdout', text: 'no se trae' }],
			source: '%matplotlib inline\n!pip install algo\nprint(2 % 3)'
		},
		{ cell_type: 'code', metadata: {}, outputs: [], source: ['%%writefile ../malo.py\n', 'x = 1'] }
	];
	await traer(page, 'De clase.ipynb', { cells: celdas, metadata: {}, nbformat: 4 });
	await expect(page.locator('h1')).toHaveText('De clase');
	await expect(page.locator('#bloque-1 math')).toBeVisible();
	await expect(codigo(page, 2)).toContainText('# %matplotlib inline');
	await expect(codigo(page, 2)).toContainText('# !pip install algo');
	await expect(page.getByRole('alert')).toContainText('quedan como comentarios');
	await expect(page.getByRole('alert')).toContainText('No se trajo ../malo.py');
	await expect(page.locator('.centro')).not.toContainText('no se trae');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.salida pre')).toHaveText('2');

	await traer(page, 'roto.ipynb', '{');
	await expect(page.getByRole('alert')).toContainText('roto.ipynb no es un cuaderno de Jupyter.');
	await traer(page, 'viejo.ipynb', { worksheets: [], nbformat: 3 });
	await expect(page.getByRole('alert')).toContainText('es de una versión antigua de Jupyter');
	await expect(page.locator('h1')).toHaveText('De clase');
});

for (const tema of ['light', 'dark'] as const)
	test(`los resultados se leen bien en el tema ${tema} @telefono`, async ({ page }) => {
		await page.emulateMedia({ colorScheme: tema });
		const filas = 'n = range(300)\n[{"n": i, "doble": 2 * i} for i in n]';
		await abrir(page, [filas, 'print("hola")']);
		await ejecutar(page, 1);
		await ejecutar(page, 2);
		await expect(bloque(page, 1)).toContainText('Se ven 200 de 300 filas.');
		await expect(bloque(page, 2).getByRole('button', { name: /^Copiar/ })).toBeVisible();
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations).toEqual([]);
		const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(ancho).toBeLessThanOrEqual(0);
	});
