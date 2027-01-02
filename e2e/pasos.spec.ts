/** Ver paso a paso: un bloque, una función o un archivo, línea a línea y en los dos sentidos. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { definidas, soloDefine, ultimaLlamada } from '../src/lib/crear/leer.ts';
import { contarCambio, type Dicho } from '../src/lib/pasos.ts';
import { abrir, abrirCosa, bloque, codigo, ejecutar, memoria } from './cuaderno.ts';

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
const CUADRADOS = `def cuadrado(x):
    return x * x

def suma(xs):
    total = 0
    for x in xs:
        total += cuadrado(x)
    return total

print(suma([3, 4]))`;

const pieza = (page: Page) => page.getByRole('region', { name: /paso a paso$/ });
const boton = (page: Page, nombre: string) =>
	pieza(page).getByRole('button', { name: nombre, exact: true });
const hecho = (page: Page) => pieza(page).locator('.hecho dd');
const ahora = (page: Page) => pieza(page).locator('.ahora dd');
const linea = (page: Page) => pieza(page).locator('.linea.activa .numero');
const llamadas = (page: Page) =>
	pieza(page).getByRole('group', { name: 'Llamadas a medias' }).getByRole('button');
const paso = (page: Page) => pieza(page).getByRole('slider', { name: 'Paso' });
const variable = (page: Page, nombre: string) =>
	pieza(page)
		.locator('.variable')
		.filter({ has: page.locator('.nombre', { hasText: new RegExp(`^${nombre}$`) }) });
async function avanzar(page: Page, veces: number) {
	for (let i = 0; i < veces; i++) await boton(page, 'Siguiente').click();
}
async function verPasos(page: Page, lugar: number) {
	await page.getByRole('button', { name: `Ver paso a paso el bloque ${lugar}` }).click();
}

test('se sabe qué funciones define un código, y con qué se las llama', () => {
	expect(definidas(CUADRADOS)).toEqual([
		{ nombre: 'cuadrado', pide: 'x' },
		{ nombre: 'suma', pide: 'xs' }
	]);
	expect(definidas('@cache\ndef f(a, b=2):\n    return a')).toEqual([
		{ nombre: 'f', pide: 'a, b=2' }
	]);
	expect(definidas('x = 5\nclass C:\n    def m(self): ...')).toEqual([]);
	expect(soloDefine(`import math\n\n${FACTORIAL}`)).toBe(true);
	for (const no of [CUADRADOS, 'x = 5', 'class C: ...', '']) expect(soloDefine(no), no).toBe(false);
	// La última que se puede repetir fuera de donde está, con lo que necesita.
	const varias = 'mcd(1, 2)\nx = 9\nmcd(x, 3)\nfor n in [4]:\n    mcd(n, 6)';
	expect(ultimaLlamada(varias, ['mcd'])).toMatchObject({ codigo: 'mcd(x, 3)', desde: 16 });
	expect(ultimaLlamada('r = mcd(mcd(4, 6), 8)', ['mcd'])?.codigo).toBe('mcd(mcd(4, 6), 8)');
	expect(ultimaLlamada('mcd(4, 6', ['mcd'])).toBeNull();
});

test('cuenta qué le pasó a cada variable', () => {
	const lista = (...casillas: string[]): Dicho => ({ texto: `[${casillas.join(', ')}]`, casillas });
	const decir = (antes: Dicho | undefined, despues: Dicho) =>
		contarCambio('x', antes, despues)
			.map(({ textos, codigos }) => textos.map((t, i) => t + (codigos[i] ?? '')).join(''))
			.join(' ');
	expect(decir(undefined, { texto: '3' })).toBe('x vale 3.');
	expect(decir({ texto: '3' }, { texto: '4' })).toBe('x pasa de 3 a 4.');
	expect(decir(lista('1', '2'), lista('2', '1'))).toBe('x[0] pasa de 1 a 2. x[1] pasa de 2 a 1.');
	expect(decir({ texto: '[]' }, lista('7'))).toBe('Se añade 7 a x.');
	expect(decir(lista('7', '8'), lista('7'))).toBe('Sale 8 de x.');
	expect(decir(lista('7'), { texto: '[]' })).toBe('Sale 7 de x.');
	expect(decir(lista('1', '2', '3'), lista('4', '5', '6'))).toBe('Cambia x.');
	const matriz = (...filas: string[][]): Dicho => ({ texto: JSON.stringify(filas), filas });
	expect(decir(matriz(['0', '0'], ['0', '0']), matriz(['0', '0'], ['3', '0']))).toBe(
		'x[1][0] pasa de 0 a 3.'
	);
});

test('un bloque de líneas sueltas, sin haberlo ejecutado @telefono', async ({ page }) => {
	await abrir(page, ['precio = 80\ntotal = precio - 20\ntotal']);
	await verPasos(page, 1);
	await expect(hecho(page)).toHaveText('Nada todavía.');
	await expect(ahora(page)).toHaveText('línea 1 precio = 80');
	await expect(boton(page, 'Siguiente')).toBeFocused();
	await page.keyboard.press('Enter');
	await expect(hecho(page)).toHaveText('línea 1 precio vale 80.');
	// La cuenta de la línea, con los valores puestos.
	await expect(ahora(page)).toHaveText('línea 2 total = 80 - 20');
	await avanzar(page, 2);
	await expect(hecho(page)).toHaveText('línea 3 Da 60.');
	await expect(ahora(page)).toHaveText('Ha terminado.');
	await boton(page, 'Otra vez').click();
	await expect(hecho(page)).toHaveText('Nada todavía.');
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
	// Nada de lo que hace queda en la memoria, y al cerrar se vuelve a escribir donde se estaba.
	await boton(page, 'Cerrar').click();
	await expect(pieza(page)).toHaveCount(0);
	await expect(codigo(page, 1)).toBeFocused();
});

test('se pasa por encima de una función, se entra en ella o se sale', async ({ page }) => {
	await abrir(page, [CUADRADOS]);
	await verPasos(page, 1);
	await avanzar(page, 2);
	await expect(ahora(page)).toHaveText('línea 10 print(suma([3, 4]))');
	await expect(boton(page, 'Salir')).toBeDisabled();
	await boton(page, 'Entrar').click();
	await expect(hecho(page)).toHaveText('Empieza suma([3, 4]).');
	await expect(llamadas(page)).toHaveText(['El bloque', 'suma([3, 4])']);
	// «Entrar» se acaba de apagar, y las flechas siguen sirviendo.
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(ahora(page)).toHaveText('línea 7 total = 0 + cuadrado(3)');
	// Por encima: «cuadrado» se hace entera, de una vez.
	await avanzar(page, 1);
	await expect(hecho(page)).toHaveText('línea 7 cuadrado(3) da 9. total pasa de 0 a 9.');
	await expect(llamadas(page)).toHaveCount(2);
	// Con el teclado: a la derecha avanza, abajo entra, arriba sale y a la izquierda vuelve.
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowDown');
	await expect(llamadas(page)).toHaveText(['El bloque', 'suma([3, 4])', 'cuadrado(4)']);
	await expect(ahora(page)).toHaveText('línea 2 return 4 * 4');
	// Quien hizo la llamada espera, con sus variables como estaban.
	await llamadas(page).nth(1).click();
	await expect(linea(page)).toHaveText('7');
	await expect(variable(page, 'total')).toContainText('9');
	await boton(page, 'Siguiente').focus();
	await page.keyboard.press('ArrowUp');
	await expect(llamadas(page)).toHaveCount(2);
	await expect(hecho(page)).toContainText('cuadrado(4) da 16.');
	await page.keyboard.press('ArrowUp');
	await expect(llamadas(page)).toHaveCount(1);
	await expect(hecho(page)).toContainText('suma([3, 4]) da 25.');
	await page.keyboard.press('ArrowLeft');
	await expect(ahora(page)).toHaveText('línea 10 print(suma([3, 4]))');
	await page.keyboard.press('ArrowRight');
	await expect(pieza(page).locator('.responde pre')).toHaveText('25');
});

test('al avanzar no se mueven ni los mandos ni el código', async ({ page }) => {
	await abrir(page, [CUADRADOS]);
	await verPasos(page, 1);
	const sitios = () =>
		pieza(page).evaluate((nodo) =>
			['.principal', 'input[type=range]', '.ahora', '.codigo'].map((cual) => {
				const { x, y } = nodo.querySelector(cual)!.getBoundingClientRect();
				return `${cual} ${Math.round(x)} ${Math.round(y)}`;
			})
		);
	await avanzar(page, 1);
	const al_principio = await sitios();
	const cuantos = Number(await paso(page).getAttribute('max'));
	await paso(page).focus();
	for (let i = 1; i < cuantos; i++) {
		await page.keyboard.press('ArrowRight');
		expect(await sitios(), `paso ${i + 2}`).toEqual(al_principio);
	}
	await expect(ahora(page)).toHaveText('Ha terminado.');
});

test('una lista, con quién la señala y quién más la tiene @telefono', async ({ page }) => {
	await abrir(page, [BURBUJA]);
	await verPasos(page, 1);
	await avanzar(page, 2);
	await boton(page, 'Entrar').click();
	await expect(variable(page, 'xs')).toContainText('La misma lista que datos, del bloque');
	await avanzar(page, 2);
	await expect(ahora(page)).toHaveText('línea 4 ¿Se cumple 5 > 2?');
	const casillas = pieza(page).getByRole('region', { name: 'xs, en casillas' });
	await expect(casillas.locator('.apuntada')).toHaveText('5');
	await expect(casillas.locator('.marcas')).toHaveText(/^\s*j\s*$/);
	await avanzar(page, 1);
	await expect(hecho(page)).toHaveText('línea 4 xs[j] > xs[j + 1] se cumple: 5 > 2.');
	await avanzar(page, 1);
	await expect(hecho(page)).toHaveText('línea 5 xs[0] pasa de 5 a 2. xs[1] pasa de 2 a 5.');
	await expect(casillas.locator('.cambio')).toHaveText(['2', '5']);
	// Los mandos, las frases, el código y la lista, a la vista a la vez.
	for (const parte of [boton(page, 'Siguiente'), ahora(page), linea(page), casillas])
		await expect(parte).toBeInViewport({ ratio: 0.9 });
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
});

test('una variable se abre: su tipo y todos los valores que tuvo', async ({ page }) => {
	await abrir(page, [COLLATZ]);
	await verPasos(page, 1);
	await expect(memoria(page)).toContainText('Nada tuyo todavía');
	await paso(page).press('End');
	await expect(hecho(page)).toHaveText('línea 9 Da 8.');
	await variable(page, 'n').getByRole('button').first().click();
	await expect(variable(page, 'n')).toContainText('Es de tipo int. Ha tenido 9 valores:');
	const valores = variable(page, 'n').locator('li button');
	await expect(valores).toHaveText(['6', '3', '10', '5', '16', '8', '4', '2', '1']);
	// Tocar un valor lleva a cuando lo recibió.
	await valores.nth(2).click();
	await expect(hecho(page)).toHaveText('línea 7 n pasa de 3 a 10.');
	await expect(valores.nth(2)).toHaveAttribute('aria-current', 'step');
	await pieza(page).getByText('Vuelta por vuelta').click();
	const filas = pieza(page).getByRole('region', { name: 'Tabla vuelta por vuelta' });
	await expect(filas.locator('tbody tr')).toHaveCount(8);
	await expect(filas.locator('tbody tr').nth(2)).toHaveText(/3\s*10\s*2/);
});

test('un objeto se ve por dentro, en la memoria y paso a paso @telefono', async ({
	page,
	isMobile
}) => {
	await abrir(page, [
		`class Cuenta:
    def __init__(self, saldo):
        self.saldo = saldo

    def sacar(self, n):
        self.saldo -= n

c = Cuenta(100)
c.sacar(30)`
	]);
	await ejecutar(page, 1);
	if (isMobile) await page.getByRole('button', { name: 'Memoria' }).click();
	await memoria(page)
		.getByRole('button', { name: /^c Cuenta/ })
		.click();
	await expect(memoria(page).getByLabel('Lo que guarda c')).toHaveText(/c\.saldo\s*70/);
	if (isMobile) await page.getByRole('button', { name: 'Cuaderno' }).click();
	await verPasos(page, 1);
	await paso(page).press('End');
	await expect(hecho(page)).toHaveText('línea 9 sacar(30) da None. c.saldo pasa de 100 a 70.');
	await expect(pieza(page).getByRole('region', { name: 'c, en casillas' })).toHaveText(
		/\.saldo\s*70/
	);
});

test('se para donde se marca: en una línea o cuando se cumple algo', async ({ page }) => {
	await abrir(page, [COLLATZ]);
	await verPasos(page, 1);
	// Tocar el código lleva a la próxima vez que pasa por esa línea.
	await pieza(page).locator('.linea').nth(6).locator('.texto').click();
	await expect(variable(page, 'n')).toContainText('3');
	await expect(linea(page)).toHaveText('7');
	await expect(boton(page, 'Hasta la marca')).toHaveCount(0);
	await boton(page, 'Pararse en la línea 8').click();
	await boton(page, 'Hasta la marca').click();
	await expect(linea(page)).toHaveText('8');
	await expect(variable(page, 'n')).toContainText('10');
	await boton(page, 'Hasta la marca').click();
	await expect(variable(page, 'n')).toContainText('5');
	await paso(page).press('End');
	await boton(page, 'Hasta la marca').click();
	await expect(pieza(page)).toContainText('De aquí al final ya no se pasa por la marca.');
	await boton(page, 'Pararse en la línea 8').click();
	await expect(boton(page, 'Hasta la marca')).toHaveCount(0);

	const nueva = pieza(page).getByLabel('Expresión que se quiere vigilar');
	await paso(page).press('Home');
	await nueva.fill('n > 9');
	await nueva.press('Enter');
	const vigilada = pieza(page).locator('.vigilada');
	await expect(vigilada).toContainText('sin valor aquí');
	await avanzar(page, 1);
	await expect(vigilada).toContainText('False');
	await boton(page, 'Pararse por n > 9').click();
	await boton(page, 'Hasta la marca').click();
	await expect(vigilada).toContainText('True');
	await expect(hecho(page)).toHaveText('línea 7 n pasa de 3 a 10.');
	await nueva.fill('n = 9');
	await nueva.press('Enter');
	await expect(pieza(page)).toContainText('n = 9 no es una expresión de Python.');
	await expect(vigilada).toHaveCount(1);
	// Sigue ahí al cerrar y volver a abrir.
	await boton(page, 'Cerrar').click();
	await verPasos(page, 1);
	await expect(vigilada).toContainText('n > 9');
	await boton(page, 'Dejar de vigilar n > 9').click();
	await expect(vigilada).toHaveCount(0);
});

test('un bloque que solo define pide los datos, y la memoria no se toca', async ({ page }) => {
	await abrir(page, [FACTORIAL, `${BURBUJA}\n`]);
	await verPasos(page, 1);
	const llamada = pieza(page).getByLabel('Llamada', { exact: true });
	await expect(llamada).toBeFocused();
	await expect(pieza(page)).toContainText('Pide n');
	// Mientras se escriben, el código sigue a la vista.
	await expect(codigo(page, 1)).toBeVisible();
	await page.keyboard.type('2');
	await page.keyboard.press('Enter');
	await expect(hecho(page)).toHaveText('Empieza factorial(2).');
	await expect(codigo(page, 1)).toBeHidden();
	for (let i = 0; i < 2; i++) {
		await avanzar(page, 1);
		await boton(page, 'Entrar').click();
	}
	await expect(llamadas(page)).toHaveText(['factorial(2)', 'factorial(1)', 'factorial(0)']);
	await boton(page, 'Salir').click();
	await expect(ahora(page)).toHaveText('línea 4 Queda return 1 * 1');
	await paso(page).press('End');
	await expect(hecho(page)).toContainText('Devuelve 2.');
	await llamada.fill('factorial(nada)');
	await llamada.press('Enter');
	await expect(pieza(page).getByRole('status')).toContainText("name 'nada' is not defined");

	// De un bloque con más cosas también se puede ver una sola función.
	await ejecutar(page, 2);
	await expect(memoria(page).getByRole('button', { name: /^datos/ })).toContainText('[2, 5, 9]');
	await verPasos(page, 2);
	await pieza(page).getByLabel('Qué seguir').selectOption('Solo burbuja');
	await expect(llamada).toHaveValue('burbuja(datos)');
	await expect(hecho(page)).toHaveText('Empieza burbuja([5, 2, 9]).');
	await llamada.fill('burbuja(["a", 1])');
	await llamada.press('Enter');
	await expect(hecho(page)).toHaveText("Empieza burbuja(['a', 1]).");
	await paso(page).press('End');
	await expect(hecho(page)).toContainText('Aquí falla: TypeError');
	await expect(ahora(page)).toHaveText('Se para aquí.');
	await expect(linea(page)).toHaveText('4');
	await expect(memoria(page).getByRole('button', { name: /^datos/ })).toContainText('[2, 5, 9]');
});

test('un código mal escrito se corrige sin cerrar', async ({ page }) => {
	await abrir(page, ['x = 5\nprint(x']);
	await verPasos(page, 1);
	await expect(pieza(page).getByRole('status')).toContainText('Línea 2.');
	await codigo(page, 1).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.type(')');
	await boton(page, 'Volver a intentarlo').click();
	await expect(ahora(page)).toHaveText('línea 1 x = 5');
	await avanzar(page, 2);
	await expect(hecho(page)).toHaveText('línea 2 Escribe 5.');
});

test('desde la memoria, con la última llamada que se escribió', async ({ page }) => {
	await abrir(page, [FACTORIAL, 'k = 3\nfactorial(k)', '# aparte']);
	await ejecutar(page, 1);
	await memoria(page)
		.getByRole('button', { name: /^factorial/ })
		.click();
	await memoria(page).getByRole('button', { name: 'Ver paso a paso' }).click();
	await expect(pieza(page).getByLabel('Llamada', { exact: true })).toHaveValue('factorial(k)');
	await expect(hecho(page)).toHaveText('Empieza factorial(3).');
	await expect(bloque(page, 2)).toBeVisible();
	await boton(page, 'Cerrar').click();
	await expect(pieza(page)).toHaveCount(0);
});

test('un archivo .py, entero o una de sus funciones @telefono', async ({ page }) => {
	const OPS = `IVA = 0.5

def con_iva(precio):
    return precio * (1 + IVA)

def total(precios):
    suma = 0
    for precio in precios:
        suma += con_iva(precio)
    return suma

if __name__ == "__main__":
    print(total([10, 20]))
`;
	await abrir(page, ['1 + 1'], { 'ops.py': OPS });
	await abrirCosa(page, 'ops.py');
	await page.locator('.barra').getByRole('button', { name: 'Ver paso a paso' }).click();
	await avanzar(page, 1);
	await expect(hecho(page)).toHaveText('línea 1 IVA vale 0.5.');
	await avanzar(page, 3);
	await expect(ahora(page)).toHaveText('línea 13 print(total([10, 20]))');
	await boton(page, 'Entrar').click();
	await expect(llamadas(page)).toHaveText(['ops.py', 'total([10, 20])']);
	await pieza(page).getByLabel('Qué seguir').selectOption('Solo con_iva');
	const llamada = pieza(page).getByLabel('Llamada', { exact: true });
	await expect(llamada).toBeFocused();
	await page.keyboard.type('8');
	await page.keyboard.press('Enter');
	await expect(ahora(page)).toHaveText('línea 4 return 8 * (1 + 0.5)');
	await avanzar(page, 1);
	await expect(hecho(page)).toHaveText('línea 4 Devuelve 12.0.');
	const { violations } = await new AxeBuilder({ page }).analyze();
	expect(violations).toEqual([]);
	await boton(page, 'Cerrar').click();
	await expect(page.getByRole('textbox', { name: 'Contenido de ops.py' })).toContainText(
		'def con_iva(precio)'
	);
});

test('un algoritmo de la librería también se ve por dentro, con su ficha', async ({ page }) => {
	await abrir(page, ['mcd(48, 18)']);
	await verPasos(page, 1);
	await boton(page, 'Entrar').click();
	await expect(hecho(page)).toHaveText('Empieza mcd(48, 18).');
	await expect(ahora(page)).toHaveText('línea 2 ¿Se cumple 18 != 0?');
	await pieza(page).getByRole('link', { name: 'Su ficha' }).click();
	await expect(page).toHaveURL(/\/fichas\/[\w-]+\/ejecutar/);
});

test('una función con yield dice cómo pedirle los valores', async ({ page }) => {
	await abrir(page, ['def baja(n):\n    while n:\n        yield n\n        n -= 1\n\nbaja(2)']);
	await verPasos(page, 1);
	await pieza(page).getByLabel('Qué seguir').selectOption('Solo baja');
	await boton(page, 'Seguir list(baja(2))').click();
	await avanzar(page, 2);
	await expect(hecho(page)).toHaveText('línea 3 Entrega 2.');
});

test('lo que no termina se para solo, y Python sigue vivo', async ({ page }) => {
	await abrir(page, [
		'x = 1\nwhile x > 0:\n    x = x + 1',
		'def cae(n):\n    return cae(n + 1)\n\ncae(1)'
	]);
	await verPasos(page, 1);
	await expect(pieza(page)).toContainText('no había terminado', { timeout: 30_000 });
	await expect(pieza(page)).toContainText('1 de 4000');
	await verPasos(page, 2);
	await expect(pieza(page)).toContainText('El bloque 2');
	await avanzar(page, 1);
	await boton(page, 'Entrar').click();
	await expect(hecho(page)).toHaveText('Empieza cae(1).');
	await paso(page).press('End');
	await expect(hecho(page)).toContainText('RecursionError');
	await boton(page, 'Cerrar').click();
	await expect(memoria(page)).toContainText('Nada tuyo todavía');
	await page.getByRole('button', { name: 'Ejecutar el bloque 1', exact: true }).waitFor();
});

test('una función con @cache recuerda, y si no acaba lo dice sin romper Python', async ({
	page
}) => {
	const SUMA = `from functools import cache

@cache
def suma(n):
    return 0 if n == 0 else n + suma(n - 1)`;
	await abrir(page, [`${SUMA}\n\nsuma(300)`, 'suma(100_000)', 'suma(301)', SUMA]);
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.salida')).toContainText('45150');
	await ejecutar(page, 2);
	await expect(bloque(page, 2)).toContainText('RecursionError');
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.salida')).toContainText('45451');
	await expect(memoria(page).getByRole('button', { name: /^suma/ })).toContainText('n');

	await verPasos(page, 4);
	await pieza(page).getByLabel('Llamada', { exact: true }).fill('suma(2)');
	await page.keyboard.press('Enter');
	await expect(hecho(page)).toHaveText('Empieza suma(2).');
	// Lo que hace la caché por dentro no se ve: de una llamada se pasa a la siguiente.
	for (let i = 0; i < 2; i++) await boton(page, 'Entrar').click();
	await expect(llamadas(page)).toHaveText(['suma(2)', 'suma(1)', 'suma(0)']);
	await paso(page).press('End');
	await expect(hecho(page)).toContainText('Devuelve 3.');
});
