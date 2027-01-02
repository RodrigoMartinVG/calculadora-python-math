import { globSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const FICHAS = {
	euclides: ['mcd(48, 18) = 6', 'en 3 vueltas'],
	'multiplicacion-campesina': ['multiplicar(13, 24) = 312', 'en 4 vueltas'],
	'potencia-rapida': ['potencia(3, 13) = 1594323', 'en 4 vueltas'],
	'primalidad-por-tanteo': ['es_primo(91) = False', 'en 6 vueltas'],
	'raiz-cuadrada-entera': ['raiz(30) = 5', 'en 5 vueltas'],
	'factorizacion-por-tanteo': ['factorizar(140) = [2, 2, 5, 7]', 'en 6 vueltas'],
	'divisores-y-numeros-perfectos': ['divisores(28) = [1, 2, 4, 7, 14, 28]', 'en 28 vueltas'],
	'criba-de-eratostenes': [
		'criba(30) = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29]',
		'en 29 vueltas, más 24 del bucle de dentro'
	],
	'cambio-de-base-numerica': ["a_base(26, 2) = '11010'", 'en 5 vueltas'],
	'regla-de-horner': ['evaluar([2, -5, 4, -1], 3) = 20', 'en 4 vueltas'],
	'triangulo-de-pascal': [
		'pascal(5) = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1], [1, 4, 6, 4, 1]]',
		'en 5 vueltas, más 6 del bucle de dentro'
	],
	vectores: ['producto_escalar([4, 2], [1, 3]) = 10', 'en 2 vueltas'],
	'suma-transpuesta-y-traza': [
		'transpuesta([[1, 2, 3], [4, 5, 6]]) = [[1, 4], [2, 5], [3, 6]]',
		'en 3 vueltas, más 6 del bucle de dentro'
	],
	'producto-de-matrices': [
		'producto([[2, 1], [1, 3]], [[3, 4], [5, 2]]) = [[11, 10], [18, 10]]',
		'en 2 vueltas, más 4 del bucle de dentro'
	],
	'busqueda-lineal-y-maximo': ['buscar_maximo([6, 3, 5, 9, 7, 9]) = 3', 'en 5 vueltas'],
	'busqueda-binaria': ['buscar_ordenada(lista, x) = 10', 'en 4 vueltas'],
	'orden-por-insercion': [
		'insercion([5, 2, 4, 6, 1, 3]) = [1, 2, 3, 4, 5, 6]',
		'en 5 vueltas, más 9 del bucle de dentro'
	],
	'sumas-acumuladas': ['acumular([4, 2, 7, 1, 3]) = [0, 4, 6, 13, 14, 17]', 'en 5 vueltas'],
	'raiz-por-el-metodo-de-heron': ['heron(20, 10) = 4.472135954999956', 'en 5 vueltas'],
	'punto-flotante-por-dentro': ["cifras_binarias(1, 10, 12) = '000110011001'", 'en 12 vueltas'],
	biseccion: [
		'biseccion(lambda hora: 4 - 0.02 * hora**3, 0, 8) = 5.848035476432415',
		'en 37 vueltas'
	],
	'derivada-numerica': ['derivada(lambda t: 0.2 * t**3, 2, 1) = 2.6', ''],
	'metodo-de-newton': [
		'newton(lambda t: 100 - 20 * t + 0.8 * t**2, 0) = 6.909830056250052',
		'en 6 vueltas'
	],
	'punto-medio-y-trapecio': ['trapecio(lambda t: 0.6 * t**2, 0, 4, 4) = 13.2', 'en 4 vueltas'],
	'regla-de-simpson': [
		'simpson(lambda x: 3.14 * (3 - 0.04 * x**2)**2, -5, 5, 4) = 226.3416666666667',
		'en 3 vueltas'
	],
	'factorial-y-conteo': ['factorial(4) = 24', 'en 5 llamadas'],
	'torres-de-hanoi': [
		"hanoi(3, 'A', 'C', 'B') = ['AC', 'AB', 'CB', 'AC', 'BA', 'BC', 'AC']",
		'en 15 llamadas'
	],
	'generar-permutaciones': [
		'permutaciones([1, 2, 3]) = [[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]',
		'en 10 llamadas'
	],
	'generar-subconjuntos': [
		'subconjuntos([1, 2, 5]) = [[], [5], [2], [2, 5], [1], [1, 5], [1, 2], [1, 2, 5]]',
		'en 4 llamadas'
	],
	'determinante-por-filas': [
		'determinante([[2, 1, 1], [1, 3, 2], [1, 0, 4]]) = 19',
		'en 10 llamadas'
	],
	mergesort: ['mergesort([6, 2, 7, 9, 3, 4, 1, 5]) = [1, 2, 3, 4, 5, 6, 7, 9]', 'en 15 llamadas'],
	fibonacci: ['fibonacci(6, {}) = 8', 'en 11 llamadas'],
	'particiones-de-un-entero': ['particiones(5, 5, {}) = 7', 'en 31 llamadas'],
	'cambio-de-monedas': ['monedas(6, [1, 3, 4]) = 2', 'en 6 vueltas, más 18 del bucle de dentro'],
	'subsecuencia-comun': [
		"subsecuencia('ABCD', 'BXDA') = 'BD'",
		'en 4 vueltas, más 16 del bucle de dentro'
	],
	'distancia-de-edicion': ["distancia('cero', 'perro') = 2", 'en 30 llamadas'],
	'fracciones-exactas': ['Fraccion(1, 3) + Fraccion(1, 6) = 1/2', ''],
	'suma-y-producto-de-polinomios': [
		'Polinomio([1, 2]) * Polinomio([1, 3]) = Polinomio([1, 5, 6])',
		'en 2 vueltas, más 4 del bucle de dentro'
	],
	'division-de-polinomios': [
		'dividir([1, 5, 6], [1, 2]) = ([1.0, 3.0], [0.0])',
		'en 2 vueltas, más 4 del bucle de dentro'
	],
	'operaciones-con-conjuntos': [
		'interseccion([12, 27, 5, 40, 33], [27, 3, 40, 19, 8]) = {27, 40}',
		'en 5 vueltas'
	],
	relaciones: [
		'clases(elementos, relacion) = [{23, 24, 27}, {31, 38}, {45}]',
		'en 6 vueltas, más 18 del bucle de dentro'
	],
	'determinante-por-eliminacion': [
		'determinante_rapido([[4, 2], [2, 3]]) = 8',
		'en 2 vueltas, más 1 del bucle de dentro'
	],
	'forma-escalonada-y-rango': [
		'escalonar([[1, 1, 2], [2, 2, 4], [1, 2, 1], [2, 3, 3]]) = ([[1, 0, 3], [0, 1, -1], [0, 0, 0], [0, 0, 0]], 2)',
		'en 3 vueltas, más 11 del bucle de dentro'
	],
	'sistemas-lineales': ['resolver([[2, 1], [1, 3]], [7, 11]) = [2, 3]', 'en 2 vueltas'],
	'inversa-por-gauss-jordan': ['inversa([[2, 1], [1, 1]]) = [[1, -1], [-1, 2]]', ''],
	'potencia-de-matrices': [
		'potencia_matriz([[8, 3], [2, 7]], 6) = [[606250, 590625], [393750, 409375]]',
		'en 3 vueltas'
	],
	'cifrado-cesar-y-vigenere': ["cesar('VOY YA', 3) = 'YRB BD'", 'en 6 vueltas'],
	'euclides-extendido': ['euclides_extendido(7, 5) = (1, -2, 3)', 'en 3 vueltas'],
	'inverso-modular': ['inverso(7, 26) = 15', ''],
	'potencia-modular': ['potencia_modular(8, 13, 23) = 18', 'en 4 vueltas'],
	'teorema-chino-del-resto': ['desde_restos([2, 3, 2], [3, 5, 7]) = 23', 'en 3 vueltas'],
	'generador-pseudoaleatorio': ['azar(7, 6, 5, 3, 16) = [6, 1, 8, 11, 10, 5]', 'en 6 vueltas'],
	'miller-rabin': ['es_primo_probable(561) = False', 'en 1 vuelta'],
	rsa: ['crear_claves(3, 11) = ((33, 3), (33, 7))', 'en 0 vueltas'],
	pila: ["equilibrados('[(2+3)*4]') = True", 'en 9 vueltas'],
	cola: ["quien_queda(['Ana', 'Leo', 'Eva', 'Hugo', 'Iris'], 3) = 'Hugo'", 'en 5 vueltas'],
	'lista-enlazada': [
		'ordenar_enlazando([12, 9, 17, 10, 15]) = [9, 10, 12, 15, 17]',
		'en 5 vueltas'
	],
	'tabla-hash': [
		"contar(['sol', 'mar', 'pan', 'sol', 'luz', 'mar'], 5) = [['mar', 2], ['luz', 1], ['sol', 2], ['pan', 1]]",
		'en 6 vueltas'
	],
	'arbol-de-busqueda': [
		'ordenar_con_arbol([8, 3, 10, 1, 6, 14]) = [1, 3, 6, 8, 10, 14]',
		'en 5 vueltas'
	],
	monticulo: ['los_menores([7, 4, 9, 2, 6, 3], 2) = [2, 3]', 'en 6 vueltas'],
	'ocho-reinas': ['reinas(4, []) = [1, 3, 0, 2]', 'en 9 llamadas'],
	'representar-un-grafo': [
		"grafo(conexiones) = {'Ana': ['Leo', 'Eva'], 'Leo': ['Ana', 'Luz'], 'Eva': ['Ana', 'Hugo'], 'Luz': ['Leo', 'Hugo'], 'Hugo': ['Eva', 'Luz', 'Nico'], 'Nico': ['Hugo']}",
		'en 6 vueltas'
	],
	'recorrido-en-anchura': [
		"distancias(grafo(conexiones), inicio) = {'Ana': 0, 'Leo': 1, 'Eva': 1, 'Luz': 2, 'Hugo': 2, 'Nico': 3}",
		'en 6 vueltas, más 12 del bucle de dentro'
	],
	'recorrido-en-profundidad': [
		"list(recorrer(grafo(conexiones), inicio)) = ['Entrada', 'Pozo', 'Sima', …] (6 elementos)",
		'en 13 vueltas, más 12 del bucle de dentro'
	],
	'componentes-conexas': [
		"componentes(grafo(conexiones)) = [{'Alba', 'Brea', 'Cima'}, {'Duna', 'Eras'}, {'Faro', 'Gozo', 'Hoz'}]",
		'en 8 vueltas'
	],
	dijkstra: [
		"dijkstra(mapa(carreteras), inicio) = {'Alba': 0, 'Cima': 3, 'Brea': 5, 'Duna': 9, 'Eras': 10, 'Faro': 15}",
		'en 15 vueltas, más 14 del bucle de dentro'
	],
	'evaluar-expresiones': [
		"calcular('2 + 3 * ( 7 - 4 )') = 11.0",
		'en 11 vueltas, más 3 del bucle de dentro'
	],
	'arboles-de-expresiones': [
		"leer_formula('2 * ( x + 3 ) + 1') = ( ( 2 * ( x + 3 ) ) + 1 )",
		'en 11 vueltas, más 3 del bucle de dentro'
	],
	'derivacion-simbolica': [
		`derivar(leer_formula('x * x + 3 * x'), "x") = ( ( ( 1 * x ) + ( x * 1 ) ) + ( ( 0 * x ) + ( 3 * 1 ) ) )`,
		'en 7 llamadas'
	],
	'simplificacion-de-expresiones': [
		"simplificar(leer_formula('1 * x + x * 1 + 0 * x + 3 * 1')) = ( ( x + x ) + 3 )",
		'en 15 llamadas'
	],
	'barajar-bien': ["barajar(['A', 'B', 'C', 'D'], 7) = ['D', 'B', 'A', 'C']", 'en 3 vueltas'],
	'quicksort-y-quickselect': [
		'quickselect([52, 47, 61, 39, 58, 44, 70, 49, 55], 2, 10) = 47',
		'en 4 vueltas'
	],
	'monte-carlo': ['estimar_pi(40, 1) = 3.0', 'en 40 vueltas'],
	'media-varianza-y-mediana': [
		'resumir([12, 13, 15, 16, 29]) = (17.0, 6.164414002968976, 15)',
		'en 5 vueltas'
	],
	'paseos-aleatorios': [
		'paseo(20, 9) = [0, 1, 2, 3, 2, 1, 0, 1, 2, 1, 2, 1, 2, 1, 2, 3, 2, 1, 0, -1, -2]',
		'en 20 vueltas'
	],
	'cadenas-de-markov': [
		"encadenar(sigue, estado, pasos, semilla) = ['el', 'gato', 'duerme', …] (13 elementos)",
		'en 12 vueltas'
	],
	'metodo-de-euler': [
		'euler(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5) = [90, 62.0, 45.2, 35.120000000000005, 29.072000000000003, 25.4432]',
		'en 5 vueltas'
	],
	'runge-kutta': [
		'runge_kutta(lambda t, y: -0.1 * (y - 20), 90, 0, 20, 5) = [90, 66.928, 51.4605312, 41.09114011648, 34.13950033408819, 29.479121023972723]',
		'en 5 vueltas'
	],
	'sistemas-de-ecuaciones-diferenciales': [
		'simular(f, estado, t0, t1, pasos) = 21 filas de 2',
		'en 20 vueltas'
	],
	'mapa-logistico': [
		'logistico(2.8, 0.2, 20) = [0.2, 0.44799999999999995, 0.6924288, …] (21 elementos)',
		'en 20 vueltas'
	],
	'diagrama-de-bifurcacion': [
		'bifurcacion(2.8, 3.92, 15) = [(2.8, [0.6429]), (2.88, [0.6528]), (2.96, [0.6622]), …] (15 elementos)',
		'en 15 vueltas'
	],
	'mandelbrot-y-julia': ['se_escapa(0.4+0.4j, 30) = 9', 'en 10 vueltas'],
	'pivoteo-parcial': [
		'resolver_estable([[0.0001, 1], [1, 1]], [1, 2]) = [1.0001000100010002, 0.9998999899989999]',
		'en 2 vueltas, más 1 del bucle de dentro'
	],
	'gram-schmidt': [
		'ortogonalizar([[8, 6], [0, 5]]) = [[0.8, 0.6], [-0.6000000000000001, 0.8]]',
		'en 2 vueltas, más 1 del bucle de dentro'
	],
	'minimos-cuadrados': [
		'minimos_cuadrados([[1, 0], [0, 1], [1, 1]], [2.1, 3.2, 5.0]) = [2.0, 3.0999999999999996]',
		''
	],
	'regresion-lineal': [
		'ajustar_recta([1, 2, 3, 4, 5], [4, 5, 9, 10, 12]) = (1.6999999999999993, 2.1)',
		'en 5 vueltas'
	],
	'potencia-iterada': [
		'autovalor_dominante([[0, 4], [0.5, 1]], 12) = (1.9995898895250366, [0.8944009837513474, 0.44726600615810497])',
		'en 12 vueltas'
	],
	'transformada-de-fourier': [
		'dft([16, 3, 0, -3, -16, -3, 0, 3]) = [0j, (40.48528137423857+1.021405182655144e-14j), (-2.204364238465236e-15-3.552713678800501e-15j), …] (8 elementos)',
		'en 8 vueltas, más 64 del bucle de dentro'
	],
	'transformada-rapida': [
		'fft([16, 3, 0, -3, -16, -3, 0, 3]) = [0j, (40.48528137423857+8.881784197001252e-16j), 0j, …] (8 elementos)',
		'en 15 llamadas'
	],
	'subarreglo-maximo': ['mejor_tramo([2, -5, 4, -1, 3, -6, 5, -2]) = 6', 'en 8 vueltas'],
	'juego-de-la-vida': ['vida(tablero) = 5 filas de 5', 'en 5 vueltas, más 25 del bucle de dentro']
};

const bloque = (ficha: string, nombre: string) => {
	const [ruta = ''] = globSync(`fichas/etapa-*/*-${ficha}.md`);
	const md = readFileSync(ruta, 'utf8');
	return new RegExp(`\`\`\`${nombre}\\n([\\s\\S]*?)\\n\`\`\``).exec(md)?.[1] ?? '';
};

const editor = (page: Page) => page.getByRole('textbox', { name: 'Tu código' });
const comprobar = (page: Page) =>
	page.getByRole('button', { name: 'Comprobar', exact: true }).click();

/** Las casillas de la lista `tachado`, por su número. */
const casillas = (page: Page) => (n: number) =>
	page.locator('.rejilla').first().getByText(`${n}`, { exact: true });

/** Contraste, nombres y teclado, con los colores claros y con los oscuros. */
async function revisar(page: Page) {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
	}
}

