import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { bloque, codigo } from './cuaderno.ts';

const zona = (page: Page, nombre: string) =>
	page.getByRole('region', { name: nombre, exact: true });
const casilla = (page: Page, nombre: string, fila: number, columna: number) =>
	page.getByLabel(`${nombre}, fila ${fila}, columna ${columna}`, { exact: true });
const formula = (page: Page, nombre: string) => page.getByLabel(`${nombre}, como en papel`);
const linea = (page: Page) => page.getByLabel('Lo que quieres calcular');
const boton = (donde: ReturnType<typeof zona>, nombre: string) =>
	donde.getByRole('button', { name: nombre, exact: true });
/** Cada resultado, el último primero. */
const resultado = (page: Page, lugar = 1) => page.getByRole('article').nth(lugar - 1);
const casillas = (page: Page, nombre: string) =>
	zona(page, nombre)
		.getByRole('textbox')
		.evaluateAll((cajas) =>
			cajas.flatMap((c) => (c.closest('td') ? [c] : [])).map((c) => (c as HTMLInputElement).value)
		);
const cabe = async (page: Page) =>
	expect(
		await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
	).toBeLessThanOrEqual(0);

type Area = 'Fórmulas' | 'Ecuaciones' | 'Números' | 'Datos' | 'Probabilidad' | 'Conjuntos';
async function abrir(page: Page, area?: Area) {
	await page.goto('calculadora');
	if (area) await page.getByRole('button', { name: area, exact: true }).click();
}

test('una matriz se invierte, y el resultado se vuelve a usar @telefono', async ({ page }) => {
	await abrir(page);
	// Trae un ejemplo: el primer botón ya da algo.
	await boton(zona(page, 'A'), 'Inversa').click();
	await expect(resultado(page).getByRole('heading')).toHaveText('Inversa de A');
	await expect(resultado(page)).toContainText('A.inv()');
	await expect(resultado(page)).toBeInViewport();
	await resultado(page).getByRole('button', { name: 'Usar como B' }).click();
	expect(await casillas(page, 'B')).toEqual(['3', '-1', '-5', '2']);
	await boton(zona(page, 'Con las dos'), 'A × B').click();
	await resultado(page).getByRole('button', { name: 'Usar como A' }).click();
	expect(await casillas(page, 'A')).toEqual(['1', '0', '0', '1']);
	await cabe(page);

	// Si en su sitio había algo escrito a mano, se puede recuperar.
	await casilla(page, 'B', 1, 1).fill('7');
	await resultado(page).getByRole('button', { name: 'Usar como B' }).click();
	expect(await casillas(page, 'B')).toEqual(['1', '0', '0', '1']);
	await page.getByRole('button', { name: 'Deshacer' }).click();
	expect(await casillas(page, 'B')).toEqual(['7', '-1', '-5', '2']);

	// Lo mismo otra vez no se repite, y con otros datos sí.
	await linea(page).fill('2A + 3B');
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('2*A + 3*B');
	await linea(page).press('Enter');
	await expect(page.getByRole('article')).toHaveCount(3);
	await casilla(page, 'A', 1, 1).fill('1/2');
	await linea(page).press('Enter');
	await expect(page.getByRole('article')).toHaveCount(4);
});

