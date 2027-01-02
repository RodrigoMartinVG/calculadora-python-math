import { expect, test, type Page } from '@playwright/test';
import { AREAS, deArea, type Area } from '../src/lib/calculadora/calcular.ts';
import { buscarEn, type Buscable } from '../src/lib/consulta/buscar.ts';
import { casi, raiz } from '../src/lib/consulta/palabras.ts';
import { OPERACIONES } from '../src/lib/crear/operaciones.ts';
import { abrir, bloque, ejecutar, memoria } from './cuaderno.ts';

/** Lo que alguien escribiría, y lo que tiene que salir entre los tres primeros de Consulta. */
const CORRIENTES: [busca: string, sale: string][] = [
	['invertir una matriz', 'Calcular el determinante y la inversa'],
	['raíces de un polinomio', 'Encontrar las raíces de un polinomio'],
	['tabla de verdad', 'Hacer una tabla de verdad'],
	['cómo hacer una tabla de verdad', 'Hacer una tabla de verdad'],
	['binomial', 'Calcular una probabilidad binomial'],
	['módulo de un complejo', 'Hacer cuentas con números complejos'],
	['números complejos', 'Hacer cuentas con números complejos'],
	['tipos', 'Saber de qué tipo es algo'],
	['límite', 'Calcular un límite'],
	['leer un error', 'Leer un mensaje de error'],
	['variable global', 'Qué se ve dentro y fuera de una función'],
	['variables locales', 'Qué se ve dentro y fuera de una función'],
	['dataclass', 'Crear una clase que solo guarda datos'],
	['javascript', 'Lo que ya sabes, escrito en Python'],
	['vengo de java', 'Lo que ya sabes, escrito en Python'],
	['inverso módulo', 'Inverso modular'],
	['derivadas', 'Derivar una fórmula'],
	['integral', 'Integrar una fórmula'],
	['ruta más corta', 'Encontrar el camino más corto'],
	['recta de regresión', 'Regresión lineal'],
	['autovalores', 'Calcular los autovalores y los autovectores'],
	['resolver una ecuación', 'Resolver un sistema de ecuaciones'],
	['números primos', 'Divisores y primos'],
	['cómo leer un csv', 'Leer una tabla de un archivo CSV'],
	['desviación típica', 'stdev(datos)'],
	['cifrar un mensaje', 'cifrar'],
	['ordenar por un criterio', 'Ordenar por un criterio'],
	['contar palabras', 'Contar las palabras de un texto'],
	['for', 'for y range'],
	['raíz', 'raiz'],
	// Lo que se echó en falta al usar la web a fondo.
	['histograma', 'Ver cómo se reparten los datos: un histograma'],
	['convertir texto a número', 'Pasar un texto a número'],
	['invertir un texto', 'Dar la vuelta a un texto o a una lista'],
	['quitar espacios', 'Quitar los espacios de los lados de un texto'],
	['valor absoluto', 'Quitar el signo: el valor absoluto'],
	['recursividad', 'Escribir una función recursiva'],
	['complejidad', 'Comparar dos métodos cuando los datos crecen'],
	['ordenar de mayor a menor', 'Ordenar de menor a mayor, o de mayor a menor'],
	['porcentaje', 'Calcular un porcentaje'],
	['pip install', 'Instalar o traer una librería: pip'],
	['input', 'Pedir un dato a quien usa el programa: input'],
	['pedir datos al usuario', 'Pedir un dato a quien usa el programa: input'],
	['sangría', 'Leer un mensaje de error'],
	['average', 'mean(datos)'],
	['dictionary', 'Apuntar cosas por su nombre: un diccionario'],
	['binary search', 'Búsqueda binaria'],
	['derivative', 'Derivada numérica'],
	['eigenvalues', 'Calcular los autovalores y los autovectores'],
	['concatenar', 'Juntar texto y números'],
	['[::-1]', 'Dar la vuelta a un texto o a una lista'],
	['->', 'Explicar qué hace una función'],
	// Con una letra de menos, o dos cambiadas.
	['derivda', 'Derivar una fórmula'],
	['matrzi inversa', 'Calcular el determinante y la inversa'],
	// Por su nombre, lo primero.
	['mcd', 'mcd'],
	['numpy', 'numpy'],
	['%', '%'],
	['[::-1]', 'lista[::-1]']
];