/** Lo que se sale de su panel en cada tamaño de pantalla. */
async function fuera(page: Page) {
	const tamano = page.viewportSize()!;
	const salen: string[] = [];
	for (const width of [320, 700, 1000, 1280]) {
		await page.setViewportSize({ width, height: 800 });
		salen.push(
			...(await page.locator('.lienzo').evaluate(async (panel) => {
				// El dibujo se ajusta al panel después de que cambie la ventana, no a la vez.
				for (let vez = 0; vez < 4; vez++) await new Promise(requestAnimationFrame);
				// Y se mide donde se queda cada cosa, no por donde va pasando.
				for (const una of panel.getAnimations({ subtree: true }))
					if (una.effect?.getComputedTiming().endTime !== Infinity) una.finish();
				const borde = panel.getBoundingClientRect().right;
				return [...panel.querySelectorAll('*')]
					.filter((cosa) => cosa.getBoundingClientRect().right > borde)
					.filter((cosa) => !cosa.closest('.rueda, [clip-path]')) // lo recortado no se ve
					.map((cosa) => `${innerWidth}: ${cosa.outerHTML.slice(0, 80)}`);
			}))
		);
	}
	await page.setViewportSize(tamano);
	return salen;
}

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', ({ message }) => {
		// Al cambiar el tamaño, WebKit avisa de que termina en el fotograma siguiente. No es un fallo.
		if (!message.startsWith('ResizeObserver loop')) errores.push(message);
	});
});
test.afterEach(() => expect(errores).toEqual([]));