test('una línea para todo: dice qué es, y ofrece qué hacer @telefono', async ({ page }) => {
	await abrir(page);
	const ofertas = page.getByRole('group', { name: 'Qué se puede hacer' });
	await page.getByRole('button', { name: 'x^2 - 5x = -6' }).click();
	await expect(linea(page)).toBeFocused();
	await expect(page.getByText('Una ecuación', { exact: true })).toBeVisible();
	await expect(ofertas.getByRole('button')).toHaveText([
		'Resolver',
		'Dibujar de -5 a 5',
		'Probar con 2'
	]);
	// Intro hace lo primero, en su área.
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('Solución de la ecuación 1');
	await expect(page.getByRole('button', { name: 'Ecuaciones', exact: true })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await cabe(page);

	// Lo que se dice de las casillas de un botón queda en ellas.
	await linea(page).fill('integral de x^2 de 0 a 3');
	await ofertas.getByRole('button', { name: 'Integrar de 0 a 3' }).click();
	await expect(resultado(page)).toContainText('integrate(f, (x, 0, 3))');
	await expect(formula(page, 'f')).toHaveValue('x^2');

	// Lo que se había escrito en el área se puede recuperar.
	await formula(page, 'f').fill('x + 7');
	await linea(page).fill('derivar cos x');
	await linea(page).press('Enter');
	await expect(formula(page, 'f')).toHaveValue('cos x');
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(formula(page, 'f')).toHaveValue('x + 7');

	// La letra que se busca se puede decir.
	await linea(page).fill('despejar y en 2x + 3y = 6');
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('solve(ecuacion_1, y)');

	// Con dudas pregunta, y mientras tanto no calcula nada.
	const cuantas = await page.getByRole('article').count();
	await linea(page).fill('4, 8');
	await expect(page.getByText('¿Qué es?')).toBeVisible();
	await expect(ofertas).toHaveCount(0);
	await linea(page).press('Enter');
	await expect(page.getByRole('article')).toHaveCount(cuantas);
	await page.getByRole('button', { name: 'Dos números: 4 y 8' }).click();
	await ofertas.getByRole('button', { name: 'mcd y mcm' }).click();
	await expect(resultado(page).getByRole('heading')).toHaveText('mcd y mcm de a y b');
	await expect(formula(page, 'b')).toHaveValue('8');

	// Lo que se pide y no se puede dice por qué, e Intro no hace otra cosa.
	await linea(page).fill('inversa de 1 2 3; 4 5 6');
	await expect(page.getByText('Hace falta una matriz cuadrada, y A es de 2 × 3.')).toBeVisible();
	await linea(page).press('Enter');
	await expect(page.getByRole('article')).toHaveCount(cuantas + 1);
	await cabe(page);
});

test('en la línea se hace una cuenta con matrices escritas ahí mismo @telefono', async ({
	page
}) => {
	await abrir(page);
	await linea(page).fill('(1 2; 3 4) × (0 1; 1 0)');
	await expect(page.getByText('Dos matrices', { exact: true })).toBeVisible();
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('A por B');
	await expect(resultado(page)).toContainText('A*B');
	expect(await casillas(page, 'B')).toEqual(['0', '1', '1', '0']);
	// Con más cosas, se calcula entera. La que no se escribe es la que ya había.
	await linea(page).fill('2 [1 1; 1 1] + B');
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('2*A + B');
	expect(await casillas(page, 'A')).toEqual(['1', '1', '1', '1']);
	expect(await casillas(page, 'B')).toEqual(['0', '1', '1', '0']);
	await cabe(page);
});

test('en la línea se pega una tabla, y es una matriz', async ({ page }) => {
	await abrir(page, 'Números');
	await linea(page).evaluate((caja) => {
		const portapapeles = new DataTransfer();
		portapapeles.setData('text', '1\t0,5\n4\t5\n');
		caja.dispatchEvent(
			new ClipboardEvent('paste', { clipboardData: portapapeles, bubbles: true, cancelable: true })
		);
	});
	await expect(linea(page)).toHaveValue('1 0,5; 4 5');
	await expect(page.getByText('Una matriz de 2 × 2')).toBeVisible();
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('Todo sobre A');
	expect(await casillas(page, 'A')).toEqual(['1', '0,5', '4', '5']);
});

test('un vector trae sus botones, y dos, los suyos @telefono', async ({ page }) => {
	await abrir(page);
	const A = zona(page, 'A');
	await expect(boton(A, 'Inversa')).toBeVisible();
	await linea(page).fill('ángulo entre (1, 0) y (1, 1)');
	await expect(page.getByText('Dos vectores')).toBeVisible();
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('El ángulo entre A y B');
	await expect(resultado(page)).toContainText('Son 45°.');
	// Lo que pide una matriz cuadrada se va, y llega lo de los vectores.
	await expect(boton(A, 'Inversa')).toBeHidden();
	await boton(A, 'Longitud').click();
	await expect(resultado(page).getByRole('heading')).toHaveText('Longitud de A');
	const dos = zona(page, 'Con las dos');
	await expect(boton(dos, 'A × B')).toBeHidden();
	await boton(dos, 'Dibujarlos').click();
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await cabe(page);
	await A.getByRole('button', { name: 'Añadir una columna a A' }).click();
	await expect(boton(A, 'Inversa')).toBeVisible();
	await expect(boton(A, 'Longitud')).toBeHidden();
});

test('lo que se busca de vectores se ve, aunque haya otra cosa @telefono', async ({ page }) => {
	await abrir(page);
	await casilla(page, 'A', 1, 1).fill('7');
	await page.getByRole('button', { name: /^Buscar/ }).click();
	await page.getByRole('combobox', { name: 'Buscar' }).fill('producto vectorial');
	await page.keyboard.press('Enter');
	await expect(boton(zona(page, 'Con las dos'), 'Producto vectorial')).toBeInViewport();
	// Lo que había no se pierde.
	await page.getByRole('button', { name: /^(Deshacer|Recuperar)/ }).click();
	await expect(casilla(page, 'A', 1, 1)).toHaveValue('7');
});

test('una función a trozos, y una ecuación con derivadas @telefono', async ({ page }) => {
	await abrir(page);
	await linea(page).fill('x^2 si x < 0; x + 1 si no');
	await expect(page.getByText('Una función de x, a trozos')).toBeVisible();
	await page.getByRole('button', { name: 'Derivar', exact: true }).first().click();
	await expect(resultado(page)).toContainText('puede no haber derivada');
	await boton(zona(page, 'f'), 'Límite en 0').click();
	await expect(resultado(page)).toContainText('No tiene límite: por cada lado va a un sitio.');
	await cabe(page);

	await linea(page).fill("y'' + y = 0");
	await expect(page.getByText('Una ecuación diferencial')).toBeVisible();
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('C₁ y C₂ pueden ser cualquier número');
	const una = zona(page, 'Ecuación 1');
	await expect(una.getByRole('group', { name: /Qué se busca/ })).toBeHidden();
	await formula(page, 'Ecuación 1').fill("y'' + y = 0; y(0) = 1; y'(0) = 0");
	await boton(una, 'Dibujar de -5 a 5').click();
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await cabe(page);
});

test('lo que no se puede se ve apagado, y dice por qué', async ({ page }) => {
	await abrir(page);
	const A = zona(page, 'A');
	await A.getByRole('button', { name: 'Añadir una columna a A' }).click();
	const inversa = boton(A, 'Inversa');
	await expect(inversa).toHaveAttribute('aria-disabled', 'true');
	await inversa.click({ force: true });
	await expect(A.getByRole('status')).toHaveText(
		'Hace falta una matriz cuadrada, y A es de 2 × 3.'
	);
	await expect(page.getByRole('article')).toHaveCount(0);
	await linea(page).fill('2A + 3B');
	await expect(page.getByText('Para sumar o restar tienen que medir lo mismo')).toBeVisible();
	await linea(page).press('Enter');
	await expect(page.getByRole('article')).toHaveCount(0);
	// Lo que se quita vuelve al agrandar, y el motivo desaparece.
	await casilla(page, 'A', 1, 3).fill('9');
	const quitar = A.getByRole('button', { name: 'Quitar una columna a A' });
	await quitar.click();
	await expect(A.getByRole('status')).toBeEmpty();
	await A.getByRole('button', { name: 'Añadir una columna a A' }).click();
	await expect(casilla(page, 'A', 1, 3)).toHaveValue('9');
	// Una casilla que no se entiende dice cuál es.
	await casilla(page, 'A', 2, 1).fill('2 +');
	await expect(A).toContainText('A, fila 2, columna 1.');
});

test('la matriz se recorre con el teclado, y se pega una tabla', async ({ page }) => {
	await abrir(page);
	await casilla(page, 'B', 1, 1).click();
	await page.keyboard.type('7');
	await page.keyboard.press('Enter');
	await expect(casilla(page, 'B', 1, 2)).toBeFocused();
	await page.keyboard.press('ArrowDown');
	await expect(casilla(page, 'B', 2, 2)).toBeFocused();
	await casilla(page, 'B', 1, 1).evaluate((caja) => {
		const portapapeles = new DataTransfer();
		portapapeles.setData('text', '1\t0,5\t3\n4\t5\t6\n');
		caja.dispatchEvent(
			new ClipboardEvent('paste', { clipboardData: portapapeles, bubbles: true, cancelable: true })
		);
	});
	expect(await casillas(page, 'B')).toEqual(['1', '0.5', '3', '4', '5', '6']);
	await page.getByRole('button', { name: 'Cambiar A y B de sitio' }).click();
	expect(await casillas(page, 'A')).toEqual(['1', '0.5', '3', '4', '5', '6']);
});

test('una fórmula se escribe como en papel, y se ve cómo se ha entendido @telefono', async ({
	page
}) => {
	await abrir(page, 'Fórmulas');
	const f = zona(page, 'f');
	await formula(page, 'f').fill('1/2 x² sen x');
	await expect(f.getByText('Rational(1, 2)*x**2*sin(x)')).toBeVisible();
	await boton(f, 'Derivar').click();
	await expect(resultado(page).getByRole('heading')).toHaveText('Derivada de f');
	await resultado(page).getByRole('button', { name: 'Usar como g' }).click();
	await expect(formula(page, 'g')).toHaveValue(/cos\(x\)/);
	await cabe(page);

	// Con números es una calculadora corriente. Da el exacto y el decimal.
	await formula(page, 'f').fill('1/3 + 0,25');
	await formula(page, 'f').press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('Cuenta');
	await expect(resultado(page)).toContainText('0.5833333333');
	await expect(resultado(page)).toContainText('han entrado como fracciones');

	// Una palabra que no se conoce se dice, y no se puede calcular.
	await formula(page, 'f').fill('perro x');
	await expect(f).toContainText('perro');
	await expect(boton(f, 'Derivar')).toHaveAttribute('aria-disabled', 'true');

	// Con varias letras se elige respecto de cuál.
	await formula(page, 'f').fill('a x^2');
	await f.getByRole('combobox', { name: 'respecto de' }).selectOption('a');
	await boton(f, 'Integrar').click();
	await expect(resultado(page)).toContainText('integrate(f, a)');
});

test('una ecuación se resuelve, sola o con otra @telefono', async ({ page }) => {
	await abrir(page, 'Ecuaciones');
	const una = zona(page, 'Ecuación 1');
	const otra = zona(page, 'Ecuación 2');
	// Trae un ejemplo: el primer botón ya da algo.
	await boton(una, 'Resolver').click();
	await expect(resultado(page).getByRole('heading')).toHaveText('Solución de la ecuación 1');
	await expect(resultado(page)).toContainText('real_roots(ecuacion_1.lhs - ecuacion_1.rhs)');
	await boton(zona(page, 'Con las dos'), 'Resolverlas juntas').click();
	await expect(resultado(page)).toContainText('Son 2 soluciones.');
	await cabe(page);

	// Con varias letras se elige cuál se busca. Con varias ecuaciones, cuántas.
	await formula(page, 'Ecuación 2').fill('a x + b = y');
	const buscar = otra.getByRole('group', { name: 'Qué se busca en la ecuación 2' });
	await expect(buscar.getByRole('button', { pressed: true })).toHaveText(['x']);
	await buscar.getByRole('button', { name: 'b' }).click();
	await expect(buscar.getByRole('button', { pressed: true })).toHaveText(['b']);
	await boton(otra, 'Resolver').click();
	await expect(resultado(page)).toContainText('solve(ecuacion_2, b)');
	await formula(page, 'Ecuación 2').fill('a x + y = 1; x - y = 2');
	await buscar.getByRole('button', { name: 'x' }).click();
	await buscar.getByRole('button', { name: 'y' }).click();
	await cabe(page);

	// Una desigualdad dice dónde se cumple. Lo que no lleva signo no es una ecuación.
	await formula(page, 'Ecuación 2').fill('1 < x^2 < 4');
	await formula(page, 'Ecuación 2').press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('Dónde se cumple la ecuación 2');
	await formula(page, 'Ecuación 2').fill('x^2 - 4');
	await expect(otra).toContainText('falta el signo');
	await expect(boton(otra, 'Resolver')).toBeDisabled();
});

test('con números, lo que sale se vuelve a usar @telefono', async ({ page }) => {
	await abrir(page, 'Números');
	const a = zona(page, 'a');
	await boton(a, 'Divisores').click();
	await expect(resultado(page)).toContainText('Son 24, y suman 1170.');
	await cabe(page);
	await boton(zona(page, 'Con los dos'), 'mcd y mcm').click();
	await resultado(page).getByRole('button', { name: 'Usar…' }).click();
	await page.getByRole('menuitem', { name: 'mcm como a' }).click();
	await expect(formula(page, 'a')).toHaveValue('2520');
	// Lo que pide un entero se apaga con lo que no lo es, y dice por qué.
	await formula(page, 'a').fill('1/2');
	await boton(a, 'Factores').click({ force: true });
	await expect(a.getByRole('status')).toHaveText('Hace falta un entero, y a no lo es.');
	await formula(page, 'a').fill('3 + 4i');
	await boton(a, 'Como complejo').click();
	await expect(resultado(page)).toContainText('Son 53.1301°');
	// Con letras no es un número: eso va en Fórmulas.
	await formula(page, 'a').fill('2x');
	await expect(a).toContainText('Fórmulas');
	await expect(boton(a, 'Calcular')).toBeDisabled();
});

test('una lista de datos se mira entera, y dos dan una recta @telefono', async ({ page }) => {
	await abrir(page);
	await linea(page).fill('4; 8; 6; 8; 5; 9');
	await expect(page.getByText('Una lista de 6 datos')).toBeVisible();
	// Es lo primero que se calcula: Python aún no ha traído ninguna librería.
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('heading')).toHaveText('Todo sobre x');
	await expect(resultado(page)).toContainText('Sale 2 veces.');
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await expect(resultado(page)).not.toContainText('Python no ha podido');
	await cabe(page);

	// Con distinta cantidad no hay parejas, y se dice.
	const dos = zona(page, 'Con las dos');
	await expect(boton(dos, 'Ajustar una recta')).toHaveAttribute('aria-disabled', 'true');
	await formula(page, 'x').fill('1; 2; 3; 4');
	await formula(page, 'y').fill('3; 5; 7; 9');
	await boton(dos, 'Ajustar una recta').click();
	await expect(resultado(page)).toContainText('linear_regression(x, y)');
	await resultado(page).getByRole('button', { name: 'y como f' }).click();
	await expect(formula(page, 'f')).toHaveValue('2x + 1');
	await cabe(page);
});