test('las búsquedas corrientes encuentran lo suyo', async ({ request }) => {
	const { indice, fichas, tour } = await (await request.get('buscar.json')).json();
	const todo: Buscable[] = [
		...fichas.map(({ titulo, de }: Record<string, string>) => ({
			texto: titulo!,
			que: 'Ficha',
			de: de!,
			claves: ''
		})),
		...indice,
		...tour.map(({ titulo, idea }: Record<string, string>) => ({
			texto: titulo!,
			que: 'Tour',
			de: idea!,
			claves: 'tour de python'
		}))
	];
	for (const [busca, sale] of CORRIENTES) {
		const { hallado, justo } = buscarEn(todo, busca);
		const primeros = hallado.slice(0, 3).map(({ texto }) => texto);
		expect(primeros, busca).toContain(sale);
		expect(justo, busca).toBe(true);
	}
	for (const nombre of ['mcd', 'numpy', '%'])
		expect(buscarEn(todo, nombre).hallado[0]!.texto).toBe(nombre);
	// Una parte: lo dice, y enseña lo que más se acerca. Nada de nada: no se inventa.
	const parte = buscarEn(todo, 'matriz ornitorrinco');
	expect([parte.justo, parte.hallado.length > 5]).toEqual([false, true]);
	expect(buscarEn(todo, 'ornitorrinco').hallado).toEqual([]);
	expect(buscarEn(todo, '  ').hallado).toEqual([]);
});

/** Lo que alguien querría calcular, y la operación de la Calculadora a la que tiene que llevar. */
const PARA_CALCULAR: [busca: string, lleva: string][] = [
	['resolver una ecuación', 'ecuaciones/resolver'],
	['ecuación de segundo grado', 'ecuaciones/resolver'],
	['despejar', 'ecuaciones/resolver'],
	['inecuación', 'ecuaciones/resolver'],
	['sistema de ecuaciones', 'ecuaciones/juntas'],
	['sistema con matrices', 'matrices/sistema'],
	['raíces de un polinomio', 'formulas/ceros'],
	['factorizar un polinomio', 'formulas/factorizar'],
	['factorizar un número', 'numeros/factores'],
	['factores primos', 'numeros/factores'],
	['divisores', 'numeros/divisores'],
	['es primo', 'numeros/primo'],
	['binario', 'numeros/base'],
	['máximo común divisor', 'numeros/mcd'],
	['mcm', 'numeros/mcd'],
	['combinaciones', 'numeros/elegir'],
	['número complejo', 'numeros/complejo'],
	['inverso modular', 'numeros/inverso'],
	['producto vectorial', 'matrices/vectorial'],
	['ángulo entre vectores', 'matrices/angulo'],
	['norma de un vector', 'matrices/norma'],
	['ecuación diferencial', 'ecuaciones/resolver'],
	['derivada implícita', 'ecuaciones/implicita'],
	['productorio', 'formulas/multiplicar'],
	['teorema chino', 'numeros/chino']
];

test('lo que se quiere calcular lleva a su operación', () => {
	const todas: (Buscable & { id: string })[] = (Object.keys(AREAS) as Area[]).flatMap((area) =>
		deArea(area).flatMap(({ id, busca }) =>
			busca
				? [
						{
							id: `${area}/${id}`,
							texto: busca[0],
							que: 'Calculadora',
							de: '',
							claves: busca[1] ?? ''
						}
					]
				: []
		)
	);
	const textos = todas.map(({ texto }) => texto);
	expect(textos, 'con el mismo nombre solo saldría una').toEqual([...new Set(textos)]);
	for (const [busca, lleva] of PARA_CALCULAR)
		expect(buscarEn(todas, busca).hallado[0]?.id, busca).toBe(lleva);
});

test('las formas de una palabra son la misma', () => {
	for (const [una, ...otras] of [
		['derivar', 'derivada', 'derivadas', 'derivacion'],
		['matriz', 'matrices'],
		['raiz', 'raices'],
		['red', 'redes'],
		['tipo', 'tipos'],
		['clase', 'clases'],
		['integrar', 'integral', 'integrales'],
		['complejo', 'complejos']
	])
		for (const otra of otras) expect(raiz(otra), `${una} y ${otra}`).toBe(raiz(una!));
	expect(raiz('media')).not.toBe(raiz('medir'));
	expect(['matrz', 'matrizz', 'matris', 'matrzi'].map((mal) => casi(mal, 'matriz'))).toEqual(
		Array(4).fill(true)
	);
	expect([casi('matriz', 'motril'), casi('mar', 'matriz')]).toEqual([false, false]);
});

const buscar = async (page: Page, texto: string) => {
	await page.getByRole('button', { name: /^Buscar/ }).click();
	await page.getByRole('combobox', { name: 'Buscar' }).fill(texto);
};