test('desde la portada se llega a todos los pasos y Python sigue encendido @telefono', async ({
	page
}) => {
	let motores = 0;
	page.on('worker', () => motores++);
	await page.goto('./');
	await page.getByRole('main').getByRole('link', { name: 'Aprender' }).click();
	await expect(page.locator('main ol > li')).toHaveCount(16);
	await page.getByRole('link', { name: 'Repetir y decidir' }).click();
	await expect(page.locator('main li')).toHaveCount(5);
	await page.getByRole('link', { name: 'Algoritmo de Euclides' }).click();
	const pasos = [
		'Predecir',
		'Ejecutar',
		'Entender',
		'Cambiar',
		'Llevar al límite',
		'Variantes',
		'En la práctica',
		'Resolver'
	];
	for (const paso of pasos) {
		await page.getByRole('link', { name: `${paso} →` }).click();
		await expect(page).toHaveTitle(`Algoritmo de Euclides · ${paso}`);
		const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(ancho, `${paso} se sale de la pantalla`).toBeLessThanOrEqual(0);
	}
	await page.getByRole('link', { name: 'Multiplicación campesina →' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Multiplicación campesina');
	await expect(page.getByRole('status')).toContainText('Python listo');
	expect(motores).toBe(1);
});

test('la portada dice qué es esto y lleva a donde quieras ir @telefono', async ({ page }) => {
	await page.goto('./');
	const principal = page.getByRole('main');
	await expect(principal.getByRole('heading', { level: 1 })).toHaveText(
		'Aprende a programar con los algoritmos de las matemáticas'
	);
	const puertas = {
		'Aprender a programar': 'Aprender',
		'Hacer una cuenta': 'Calculadora',
		'Escribir tus programas': 'Laboratorio',
		'Saber cómo se hace algo': 'Consulta'
	};
	for (const [quiero, sitio] of Object.entries(puertas)) {
		await principal.getByRole('link', { name: `${sitio} ${quiero}` }).click();
		await expect(page).toHaveURL(new RegExp(`/${sitio.toLowerCase()}/?$`));
		await page.goto('./');
	}
	// Mover la baldosa no mueve lo que hay debajo.
	const pieza = page.locator('.pieza', { has: page.getByRole('slider') });
	const alto = () => pieza.evaluate((caja) => (caja as HTMLElement).offsetHeight);
	const antes = await alto();
	for (const lado of ['17', '6', '3']) {
		await page.getByRole('slider').fill(lado);
		expect(await alto()).toBe(antes);
	}
	await principal.getByRole('link', { name: /^Herramientas/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toContainText('Transformar');
});

test('en la portada se prueban baldosas hasta dar con la que sirve @telefono', async ({ page }) => {
	await page.goto('./');
	const lado = page.getByRole('slider', { name: 'Lado de la baldosa' });
	await expect(page.getByText('Con 18 no sirve: sobran 12 a lo largo.')).toBeVisible();
	await lado.press('ArrowLeft');
	await expect(page.getByText('sobran 14 a lo largo y 1 a lo alto')).toBeVisible();
	await lado.fill('3');
	await expect(page.getByText('hay una más grande que también sirve')).toBeVisible();
	await lado.fill('6');
	await page.getByRole('link', { name: 'Ver el atajo' }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · A mano');
});

test('una dirección a medias se completa, y una que no existe dice a dónde ir', async ({
	page
}) => {
	await page.goto('fichas/euclides');
	await expect(page).toHaveTitle('Algoritmo de Euclides · A mano');
	await page.goto('fichas/no-existe');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página no existe');
	await page.getByRole('main').getByRole('link', { name: 'Aprender' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Aprender');
});

test('una etapa se presenta y contesta su pregunta', async ({ page }) => {
	await page.goto('aprender/1');
	await expect(page.getByText('hay siempre una forma torpe')).toBeVisible();
	const respuesta = page.getByText('Encontrando una razón para no avanzar de uno en uno');
	await expect(respuesta).toBeHidden();
	await page.getByText('Al terminar: ¿Cómo se resuelve').click();
	await expect(respuesta).toBeVisible();
});

test('el navegador usa el mismo Python que las pruebas', async ({ page }) => {
	const esperado = readFileSync('.python-version', 'utf8').trim();
	await page.goto('fichas/euclides/a-mano');
	const estado = page.getByRole('banner').getByRole('status');
	await expect(estado).toHaveAttribute('title', new RegExp(`^Python ${esperado}\\.`));
});

for (const [ficha, [resultado, vueltas]] of Object.entries(FICHAS)) {
	// Todo seguido y sin recargar, como quien la usa: Python se carga una sola vez.
	test(`${ficha}: se ve cada paso, la solución funciona y los límites son ciertos`, async ({
		page
	}) => {
		await page.goto(`fichas/${ficha}/ejecutar`);
		await expect(page.locator('.resultado')).toHaveText(`${resultado} ${vueltas}`);
		const paso = page.getByRole('slider', { name: 'Paso' });
		const dibujo = page.locator('.dibujo');
		const frase = page.locator('.frase');
		await expect(dibujo).toBeVisible();
		const ultimo = Number(await paso.getAttribute('max'));
		for (let i = 1; i <= ultimo; i++) {
			await paso.press('ArrowRight');
			await expect(page.getByText(`${i + 1} de ${ultimo + 1}`)).toBeVisible();
			await expect(frase).not.toContainText(/línea|undefined|null|NaN/);
			expect(await page.locator('.escena').innerHTML()).not.toMatch(/undefined|NaN|Infinity/);
			if (i === Math.min(5, ultimo)) {
				await revisar(page);
				expect(await fuera(page)).toEqual([]);
			}
		}
		// De una tabla grande o una red se dice cuánto tiene: entera está debajo del dibujo. Y lo que
		// entrega de uno en uno no devuelve nada.
		const da = resultado?.split(' = ')[1] ?? '';
		const filas = da.startsWith('[[')
			? `${da.split('], [').length} filas`
			: da.includes(': [')
				? `un diccionario con ${da.split(': [').length - 1} listas`
				: da;
		await expect
			.poll(async () => {
				const dicho = await frase.innerText();
				// El resultado de una lista larga va abreviado, y la frase la dice entera.
				const empieza = da.includes(', …') ? da.split(', …')[0] : `${da}.`;
				return [`Devuelve ${filas}`, `Devuelve ${empieza}`, 'Ha terminado.'].some((fin) =>
					dicho.includes(fin)
				);
			})
			.toBe(true);

		await page.getByRole('link', { name: 'Cambiar', exact: true }).click();
		await expect(editor(page)).toBeVisible();
		await comprobar(page);
		// Sin tocar nada no sale. En alguna, porque lo que se pide es demasiado para hacerlo así, y
		// en la de los candados, porque lo que está cerrado no son letras.
		await expect(page.locator('.veredicto')).toContainText(
			/Todavía no\.|falla\.|UnicodeDecodeError/
		);
		await editor(page).fill(bloque(ficha, 'solucion'));
		await comprobar(page);
		await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');

		await page.getByRole('link', { name: 'Llevar al límite', exact: true }).click();
		for (const linea of bloque(ficha, 'limite').split('\n')) {
			const [caso = ''] = linea.split(' | ');
			const [expresion = '', esperado = ''] = caso.split(/ = (?=[^=]*$)/);
			await page.getByRole('button', { name: `Ejecutar ${expresion}`, exact: true }).click();
			const salida = page.locator('li', { hasText: expresion }).locator('.resultado');
			// Lo que llegue antes: el tope de líneas, o el de tiempo si el ordenador va cargado.
			if (esperado === 'LIMITE')
				await expect(salida).toContainText(/Se detuvo después de|Tardaba demasiado y lo detuve/);
			else if (esperado.endsWith('Error')) await expect(salida).toContainText(esperado);
			else if (esperado === 'MEMORIA') await expect(salida).toContainText('No hay memoria');
			else await expect(salida.locator('code')).not.toBeEmpty();
		}
	});
}

test('predecir compara con lo que da Python', async ({ page }) => {
	await page.goto('fichas/euclides/predecir');
	await page.getByRole('button', { name: 'resto = a % b' }).click();
	await expect(page.getByText('Línea 3.')).toBeVisible();
	await page.getByRole('textbox').fill('3');
	await comprobar(page);
	// El primer fallo trae una pista para ese error, y el segundo, la respuesta.
	await expect(page.locator('.veredicto')).toHaveText('No es 3. Prueba otra vez.');
	await expect(page.getByText('Son 3 con 48 y 18')).toBeVisible();
	await expect(page.getByRole('textbox')).toBeFocused();
	await page.keyboard.type('5');
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Es 4. Tú dijiste 5.');
	await page.getByRole('textbox').fill('4');
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Sí, es 4.');
});

test('se avanza paso a paso con números propios @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/ejecutar');
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('20');
	await page.getByRole('textbox', { name: 'b', exact: true }).fill('8');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.locator('.resultado')).toHaveText('mcd(20, 8) = 4 en 2 vueltas');
	const filas = page.locator('tbody tr');
	await expect(filas).toHaveCount(0);
	await page.getByRole('button', { name: 'Siguiente' }).click();
	await expect(page.locator('.frase')).toContainText('¿Cuántos cuadrados de lado 8');
	await expect(filas).toHaveText([/^\s*1\s*20\s*8\s*$/]);
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(page.locator('.frase')).toHaveText(
		'Devuelve 4. La baldosa de 4 cubre todo el suelo: 5 a lo largo y 2 a lo alto. Fueron 2 vueltas, en lugar de 5 intentos.'
	);
	await expect(filas).toHaveCount(3);

	const a = page.getByRole('textbox', { name: 'a', exact: true });
	await a.fill('0,5');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByRole('alert')).toContainText('«0,5» no es un número');
	await a.fill('1.500');
	await a.press('Enter');
	await expect(page.getByText('escribe 1500')).toBeVisible();
	await expect(page.locator('.resultado')).toContainText('mcd(1.5');
});

test('avanza solo hasta el final, y avisa si no puede dibujar', async ({ page }) => {
	await page.goto('fichas/euclides/ejecutar');
	const probar = async (a: string, b: string) => {
		await page.getByRole('textbox', { name: 'a', exact: true }).fill(a);
		await page.getByRole('textbox', { name: 'b', exact: true }).fill(b);
		await page.getByRole('button', { name: 'Ejecutar' }).click();
	};
	await probar('7', '7');
	await expect(page.locator('.resultado')).toHaveText('mcd(7, 7) = 7 en 1 vuelta');
	await page.getByRole('button', { name: 'Avanzar solo' }).click();
	await expect(page.locator('.frase')).toContainText('¿Cuántos cuadrados'); // se detiene a preguntar
	await page.getByRole('button', { name: 'Avanzar solo' }).click();
	await expect(page.getByText('7 de 7')).toBeVisible();
	await expect(page.locator('.frase')).toHaveText(
		'Devuelve 7. El suelo es cuadrado, y una sola baldosa de 7 lo cubre.'
	);
	await expect(page.getByRole('button', { name: 'Avanzar solo' })).toBeVisible();

	await probar('2.5', '1');
	await expect(page.getByText('El dibujo sale con enteros positivos')).toBeVisible();
	await expect(page.locator('.frase')).toBeVisible();
});

test('explica los errores y se recupera de un bucle infinito', async ({ page }) => {
	await page.goto('fichas/euclides/cambiar');
	const probar = async (codigo: string, mensaje: string) => {
		await editor(page).fill(codigo);
		await comprobar(page);
		await expect(page.locator('.salida')).toContainText(mensaje);
	};
	await probar('def vueltas_mcd(a, b)\n    return a', 'Línea 1. Faltan los dos puntos');
	await probar('def vueltas_mcd(a, b):\n    if a = b:\n        return a', 'se escribe ==');
	await probar('def vueltas(a, b):\n    return a', 'No encuentro la función vueltas_mcd');
	await probar('def vueltas_mcd(a, b):\n    a = b', 'None ¿Falta el return?');
	// Falla solo cuando el bucle no da ninguna vuelta, y hay que decir en qué prueba.
	await probar(
		'def vueltas_mcd(a, b):\n    while b != 0:\n        v = 0\n        a, b = b, a % b\n    return v',
		'Con vueltas_mcd(5, 0) falla. Línea 5. Dentro de la función ese nombre todavía no tiene valor'
	);
	await probar(
		'def vueltas_mcd(a, b):\n    while b != 0:\n        a = a',
		'un bucle que nunca termina'
	);
	// Este crece sin parar: hay que apagar Python y volver a encenderlo.
	await probar(
		'def vueltas_mcd(a, b):\n    a = 3\n    while b != 0:\n        a = a * a',
		'Tardaba demasiado'
	);
	await probar(bloque('euclides', 'solucion'), 'Funciona en todos los casos.');
});

test('el código propio se guarda y se puede volver al inicial', async ({ page }) => {
	await page.goto('fichas/euclides/cambiar');
	await editor(page).fill('def vueltas_mcd(a, b):\n    return 7');
	await page.reload();
	await expect(editor(page)).toContainText('return 7');
	await page.getByRole('button', { name: 'Volver al código inicial' }).click();
	await expect(editor(page)).toContainText('while b != 0:');
	await page.reload();
	await expect(editor(page)).toContainText('while b != 0:');
});

test('lo que viene después de «Cambiar» aparece al resolverlo', async ({ page }) => {
	await page.goto('fichas/primalidad-por-tanteo/cambiar');
	const cierre = page.getByText('Acabas de escribir la pieza principal');
	await expect(editor(page)).toBeVisible();
	await expect(cierre).toHaveCount(0);
	await editor(page).fill(bloque('primalidad-por-tanteo', 'solucion'));
	await comprobar(page);
	await expect(cierre).toBeVisible();
});

test('el dibujo pregunta, contesta a cada respuesta y espera @telefono', async ({ page }) => {
	await page.goto('fichas/criba-de-eratostenes/ejecutar');
	const casilla = casillas(page);
	const frase = page.locator('.frase');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const hastaLaPregunta = async () => {
		do await page.getByRole('button', { name: 'Siguiente' }).click();
		while (!(await frase.textContent())?.includes('¿'));
	};
	await page.getByRole('textbox', { name: 'n', exact: true }).fill('12');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.locator('.resultado')).toContainText('criba(12)');

	await page.getByRole('button', { name: 'Avanzar solo' }).click();
	await expect(frase).toContainText('¿Cuál es el primer múltiplo de 2');
	await expect(page.getByRole('button', { name: 'Avanzar solo' })).toBeVisible();
	await casilla(3).click();
	await expect(page.locator('.replica')).toHaveText('El 3 no es múltiplo de 2.');
	await page.getByRole('button', { name: 'Ninguno' }).click();
	await expect(page.locator('.replica')).toHaveText('Todavía queda alguno sin tachar.');
	await casilla(4).click();
	await expect(frase).toHaveText('Eso es. El 4, que es 2 × 2. Desde ahí se tacha de 2 en 2.');
	await expect(casilla(6)).toBeDisabled(); // la pregunta ya está cerrada

	await hastaLaPregunta();
	await expect(frase).toContainText('¿Cuál es el primer múltiplo de 3');
	await page.getByRole('button', { name: 'No lo sé' }).click();
	await expect(frase).toContainText('El 9, que es 3 × 3.');

	await hastaLaPregunta();
	await expect(frase).toContainText('¿Cuál es el primer múltiplo de 5');
	await page.getByRole('button', { name: 'Ninguno' }).click();
	await expect(frase).toContainText('Eso es. 5 × 5 ya se pasa de 12');

	// Al volver atrás, lo contestado sigue ahí.
	await paso.press('Home');
	for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'Siguiente' }).click();
	await expect(frase).toHaveText('Eso es. El 4, que es 2 × 2. Desde ahí se tacha de 2 en 2.');
});

test('una pregunta con botones dibuja lo que se contesta @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/ejecutar');
	await page.getByRole('button', { name: 'Siguiente' }).click();
	const frase = page.locator('.frase');
	await expect(frase).toHaveText('¿Cuántos cuadrados de lado 18 caben a lo largo de 48?');
	await page.getByRole('button', { name: '4', exact: true }).click();
	await expect(page.locator('.replica')).toHaveText('4 × 18 = 72, que se pasa de 48.');
	await expect(page.locator('.intento')).toHaveCount(4);
	await expect(page.locator('.ahora')).toHaveCount(0); // la respuesta no se ve antes de tiempo
	await page.getByRole('button', { name: '2', exact: true }).click();
	await expect(frase).toHaveText('Eso es. 2 × 18 = 36. Hasta 48 sobran 12.');
	await expect(page.locator('.intento')).toHaveCount(0);
	await expect(page.locator('.ahora')).toHaveCount(2);
});

test('se compara el trabajo de dos métodos', async ({ page }) => {
	await page.goto('fichas/potencia-rapida/ejecutar');
	const metodos = page.locator('.escena li');
	await expect(metodos).toHaveText([/De uno en uno 12\s*$/, /al cuadrado 0\s*$/]);
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(metodos).toHaveText([/De uno en uno 12\s*$/, /al cuadrado 7\s*$/]);
	await page.getByRole('textbox', { name: 'exp' }).fill('1000');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(metodos.first()).toHaveText(/De uno en uno 999\s*$/);
});

test('el rectángulo de puntos se cambia a mano hasta avanzar', async ({ page }) => {
	await page.goto('fichas/primalidad-por-tanteo/ejecutar');
	await page.getByRole('textbox', { name: 'n', exact: true }).fill('12');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByText('es_primo(12) = False')).toBeVisible(); // al llegar, el mando vuelve a 1
	const alto = page.getByRole('slider', { name: 'Cambia el alto' });
	await alto.fill('4');
	const parejas = page.locator('.pareja');
	await expect(parejas).toHaveText(['1 × 12', '2 × 6', '3 × 4', '4 × 3']);
	await expect(page.locator('.repetida')).toHaveText(['4 × 3']);
	await page.getByRole('button', { name: 'Siguiente' }).click();
	await expect(alto).toHaveValue('1');
});

test('una matriz se contesta tocando la casilla de destino', async ({ page }) => {
	await page.goto('fichas/suma-transpuesta-y-traza/ejecutar');
	const frase = page.locator('.frase');
	await page.getByRole('button', { name: 'Avanzar solo' }).click();
	await expect(frase).toHaveText('El 4 está en la fila 1, columna 0. ¿A qué casilla va a parar?');
	await page.getByRole('button', { name: 'Fila 1, columna 0: vacía' }).click();
	await expect(page.locator('.replica')).toContainText('En la fila 1 de la nueva va la columna 1');
	await page.getByRole('button', { name: 'Fila 0, columna 1: vacía' }).click();
	await expect(frase).toContainText('Eso es. Estaba en la fila 1, columna 0');
});

test('un producto se contesta señalando una fila y una columna', async ({ page }) => {
	await page.goto('fichas/producto-de-matrices/ejecutar');
	const frase = page.locator('.frase');
	await page.getByRole('button', { name: 'Avanzar solo' }).click();
	await expect(frase).toContainText('forman la casilla (0, 1)');
	await page.getByRole('button', { name: '3, en la fila 1 de a' }).click();
	await expect(page.locator('.dicha')).toHaveCount(2); // falta elegir la columna
	await page.getByRole('button', { name: '2, en la columna 1 de b' }).click();
	await expect(page.locator('.replica')).toContainText('sale otra casilla: la (1, 1)');
	await page.getByRole('button', { name: '2, en la fila 0 de a' }).click();
	await expect(frase).toHaveText('Eso es. La fila 0, columna 1: 2 × 4 + 1 × 2 = 10.');
});