test('dos columnas de una hoja de cálculo son dos listas', async ({ page }) => {
	await abrir(page, 'Datos');
	await formula(page, 'x').evaluate((caja) => {
		const portapapeles = new DataTransfer();
		portapapeles.setData('text/plain', 'horas\tnota\n1\t4,5\n2\t6\n3\t8\n');
		const pegar = { clipboardData: portapapeles, bubbles: true, cancelable: true };
		caja.dispatchEvent(new ClipboardEvent('paste', pegar));
	});
	await expect(formula(page, 'x')).toHaveValue('1; 2; 3');
	await expect(formula(page, 'y')).toHaveValue('4,5; 6; 8');
});

test('una probabilidad se pregunta como en clase, o se elige @telefono', async ({ page }) => {
	await abrir(page);
	await linea(page).fill('P(X <= 3) con Binomial(10, 1/2)');
	await expect(page.getByText('Una probabilidad', { exact: true })).toBeVisible();
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('Unas 17 de cada 100 veces.');
	await expect(resultado(page)).toContainText('0.171875');
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await resultado(page).getByRole('button', { name: 'Comprobar' }).click();
	await expect(resultado(page)).toContainText('Comprobado.');
	await cabe(page);

	// Al elegir, se escribe un ejemplo, y los botones proponen números suyos.
	const x = zona(page, 'X');
	await page.getByLabel('Cómo sale X').selectOption({ label: 'Normal: la campana' });
	await expect(formula(page, 'X')).toHaveValue('Normal(170, 8)');
	await expect(boton(x, 'Como mucho 178')).toBeVisible();
	await expect(boton(x, 'Justo 178')).toHaveAttribute('aria-disabled', 'true');
	await boton(x, 'Como mucho 178').click();
	await expect(resultado(page)).toContainText('X.cdf(178)');
	await expect(resultado(page)).toContainText('Unas 84 de cada 100 veces.');

	await formula(page, 'X').fill('1: 0,2; 2: 0,5');
	await expect(x).toContainText('suman 0.7');
});