test('lo que se busca para hacerlo lleva a hacerlo @telefono', async ({ page }) => {
	await page.goto('');
	await buscar(page, 'forma de jordan');
	await page.getByRole('option').first().click();
	// Estaba en «Más»: se abre, y se ve señalado.
	const jordan = page
		.getByRole('region', { name: 'A', exact: true })
		.getByRole('button', { name: 'Forma de Jordan' });
	await expect(jordan).toBeInViewport();
	await expect(jordan).toBeFocused();
	// Y otra vez, después de irse a otro sitio de la página.
	await page.evaluate(() => scrollTo(0, 0));
	await buscar(page, 'forma de jordan');
	await page.getByRole('option').filter({ hasText: 'Calculadora' }).first().click();
	await expect(jordan).toBeInViewport();
	await expect(jordan).toBeFocused();

	// En el laboratorio, lo mismo se hace con lo que hay en él.
	await page.goto('laboratorio');
	await buscar(page, 'invertir una matriz');
	const primera = page.getByRole('option').first();
	await expect(primera).toContainText('Invertir una matriz');
	await expect(primera).toContainText('Laboratorio');
	await primera.click();

	// No hay ninguna matriz: se crea, y queda señalado lo que se quería hacer.
	await expect(page.getByText('Después, en la memoria, pulsa «Inversa».')).toBeVisible();
	await page.getByLabel('Fila 0, columna 0').fill('2');
	await page.getByLabel('Fila 1, columna 1').fill('4');
	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	const inversa = memoria(page).getByRole('button', { name: /^Inversa/ });
	await expect(inversa).toBeInViewport();
	await expect(inversa).toHaveClass(/pedida/);

	// Ya hay una: va directo a ella.
	await buscar(page, 'determinante de una matriz');
	await page.getByRole('option').first().click();
	await expect(page.getByRole('button', { name: 'Añadir al cuaderno' })).toHaveCount(0);
	await expect(memoria(page).getByRole('button', { name: /^Determinante/ })).toHaveClass(/pedida/);
	await expect(inversa).not.toHaveClass(/pedida/);
});

test('una búsqueda sin suerte propone otras @telefono', async ({ page }) => {
	await page.goto('aprender');
	await buscar(page, 'ornitorrinco');
	const ventana = page.getByRole('dialog');
	await expect(ventana).toContainText('No hay nada con «ornitorrinco»');
	await ventana.getByRole('button', { name: 'raíces de un polinomio' }).click();
	await expect(page.getByRole('combobox', { name: 'Buscar' })).toBeFocused();
	await expect(page.getByRole('option').first()).toContainText('Raíces de un polinomio');
	await page.getByRole('combobox', { name: 'Buscar' }).fill('matriz ornitorrinco');
	await expect(ventana).toContainText('Esto es lo que más se parece');
	await expect(page.getByRole('option').first()).toContainText('matriz');
	await page.getByRole('combobox', { name: 'Buscar' }).fill('');
	await ventana.getByRole('link', { name: 'mira los temas' }).click();
	await expect(page).toHaveURL(/consulta\/?$/);
	await expect(ventana).toHaveCount(0);
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('todo lo que promete el laboratorio existe', async ({ page }) => {
	await abrir(page, [
		'A = [[2, 1], [1, 3]]\nv = [3, 1, 2]\ndef f(x):\n    return x**2 - 3',
		'# Polinomio: x**2 - 3*x + 2\np = [1, -3, 2]',
		'# Ecuaciones, con x, y:\n# 2x + y = 5\n# x + 3y = 10\nM = [[2, 1], [1, 3]]\nb = [5, 10]',
		'ventas = [{"día": "lunes", "kilos": 3}, {"día": "martes", "kilos": 5}]\nred = {"A": ["B"], "B": ["A", "C"], "C": ["B"]}'
	]);
	for (const i of [1, 2, 3, 4]) await ejecutar(page, i);
	await expect(bloque(page, 4).locator('.orden')).toContainText('[4]');
	for (const { texto, accion } of OPERACIONES) {
		await buscar(page, texto);
		await expect(page.getByRole('option').first(), texto).toContainText(texto);
		await page.keyboard.press('Enter');
		const formulario = page.getByRole('button', { name: 'Añadir al cuaderno' });
		if (accion) await expect(memoria(page).locator('.pedida').first(), texto).toContainText(accion);
		else {
			await expect(formulario, texto).toBeVisible();
			await page.getByRole('button', { name: 'Cerrar', exact: true }).click();
		}
		await expect(formulario).toHaveCount(0);
	}
});