test('la flecha se mueve con el ratón y con el teclado @telefono', async ({ page }) => {
	await page.goto('fichas/vectores/ejecutar');
	const cuenta = page.locator('.resultado code');
	const punta = page.getByRole('button', { name: 'Punta de v' });
	await expect(cuenta).toHaveText('producto_escalar([4, 2], [1, 3]) = 10');
	await punta.focus();
	await page.keyboard.press('ArrowLeft');
	await expect(cuenta).toHaveText('producto_escalar([4, 2], [0, 3]) = 6');
	await page.keyboard.press('ArrowLeft');
	await expect(cuenta).toHaveText('producto_escalar([4, 2], [-1, 3]) = 2');
	await page.keyboard.press('ArrowDown');
	await expect(cuenta).toHaveText('producto_escalar([4, 2], [-1, 2]) = 0');
	await expect(page.getByText('Da 0: son perpendiculares')).toBeVisible();
	await expect(punta).toBeFocused();
	await expect(page.getByRole('textbox', { name: 'v' })).toHaveValue('[-1, 2]');

	await punta.hover(); // si la punta queda fuera de la pantalla, la página se desplaza: se mide después
	const plano = (await page.locator('.plano svg').boundingBox())!;
	await page.mouse.down();
	await page.mouse.move(plano.x + plano.width / 2, plano.y + (plano.height * 2.5) / 11, {
		steps: 4
	});
	await page.mouse.up();
	await expect(cuenta).toHaveText('producto_escalar([4, 2], [0, 3]) = 6');
});

test('en el juego de la vida se dibuja, se apuesta y se avanza @telefono', async ({ page }) => {
	await page.goto('fichas/juego-de-la-vida/ejecutar');
	const [tablero, nuevo] = [page.locator('.par .tabla').nth(0), page.locator('.par .tabla').nth(1)];
	const frase = page.locator('.frase');
	// Una fila de tres: se apagan dos células y se enciende otra.
	for (const [f, c] of [
		[0, 1],
		[1, 2],
		[2, 0],
		[2, 3]
	])
		await tablero.getByRole('button', { name: `Fila ${f}, columna ${c}:` }).click();
	await expect(tablero.locator('.viva')).toHaveCount(3);
	await nuevo.getByRole('button', { name: 'Fila 1, columna 2:' }).click();
	await nuevo.getByRole('button', { name: 'Fila 2, columna 1:' }).click();
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(frase).toHaveText('Devuelve 5 filas de 5. Nacimientos: 2. Muertes: 2.');
	await expect(
		page.getByText('Acertaste 1 de las 3 que viven, y marcaste 1 de más.')
	).toBeVisible();
	await page.getByRole('button', { name: 'Siguiente generación' }).click();
	await expect(tablero.getByRole('button', { name: 'Fila 1, columna 2: viva' })).toBeVisible();
	await expect(nuevo.getByRole('button', { name: 'Fila 2, columna 1: viva' })).toBeVisible();
});

test('se señala hasta dónde retrocede un número @telefono', async ({ page }) => {
	await page.goto('fichas/orden-por-insercion/ejecutar');
	const frase = page.locator('.frase');
	do await page.getByRole('button', { name: 'Siguiente' }).click();
	while (!(await frase.textContent())?.includes('¿'));
	await expect(frase).toHaveText('¿En qué posición va a quedar el 4?');
	await expect(page.locator('.casilla:enabled')).toHaveCount(3); // el 6, el 1 y el 3 aún no
	await page.getByRole('button', { name: '2, en la posición 0' }).click();
	await expect(page.locator('.replica')).toContainText('se pasaría de largo');
	await page.getByRole('button', { name: '4, en la posición 2' }).click();
	await expect(page.locator('.replica')).toContainText('Tiene que retroceder más');
	await page.getByRole('button', { name: '5, en la posición 1' }).click();
	await expect(frase).toContainText('Eso es. Retrocede hasta tener a su izquierda el 2');
	await expect(page.locator('.casilla:enabled')).toHaveCount(0);
});

test('se siguen las llamadas de una función que se llama a sí misma @telefono', async ({
	page
}) => {
	await page.goto('fichas/mergesort/ejecutar');
	const frase = page.locator('.frase');
	const llamadas = page.getByRole('region', { name: 'Llamada por llamada' });
	const siguiente = page.getByRole('button', { name: 'Siguiente' });
	const porAlto = page.getByRole('button', { name: 'Pasar por alto' });
	await expect(frase).toHaveText('La primera llamada recibe las 8 cartas.');
	await expect(porAlto).toBeDisabled(); // esta línea no llama a nadie
	for (let i = 0; i < 2; i++) await siguiente.click();

	// La pregunta, primero mal y después bien.
	await expect(frase).toContainText('¿Cuáles serán las dos primeras cartas que se comparen?');
	await page.getByRole('button', { name: '6 y 3', exact: true }).click();
	await expect(page.locator('.replica')).toContainText('tienen que estar ya en orden');
	await page.getByRole('button', { name: '6 y 2', exact: true }).click();
	await expect(frase).toContainText('Eso es.');

	// Entrar enseña una llamada más, con sus propias variables.
	await expect(llamadas.getByRole('row')).toHaveCount(2);
	await siguiente.click();
	await expect(llamadas.getByRole('row')).toHaveCount(3);
	await expect(llamadas.locator('.activa')).toHaveText('mergesort([6, 2, 7, 9])');
	await expect(page.locator('.duena')).toHaveText('de mergesort([6, 2, 7, 9])');

	// Pasarla por alto va a cuando ya ha vuelto, en la línea de abajo.
	await page.getByRole('button', { name: 'Anterior' }).click();
	await porAlto.click();
	await expect(frase).toContainText('La primera mitad ha vuelto en orden: [2, 6, 7, 9].');
	await expect(llamadas.getByRole('row')).toHaveCount(9);
	// La tabla se mueve sola hasta la fila de ahora, que esta vez es la primera.
	await expect(llamadas.locator('.activa')).toHaveText('mergesort([6, 2, 7, 9, 3, 4, 1, 5])');
	const seVe = () =>
		llamadas.evaluate((tabla) => {
			const [marco, fila] = [tabla, tabla.querySelector('.activa')!].map((cosa) =>
				cosa.getBoundingClientRect()
			);
			return fila!.top >= marco!.top && fila!.bottom <= marco!.bottom + 1;
		});
	await expect.poll(seVe).toBe(true);
	await porAlto.click();
	await expect(frase).toHaveText(
		'¿Con cuántas comparaciones se juntan [2, 6, 7, 9] y [1, 3, 4, 5]?'
	);
	await page.getByRole('button', { name: '8', exact: true }).click();
	await expect(page.locator('.replica')).toContainText('no tiene con quién compararse');
	await page.getByRole('button', { name: '5', exact: true }).click();
	await expect(frase).toContainText('Las 3 que quedan en el otro suben sin comparar.');
	await porAlto.click();
	await expect(frase).toContainText('Han hecho falta 15 llamadas y 14 comparaciones.');
	await expect(llamadas.getByRole('row')).toHaveCount(16);
	await expect.poll(seVe).toBe(true);
	// En la última llamada de todas, la tabla ha tenido que bajar.
	const ultima = llamadas.getByRole('row', { name: 'mergesort([5])' });
	const barra = page.getByRole('slider', { name: 'Paso' });
	do await barra.press('ArrowLeft');
	while (!(await ultima.getAttribute('class'))?.includes('activa'));
	await expect.poll(seVe).toBe(true);
	expect(await llamadas.evaluate((tabla) => tabla.scrollTop)).toBeGreaterThan(0);
});

test('una etapa entera no dice que falte nada', async ({ page }) => {
	for (const [etapa, cuantas] of [
		[6, 6],
		[7, 5],
		[8, 5],
		[9, 5],
		[10, 8],
		[14, 6],
		[15, 6],
		[16, 7]
	] as const) {
		await page.goto(`aprender/${etapa}`);
		const fichas = page.locator('main li').filter({ has: page.getByRole('link') });
		await expect(fichas).toHaveCount(cuantas);
		await expect(page.getByText('En preparación')).toHaveCount(0);
	}
});

test('las torres se pasan a mano, y se avisa de lo que no se puede @telefono', async ({ page }) => {
	await page.goto('fichas/torres-de-hanoi/a-mano');
	const palo = (nombre: string) => page.getByRole('button', { name: `Palo ${nombre}: ` });
	const dice = page.getByRole('main').getByRole('status');
	const deshacer = page.getByRole('button', { name: 'Deshacer' });
	const mover = async (desde: string, hasta: string) => {
		await palo(desde).click();
		await palo(hasta).click();
	};
	await expect(dice).toHaveText('Toca un palo para coger su disco de arriba.');
	await expect(deshacer).toBeDisabled();
	await palo('B').click();
	await expect(dice).toHaveText('En B no hay ningún disco.');
	await mover('A', 'C');
	await expect(palo('C')).toHaveAccessibleName('Palo C: discos 1');
	await mover('A', 'C');
	await expect(dice).toHaveText('El 2 no puede ir encima del 1.');
	await palo('B').click(); // sigue en la mano: se puede dejar en otro sitio
	await expect(dice).toHaveText('Van 2 movimientos.');
	await deshacer.click();
	await expect(palo('A')).toHaveAccessibleName('Palo A: discos 2, 3');
	for (const [a, b] of ['AB', 'CB', 'AC', 'BA', 'BC', 'AC']) await mover(a!, b!);
	await expect(dice).toHaveText('7 movimientos. No se puede en menos.');
	await expect(palo('C')).toHaveAccessibleName('Palo C: discos 1, 2, 3');
	await page.getByRole('button', { name: '4', exact: true }).click();
	await expect(palo('A')).toHaveAccessibleName('Palo A: discos 1, 2, 3, 4');
	await palo('A').focus();
	await page.keyboard.press('Enter');
	await expect(dice).toHaveText('Tienes el disco 1. Toca el palo al que va.');
	await revisar(page);
});

test('cada dibujo de la recursión cambia de tamaño y cuenta otra vez @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const dado = page.locator('.resultado');
	for (const [ficha, tamano, llamadas, dibujo] of [
		['factorial-y-conteo', '5', '6 llamadas', 'factorial(5) devuelve 120. Esperan 0 llamadas.'],
		['torres-de-hanoi', '5', '63 llamadas', 'Movimientos: 31. Llamadas abiertas: 0.'],
		['generar-permutaciones', '4', '41 llamadas', 'Árbol de llamadas.'],
		['generar-subconjuntos', '4', '5 llamadas', ': 16.'],
		['determinante-por-filas', '4×4', '41 llamadas', 'Tabla de 4 por 4']
	] as const) {
		await page.goto(`fichas/${ficha}/ejecutar`);
		await page.locator('.tamano').getByRole('button', { name: tamano, exact: true }).click();
		await expect(dado).toContainText(llamadas);
		await paso.press('End');
		await expect(page.locator('.escena').getByRole('img').first()).toHaveAccessibleName(
			new RegExp(dibujo.replace(/[().]/g, '\\$&'))
		);
		expect(await fuera(page)).toEqual([]);
	}
});

test('cada dibujo de recordar cambia de tamaño y cuenta otra vez @telefono', async ({ page }) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const dibujo = page.locator('.escena').getByRole('img').first();
	for (const [ficha, tamano, dado, nombre] of [
		['fibonacci', '7', 'en 13 llamadas', 'Árbol de 41 preguntas. Hechas hasta ahora: 13.'],
		['particiones-de-un-entero', '6', 'particiones(6, 6, {}) = 11', 'Casillas con respuesta: 35.'],
		['cambio-de-monedas', '10', 'monedas(10, [1, 3, 4]) = 3', 'Cantidad 10: 3 monedas']
	] as const) {
		await page.goto(`fichas/${ficha}/ejecutar`);
		await paso.press('End');
		await page.locator('.tamano').getByRole('button', { name: tamano, exact: true }).click();
		await expect(page.locator('p.resultado')).toContainText(dado);
		// Se queda en el último paso, para comparar un tamaño con otro.
		await expect(dibujo).toHaveAccessibleName(new RegExp(nombre.replace(/[().]/g, '\\$&')));
		expect(await fuera(page)).toEqual([]);
	}
	await expect(page.locator('dd').nth(0)).toHaveText(/3\s*3\s*4|4\s*3\s*3|3\s*4\s*3/);
	await expect(page.locator('dd').nth(1)).toHaveText(/4\s*4\s*1\s*1/);
	await revisar(page);
});