test('los conjuntos se juntan y se dibujan, y una frase tiene su tabla @telefono', async ({
	page
}) => {
	await abrir(page, 'Conjuntos');
	await formula(page, 'A').fill('{1, 2, 3}');
	await boton(page.getByRole('main'), 'Unión').click();
	await expect(resultado(page)).toContainText('Son 5.');
	await expect(resultado(page)).toContainText('A | B');
	await resultado(page).getByRole('button', { name: 'Usar como A' }).click();
	await expect(formula(page, 'A')).toHaveValue('{1, 2, 3, 4, 5}');
	// Al elegir otra cosa salen sus botones, y al volver sigue lo que había.
	await page.getByLabel('Qué es A').selectOption({ label: 'Una frase lógica' });
	await expect(boton(zona(page, 'A'), 'Subconjuntos')).toHaveCount(0);
	await boton(zona(page, 'A'), 'Tabla de verdad').click();
	await expect(resultado(page).getByRole('row')).toHaveCount(9);
	await cabe(page);
	await page.getByLabel('Qué es A').selectOption({ label: 'Un conjunto' });
	await expect(formula(page, 'A')).toHaveValue('{1, 2, 3, 4, 5}');
	// La línea también lo entiende.
	await linea(page).fill('inversa de (1 3 2)(4 5)');
	await linea(page).press('Enter');
	await expect(resultado(page)).toContainText('(123)(45)');
	await expect(page.getByLabel('Qué es A')).toHaveValue('permutacion');
});

