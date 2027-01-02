/** Los formularios de tablas, redes, datos al azar, polinomios, sistemas y comparaciones. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { leerOpciones, mostrarOpciones, repartirEnBarras } from '../src/lib/crear/azar.ts';
import { escribirSistema, leerSistema } from '../src/lib/crear/ecuaciones.ts';
import { hallar } from '../src/lib/crear/leer.ts';
import { cruces, desdeCeros, escribirFormula, tramoDe } from '../src/lib/crear/polinomio.ts';
import { enCirculo, escribirRed, nombreNuevo, unirEn } from '../src/lib/crear/redes.ts';
import { conNombres, partirTabla } from '../src/lib/crear/tablas.ts';
import { abrir, bloque, codigo, crear, ejecutar, memoria } from './cuaderno.ts';

const formulario = (page: Page) => page.getByRole('form');
const escrito = (page: Page) => formulario(page).locator('pre');
const boton = (page: Page, name: string) =>
	formulario(page).getByRole('button', { name, exact: true });
const terminar = (page: Page) =>
	page.getByRole('button', { name: /^(Añadir al cuaderno|Cambiar el código)$/ }).click();
const volverAAbrir = (page: Page, nombre: string) =>
	page.getByRole('button', { name: new RegExp(`^Editar ${nombre} `) }).click();

test('reconoce tablas, redes, sorteos, polinomios y sistemas', () => {
	const que = (codigo: string) => hallar(codigo).map(({ que, nombre }) => `${que} ${nombre}`);
	expect(que('t = [{"día": "lunes", "kilos": 3}, {"día": "martes", "kilos": None}]')).toEqual([
		'tabla t'
	]);
	expect(que('t = pd.DataFrame([{"a": 1}])')).toEqual(['tabla t']);
	expect(que('r = {"A": ["B"], "B": []}\nq = {1: {2: 5}, 2: {1: 5}}')).toEqual(['red r', 'red q']);
	expect(que('random.seed(1)\nd = [random.randint(1, 6) for _ in range(9)]')).toEqual(['azar d']);
	expect(que('d = [random.random() for _ in range(9)]')).toEqual(['lista d']);
	expect(que('# Polinomio: x - 1\np = [1, -1]\n\nq = [1, -1]')).toEqual(['polinomio p', 'lista q']);
	expect(que('# x + y = 1\nA = [[1, 1]]\nb = [1]')).toEqual(['sistema A']);
	// Sin sus ecuaciones encima, o con otras, son una matriz y una lista.
	expect(que('A = [[1, 1]]\nb = [1]')).toEqual(['matriz A', 'lista b']);
	expect(que('# x + y + z = 1\nA = [[1, 1]]\nb = [1]')).toEqual(['matriz A', 'lista b']);
	// Al volver a escribirlo cambiaría algo: mejor no tocarlo.
	for (const otro of [
		't = [{"a": 1}, {"b": 1}]',
		't = [{"a": 1}, {"a": "1"}]',
		't = [{"a": [1]}]',
		'r = {"A": ["Z"]}',
		'r = {"A": ["A"]}',
		'd = {"a": 1}'
	])
		expect(que(otro), otro).toEqual([]);
	// Si los números cambiaron a mano, valen ellos y no el comentario.
	expect(hallar('# Polinomio: x\np = [3, 0]')[0]).toMatchObject({ coeficientes: ['3', '0'] });
});

test('lee ecuaciones, polinomios y tablas pegadas', () => {
	const ida = (texto: string) => {
		const leido = leerSistema(texto);
		return 'fallo' in leido ? leido.fallo : escribirSistema(leido).join(' | ');
	};
	expect(ida('2x + y = 5\nx + 3y = 10')).toBe('2x + y = 5 | x + 3y = 10');
	expect(ida('3y = x - 1/2\n-x + 0,5 = y')).toBe('-x + 3y = -0.5 | -x - y = -0.5');
	expect(ida('x*y = 3')).toContain('x por y no vale');
	expect(ida('x + y')).toContain('Lleva un igual');

	expect(desdeCeros(['1', '2'])).toEqual(['1', '-3', '2']);
	expect(desdeCeros(['0.1', '0.2'])).toEqual(['1', '-0.3', '0.02']); // con decimales, exacto
	expect(escribirFormula(['1', '0', '-1', '0.5'])).toBe('x**3 - x + 0.5');
	expect(escribirFormula(['-2', 'k'])).toBe('-2*x + k');
	const curva = (f: (x: number) => number) =>
		cruces(Array.from({ length: 401 }, (_, i) => [i / 40 - 5, f(i / 40 - 5)])).map((x) =>
			Number(x.toFixed(3))
		);
	expect(curva((x) => (x - 1) * (x - 2))).toEqual([1, 2]);
	expect(curva((x) => (x - 0.71) ** 2)).toEqual([0.71]); // lo toca sin cruzarlo
	expect(curva((x) => x * x + 0.01)).toEqual([]);
	expect(tramoDe([1, 2])).toEqual([0, 3]);

	expect(partirTabla('día\tkilos\nlunes\t3,5')).toEqual([
		['día', 'kilos'],
		['lunes', '3,5']
	]);
	expect(partirTabla('a;b\n"uno; dos";3')).toEqual([
		['a', 'b'],
		['uno; dos', '3']
	]);
	expect(partirTabla('hola')).toBeNull();
	expect(conNombres([['día', 'kilos'], ['lunes', '3']])).toBe(true); // prettier-ignore
	expect(conNombres([['1', '2'], ['3', '4']])).toBe(false); // prettier-ignore
});

test('reparte los datos al azar y escribe las redes', () => {
	const dos = repartirEnBarras([2, 7, 7, 12], { tipo: 'dados', caras: '6', dados: '2' });
	expect(dos.map(({ texto }) => texto).join()).toBe('2,3,4,5,6,7,8,9,10,11,12');
	expect(dos[5]!.veces).toBe(2);
	expect(dos[5]!.esperado * 36).toBeCloseTo(4 * 6); // seis de las 36 maneras de caer suman 7
	const cien = repartirEnBarras([1, 100], { tipo: 'enteros', desde: '1', hasta: '100' });
	expect([cien[0]!.texto, cien.at(-1)!.texto, cien.length]).toEqual(['1–5', '96–100', 20]);
	for (const sorteo of [
		{ tipo: 'decimales', desde: '0', hasta: '1', cifras: '2' },
		{ tipo: 'campana', centro: '0', ancho: '1', cifras: '' }
	] as const) {
		// No se pierde ninguno, tampoco los de los bordes.
		const barras = repartirEnBarras(
			[0, 0.5, 1, -9, 9].slice(0, sorteo.tipo[0] === 'd' ? 3 : 5),
			sorteo
		);
		expect(barras.reduce((suma, { veces }) => suma + veces, 0)).toBe(
			sorteo.tipo[0] === 'd' ? 3 : 5
		);
	}
	expect(leerOpciones('cara, 3, "a, b"')).toEqual(['"cara"', '3', '"a, b"']);
	expect(mostrarOpciones('"cara", 3, "a, b", "7"')).toBe('cara, 3, "a, b", "7"');

	const red = (nombres: string[], forma: Parameters<typeof unirEn>[0]) =>
		escribirRed({ ...unirEn(forma, nombres), dirigida: false, pesada: false });
	expect(red(['A', 'B', 'C'], 'linea')).toBe('{"A": ["B"], "B": ["A", "C"], "C": ["B"]}');
	expect(red(['1', '2', '3'], 'anillo')).toBe('{1: [2, 3], 2: [1, 3], 3: [1, 2]}');
	expect(red(['A', 'B', 'C', 'D'], 'arbol')).toContain('"B": ["A", "D"]');
	expect(red(['A', 'B', 'C', 'D'], 'todos').match(/"\w"[,\]]/g)).toHaveLength(12);
	expect(nombreNuevo(enCirculo(['A', 'C']))).toBe('B');
	expect(nombreNuevo(enCirculo(['1', '2']))).toBe('3');
});

test('una tabla: con el teclado, pegada y con pandas', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Tabla de datos');
	await expect(formulario(page)).toContainText('Aquí irá saliendo el código.');
	await expect(boton(page, 'Añadir al cuaderno')).toBeDisabled();
	await page.getByLabel('Fila 0, nombre').fill('Ana');
	await page.keyboard.press('Enter');
	await page.keyboard.type('3');
	await page.keyboard.press('Enter');
	await expect(page.getByLabel('Fila 1, nombre')).toBeFocused();
	await expect(escrito(page)).toHaveText('tabla = [{"nombre": "Ana", "cantidad": 3}]');
	await expect(formulario(page)).not.toContainText('Esta casilla'); // la fila aún está vacía
	await page.keyboard.type('Luis');
	await expect(formulario(page)).toContainText(
		'Esta casilla: tabla[1]["nombre"], que vale "Luis".'
	);
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('Enter'); // en la última casilla añade una fila
	await expect(page.getByLabel('Fila 2, nombre')).toBeFocused();
	await expect(escrito(page)).toContainText('{"nombre": "Luis", "cantidad": None},');

	await page.getByLabel('Fila 0, nombre').evaluate((donde) => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', 'código\tkilos\tdía\n08001\t3,5\tlunes\n28001\t4\tmartes');
		donde.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true }));
	});
	await expect(page.getByLabel('Nombre de la columna 3')).toHaveValue('día');
	await expect(escrito(page)).toContainText('{"código": "08001", "kilos": 3.5, "día": "lunes"},');
	await boton(page, 'números').click();
	await expect(escrito(page)).toContainText('"kilos": "3,5"');
	await formulario(page).getByRole('button', { name: 'textos', pressed: true }).click();
	await boton(page, 'Quitar la columna código').click();
	await page.getByLabel('Nombre de la columna 1').fill('día');
	await expect(formulario(page)).toContainText('Hay dos columnas que se llaman día.');
	await page.getByLabel('Nombre de la columna 1').fill('peso');
	await page.getByLabel('Nombre', { exact: true }).fill('ventas');
	await terminar(page);
	await expect(codigo(page, 1)).toContainText('{"peso": 3.5, "día": "lunes"},');

	await volverAAbrir(page, 'ventas');
	await expect(page.getByLabel('Fila 1, día')).toHaveValue('martes');
	await boton(page, 'Quitar la fila 0').click();
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('ventas = [{"peso": 4, "día": "martes"}]');
	await expect(memoria(page)).toContainText("[{'peso': 4, 'día': 'martes'}]");
	await volverAAbrir(page, 'ventas');
	await boton(page, 'pandas').click();
	await expect(formulario(page)).not.toContainText('ventas[0]');
	await page.getByLabel('Fila 0, día').focus();
	await expect(formulario(page)).toContainText('ventas.loc[0, "día"]');
	await expect(escrito(page)).toContainText(
		'import pandas as pd\n\nventas = pd.DataFrame([{"peso"'
	);
});

test('datos al azar: siempre los mismos, y cuántas veces sale cada uno', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Datos al azar');
	const barras = formulario(page).getByRole('img');
	await expect(barras).toHaveAccessibleName('muestra: 100 valores. El que más sale es 4, 23 veces');
	await expect(formulario(page)).toContainText('Salen 2, 5, 1, 3, 1, 4, 4, 4, 6, 4, …');
	await page.getByLabel('Dados a la vez').fill('2');
	await expect(escrito(page)).toContainText('[sum(random.randint(1, 6) for _ in range(2)) for _');
	await expect(formulario(page)).toContainText('De cada tirada se guarda la suma.');

	await boton(page, 'Un sorteo, sin repetir').click();
	await expect(escrito(page)).toContainText('muestra = random.sample(range(1, 50), 6)');
	await page.getByLabel('Cuántos').fill('60');
	await expect(formulario(page)).toContainText('Sin repetir, de 1 a 49 solo hay 49.');
	await boton(page, 'Una campana').click();
	await expect(barras).toHaveAccessibleName(/^muestra: 100 valores/);
	await boton(page, 'Elegir entre varios').click();
	await page.getByLabel('Entre').fill('rojo, azul, azul');
	await page.getByLabel('Cuántos').fill('300');
	await expect(barras).toHaveAccessibleName(/El que más sale es (rojo|azul)/);
	await page.getByLabel('Que salgan siempre los mismos').uncheck();
	await expect(escrito(page)).not.toContainText('seed');
	await page.getByLabel('Que salgan siempre los mismos').check();
	await page.getByLabel('Semilla').fill('7');
	await terminar(page);
	const LINEA = 'muestra = [random.choice(["rojo", "azul", "azul"]) for _ in range(300)]';
	await expect(codigo(page, 1)).toHaveText(`import randomrandom.seed(7)${LINEA}`);
	await volverAAbrir(page, 'muestra');
	await expect(page.getByLabel('Entre')).toHaveValue('rojo, azul, azul');
	await expect(page.getByLabel('Semilla')).toHaveValue('7');
	await page.getByLabel('Que salgan siempre los mismos').uncheck();
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText(`import random${LINEA}`);
});

test('un polinomio: por sus números o por dónde vale cero', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Polinomio');
	await expect(formulario(page)).toContainText('Vale cero en 1 y 2.');
	await expect(formulario(page).getByRole('img')).toHaveAccessibleName(/entre 0 y 3/);
	await boton(page, 'Subir el grado').click();
	await page.getByLabel('Número de x³').fill('0');
	await expect(formulario(page)).toContainText('El número de x³ no puede ser 0.');
	await boton(page, 'Bajar el grado').click();
	await page.getByLabel('Número suelto').fill('5');
	await expect(formulario(page)).toContainText('No se ve que valga cero');
	await boton(page, 'Dónde vale cero').click();
	await page.getByLabel('Vale cero en').fill('0.1, 0.2');
	await expect(escrito(page)).toHaveText('# Polinomio: x**2 - 0.3*x + 0.02\np = [1, -0.3, 0.02]');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('# Polinomio: x**2 - 0.3*x + 0.02p = [1, -0.3, 0.02]');
	await volverAAbrir(page, 'p');
	await page.getByLabel('Número de x²').fill('2');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('# Polinomio: 2*x**2 - 0.3*x + 0.02p = [2, -0.3, 0.02]');
});

test('un sistema: una solución, ninguna o infinitas', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Sistema de ecuaciones');
	const ecuaciones = page.getByLabel('Ecuaciones, una en cada línea');
	await expect(formulario(page)).toContainText('Tiene una solución: x = 1, y = 3.');
	await expect(formulario(page).getByRole('img')).toHaveAccessibleName(
		'2 rectas, que se cruzan en x = 1, y = 3'
	);
	await ecuaciones.fill('x + y = 1\nx + y = 2');
	await expect(formulario(page)).toContainText('No tiene solución');
	await ecuaciones.fill('x + y = 1\n2x + 2y = 2');
	await expect(formulario(page)).toContainText('Tiene infinitas soluciones');
	await ecuaciones.fill('x² = 4');
	await expect(boton(page, 'Añadir al cuaderno')).toBeDisabled();
	await expect(formulario(page).getByText('Tiene infinitas soluciones')).toBeHidden();
	await ecuaciones.fill('a + b + c = 6\na - b = 1/2\n2c = b');
	await expect(formulario(page)).toContainText('Tiene una solución: a = 2.7, b = 2.2, c = 1.1');
	await expect(formulario(page).getByRole('img')).toHaveCount(0);
	await formulario(page).getByLabel('Resultados').fill('A');
	await expect(formulario(page)).toContainText('llevan nombres distintos');
	await formulario(page).getByLabel('Resultados').fill('b');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText(
		'# a + b + c = 6# a - b = 0.5# -b + 2c = 0' +
			'A = [[1, 1, 1], [1, -1, 0], [0, -1, 2]]b = [6, 0.5, 0]'
	);
	await volverAAbrir(page, 'A');
	await expect(ecuaciones).toHaveValue('a + b + c = 6\na - b = 0.5\n-b + 2c = 0');
	await ecuaciones.fill('x = 4');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('# x = 4A = [[1]]b = [4]');
});

test('una red: con el ratón y con el teclado', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Red');
	const punto = (nombre: string) =>
		formulario(page).getByRole('button', { name: new RegExp(`^Punto ${nombre},`) });
	await expect(escrito(page)).toHaveText('red = {"A": ["B", "C"], "B": ["A"], "C": ["A"]}');

	// Un punto nuevo en un hueco, y una línea de B a él.
	const dibujo = (await formulario(page).locator('.caja svg').boundingBox())!;
	await page.mouse.click(dibujo.x + dibujo.width / 2, dibujo.y + dibujo.height - 30);
	await expect(punto('D')).toHaveAccessibleName('Punto D, suelto');
	await punto('B').click();
	await expect(formulario(page)).toContainText('red["B"] vale ["A"]');
	await punto('D').click();
	await expect(formulario(page)).toContainText('red["B"] vale ["A", "D"]');

	// Arrastrar lo mueve y no lo une.
	const antes = (await punto('A').boundingBox())!;
	await page.mouse.move(antes.x + 10, antes.y + 10);
	await page.mouse.down();
	await page.mouse.move(antes.x + 70, antes.y + 50, { steps: 4 });
	await page.mouse.up();
	expect((await punto('A').boundingBox())!.x).toBeGreaterThan(antes.x + 40);
	await expect(punto('B')).toHaveAccessibleName('Punto B, unido a A y D');

	// Lo mismo sin ratón: soltar B, elegir C y unirlo con D.
	await punto('B').press('Enter');
	await punto('C').press('Enter');
	await punto('C').press('ArrowUp');
	await punto('D').press('Enter');
	await expect(formulario(page)).toContainText('red["C"] vale ["A", "D"]');
	const nombre = page.getByLabel('Punto', { exact: true });
	await nombre.fill('A');
	await expect(formulario(page)).toContainText('Ya hay un punto que se llama A.');
	await nombre.fill('Casa');
	await expect(escrito(page)).toContainText('"Casa": ["A", "D"]');

	await page.getByLabel('Con un número en cada línea').check();
	await page.getByLabel('De A a Casa').fill('2,5');
	await expect(escrito(page)).toContainText('"Casa": {"A": 2.5, "D": 1}');
	await page.getByLabel('En un solo sentido').check();
	await expect(escrito(page)).toContainText('"A": {"B": 1, "Casa": 2.5}');
	await expect(escrito(page)).toContainText('"D": {}');
	await terminar(page);
	await expect(bloque(page, 1)).toContainText('"Casa": {"D": 1}');

	await volverAAbrir(page, 'red');
	await expect(page.getByLabel('En un solo sentido')).toBeChecked();
	await expect(page.getByLabel('De A a Casa')).toHaveValue('2.5');
	await punto('Casa').click();
	await boton(page, 'Quitar el punto').click();
	await boton(page, 'En estrella').click();
	await expect(punto('A')).toHaveAccessibleName(/^Punto A, unido a B, D, \w y \w$/);
});

test('comparar dos funciones: si dan lo mismo, y cuánto tardan', async ({ page }) => {
	test.slow();
	const MIAS =
		'def suma_a(v):\n    return sum(v)\n\ndef suma_b(v):\n    return sum(v) + len(v) // 100';
	await abrir(page, [MIAS]);
	await ejecutar(page, 1);
	await expect(memoria(page)).toContainText('suma_b');
	await crear(page, 'Comparar dos funciones');
	// Las tuyas salen ya elegidas.
	await expect(page.getByRole('combobox', { name: 'Una' })).toHaveValue('suma_a');
	await expect(page.getByRole('combobox', { name: 'Otra' })).toHaveValue('suma_b');
	await expect(formulario(page)).toContainText('Ojo, no dan lo mismo. Con n = 128:');
	await page.getByRole('combobox', { name: 'Otra' }).selectOption('suma_a');
	await expect(formulario(page)).toContainText('Elige dos funciones distintas.');
	await page.getByRole('combobox', { name: 'Otra' }).selectOption('raiz');
	await expect(formulario(page)).toContainText('Con esos datos no funcionan: TypeError');

	await boton(page, 'Ordenar').click();
	await expect(formulario(page)).toContainText('Dan lo mismo hasta con n =');
	await expect(formulario(page).getByRole('table')).toContainText('insercion');
	await page.getByLabel('Tamaños').fill('4, 8');
	await expect(formulario(page)).toContainText('Tardan muy poco para compararlas');
	await boton(page, 'Diez veces más').click();
	await expect(page.getByLabel('Tamaños')).toHaveValue('40, 80');
	await expect(escrito(page)).toContainText('import matplotlib.pyplot as plt');
	await boton(page, 'Texto').click();
	await page.getByRole('combobox', { name: 'Una' }).selectOption('mcd_restando');
	await expect(escrito(page)).toContainText('from algoritmos.variantes import mcd_restando');
	await page.getByRole('combobox', { name: 'Una' }).selectOption('insercion');
	await terminar(page);
	await expect(bloque(page, 2).locator('.debajo')).toContainText(
		/40 insercion [\d.]+ ms\n?40 sorted [\d.]+ ms\n?80 insercion/
	);
	await expect(bloque(page, 2).getByRole('button', { name: /^Editar/ })).toHaveCount(0);
});

test('con decimales, las cuentas con matrices siguen siendo exactas', async ({ page }) => {
	test.slow(); // descarga sympy
	await abrir(page, ['A = [[0.1, 0.3], [0.3, 0.9]]\nb = [0.4, 1.2]']);
	await ejecutar(page, 1);
	await memoria(page)
		.getByRole('button', { name: /^A list/ })
		.click();
	const pulsar = (nombre: RegExp) => memoria(page).getByRole('button', { name: nombre }).click();
	// Son la misma ecuación dos veces. Sin pasar a fracciones salía solo (4.0, 0).
	await pulsar(/^Resolver el sistema con b/);
	await expect(bloque(page, 2).locator('.salida')).toContainText('4 - 3*', { timeout: 90_000 });
	await pulsar(/^Determinante/);
	await expect(bloque(page, 3).locator('.salida')).toHaveText(/^\s*0\s*$/);
	await pulsar(/^Inversa/);
	await expect(bloque(page, 4)).toContainText('Esa matriz no tiene inversa');
});

test('lo que se ofrece hacer con tablas, redes, polinomios y sistemas funciona', async ({
	page
}) => {
	test.slow(); // descarga sympy, numpy, pandas y networkx
	await abrir(page, [
		'# Polinomio: x**2 - 3*x + 2\np = [1, -3, 2]\n\n# 2x + y = 5\n# x + 3y = 10\nA = [[2, 1], [1, 3]]\nb = [5, 10]',
		't = [\n    {"día": "lunes", "kilos": 3},\n    {"día": "martes", "kilos": 5},\n    {"día": "lunes", "kilos": 1},\n]',
		'red = {"A": {"B": 9, "C": 2}, "B": {"D": 1}, "C": {"B": 1}, "D": {}}'
	]);
	for (const lugar of [1, 2, 3]) await ejecutar(page, lugar);
	const esperado: Record<string, Record<string, string>> = {
		p: {
			'Su valor': '0',
			Derivarlo: '[2, -3]',
			'Raíces: dónde vale cero': 'array([2., 1.])'
		},
		A: { 'Resolver el sistema con b': '{(1, 3)}' },
		t: {
			'La columna kilos': '[3, 5, 1]',
			'Sumar kilos \\w': '9',
			'Ordenar por kilos': "[{'día': 'lunes', 'kilos': 1}, {'día': 'lunes', 'kilos': 3}",
			'Sumar kilos por día': "{'lunes': 4, 'martes': 5}",
			'Cuántas filas hay de cada día': "Counter({'lunes': 2, 'martes': 1})"
		},
		red: {
			'Los vecinos de A': "{'B': 9, 'C': 2}",
			'Cuántas uniones': "{'A': 2, 'B': 1, 'C': 1, 'D': 0}",
			'Hasta dónde se llega': "['A', 'B', 'C', 'D']",
			'El camino que menos cuesta de A a D': "['A', 'C', 'B', 'D']"
		}
	};
	let lugar = 3;
	for (const [nombre, acciones] of Object.entries(esperado)) {
		await memoria(page)
			.getByRole('button', { name: new RegExp(`^${nombre} (list|dict)`) })
			.click();
		for (const [accion, valor] of Object.entries(acciones)) {
			await memoria(page)
				.getByRole('button', { name: new RegExp(`^${accion}`) })
				.first()
				.click();
			const suyo = bloque(page, ++lugar).locator('.salida');
			await expect(suyo, accion).toContainText(valor, { timeout: 90_000 });
		}
	}
	await expect(page.getByText('Python dice')).toHaveCount(0);
});

for (const [que, preparar] of [
	['Tabla de datos', (page: Page) => boton(page, 'Rellenar con un ejemplo').click()],
	['Datos al azar', (page: Page) => expect(formulario(page).getByRole('img')).toBeVisible()],
	['Polinomio', (page: Page) => expect(formulario(page).getByRole('img')).toBeVisible()],
	['Sistema de ecuaciones', (page: Page) => expect(formulario(page)).toContainText('solución:')],
	[
		'Red',
		async (page: Page) => {
			await page.getByLabel('Con un número en cada línea').check();
			await formulario(page).getByRole('button', { name: /^Punto A/ }).click(); // prettier-ignore
		}
	],
	['Comparar dos funciones', (page: Page) => expect(formulario(page)).toContainText('Dan lo')]
] as const)
	test(`se puede usar sin ver bien ni tener ratón: ${que}`, async ({ page }) => {
		await page.emulateMedia({ reducedMotion: 'reduce' });
		await abrir(page, ['']);
		await crear(page, que);
		await preparar(page);
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	});

test('en un teléfono caben los seis, y una red se hace con el dedo @telefono', async ({
	page,
	isMobile
}) => {
	test.skip(!isMobile);
	await abrir(page, ['']);
	const seis = ['Tabla de datos', 'Datos al azar', 'Polinomio', 'Sistema de ecuaciones'];
	for (const que of [...seis, 'Comparar dos funciones', 'Red']) {
		await crear(page, que);
		await expect(formulario(page)).toBeVisible();
		const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(ancho, que).toBeLessThanOrEqual(0);
		if (que !== 'Red') await boton(page, 'Cerrar').click();
	}
	await formulario(page).getByRole('button', { name: /^Punto B/ }).tap(); // prettier-ignore
	await formulario(page).getByRole('button', { name: /^Punto C/ }).tap(); // prettier-ignore
	await expect(escrito(page)).toHaveText(
		'red = {"A": ["B", "C"], "B": ["A", "C"], "C": ["A", "B"]}'
	);
	await terminar(page);
	await expect(codigo(page, 1)).toContainText('"B": ["A", "C"]');
});