test('en el cambio se señala la casilla desde la que conviene llegar @telefono', async ({
	page
}) => {
	await page.goto('fichas/cambio-de-monedas/ejecutar');
	const frase = page.locator('.frase');
	const siguiente = page.getByRole('button', { name: 'Siguiente', exact: true });
	const casilla = (n: number) => page.getByRole('button', { name: `Cantidad ${n}: ` });
	while (!(await frase.innerText()).startsWith('Es el turno de la casilla 6'))
		await siguiente.click();
	await expect(casilla(4)).toBeDisabled(); // con una moneda no se llega desde ahí
	await casilla(2).click();
	await expect(page.locator('.replica')).toContainText('Hay otra casilla a la que se llega con');
	await expect(casilla(2)).toBeFocused();
	await page.keyboard.press('ArrowRight');
	await expect(casilla(3)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(frase).toHaveText(
		'Eso es. A 3 se llega con 1, y es la que menos tiene. Una más, y ya está.'
	);
});

test('las tablas de comparar textos se rellenan con lo que se escribe @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const dibujo = page.locator('.escena').getByRole('img').first();
	const ejecutar = async (a: string, b: string) => {
		await page.getByRole('textbox', { name: 'a', exact: true }).fill(JSON.stringify(a));
		await page.getByRole('textbox', { name: 'b', exact: true }).fill(JSON.stringify(b));
		await page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
		await expect(page.locator('p.resultado')).toContainText(`'${a}', '${b}'`);
	};
	await page.goto('fichas/subsecuencia-comun/ejecutar');
	await expect(dibujo).toHaveAccessibleName(/Casillas rellenas: 0\.$/);
	await paso.press('End');
	await expect(dibujo).toHaveAccessibleName(/Al volver ha escrito: −A B \+X −C D \+A\.$/);
	await ejecutar('ABCD', 'DCBA');
	await paso.press('End');
	await expect(page.locator('.frase')).toContainText("Devuelve 'A'.");
	await ejecutar('recordares', 'acordarnos'); // las más largas que caben
	await paso.press('End');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/distancia-de-edicion/ejecutar');
	await paso.press('End');
	await expect(dibujo).toHaveAccessibleName(
		/calculadas: 30\. Leídas sin volver a calcular: 23\. cero, pero, perro$/
	);
	await ejecutar('nevera', 'verano');
	await paso.press('End');
	await expect(page.locator('.palabras')).toHaveText('nevera → evera → vera → veran → verano');
	await ejecutar('recordares', 'acordarnos');
	await paso.press('End');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
	await ejecutar('ordenador', 'computadora');
	await expect(page.getByText('El dibujo sale con dos palabras de entre 1 y 10')).toBeVisible();
});