test('en una red se busca el camino más corto, y se ve pintado @telefono', async ({ page }) => {
	await abrir(page);
	await linea(page).fill('camino más corto de Lugo a Porto en Lugo-Vigo: 90, Vigo-Porto: 150');
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await expect(resultado(page)).toContainText('En total mide 240, con 2 líneas.');
	await cabe(page);
	await resultado(page).getByRole('button', { name: 'Comprobar' }).click();
	await expect(resultado(page)).toContainText('Comprobado.');
	// El botón propone puntos de la red que hay escrita.
	await formula(page, 'G').fill('a-b, b-c, c-d');
	await boton(zona(page, 'G'), 'Camino más corto de a a d').click();
	await expect(resultado(page)).toContainText('Camino más corto de a a d');
	await boton(page.getByRole('main'), '¿Son la misma?').click();
	await expect(resultado(page)).toContainText('No: G tiene 4 puntos, y H, 5.');
});

test('cada cuenta es un bloque de un cuaderno del laboratorio', async ({ page }) => {
	await abrir(page);
	await boton(zona(page, 'A'), 'Determinante').click();
	await expect(resultado(page).getByRole('button', { name: 'Abrir en el cuaderno' })).toBeVisible();
	await boton(zona(page, 'B'), 'Rango').click();
	await expect(resultado(page).getByRole('button', { name: 'Abrir en el cuaderno' })).toBeVisible();
	// Una que falla no deja bloque: pararía «Ejecutar todo».
	await casilla(page, 'A', 1, 1).fill('0');
	await casilla(page, 'A', 1, 2).fill('0');
	await boton(zona(page, 'A'), 'Inversa').click();
	await expect(resultado(page)).toContainText('No tiene inversa: su determinante es 0.');
	await expect(resultado(page)).toContainText('A.inv()');

	await resultado(page, 3).getByRole('button', { name: 'Abrir en el cuaderno' }).click();
	await expect(page).toHaveTitle('Calculadora · Laboratorio');
	await expect(codigo(page, 1)).toBeFocused();
	await expect(codigo(page, 1)).toContainText('# Determinante de A');
	await expect(page.locator('.cm-content')).toHaveCount(2);
	// Lo que dio sigue ahí: es el mismo Python.
	await expect(bloque(page, 1).locator('.valor')).toHaveText('1');
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(bloque(page, 2).locator('.orden')).not.toContainText('[2]');
	await expect(bloque(page, 2).locator('.valor')).toHaveText('2');
	await codigo(page, 2).press('ControlOrMeta+End');
	await page.keyboard.type(' + 1');

	// Al quitar una cuenta se va su bloque, si no lo has cambiado.
	await page.getByRole('link', { name: 'Calculadora', exact: true }).click();
	await resultado(page, 3).getByRole('button', { name: 'Quitar: Determinante de A' }).click();
	await expect(page.getByRole('article')).toHaveCount(2);
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(page.getByRole('article')).toHaveCount(3);
	await page.getByRole('button', { name: 'Con todos los resultados' }).click();
	await page.getByRole('menuitem', { name: 'Quitar todos' }).click();
	await expect(page.getByRole('article')).toHaveCount(0);
	await page.getByRole('button', { name: 'Abrir el cuaderno' }).click();
	await expect(page.locator('.cm-content')).toHaveCount(1);
	await expect(codigo(page, 1)).toContainText('+ 1');
});

