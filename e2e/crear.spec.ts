/** Los formularios que escriben código: lo que sale, lo que se puede volver a abrir y lo que no. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { hallar } from '../src/lib/crear/leer.ts';
import {
	conImportes,
	corregir,
	escritos,
	falloDe,
	malNombre,
	repartir
} from '../src/lib/crear/python.ts';
import { abrir, accion, bloque, codigo, ejecutar, memoria } from './cuaderno.ts';

test('reconoce lo que se puede volver a abrir, y nada más', () => {
	const que = (codigo: string) => hallar(codigo).map(({ que, nombre }) => `${que} ${nombre}`);
	expect(que('A = [[2, 1], [1/2, -3]]')).toEqual(['matriz A']);
	expect(que('import numpy as np\nA = np.array([[1, 2]])\nA.T')).toEqual(['matriz A']);
	expect(que('v = [3, 8]\nw = [n**2 for n in range(1, 11) if n > 3]')).toEqual([
		'lista v',
		'lista w'
	]);
	expect(que('def f(x):\n    if x < 0:\n        return -x\n    return x')).toEqual(['funcion f']);
	// Lo que está encima y usa la función es suyo. Lo demás, no.
	expect(hallar('b = 9\na = 2\ndef f(x):\n    return a*x')[0]).toMatchObject({
		ajustes: { a: '2' },
		principio: 6
	});
	for (const otro of [
		'x = 5',
		'A = [[1, 2], [3]]',
		'v = [3 8 1]',
		'v = [1, 2',
		'c = [n for n in range(1, k)]',
		'c = [x for x in v]',
		'def f(x, y):\n    return x',
		'def f(x):\n    y = 2 * x\n    return y',
		'def f(x):\n    if x < 0:\n        return 1',
		'A, B = [[1]], [[2]]'
	])
		expect(que(otro), otro).toEqual([]);
});

test('dice cómo se escribe en Python lo que se pone en la pizarra', () => {
	const casos: Record<string, string> = {
		'2x': '2*x',
		'x^2 - 3': 'x**2 - 3',
		'(x+1)(x-1)': '(x+1)*(x-1)',
		'x(x+1)': 'x*(x+1)',
		'sen(2πx)': 'sin(2*pi*x)',
		'2√x': '2*sqrt(x)',
		'|x|': 'abs(x)',
		'0,5x': '0.5*x',
		'x^2 if x > 3 else 0': 'x**2 if x > 3 else 0'
	};
	for (const [mal, bien] of Object.entries(casos)) expect(corregir(mal)?.formula, mal).toBe(bien);
	for (const bien of ['2*x', 'log2(x)', '1e5*x', 'max(1,2)', '3 if x > 0 else 1', 'f(x)*2'])
		expect(corregir(bien), bien).toBeNull();
	expect(falloDe('sin(x)', ['x'])).toBe('');
	expect(falloDe('k*x', ['x'])).toContain('k no está definida');
	expect(malNombre('for')).toContain('ya usa');
	expect(malNombre('mi lista')).toContain('sin espacios');
	expect(
		escritos('import numpy as np\nA = 1\nif A == 1:\n    b = 2\ndef f(x):\n    c = 1')
	).toEqual(['A', 'f', 'np']);
	expect(conImportes('from math import sin\nx = 1', ['from math import cos'])).toBe(
		'from math import cos, sin\nx = 1'
	);
	expect(repartir('1,5\t2\n3\t4')).toEqual([
		['1.5', '2'],
		['3', '4']
	]);
	expect(repartir('4 8,5 -1')).toEqual([['4', '8.5', '-1']]);
	expect(repartir('1, 2, 3')).toEqual([['1', '2', '3']]);
	expect(repartir('7')).toBeNull();
});

const crear = async (page: Page, que: string) => {
	await page.getByRole('button', { name: 'Crear', exact: true }).click();
	await page.getByRole('menuitem', { name: que, exact: true }).click();
};
const formulario = (page: Page) => page.getByRole('form');
const escrito = (page: Page) => formulario(page).locator('pre');
const terminar = (page: Page) =>
	page.getByRole('button', { name: /^(Añadir al cuaderno|Cambiar el código)$/ }).click();

test('una matriz: tamaño, tipos, pegar y volver a abrirla', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Matriz');
	const casilla = (i: number, j: number) => page.getByLabel(`Fila ${i}, columna ${j}`);

	// Se estira de la esquina.
	const esquina = (await page.locator('.esquina').boundingBox())!;
	const lado = (await casilla(0, 0).boundingBox())!;
	await page.mouse.move(esquina.x + 5, esquina.y + 5);
	await page.mouse.down();
	await page.mouse.move(esquina.x + lado.width * 1.1, esquina.y + lado.height * 1.1, { steps: 4 });
	await page.mouse.up();
	await expect(page.getByLabel('Filas')).toHaveValue('3');
	await expect(page.getByLabel('Columnas')).toHaveValue('3');

	// Con las flechas se pasa de casilla.
	await casilla(0, 0).fill('5');
	await casilla(0, 0).press('ArrowRight');
	await expect(casilla(0, 1)).toBeFocused();
	await casilla(0, 1).press('ArrowDown');
	await expect(casilla(1, 1)).toBeFocused();

	// En una simétrica, lo de un lado sale en el otro.
	await page.getByRole('button', { name: 'Simétrica' }).click();
	await casilla(0, 2).fill('7');
	await expect(casilla(2, 0)).toHaveValue('7');
	await expect(escrito(page)).toHaveText('A = [[5, 0, 7], [0, 0, 0], [7, 0, 0]]');

	// Sin el portapapeles de verdad: Safari no deja que una prueba lo escriba.
	await casilla(0, 0).evaluate((donde) => {
		const clipboardData = new DataTransfer();
		clipboardData.setData('text/plain', '1,5\t2\n3\t4\n5\t6');
		donde.dispatchEvent(new ClipboardEvent('paste', { clipboardData, bubbles: true }));
	});
	await expect(escrito(page)).toHaveText('A = [[1.5, 2], [3, 4], [5, 6]]');

	// Por fórmula, los números los calcula Python.
	await page.getByRole('button', { name: 'Identidad' }).click();
	await page.getByLabel('Columnas').fill('3');
	await expect(escrito(page)).toHaveText('A = [[int(i == j) for j in range(3)] for i in range(3)]');
	await expect(page.getByRole('table', { name: 'Matriz de 3 por 3' })).toHaveText('100010001');
	await page.getByRole('button', { name: 'numpy' }).click();
	await expect(escrito(page)).toContainText('import numpy as np\n\nA = np.array([[int(');
	await page.getByRole('button', { name: 'Listas de Python' }).click();
	await terminar(page);
	// El bloque vacío que había se aprovecha.
	await expect(codigo(page, 1)).toContainText('A = [[int(i == j)');
	await expect(codigo(page, 2)).toBeFocused();

	await page.getByRole('button', { name: 'Editar A en la cuadrícula' }).click();
	await expect(page.getByLabel('Cada número')).toHaveValue('int(i == j)');
	await page.getByRole('button', { name: 'Cambiar algún número a mano' }).click();
	await casilla(2, 0).fill('k');
	await expect(page.getByText('«k» no es un número')).toBeVisible();
	await casilla(2, 0).fill('4');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('A = [[1, 0, 0], [0, 1, 0], [4, 0, 1]]');
	await expect(memoria(page)).toContainText('[[1, 0, 0], [0, 1, 0], [4, 0, 1]]');
});

test('una función: la corrige, la dibuja y le pone mandos', async ({ page }) => {
	await abrir(page, ['# mi nota\nz = 1']);
	await codigo(page, 1).click();
	await crear(page, 'Función');
	const formula = page.getByLabel('La fórmula');
	const curva = formulario(page).getByRole('img');
	await expect(curva).toHaveAccessibleName('Gráfica de f, entre -5 y 5: va de -3 a 22');

	await formula.fill('a*x^2 + 2x');
	await expect(formulario(page)).toContainText('En Python la potencia se escribe con **.');
	await page.getByRole('button', { name: 'Cambiar por a*x**2 + 2*x' }).click();
	await page.getByLabel('Mando de a').fill('3');
	await expect(escrito(page)).toHaveText('a = 3\n\ndef f(x):\n    return a*x**2 + 2*x');
	await expect(curva).toHaveAccessibleName(/va de -0,333 a 85$/);

	await formula.fill('');
	await page.getByRole('button', { name: 'Raíz cuadrada' }).click();
	await page.keyboard.type('x');
	await expect(formula).toHaveValue('sqrt(x)');
	await expect(escrito(page)).toHaveText('from math import sqrt\n\ndef f(x):\n    return sqrt(x)');
	await formula.fill('sqrt(-1 - x**2)');
	await expect(formulario(page)).toContainText('f no da ningún número entre -5 y 5.');
	await formula.fill('noexiste(x)');
	await expect(formulario(page)).toContainText('noexiste no está definida');
	await expect(page.getByRole('button', { name: 'Añadir al cuaderno' })).toBeDisabled();

	await formula.fill('b*x');
	await page.getByRole('button', { name: 'A trozos' }).click();
	await page.getByLabel('vale').nth(1).fill('x**2');
	await terminar(page);
	const PRIMERA = 'b = 1def f(x):    if x < 0:        return b*x    else:        return x**2';
	await expect(codigo(page, 2)).toHaveText(PRIMERA);

	// Al editarla cambia solo ella: lo que hay alrededor se queda.
	await codigo(page, 2).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.press('Enter');
	await page.keyboard.press('ControlOrMeta+Backspace'); // sin la sangría
	await page.keyboard.type('f(3)');
	await page.getByRole('button', { name: 'Editar f con su curva' }).click();
	await expect(page.getByLabel('Valor de b')).toHaveValue('1');
	await page.getByLabel('Valor de b').fill('-2.5');
	await terminar(page);
	await expect(codigo(page, 2)).toHaveText(`${PRIMERA.replace('b = 1', 'b = -2.5')}f(3)`);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('9');
	await expect(codigo(page, 1)).toHaveText('# mi notaz = 1');
});

test('una lista: a mano, pegada y por fórmula', async ({ page }) => {
	await abrir(page, ['']);
	await crear(page, 'Lista');
	await expect(escrito(page)).toHaveText('datos = [n**2 for n in range(1, 11)]');
	await page.getByRole('button', { name: 'Solo los primos' }).click();
	await page.getByLabel('hasta').fill('20');
	await expect(formulario(page)).toContainText('8 números: 2, 3, 5, 7, 11, 13, 17, 19');
	await page.getByRole('button', { name: 'Seguidos' }).click();
	await page.getByRole('spinbutton', { name: /^de/ }).fill('5');
	await expect(escrito(page)).toHaveText('datos = list(range(1, 21, 5))');
	await page.getByRole('spinbutton', { name: /^de/ }).fill('-1');
	await expect(formulario(page)).toContainText('no se llega de 1 a 20');
	await page.getByRole('button', { name: 'A mano', exact: true }).click();
	await page.getByLabel('Los números').fill('4 8,5 -1');
	await expect(escrito(page)).toHaveText('datos = [4, 8.5, -1]');
	await page.getByLabel('Los números').fill('"a, b", "c"');
	await expect(escrito(page)).toHaveText('datos = ["a, b", "c"]');
	await page.getByLabel('Los números').fill('4, 8, 1');
	await page.getByLabel('Nombre').fill('mcd');
	await expect(formulario(page)).toContainText('mcd es un algoritmo que ya está cargado');
	await page.getByLabel('Nombre').fill('v');
	await terminar(page);
	await expect(codigo(page, 1)).toHaveText('v = [4, 8, 1]');
	await accion(page, 1, 'Editar v en su formulario');
	await expect(page.getByLabel('Los números')).toHaveValue('4, 8, 1');
	await page.getByRole('button', { name: 'Cerrar' }).click();
	await expect(formulario(page)).toHaveCount(0);
});

test('todo lo que se ofrece hacer con la memoria funciona', async ({ page }) => {
	test.slow(); // el determinante y la inversa descargan sympy
	const DATOS = 'A = [[2, 1], [1, 1]]\nB = [[0, 1], [1, 0]]\nv = [4, 8, 1]\nn = 12';
	await abrir(page, [`${DATOS}\ndef f(x):\n    return x**2 - 3`]);
	await ejecutar(page, 1);
	const elegir = (nombre: string) =>
		memoria(page).getByRole('button', { name: new RegExp(`^${nombre} (list|int|function)`) });
	const esperado: Record<string, Record<string, string>> = {
		A: {
			Trasponer: '[[2, 1], [1, 1]]',
			'Multiplicar por B': '[[1, 2], [1, 1]]',
			'Sumar con B': '[[2, 2], [2, 1]]',
			'Aplicarla a un vector': '[3, 2]',
			Determinante: '1',
			Inversa: '[[1, -1], [-1, 2]]'
		},
		v: {
			Ordenar: '[1, 4, 8]',
			'Dónde está el mayor': '1',
			'Dónde aparece 4': '[0]',
			'Sumas acumuladas': '[0, 4, 12, 13]',
			'El mejor tramo': '13',
			'Cuántos, mínimo': '(3, 1, 8, 4.333333333333333)'
		},
		n: {
			'Factores primos': '[2, 2, 3]',
			'Si es primo': 'False',
			Divisores: '[1, 2, 3, 4, 6, 12]',
			'En base 2': "'1100'"
		},
		f: {
			'Su valor': '1',
			'Tabla de valores': '(10, 97)]',
			'Dónde vale cero': '[(-1.8, -1.7), (1.7, 1.8)]',
			Pendiente: '3.99999',
			Área: '-3.3'
		}
	};
	let lugar = 1;
	for (const [nombre, acciones] of Object.entries(esperado)) {
		await elegir(nombre).click();
		for (const [accion, valor] of Object.entries(acciones)) {
			await memoria(page)
				.getByRole('button', { name: new RegExp(`^${accion}`) })
				.click();
			await expect(bloque(page, ++lugar).locator('.valor'), accion).toContainText(valor, {
				timeout: 60_000
			});
		}
	}
	await expect(page.getByText('Python dice')).toHaveCount(0);
});

test('los trozos de Python funcionan tal como salen', async ({ page }) => {
	await abrir(page, ['']);
	const salen = ['26', '5 25', '100\n50\n25', 'es impar'];
	const trozos = ['Función con pasos', 'Repetir para cada uno', 'Repetir mientras', 'Decidir'];
	for (const [i, trozo] of trozos.entries()) {
		await crear(page, trozo);
		await ejecutar(page, i + 2);
		await expect(bloque(page, i + 2).locator('.debajo')).toContainText(salen[i]!);
	}
});

test('una gráfica: elige qué, avisa de los huecos y la dibuja', async ({ page }) => {
	test.slow(); // descarga matplotlib
	await abrir(page, ['']);
	await crear(page, 'Gráfica');
	await expect(formulario(page)).toContainText('no hay ninguna todavía');
	await page.getByRole('button', { name: 'Crear una función' }).click();
	await page.getByLabel('La fórmula').fill('1/x');
	await terminar(page);
	await memoria(page).getByRole('button', { name: 'Dibujar', exact: true }).click();
	await expect(formulario(page)).toContainText('f no da ningún número en 0. Cambia el intervalo.');
	await page.getByRole('button', { name: /^Dibujar de/ }).click();
	await expect(escrito(page)).toContainText('plt.plot(xs, [f(x) for x in xs])');
	await page.getByLabel('Título').fill('Una hipérbola');
	await terminar(page);
	await expect(bloque(page, 2).locator('.salida').getByRole('img')).toBeVisible({
		timeout: 90_000
	});
});

test('los formularios son accesibles', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['v = [3, 1, 2]']);
	await ejecutar(page, 1);
	await memoria(page)
		.getByRole('button', { name: /^v list/ })
		.click();
	for (const que of ['Matriz', 'Función', 'Lista', 'Gráfica']) {
		await crear(page, que);
		if (que === 'Función') {
			await page.getByLabel('La fórmula').fill('a*x + 2x');
			await page.getByRole('button', { name: /^Cambiar por/ }).click();
			await page.getByRole('button', { name: 'A trozos' }).click();
		}
		await expect(formulario(page).getByRole('img').first()).toBeVisible();
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [que, colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	}
});

test('en un teléfono se crea una función y se dibuja @telefono', async ({ page, isMobile }) => {
	test.skip(!isMobile);
	await abrir(page, ['']);
	await crear(page, 'Función');
	await page.getByLabel('La fórmula').fill('x**3');
	await expect(formulario(page).getByRole('img')).toHaveAccessibleName(/va de -125 a 125$/);
	// El botón está a la vista sin tener que bajar.
	await expect(page.getByRole('button', { name: 'Añadir al cuaderno' })).toBeInViewport();
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(codigo(page, 1)).toContainText('return x**3');
	await page.getByRole('navigation', { name: 'Zonas' }).getByText('Memoria').click();
	await memoria(page)
		.getByRole('button', { name: /^Su valor en un punto/ })
		.click();
	await expect(bloque(page, 2).locator('.valor')).toHaveText('8');
});