test('los dibujos de los objetos cambian al tocarlos y cuentan otra vez @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const dado = page.locator('p.resultado');
	const tocar = (name: string | RegExp) => page.locator('.dibujo').getByRole('button', { name });

	await page.goto('fichas/fracciones-exactas/ejecutar');
	await tocar('La segunda: 3 de 6').click();
	await expect(dado).toHaveText('Fraccion(1, 3) + Fraccion(3, 6) = 5/6');
	await paso.press('End');
	await expect(page.locator('.escena').getByRole('img')).toHaveAccessibleName(/Juntas, 5 de 6/);
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/suma-y-producto-de-polinomios/ejecutar');
	await tocar('otro, posición 1: 3').click();
	await expect(dado).toContainText('Polinomio([1, 2]) * Polinomio([1, 4]) = Polinomio([1, 6, 8])');
	await paso.press('End');
	await expect(page.locator('.escena')).toContainText('x² + 6x + 8');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/division-de-polinomios/ejecutar');
	await tocar('p, posición 2: 6').click();
	await expect(dado).toContainText('dividir([1, 5, 7], [1, 2]) = ([1.0, 3.0], [1.0])');
	await paso.press('End');
	await expect(page.locator('.escena')).toContainText('(x + 2) · (x + 3) + 1');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/operaciones-con-conjuntos/ejecutar');
	await tocar('b, posición 0: 27').click();
	await expect(dado).toContainText('[28, 3, 40, 19, 8]) = {40}');
	await paso.press('End');
	await expect(page.locator('.escena')).toContainText(/con los cajones\s*5 miradas/);
	await expect(page.locator('.escena')).toContainText(/buscando en la lista\s*23 miradas/);
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('una regla que no reparte bien se nota en el dibujo @telefono', async ({ page }) => {
	await page.goto('fichas/relaciones/ejecutar');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const regla = (name: string) => page.getByRole('button', { name, exact: true });
	const escena = page.locator('.escena');
	await expect(regla('Misma década')).toHaveAttribute('aria-pressed', 'true');
	await regla('Los dos pares o los dos impares').click();
	await expect(page.locator('.resultado')).toContainText('{24, 38}]');
	await paso.press('End');
	await expect(page.locator('.frase')).toContainText('Devuelve [{23, 27, 31, 45}, {24, 38}].');
	await regla('Se llevan 5 o menos').click();
	await paso.press('End');
	await expect(escena).toContainText('27, en más de una mesa.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('una tabla se limpia fila a fila, y al tocar un número empieza otra vez @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	const dado = page.locator('p.resultado');
	const subir = (fila: number, columna: number) =>
		escena.getByRole('button', { name: `Fila ${fila}, columna ${columna}: ` });

	await page.goto('fichas/determinante-por-eliminacion/ejecutar');
	await subir(1, 1).click();
	await expect(dado).toContainText('determinante_rapido([[4, 2], [2, 4]]) = 12');
	await paso.press('End');
	await expect(escena.getByRole('img')).toHaveAccessibleName(/Mide 4 de ancho y 3 de alto/);
	await escena.getByRole('button', { name: '3×3' }).click();
	await expect(escena).toContainText('Con más de dos filas no hay terreno que dibujar');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/forma-escalonada-y-rango/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('2 filas dicen algo. 1 columna se queda sin fila.');
	await subir(1, 2).click();
	await expect(escena).toContainText('3 filas dicen algo.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('las rectas giran alrededor del punto donde se cruzan, o no se cruzan @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/sistemas-lineales/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('escalonar · 4 de 4');
	await expect(escena).toContainText('Una de pie y otra tumbada: el punto se lee solo.');
	await escena.getByRole('button', { name: 'Un cambio atrás' }).click();
	await expect(escena).toContainText('escalonar · 3 de 4');

	const a = page.getByRole('textbox', { name: 'a', exact: true });
	await a.fill('[[1, 2], [2, 4]]');
	await a.press('Enter');
	await expect(page.locator('p.resultado')).toContainText('ValueError');
	await paso.press('End');
	await expect(page.locator('.frase')).toContainText('no devuelve nada');
	await expect(escena.getByRole('img')).toHaveAccessibleName(/No hay ningún punto/);
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('una foto torcida se endereza, y una aplastada no tiene vuelta @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/inversa-por-gauss-jordan/ejecutar');
	const foto = (name: string) => escena.getByRole('button', { name, exact: true });
	await expect(foto('Torcida')).toHaveAttribute('aria-pressed', 'true');
	await paso.press('End');
	await expect(escena.getByRole('img')).toHaveAccessibleName(
		/La esquina de su ventana está en 3, 1/
	);
	await foto('Aplastada').click();
	await paso.press('End');
	await expect(escena).toContainText('No se sabe de dónde venía cada punto.');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/potencia-de-matrices/ejecutar');
	await escena.getByRole('button', { name: '20', exact: true }).click();
	await expect(page.locator('.resultado')).toContainText(', 20) =');
	await paso.press('End');
	await expect(escena).toContainText('7 productos. De noche en noche serían 20.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('la rueda se gira hasta que el mensaje se entiende @telefono', async ({ page }) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	const dado = page.locator('p.resultado');
	await page.goto('fichas/cifrado-cesar-y-vigenere/ejecutar');
	await paso.press('End');
	await escena.getByRole('button', { name: '← Girar' }).click();
	await expect(dado).toContainText("cesar('VOY YA', 2) = 'XQA AC'");
	await expect(escena.getByRole('img')).toHaveAccessibleName('La A de fuera tiene enfrente la C');
	await page.getByRole('textbox', { name: 'texto', exact: true }).fill('"GDOH"');
	await page.getByRole('textbox', { name: 'clave', exact: true }).fill('-3');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(dado).toContainText("cesar('GDOH', -3) = 'DALE'");
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/euclides-extendido/ejecutar');
	await paso.press('End');
	await escena.getByRole('button', { name: '6 y 4' }).click();
	await expect(dado).toContainText('euclides_extendido(6, 4) = (2, 1, -1)');
	await expect(escena).toContainText('Se llena y se vacía lo mismo: no queda nada.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('en un reloj se salta hasta caer en el 1, o se ve que no se puede @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/inverso-modular/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('15 saltos de 7: cae en el 1.');
	await escena.getByRole('button', { name: '4', exact: true }).click();
	await expect(escena).toContainText('Con saltos de 4 no se pasa por el 1.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/teorema-chino-del-resto/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Todos marcan lo suyo.');
	await escena
		.getByRole('group', { name: /^Reloj de 7 horas/ })
		.getByRole('button', { name: '5', exact: true })
		.click();
	await expect(page.locator('p.resultado')).toContainText('[2, 3, 5], [3, 5, 7]) = 68');
	await page.getByRole('textbox', { name: 'restos', exact: true }).fill('[1, 0]');
	await page.getByRole('textbox', { name: 'modulos', exact: true }).fill('[4, 6]');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.locator('p.resultado')).toContainText('ValueError'); // ya ha llegado lo nuevo
	await paso.press('End');
	await expect(escena).toContainText('En el de 6, con saltos de 4, no se pasa nunca por el 0.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('los números enormes se leen sin que ocupen la pantalla @telefono', async ({ page }) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/potencia-modular/ejecutar');
	await escena.getByRole('button', { name: '1000', exact: true }).click();
	await expect(page.locator('.resultado')).toContainText(', 1000, '); // ya ha llegado lo nuevo
	await paso.press('End');
	await expect(escena).toContainText('El número entero tendría 904 cifras.');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/miller-rabin/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Lo delata');
	await page.getByRole('textbox', { name: 'n', exact: true }).fill(`${2n ** 127n - 1n}`);
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(escena).toContainText('170…727 (39 cifras)'); // ya ha llegado lo nuevo
	await paso.press('End');
	await expect(escena).toContainText('Nadie lo ha delatado.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('el azar se repite, y lo que cierra una clave lo abre la otra @telefono', async ({ page }) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/generador-pseudoaleatorio/ejecutar');
	await escena.getByRole('button', { name: '16', exact: true }).click();
	await expect(escena).toContainText('de 52'); // ya ha llegado lo nuevo
	await paso.press('End');
	await expect(escena).toContainText('16 números, 16 horas distintas de 16.');
	await escena.getByRole('button', { name: '6', exact: true }).first().click();
	await expect(escena).toContainText('16 números, 3 horas distintas de 16.');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/rsa/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('31 → 4. Ha vuelto.');
	await escena
		.getByRole('group', { name: 'El 4 se cierra en el 31' })
		.getByRole('button', { name: '5', exact: true })
		.click();
	await expect(escena).toContainText('26 → 5. Ha vuelto.');
	await escena.getByRole('button', { name: 'pública' }).click();
	await expect(escena).toContainText('26 → 20. No es lo que había.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('la pila une cada paréntesis con su pareja, y el corro se vacía @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	const dado = page.locator('p.resultado');
	await page.goto('fichas/pila/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Cada uno con su pareja, y ninguna línea cruza otra.');
	await escena.getByRole('button', { name: 'Quitar ), la 6.ª' }).click();
	await expect(dado).toContainText("equilibrados('[(2+3*4]') = False");
	await expect(escena).toContainText('No era su pareja.');
	await escena.getByRole('button', { name: 'Quitar ], la 8.ª' }).click();
	await expect(escena).toContainText('Se ha acabado el texto y en la pila quedan 2.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/cola/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Se han ido: Eva, Ana, Iris, Leo.');
	await escena
		.getByRole('group', { name: 'Personas' })
		.getByRole('button', { name: '7', exact: true })
		.click();
	await expect(dado).toContainText("= 'Hugo' en 7 vueltas");
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
	await page.getByRole('textbox', { name: 'personas', exact: true }).fill('[Ana, Leo]');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByText('no es una lista de textos.')).toBeVisible();
});

test('las flechas cambian, las cajas no, y en el otro orden se pierde algo @telefono', async ({
	page
}) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/lista-enlazada/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Las cajas siguen en el orden en que llegaron.');
	await escena.getByRole('button', { name: 'Cambiar las dos flechas en el otro orden' }).click();
	await expect(escena).toContainText('Desde primero ya no se llega al 17: está perdido.');
	await escena.getByRole('button', { name: 'Volver al orden bueno' }).click();
	await expect(escena).not.toContainText('perdido');
	await escena.getByRole('button', { name: /^10/ }).click();
	await expect(page.locator('p.resultado')).toContainText('ordenar_enlazando([10, 12, 9, 17, 15])');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/tabla-hash/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Una palabra ha caído donde ya había otra.');
	await expect(escena.getByRole('group', { name: 'Casilla 4' })).toHaveText(/sol 2.*pan 1/);
	await escena.getByRole('button', { name: '1', exact: true }).click();
	await expect(escena).toContainText('3 palabras han caído donde ya había otra.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('el árbol se estira si llegan en orden, y el montículo no @telefono', async ({ page }) => {
	const paso = page.getByRole('slider', { name: 'Paso' });
	const escena = page.locator('.escena');
	await page.goto('fichas/arbol-de-busqueda/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('6 números en 3 pisos.');
	await escena.getByRole('button', { name: 'En orden' }).click();
	await expect(escena).toContainText('6 números en 6 pisos.');
	await escena.getByRole('button', { name: 'Que el 8 llegue el primero' }).click();
	await expect(escena).toContainText('6 números en 4 pisos.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/monticulo/ejecutar');
	await paso.press('End');
	await expect(escena).toContainText('Han salido: 2, 3');
	await expect(escena.getByRole('group', { name: /^El montículo/ })).toHaveAccessibleName(
		'El montículo, como árbol: 4, 6, 9, 7'
	);
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('en «A mano» se cuelgan números y se cambian de sitio @telefono', async ({ page }) => {
	const mesa = page.getByRole('main');
	const hueco = mesa.getByRole('button', { name: 'Un hueco' });
	await page.goto('fichas/arbol-de-busqueda/a-mano');
	await expect(async () => {
		await hueco.nth(2).click();
		await expect(mesa).toContainText('Ahí iría uno entre el 3 y el 6', { timeout: 500 });
	}).toPass();
	await hueco.last().click();
	await expect(mesa).toContainText('Eso es: el 14 se queda ahí. Llega el 7.');
	await hueco.nth(3).click();
	await hueco.nth(1).click();
	await hueco.nth(6).click();
	await expect(mesa).toContainText('Ya están todos. Léelos de izquierda a derecha.');
	await revisar(page);

	await page.goto('fichas/monticulo/a-mano');
	const tocar = (name: string) => mesa.getByRole('button', { name, exact: true }).click();
	await expect(async () => {
		await tocar('9');
		await expect(mesa).toContainText('Al 9 no lo tiene justo encima.', { timeout: 500 });
	}).toPass();
	await tocar('7');
	await tocar('4');
	await tocar('Que entre el 2');
	await tocar('9');
	await expect(mesa).toContainText('Si sube el 9, tendrá debajo al 4, que es más urgente.');
	await tocar('4');
	await expect(mesa).toContainText('El siguiente es el 4.');
	await revisar(page);
});

test('las reinas se ponen a mano, y se ve quién ataca a quién @telefono', async ({ page }) => {
	const mesa = page.getByRole('main');
	const casilla = (f: number, c: number) =>
		mesa.getByRole('button', { name: new RegExp(`^Fila ${f}, columna ${c}`) });
	await page.goto('fichas/ocho-reinas/a-mano');
	await expect(async () => {
		await casilla(0, 0).click();
		await expect(casilla(0, 0)).toHaveAccessibleName(/con una reina/, { timeout: 500 });
	}).toPass();
	await casilla(1, 1).click();
	await expect(mesa).toContainText('Hay dos que se atacan.');
	await revisar(page);
	await mesa.getByRole('button', { name: 'Empezar de nuevo' }).click();
	for (const [f, c] of [1, 3, 0, 2].entries()) await casilla(f, c).click();
	await expect(mesa).toContainText('Eso es: cuatro reinas, y ninguna ataca a otra.');

	// Con ocho hay más de dos mil pasos, y caben todos.
	await page.goto('fichas/ocho-reinas/ejecutar');
	await page.getByLabel('n', { exact: true }).fill('8');
	await page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
	await expect(page.locator('.resultado')).toContainText('[0, 4, 7, 5, 2, 6, 1, 3]');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(page.locator('.frase')).toContainText('Devuelve [0, 4, 7, 5, 2, 6, 1, 3].');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('el rumor corre de día en día, y nadie se entera antes de tiempo @telefono', async ({
	page
}) => {
	const mesa = page.getByRole('main');
	const tocar = (nombre: string) =>
		mesa.getByRole('button', { name: new RegExp(`^${nombre}`) }).click();
	await page.goto('fichas/recorrido-en-anchura/a-mano');
	await expect(async () => {
		await tocar('Hugo');
		await expect(mesa).toContainText('A Hugo solo se lo puede contar', { timeout: 500 });
	}).toPass();
	for (const nombre of ['Leo', 'Eva', 'Luz', 'Hugo', 'Nico']) await tocar(nombre);
	await expect(mesa).toContainText('Ya lo saben todos. Nico, el día 3.');
	await revisar(page);
});

test('una red se cambia tocándola, y el programa vuelve a pasar @telefono', async ({ page }) => {
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const punto = (nombre: string) =>
		escena.getByRole('button', { name: new RegExp(`^${nombre}[ \\d?]*$`) });
	const unir = async (uno: string, otro: string) => {
		await punto(uno).click();
		await punto(otro).click();
	};

	// Unir dos personas las apunta en las dos listas.
	await page.goto('fichas/representar-un-grafo/ejecutar');
	await expect(resultado).toContainText("'Nico': ['Hugo']");
	await unir('Ana', 'Nico');
	await expect(resultado).toContainText("'Nico': ['Hugo', 'Ana']");

	// Con un atajo, Nico se entera dos días antes.
	await page.goto('fichas/recorrido-en-anchura/ejecutar');
	await expect(resultado).toContainText("'Nico': 3");
	await unir('Ana', 'Nico');
	await expect(resultado).toContainText("'Nico': 1");

	// Una carretera entre dos grupos los hace uno, y quitarla los separa otra vez.
	await page.goto('fichas/componentes-conexas/ejecutar');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const pueblos = escena.getByRole('group', { name: /^Los pueblos/ });
	await expect(resultado).toContainText('componentes');
	await paso.press('End');
	await expect(pueblos).toHaveAccessibleName(/Grupo 3/);
	await unir('Alba', 'Duna');
	await expect(pueblos).not.toHaveAccessibleName(/Grupo 3/);
	await unir('Alba', 'Duna');
	await expect(pueblos).toHaveAccessibleName(/Grupo 3/);

	// Ocho minutos de Cima a Eras no compensan; seis, sí.
	await page.goto('fichas/dijkstra/ejecutar');
	await expect(resultado).toContainText("'Eras': 10");
	await escena.getByRole('button', { name: '8, de Cima a Eras' }).click();
	await escena.getByRole('button', { name: 'Un minuto menos' }).click();
	await escena.getByRole('button', { name: '7, de Cima a Eras' }).waitFor();
	await escena.getByRole('button', { name: 'Un minuto menos' }).click();
	await expect(resultado).toContainText("'Eras': 9");
	await paso.press('End');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
	await punto('Faro').click();
	await expect(resultado).toContainText("{'Faro': 0");
});

test('el azar se toca: otra baraja, otro puesto y otra lluvia @telefono', async ({ page }) => {
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const tocar = (name: string) => escena.getByRole('button', { name, exact: true }).click();

	await page.goto('fichas/barajar-bien/ejecutar');
	await expect(resultado).toContainText("= ['D', 'B', 'A', 'C']");
	await tocar('Otra baraja');
	await expect(resultado).toContainText("barajar(['A', 'B', 'C', 'D'], 8)");
	await tocar('3');
	await expect(resultado).toContainText("barajar(['A', 'B', 'C'], 8)");
	await expect(escena.getByRole('img', { name: /cualquiera/ })).toContainText('CBA');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/quicksort-y-quickselect/ejecutar');
	await expect(resultado).toContainText('= 47');
	await tocar('Puesto 5');
	await expect(resultado).toContainText('= 52');
	await paso.press('End');
	await expect(escena).toContainText('sin ordenar a las demás.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/monte-carlo/ejecutar');
	await expect(resultado).toContainText('estimar_pi(40, 1) = 3.0');
	await tocar('400');
	await expect(resultado).toContainText('estimar_pi(400, 1)');
	await tocar('Otra lluvia');
	await expect(resultado).toContainText('estimar_pi(400, 2)');
	await paso.press('End');
	await expect(escena.locator('.patio circle')).toHaveCount(400);
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('un dato se arrastra, y se pide otro paseo y otra frase @telefono', async ({ page }) => {
	const mesa = page.getByRole('main');
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const tocar = (name: string) => escena.getByRole('button', { name, exact: true }).click();

	// Un sueldo enorme mueve la media, y la mediana no se entera.
	await page.goto('fichas/media-varianza-y-mediana/a-mano');
	await expect(mesa).toContainText('La última gana 19 000 €');
	await expect(async () => {
		await mesa.getByRole('slider').press('End');
		await expect(mesa).toContainText('La última gana 1 000 000 €', { timeout: 500 });
	}).toPass();
	await expect(mesa).toContainText('211,2');
	await revisar(page);

	await page.goto('fichas/paseos-aleatorios/a-mano');
	await expect(async () => {
		await mesa.getByRole('button', { name: '20 paseos de golpe' }).click();
		await expect(mesa).toContainText(/\d+ paseos\./, { timeout: 500 });
	}).toPass();
	await mesa.getByRole('button', { name: 'Otro paseo' }).click();
	await expect(mesa).toContainText(/(Cara|Cruz)\. Está en el (1|−1)\./);
	await revisar(page);

	// El último dato se aleja, y la mediana sigue en el 15.
	await page.goto('fichas/media-varianza-y-mediana/ejecutar');
	await expect(resultado).toContainText('= (17.0');
	await escena.getByRole('slider', { name: 'El dato 5' }).press('PageUp');
	await expect(resultado).toContainText('resumir([12, 13, 15, 16, 39]) = (19.0');
	await paso.press('End');
	await expect(escena).toContainText('mediana 15');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/paseos-aleatorios/ejecutar');
	await expect(resultado).toContainText('paseo(20, 9)');
	await tocar('4');
	await expect(resultado).toContainText('paseo(4, 9)');
	await paso.press('End');
	await expect(escena).toContainText(/De los mil, \d+ acaban donde este/);
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/cadenas-de-markov/ejecutar');
	await expect(resultado).toContainText("['el', 'gato', 'duerme', …]");
	await tocar('duerme');
	await expect(resultado).toContainText("['duerme', '.', 'el', …]");
	await tocar('Otra frase');
	await paso.press('End');
	await expect(escena.locator('.frases')).toContainText('duerme . el');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('el tiempo avanza a mano: un café, un columpio, un estanque, un grifo y una cuenta @telefono', async ({
	page
}) => {
	const mesa = page.getByRole('main');
	const pulsar = (name: string) => mesa.getByRole('button', { name, exact: true }).click();
	/** La primera vez puede que la página no esté lista: se repite hasta que conteste. */
	const empezar = async (ficha: string, boton: string, dice: string) => {
		await page.goto(`fichas/${ficha}/a-mano`);
		await expect(async () => {
			await pulsar(boton);
			await expect(mesa).toContainText(dice, { timeout: 500 });
		}).toPass();
	};

	await empezar('metodo-de-euler', '10 min', 'Minuto 10: está a 20');
	await pulsar('10 min');
	await expect(mesa).toContainText('Te sale a 20. El de verdad, la línea fina, acaba a 29,5.');
	await revisar(page);

	await empezar(
		'sistemas-de-ecuaciones-diferenciales',
		'Una décima después',
		'El A iba hacia arriba'
	);
	await pulsar('Una décima después');
	await expect(mesa).toContainText('2 décimas de segundo después.');
	await revisar(page);

	await empezar('mapa-logistico', 'Pasa un año', 'Año 1: 0,4');
	await pulsar('3,9');
	await expect(mesa).toContainText('Año 0: 0,2');
	for (let i = 0; i < 2; i++) await pulsar('Pasa un año');
	await expect(mesa).toContainText('Año 2: 0,915');
	await revisar(page);

	await page.goto('fichas/diagrama-de-bifurcacion/a-mano');
	await expect(async () => {
		await mesa.getByRole('slider').press('End');
		await expect(mesa).toContainText('Ningún rato se repite.', { timeout: 500 });
	}).toPass();
	await revisar(page);

	await empezar('mandelbrot-y-julia', '−1', '0 × 0 − 1 = ?');
	for (let i = 0; i < 8; i++) await pulsar('Otra vuelta');
	await expect(mesa).toContainText('Ahí sigue. ¿Hasta cuándo esperas?');
	await pulsar('0,5');
	for (let i = 0; i < 5; i++) await pulsar('Otra vuelta');
	await expect(mesa).toContainText('Se escapa.');
	await revisar(page);
});

test('lo que se simula se cambia en el dibujo, y se ve moverse @telefono', async ({ page }) => {
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const tocar = (name: string) => escena.getByRole('button', { name, exact: true }).click();

	await page.goto('fichas/metodo-de-euler/ejecutar');
	await expect(resultado).toContainText('0, 20, 5)');
	await tocar('10');
	await expect(resultado).toContainText('0, 20, 10)');
	await escena.getByRole('slider', { name: 'Al empezar hay' }).press('End');
	await expect(resultado).not.toContainText('(y - 20), 90,');

	await page.goto('fichas/runge-kutta/ejecutar');
	await expect(resultado).toContainText('0, 20, 5)');
	await tocar('2');
	await expect(resultado).toContainText('0, 20, 2)');

	await page.goto('fichas/sistemas-de-ecuaciones-diferenciales/ejecutar');
	await expect(resultado).toContainText('21 filas de 2');
	await tocar('50');
	await expect(resultado).toContainText('51 filas de 2');
	await paso.press('End');
	await tocar('Verlo moverse');
	await expect(escena.getByRole('button', { name: 'Parar' })).toBeVisible();
	await revisar(page);

	await page.goto('fichas/mapa-logistico/ejecutar');
	await expect(resultado).toContainText('logistico(2.8, 0.2, 20)');
	await tocar('40');
	await expect(resultado).toContainText('logistico(2.8, 0.2, 40)');
	await escena.getByRole('slider', { name: 'Crían a' }).press('End');
	await expect(resultado).toContainText('logistico(4');
	expect(await fuera(page)).toEqual([]);

	await page.goto('fichas/diagrama-de-bifurcacion/ejecutar');
	await expect(resultado).toContainText('bifurcacion(2.8, 3.92, 15)');
	await paso.press('End');
	await expect(escena).toContainText('Con 3,92: no se repite');
	await escena.getByRole('slider', { name: 'La columna' }).press('ArrowLeft');
	await expect(escena).toContainText('Con 3,84: 3 valores');
	await tocar('29');
	await expect(resultado).toContainText('bifurcacion(2.8, 3.92, 29)');
	await revisar(page);

	// El mapa de Mandelbrot: un número de la lista, y otro tocando el dibujo.
	await page.goto('fichas/mandelbrot-y-julia/ejecutar');
	await expect(resultado).toContainText('se_escapa(0.4+0.4j, 30) = 9');
	await tocar('−1');
	await expect(resultado).toContainText('se_escapa(-1, 30) = 30');
	await expect(escena.locator('figcaption')).toContainText('los comienzos que se quedan');
	const mapa = escena.getByRole('button', { name: 'Elegir un punto del mapa' });
	const { width, height } = (await mapa.boundingBox())!;
	await mapa.click({ position: { x: width * 0.9, y: height * 0.1 } });
	await expect(resultado).toContainText(/se_escapa\(1\.\d+\+1\.\d+j, 30\) = 1/);
	await expect(escena.locator('figcaption')).toContainText('es polvo');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('los datos grandes se tocan a mano: rectas, pesos, gallinas y las teclas de un teléfono @telefono', async ({
	page
}) => {
	const mesa = page.getByRole('main');
	const pulsar = (name: string) => mesa.getByRole('button', { name, exact: true }).click();
	/** La primera vez puede que la página no esté lista: se repite hasta que conteste. */
	const hasta = async (hacer: () => Promise<void>, dice: string | RegExp) =>
		expect(async () => {
			await hacer();
			await expect(mesa).toContainText(dice, { timeout: 500 });
		}).toPass();

	await page.goto('fichas/pivoteo-parcial/al-limite');
	const separa = mesa.getByRole('slider', { name: 'Cuánto se separan' });
	await hasta(() => separa.press('End'), 'Cuánto se separan: 90 grados');
	await separa.press('Home');
	await expect(mesa).toContainText('Cuánto se separan: 3 grados');
	await revisar(page);

	await page.goto('fichas/minimos-cuadrados/entender');
	await hasta(() => mesa.getByRole('slider', { name: 'Peso' }).fill('5'), 'y se llega de pie');
	await revisar(page);

	await page.goto('fichas/regresion-lineal/a-mano');
	await expect(mesa).toContainText('Bájalo todo lo que puedas.');
	await revisar(page);

	await page.goto('fichas/potencia-iterada/a-mano');
	await hasta(async () => {
		await pulsar('20 y 0');
		await pulsar('Pasa un año');
	}, 'Año 1.');
	for (let i = 0; i < 3; i++) await pulsar('Pasa un año');
	await expect(mesa).toContainText('Año 4.');
	await expect(mesa).toContainText('120 pollos');
	await revisar(page);

	await page.goto('fichas/transformada-de-fourier/a-mano');
	await hasta(() => pulsar('1'), 'Tecla 1: 697 y 1209 vueltas por segundo.');
	await pulsar('#');
	await expect(mesa).toContainText('Tecla #: 941 y 1477 vueltas por segundo.');
	await revisar(page);

	await page.goto('fichas/transformada-de-fourier/al-limite');
	const vueltas = mesa.getByRole('slider', { name: 'Vueltas' });
	await hasta(() => vueltas.fill('7'), 'La onda da 7 vueltas. Por los puntos, parece que da 1.');
	await revisar(page);

	await page.goto('fichas/transformada-rapida/a-mano');
	const medidas = mesa.getByRole('slider', { name: 'Medidas' });
	await hasta(() => medidas.press('End'), /1.048.576/);
	await expect(mesa).toContainText('31 horas');
	await revisar(page);
});

test('en los datos grandes, lo que se mueve en el dibujo cambia la cuenta @telefono', async ({
	page
}) => {
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const tocar = (name: string) => escena.getByRole('button', { name, exact: true }).click();

	// Con tres cifras, sin cambiar filas sale mal; con dieciséis, bien las dos.
	await page.goto('fichas/pivoteo-parcial/ejecutar');
	await expect(resultado).toContainText('0.9998999899989999');
	await expect(escena.locator('.mal').first()).toBeVisible();
	await escena.getByRole('slider', { name: 'En una calculadora' }).press('End');
	await expect(escena.locator('.mal')).toHaveCount(0);
	await revisar(page);

	await page.goto('fichas/gram-schmidt/ejecutar');
	await expect(resultado).toContainText('[[8, 6], [0, 5]]');
	await paso.press('End');
	await escena.getByRole('button', { name: 'Punta de la flecha 1' }).press('ArrowRight');
	await expect(resultado).toContainText('[[8, 6], [1, 5]]');
	await paso.press('End');
	await tocar('Añadir otra flecha');
	await expect(resultado).toContainText('[4, -2]');
	await paso.press('End');
	await expect(escena).toContainText('Ha sobrado una');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/minimos-cuadrados/ejecutar');
	await expect(resultado).toContainText('= [2.0, 3.09');
	await paso.press('End');
	await tocar('Poner los de la función');
	await expect(escena).toContainText('empate');
	await revisar(page);

	await page.goto('fichas/regresion-lineal/ejecutar');
	await expect(resultado).toContainText('[4, 5, 9, 10, 12]');
	await paso.press('End');
	await tocar('5');
	await escena.getByRole('slider', { name: 'Vale' }).press('Home');
	await expect(resultado).toContainText('[4, 5, 9, 10, 0]');
	await revisar(page);

	await page.goto('fichas/potencia-iterada/ejecutar');
	await expect(resultado).toContainText('[[0, 4], [0.5, 1]], 12');
	await tocar('Giro');
	await expect(resultado).toContainText('[[0, -1], [1, 0]], 12');
	await paso.press('End');
	await expect(escena).toContainText('12 vueltas');
	await revisar(page);
});

test('en las dos transformadas, el dibujo cuenta los pasos y las parejas @telefono', async ({
	page
}) => {
	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });

	await page.goto('fichas/transformada-de-fourier/ejecutar');
	await expect(resultado).toContainText('[16, 3, 0, -3, -16, -3, 0, 3]');
	await escena.getByRole('slider', { name: 'La de 3 vueltas' }).press('Home');
	await expect(resultado).toContainText('[10, 7, 0, -7, -10, -7, 0, 7]');
	await paso.press('End');
	await expect(escena).toContainText('7 vueltas: a');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	// Ocho medidas son quince llamadas y doce multiplicaciones, en lugar de sesenta y cuatro.
	await page.goto('fichas/transformada-rapida/ejecutar');
	await expect(resultado).toContainText('en 15 llamadas');
	await paso.press('End');
	await expect(escena).toContainText('12 multiplicaciones. Con la de antes serían 64.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('una fórmula es un árbol: se monta a mano y se cambia tocando sus signos @telefono', async ({
	page
}) => {
	const mesa = page.getByRole('main');
	await page.goto('fichas/arboles-de-expresiones/a-mano');
	await expect(async () => {
		await mesa.getByRole('button', { name: '*, el 2.º' }).click();
		await expect(mesa).toContainText('Todavía no. Antes hay que tener x + 3.', { timeout: 500 });
	}).toPass();
	for (const signo of ['+, el 5.º', '*, el 2.º', '+, el 8.º'])
		await mesa.getByRole('button', { name: signo }).click();
	await expect(mesa).toContainText('La final es la suma de fuera.');
	await revisar(page);

	// Cuanto menos se corren las vallas, menos cuenta la esquina.
	await page.goto('fichas/derivacion-simbolica/a-mano');
	await expect(mesa).toContainText('Cada valla se corre 2 m');
	await expect(async () => {
		await mesa.getByRole('slider').press('End');
		await expect(mesa).toContainText('Cada valla se corre 1 cm', { timeout: 500 });
	}).toPass();
	await expect(mesa).toContainText('16,01');
	await revisar(page);

	const escena = page.locator('.escena');
	const resultado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const signo = (nombre: string) => escena.getByRole('button', { name: nombre, exact: true });
	await page.goto('fichas/evaluar-expresiones/ejecutar');
	await expect(resultado).toContainText('= 11.0');
	await signo('+: cambiarlo por -').click();
	await expect(resultado).toContainText('= -7.0');

	await page.goto('fichas/arboles-de-expresiones/ejecutar');
	await expect(resultado).toContainText('( ( 2 * ( x + 3 ) ) + 1 )');
	await signo('*: cambiarlo por +').click();
	await expect(resultado).toContainText('( ( 2 + ( x + 3 ) ) + 1 )');

	// En el árbol solo se tocan los signos.
	await page.goto('fichas/derivacion-simbolica/ejecutar');
	await expect(resultado).toContainText('en 7 llamadas');
	await expect(signo('x')).toHaveCount(0);
	await signo('+').click();
	await expect(resultado).toContainText("derivar(leer_formula('x * x * ( 3 * x )')");
	await paso.press('End');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);

	await page.goto('fichas/simplificacion-de-expresiones/ejecutar');
	await expect(resultado).toContainText('= ( ( x + x ) + 3 )');
	await signo('*').nth(2).click();
	await expect(resultado).toContainText('= ( ( ( x + x ) + x ) + 3 )');
	await paso.press('End');
	await expect(escena).toContainText('quedan 7.');
	expect(await fuera(page)).toEqual([]);
	await revisar(page);
});

test('un texto se escribe entre comillas, y si no, se dice', async ({ page }) => {
	await page.goto('fichas/torres-de-hanoi/ejecutar');
	const hasta = page.getByRole('textbox', { name: 'hasta', exact: true });
	await expect(hasta).toHaveValue('"C"');
	await hasta.fill('C');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByText('no es un texto. Escríbelo entre comillas, como "A".')).toBeVisible();
	await hasta.fill('"Z"');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.locator('.resultado')).toContainText("hanoi(3, 'A', 'Z', 'B')");
	await expect(page.locator('.dibujo')).toBeVisible();
});

test('un tramo se estira con el ratón y con el teclado @telefono', async ({ page }) => {
	await page.goto('fichas/sumas-acumuladas/ejecutar');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	const comienzo = page.getByRole('slider', { name: 'Comienzo del tramo' });
	const final = page.getByRole('slider', { name: 'Final del tramo' });
	await expect(page.getByText('Mueve los bordes hasta que sume 11.')).toBeVisible();
	await final.press('ArrowRight');
	await expect(page.getByText('4 + 2 + 7 = 13. Con una resta: 13 − 0 = 13.')).toBeVisible();
	const dibujo = (await page.locator('.fronteras svg').boundingBox())!;
	await final.hover();
	await page.mouse.down();
	await page.mouse.move(dibujo.x + dibujo.width - 5, dibujo.y + 80, { steps: 4 });
	await page.mouse.up();
	await expect(final).toHaveAttribute('aria-valuenow', '5');
	for (let i = 0; i < 2; i++) await comienzo.press('ArrowRight');
	await expect(page.getByText('7 + 1 + 3 = 11. Con una resta: 17 − 6 = 11.')).toBeVisible();
	await expect(page.getByText('Es el que buscabas.')).toBeVisible();
	for (let i = 0; i < 9; i++) await comienzo.press('ArrowRight');
	await expect(page.getByText('Un tramo vacío: 17 − 17 = 0.')).toBeVisible();
});

test('la lista crece y se compara el trabajo de cada método @telefono', async ({ page }) => {
	await page.goto('fichas/subarreglo-maximo/ejecutar');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	const trabajo = page.locator('.escena li b');
	await expect(trabajo).toHaveText(['120', '44', '8']);
	const duplicar = page.getByRole('button', { name: 'Duplicar la lista' });
	for (const veces of [
		['816', '152', '16'],
		['5984', '560', '32'],
		['45 760', '2144', '64']
	]) {
		await duplicar.click();
		await expect(trabajo).toHaveText(veces);
	}
	await expect(duplicar).toBeDisabled();
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('un rectángulo se estira para empezar con otro lado @telefono', async ({ page }) => {
	await page.goto('fichas/raiz-por-el-metodo-de-heron/ejecutar');
	const dado = page.locator('.resultado');
	await expect(dado).toContainText('en 5 vueltas');
	const lado = page.getByRole('slider', { name: 'Primer intento' });
	await expect(lado).toHaveAttribute('aria-valuenow', '10');
	await lado.press('ArrowLeft');
	await expect(dado).toHaveText(/^heron\(20, 9\.5\)/);
	await expect(lado).toBeFocused();
	const caja = (await lado.boundingBox())!;
	const [x, y] = [caja.x + caja.width / 2, caja.y + caja.height / 2];
	await page.mouse.move(x, y);
	await page.mouse.down();
	await page.mouse.move(x - 90, y, { steps: 5 });
	await page.mouse.up();
	expect(Number(await lado.getAttribute('aria-valuenow'))).toBeLessThan(8);
	// Con 4.5 bastan tres vueltas, y es el único: lo pregunta la ficha.
	for (let i = 0; i < 40; i++) {
		const ahora = (await lado.getAttribute('aria-valuenow'))!;
		if (ahora === '4.5') break;
		await lado.press(Number(ahora) > 4.5 ? 'ArrowLeft' : 'ArrowRight');
		await expect(lado).not.toHaveAttribute('aria-valuenow', ahora); // cada tecla, a su tiempo
	}
	await expect(dado).toContainText('en 3 vueltas');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(lado).toHaveCount(0); // solo se elige al empezar
	const buenas = await page.locator('.escena li b').allInnerTexts();
	expect(buenas.map((cifras) => cifras.length)).toEqual([2, 5, 10, 16]);
});

test('se ponen y se quitan pesas, y siempre falta algo @telefono', async ({ page }) => {
	await page.goto('fichas/punto-flotante-por-dentro/ejecutar');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(page.getByText('faltan 0.00014648.')).toBeVisible();
	await expect(page.getByText('desde aquí se repite')).toBeVisible();
	const poner = page.getByRole('button', { name: 'Poner una pesa' });
	for (let i = 13; i <= 16; i++) {
		await poner.click();
		await expect(page.locator('.resultado')).toContainText(`en ${i} vueltas`);
	}
	await expect(poner).toBeDisabled();
	await expect(page.getByText('faltan 0.00000916.')).toBeVisible();
	await page.getByRole('textbox', { name: 'num' }).fill('3');
	await page.getByRole('textbox', { name: 'den' }).fill('8');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByText('cifras_binarias(3, 8, 16)')).toBeVisible();
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(page.getByText('Las cifras suman 0.375, justo 3 entre 8: es exacta.')).toBeVisible();
	await expect(page.getByText('desde aquí se repite')).toHaveCount(0);
});

test('una función se escribe como un dato más, y se ve su curva @telefono', async ({ page }) => {
	await page.goto('fichas/biseccion/ejecutar');
	const frase = page.locator('.frase');
	const siguiente = page.getByRole('button', { name: 'Siguiente' });
	for (let i = 0; i < 2; i++) await siguiente.click();
	await expect(frase).toHaveText('En 4.0 vale 2.72. ¿Qué mitad conserva el cambio de signo?');
	await expect(page.locator('.signo')).toHaveText(['+', '+', '−']);
	await page.getByRole('button', { name: 'La de la izquierda' }).click();
	await expect(page.locator('.replica')).toContainText('en 0 y en 4.0 es el mismo');
	await page.getByRole('button', { name: 'La de la derecha' }).click();
	await expect(frase).toContainText('el cambio está entre 4.0 y 8');

	const f = page.getByRole('textbox', { name: 'f', exact: true });
	const ejecutar = page.getByRole('button', { name: 'Ejecutar' });
	await f.fill('x**2 - 2');
	await ejecutar.click();
	await expect(page.locator('.aviso').first()).toContainText('no es una función de un dato');
	await f.fill('lambda x: x**2 - 2');
	await ejecutar.click();
	await expect(page.locator('.resultado')).toContainText('= 1.41421356');
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(frase).toContainText('Ahí la función ya vale casi 0.');
	// Donde no existe, la curva se corta en lugar de dibujar una raya de arriba abajo.
	await f.fill('lambda x: 1 / x');
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('-1');
	await ejecutar.click();
	await expect(page.locator('.resultado')).toContainText('1 / x, -1, 8)');
	expect((await page.locator('.curva').first().getAttribute('d'))?.match(/M/g)?.length).toBe(2);
});

test('dos puntos se acercan hasta que la curva es una escalera @telefono', async ({ page }) => {
	await page.goto('fichas/derivada-numerica/ejecutar');
	const dado = page.locator('.resultado');
	await expect(dado).toContainText('= 2.6');
	const lejos = page.getByRole('slider', { name: 'Cuánto se apartan los puntos' });
	await expect(lejos).toHaveAttribute('aria-valuenow', '0');
	await lejos.press('ArrowRight');
	await expect(dado).toContainText('2, 0.1) = 2.402');
	await expect(lejos).toBeFocused();
	// Cuatro de golpe, antes de que Python conteste: no se pierde ninguna.
	await lejos.evaluate((barras) => {
		for (let i = 0; i < 4; i++)
			barras.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
	});
	await expect(lejos).toHaveAttribute('aria-valuetext', /^h = 1e-05, 1\d cifras buenas$/);
	await lejos.press('End');
	await expect(dado).toContainText('2, 1e-16) = 0.0');
	await expect(page.getByText('Los dos puntos son ya el mismo número.')).toBeVisible();
});

test('se cambia el comienzo hasta que la recta lleva a algún sitio @telefono', async ({ page }) => {
	await page.goto('fichas/metodo-de-newton/ejecutar');
	const dado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	const f = page.getByRole('textbox', { name: 'f', exact: true });
	await paso.press('End');
	const buenas = async () =>
		(await page.locator('.escena li b').allInnerTexts()).map((x) => x.replace(/\D/g, '').length);
	expect(await buenas()).toEqual([0, 0, 1, 3, 5, 16]);
	await f.fill('lambda x: x**3 - 2 * x + 2');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(dado).toContainText('= None');
	await paso.press('End');
	await expect(page.getByText('Después de 50 vueltas no ha llegado.')).toBeVisible();
	await page.getByRole('slider', { name: 'Empieza en 0' }).press('Home');
	await expect(dado).toContainText('= -1.769292354');
	// Donde está llana, la recta no llega a 0: se dice, y no se inventa un resultado.
	await f.fill('lambda x: x * x - 4');
	await page.getByRole('textbox', { name: 'x', exact: true }).fill('0');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(dado).toContainText('ZeroDivisionError');
	await paso.press('End');
	await expect(page.locator('.frase')).toHaveText('Falla en la línea 10, y no devuelve nada.');
	await expect(page.getByText('Esta recta no llega a 0 en ningún sitio.')).toBeVisible();
});

test('con más trozos se equivoca menos, y con arcos mucho menos @telefono', async ({ page }) => {
	await page.goto('fichas/punto-medio-y-trapecio/ejecutar');
	const dado = page.locator('.resultado');
	const paso = page.getByRole('slider', { name: 'Paso' });
	await expect(dado).toContainText('= 13.2');
	await page.getByRole('button', { name: /^Se equivoca en 0\.1\s+con 8 trozos$/ }).click();
	await expect(dado).toContainText('4, 8) = 12.89999');
	await paso.press('End');
	await expect(page.getByText('El área es 12.8: sobran 0.1.')).toBeVisible();

	await page.goto('fichas/regla-de-simpson/ejecutar');
	await paso.press('End');
	await expect(page.getByText('El área es 226.08: sobran 0.26.')).toBeVisible();
	await expect(page.locator('.veces')).toHaveText(['×1', '×4', '×2', '×4', '×1']);
	await page
		.getByRole('button', { name: /^2 trozos: con rectas .+ 22\s*, y con arcos, en 4\.2$/ })
		.click();
	await expect(dado).toContainText('5, 2) = 230.26');
	await page.getByRole('textbox', { name: 'n', exact: true }).fill('3');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(dado).toContainText('5, 3) =');
	await paso.press('End');
	await expect(page.getByText('El último trozo no tiene pareja')).toBeVisible();
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('la pregunta se contesta solo con el teclado', async ({ page }) => {
	await page.goto('fichas/criba-de-eratostenes/ejecutar');
	const paso = page.getByRole('slider', { name: 'Paso' });
	await paso.focus();
	for (let i = 0; i < 5; i++) await page.keyboard.press('ArrowRight');
	await expect(page.locator('.frase')).toContainText('¿Cuál es el primer múltiplo de 2');
	const casilla = casillas(page);
	await casilla(2).focus();
	await page.keyboard.press('ArrowDown');
	await expect(casilla(12)).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(casilla(4)).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(page.locator('.frase')).toContainText('Eso es. El 4');
	await expect(page.getByRole('button', { name: 'Siguiente' })).toBeFocused();
});

test('sin dibujo no hay pregunta, pero sí frase', async ({ page }) => {
	await page.goto('fichas/criba-de-eratostenes/ejecutar');
	await expect(page.locator('.resultado')).toContainText('criba(');
	await page.getByRole('textbox', { name: 'n', exact: true }).fill('5000');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByText('El dibujo sale con enteros del 2 al 100.')).toBeVisible();
	await expect(page.locator('.resultado')).toContainText('(669 elementos)');
	await page.getByRole('slider', { name: 'Paso' }).fill('5');
	await expect(page.locator('.frase')).toHaveText('Toca tachar los múltiplos de 2, desde el 4.');
});

test('la portada y los demás pasos son accesibles', async ({ page }) => {
	test.slow(); // dieciocho revisiones, y en Safari cada una tarda dos segundos
	const pasos = ['a-mano', 'predecir', 'entender', 'cambiar', 'al-limite'];
	for (const ruta of [
		'./',
		'aprender',
		'aprender/4',
		...pasos.map((paso) => `fichas/criba-de-eratostenes/${paso}`),
		'fichas/subarreglo-maximo/entender'
	]) {
		await page.goto(ruta);
		if (ruta.endsWith('cambiar')) await expect(editor(page)).toBeVisible();
		await revisar(page);
	}
});

test('ninguna página de Aprender deja un error en la consola', async ({ page, browserName }) => {
	test.skip(browserName === 'webkit', 'Se queja de lo que corta al pasar a la página siguiente');
	test.slow(); // son más de cien páginas
	page.on('console', (mensaje) => {
		if (mensaje.type() === 'error') errores.push(`${page.url()}: ${mensaje.text()}`);
	});
	const pasos = ['a-mano', 'predecir', 'ejecutar', 'entender', 'cambiar', 'al-limite'];
	pasos.push('variantes', 'en-la-practica', 'resolver');
	const etapas = Array.from({ length: 16 }, (_, i) => `aprender/${i + 1}`);
	for (const ruta of [
		...etapas,
		...etapas.map((etapa) => `${etapa}/mezclados`),
		// De cada ficha, un paso, y cada vez uno distinto.
		...Object.keys(FICHAS).map((id, i) => `fichas/${id}/${pasos[i % pasos.length]}`)
	])
		await page.goto(ruta);
});

test('una dirección que no existe lo dice', async ({ page }) => {
	await page.goto('fichas/no-existe/a-mano');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página no existe');
});