test('los resultados siguen ahí otro día, sin esperar a Python', async ({ page }) => {
	await abrir(page, 'Fórmulas');
	await formula(page, 'f').fill('x^2 - 2');
	await boton(zona(page, 'f'), 'Dónde vale cero').click();
	await expect(resultado(page)).toContainText('1.414213562');
	await boton(zona(page, 'f'), 'Dibujar de -5 a 5').click();
	await expect(resultado(page).getByRole('img', { name: 'Gráfica de f' })).toBeVisible({
		timeout: 40_000
	});
	await page.route('**/*pyodide*', (ruta) => ruta.abort());
	await page.reload();
	await expect(formula(page, 'f')).toHaveValue('x^2 - 2');
	await expect(resultado(page, 2)).toContainText('1.414213562');
	await expect(resultado(page).getByRole('button', { name: 'Dibujar otra vez' })).toBeVisible();
});

test('«Ver todo» junta lo que siempre se mira, y deja un solo programa @telefono', async ({
	page
}) => {
	await abrir(page, 'Fórmulas');
	await formula(page, 'f').fill('x^3 - 3x');
	await boton(zona(page, 'f'), 'Ver todo').click();
	await expect(resultado(page).getByRole('term')).toHaveText([
		'Simplificada',
		'Dónde existe',
		'Dónde vale cero',
		'Sube y baja',
		'Asíntotas'
	]);
	await expect(resultado(page).getByRole('img', { name: 'Gráfica de f' })).toBeVisible();
	await cabe(page);
	// El programa es largo: se ve si se quiere. En el cuaderno es un solo bloque.
	await expect(resultado(page)).not.toContainText('real_roots');
	await resultado(page).getByRole('button', { name: 'Ver el código' }).click();
	await expect(resultado(page)).toContainText('donde_es_cero = real_roots(f)');
	await cabe(page);
	await resultado(page).getByRole('button', { name: 'Abrir en el cuaderno' }).click();
	await expect(page.locator('.cm-content')).toHaveCount(1);
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(bloque(page, 1).getByRole('img')).toBeVisible();
});

test('un resultado se comprueba por otro camino, y lleva a su ficha @telefono', async ({
	page
}) => {
	await abrir(page);
	await boton(zona(page, 'A'), 'Inversa').click();
	await resultado(page).getByRole('button', { name: 'Comprobar' }).click();
	await expect(resultado(page).getByRole('status')).toContainText(
		'Comprobado. A por su inversa da la identidad.'
	);
	await expect(resultado(page).getByRole('button', { name: 'Comprobar' })).toHaveCount(0);
	await cabe(page);
	// Sigue ahí al volver, y no deja otro bloque en el cuaderno.
	await page.reload();
	await expect(resultado(page).getByRole('status')).toContainText('Comprobado.');
	await resultado(page)
		.getByRole('link', { name: 'Cómo se hace: Inversa por Gauss-Jordan' })
		.click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inversa por Gauss-Jordan');
	// Y de la ficha se vuelve a la cuenta.
	await page.getByRole('link', { name: 'En la práctica' }).click();
	await page.getByRole('button', { name: 'Invertir una matriz' }).click();
	await expect(page).toHaveURL(/\/calculadora\/?$/);
	await expect(boton(zona(page, 'A'), 'Inversa')).toBeInViewport();
});

test('una cuenta que no acaba se detiene, y se puede seguir', async ({ page }) => {
	await abrir(page, 'Fórmulas');
	await formula(page, 'f').fill('1/(x^7 + x + a)');
	await boton(zona(page, 'f'), 'Integrar').click();
	await expect(resultado(page)).toContainText('Calculando…');
	await expect(resultado(page)).toContainText(/\d+ s/);
	await resultado(page).getByRole('button', { name: 'Detener' }).click();
	await expect(resultado(page)).toContainText('La detuviste antes de que terminara.');
	await boton(zona(page, 'g'), 'Derivar').click();
	await expect(resultado(page)).toContainText('diff(g, x)');
	await expect(resultado(page).getByRole('button', { name: 'Usar como f' })).toBeVisible();
});

test('la calculadora es accesible @telefono', async ({ page }) => {
	test.slow(); // dieciocho revisiones, en claro y en oscuro
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page);
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await linea(page).fill('y = x^2');
	await revisar();
	await linea(page).fill('');
	await page.getByText('Cómo se escribe').click();
	await zona(page, 'A').getByRole('button', { name: 'Más', exact: true }).click();
	await zona(page, 'A').getByRole('button', { name: 'Añadir una fila a A' }).click();
	await boton(zona(page, 'B'), 'Autovalores').click();
	await resultado(page).getByRole('button', { name: 'Ver el código entero' }).click();
	await expect(resultado(page)).toContainText('from sympy import Matrix');
	await revisar();
	await resultado(page).getByRole('button', { name: 'Comprobar' }).click();
	await expect(resultado(page).getByRole('status')).toContainText('Comprobado.');
	await revisar();
	await page.getByRole('button', { name: 'Fórmulas', exact: true }).click();
	await formula(page, 'f').fill('a x');
	await revisar();
	await formula(page, 'f').fill('x^2 - 2');
	await boton(zona(page, 'f'), 'Ver todo').click();
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await revisar();
	await page.getByRole('button', { name: 'Ecuaciones', exact: true }).click();
	await formula(page, 'Ecuación 1').fill('a x + y = 1; x - y = 2');
	await revisar();
	await page.getByRole('button', { name: 'Números', exact: true }).click();
	await boton(zona(page, 'a'), 'Divisores').click();
	await expect(resultado(page)).toContainText('Son 24');
	await revisar();
	await page.getByRole('button', { name: 'Probabilidad', exact: true }).click();
	await boton(zona(page, 'X'), 'Ver todo').click();
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await revisar();
	await linea(page).fill('tabla de verdad de p y q -> r');
	await linea(page).press('Enter');
	await expect(resultado(page).getByRole('table')).toBeVisible();
	await revisar();
	await page.getByRole('button', { name: 'Redes', exact: true }).click();
	await boton(zona(page, 'G'), 'Colorear').click();
	await expect(resultado(page).getByRole('img')).toBeVisible();
	await revisar();
});
