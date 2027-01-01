/** Buenas prácticas en los problemas: tu propio caso, del fallo al paso a paso y «Rómpelo». */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const guardado = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('algoritmos') ?? 'null'));
const editor = (page: Page) => page.getByRole('textbox', { name: /^Tu código/ });
const comprobar = (page: Page) => page.getByRole('button', { name: 'Comprobar' }).click();
const veredicto = (page: Page) => page.locator('.veredicto');
const filas = (page: Page) => page.locator('tbody tr');
const cabe = async (page: Page) =>
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

/** Añade un caso: los datos, si no vienen puestos, y lo que debería salir. */
async function anadir(page: Page, datos: string | null, esperado: string) {
	const boton = page.getByRole('button', { name: 'Añadir un caso tuyo' });
	if (await boton.isVisible()) await boton.click();
	if (datos !== null) await page.getByLabel('Los datos').fill(datos);
	await page.getByLabel('debe dar').fill(esperado);
	await page.getByRole('button', { name: 'Añadir', exact: true }).click();
}

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', ({ message }) => {
		// Safari avisa así de que un tamaño le llega en el fotograma siguiente. No es un fallo.
		if (!message.startsWith('ResizeObserver loop')) errores.push(message);
	});
});
test.afterEach(() => expect(errores).toEqual([]));

test('un caso propio vale también si los del reto van redondeados', async ({ page }) => {
	await page.goto('fichas/metodo-de-euler/resolver');
	// El primero viene abierto: se cierra, y queda solo este.
	await page.getByRole('heading', { name: 'La bañera sin tapón' }).click();
	await page.getByRole('heading', { name: 'El cotilleo del instituto' }).click();
	await expect(editor(page)).toBeVisible();
	await anadir(page, '200, 1, 1', '5.5');
	await expect(page.getByText('Añadido: rumor(200, 1, 1) debe dar 5.5')).toBeVisible();
	await page.getByRole('button', { name: 'Añadir un caso tuyo' }).click();
	await expect(page.getByLabel('Los datos')).toHaveAttribute('placeholder', '1000, 1, 1');
	await anadir(page, '1000, 1, 1', '7');
	await expect(page.getByText('Ese ya está.')).toBeVisible();
});

test('un caso propio se piensa antes de programar, y se queda @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/resolver');
	await expect(editor(page)).toBeVisible();
	await page.getByRole('button', { name: 'Añadir un caso tuyo' }).click();
	// En la etapa 1 los datos vienen puestos: solo hay que pensar qué debería salir.
	await expect(page.getByLabel('Los datos')).toHaveValue('90, 36');
	await expect(page.getByLabel('debe dar')).toBeFocused();
	await anadir(page, null, '9');
	await expect(page.getByText('No es lo que pide el enunciado.')).toBeVisible();
	await anadir(page, null, '18');
	await expect(page.getByText('Añadido: trozo(90, 36) debe dar 18.')).toBeVisible();
	await expect(filas(page)).toHaveCount(0); // todavía no se ha comprobado nada

	await comprobar(page);
	await expect(veredicto(page)).toHaveText('Todavía no.');
	await expect(filas(page)).toHaveCount(5);
	await expect(filas(page).last()).toContainText('tuyo');
	await expect(filas(page).last()).toContainText('mal');
	await cabe(page);

	await page.reload();
	await comprobar(page);
	await expect(filas(page)).toHaveCount(5);
	await page.getByRole('button', { name: 'Quitar tu caso trozo(90, 36)' }).click();
	await expect(filas(page)).toHaveCount(4);
	expect((await guardado(page)).casos).toEqual({ 'euclides:trozo': [] });
});

test('un caso propio puede encontrar un fallo que los del reto no ven', async ({ page }) => {
	await page.goto('fichas/euclides/resolver');
	await editor(page).fill(
		'def trozo(una, otra):\n    if una > 100:\n        return 0\n    return mcd(una, otra)'
	);
	await comprobar(page);
	await expect(veredicto(page)).toHaveText('Funciona en todos los casos.');
	await anadir(page, '120, 80', '40');
	await expect(veredicto(page)).toContainText('Pasa los casos del reto, pero no el tuyo');
	// El reto sigue resuelto: esto no quita nada.
	expect((await guardado(page)).fichas.euclides.problemas).toEqual(['trozo']);
});

test('dice qué tiene de malo un caso, y a la segunda enseña la respuesta', async ({ page }) => {
	await page.goto('fichas/factorizacion-por-tanteo/cambiar');
	await expect(editor(page)).toBeVisible();
	await anadir(page, 'hola', '3');
	await expect(page.getByText('Eso no son datos para veces_factor')).toBeVisible();
	await anadir(page, '18, 3', 'tres');
	await expect(page.getByText('como lo escribe Python')).toBeVisible();
	await anadir(page, '18, 3', '[99]');
	await expect(page.getByText('No es lo que pide el enunciado.')).toBeVisible();
	await anadir(page, '18, 3', '[98]');
	await expect(page.getByText('Según el enunciado, es 2.')).toBeVisible();
	await page.getByRole('button', { name: 'Añadirlo así' }).click();
	await expect(page.getByText('Añadido: veces_factor(18, 3) debe dar 2.')).toBeVisible();
	await anadir(page, '18, 3', '3');
	await expect(page.getByText('Ese ya está.')).toBeVisible();
});

test('de un caso que falla se va al paso a paso, en la misma página @telefono', async ({
	page
}) => {
	await page.goto('fichas/euclides/cambiar');
	await editor(page).fill(
		'def vueltas_mcd(a, b):\n    vueltas = 0\n    while b != 0:\n        vueltas = vueltas + 2\n        a, b = b, a % b\n    return vueltas'
	);
	await comprobar(page);
	await expect(veredicto(page)).toHaveText('Todavía no.');
	// Los que están bien no lo llevan.
	await expect(filas(page).nth(3)).toContainText('bien');
	await expect(page.getByRole('button', { name: /^Ver paso a paso/ })).toHaveCount(3);
	await page.getByRole('button', { name: 'Ver paso a paso vueltas_mcd(48, 18)' }).click();

	const pasos = page.locator('section', { hasText: 'Tu código, paso a paso' });
	await expect(pasos.getByRole('textbox', { name: 'Llamada' })).toHaveValue('vueltas_mcd(48, 18)');
	await expect(pasos.locator('.ahora')).toContainText('línea 2');
	const siguiente = pasos.getByRole('button', { name: 'Siguiente' });
	for (let i = 0; i < 3; i++) await siguiente.click();
	await expect(pasos.locator('.hecho')).toContainText('línea 4');
	await expect(pasos.locator('.hecho')).toContainText('2');
	await cabe(page);
	// Con otros datos, sin salir de ahí.
	await pasos.getByRole('textbox', { name: 'Llamada' }).fill('vueltas_mcd(7, 7)');
	await pasos.getByRole('textbox', { name: 'Llamada' }).press('Enter');
	await expect(pasos.locator('.camino')).toContainText('vueltas_mcd(7, 7)');
	await pasos.getByRole('button', { name: 'Cerrar' }).click();
	await expect(pasos).toHaveCount(0);
	// El cuaderno no se entera.
	expect((await guardado(page)).cuadernos).toEqual([{ id: 1, nombre: 'Cuaderno 1', bloques: [] }]);
});

test('también se sigue lo que da un error o no termina', async ({ page }) => {
	await page.goto('fichas/euclides/resolver');
	const pasos = page.locator('section', { hasText: 'Tu código, paso a paso' });
	await editor(page).fill('def trozo(una, otra):\n    resto = una % otra\n    return una / nada');
	await comprobar(page);
	await expect(veredicto(page)).toContainText('Línea 3.');
	await page.getByRole('button', { name: /^Ver paso a paso/ }).click();
	const siguiente = pasos.getByRole('button', { name: 'Siguiente' });
	await siguiente.click();
	await siguiente.click();
	await expect(pasos.locator('.hecho')).toContainText('Usas un nombre que no existe.');
	await expect(pasos).not.toContainText('ejecuta antes el bloque');

	await editor(page).fill(
		'def trozo(una, otra):\n    while otra > 0:\n        una = una + 1\n    return una'
	);
	await comprobar(page);
	await expect(pasos).toHaveCount(0); // era de lo que se probó antes
	await expect(veredicto(page)).toContainText('un bucle que nunca termina');
	await page.getByRole('button', { name: /^Ver paso a paso/ }).click();
	await expect(pasos.getByText('Se paró sola')).toBeVisible();

	// Mal escrito no hay nada que seguir.
	await editor(page).fill('def trozo(una, otra)\n    return una');
	await comprobar(page);
	await expect(veredicto(page)).toContainText('Faltan los dos puntos');
	await expect(page.getByRole('button', { name: /^Ver paso a paso/ })).toHaveCount(0);
});

test('una función se rompe eligiendo entre cuatro datos @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/resolver');
	await page.getByRole('heading', { name: 'Contar hacia abajo' }).click();
	const suyo = page.locator('details[open]', { hasText: 'Contar hacia abajo' });
	await expect(suyo.locator('tbody tr')).toHaveCount(3);
	await suyo.getByRole('button', { name: 'mcd(18, 48)' }).click();
	await expect(suyo.getByRole('status')).toHaveText('Aguanta: con mcd(18, 48) da lo que debe.');
	await expect(suyo.locator('tbody tr')).toHaveCount(4);
	await expect(suyo.getByText('Por eso el 0 hay que probarlo')).toHaveCount(0);
	await suyo.getByRole('button', { name: 'mcd(9, 0)' }).click();
	await expect(suyo.getByRole('status')).toContainText('En esa línea se divide entre 0.');
	await expect(suyo.getByText('Por eso el 0 hay que probarlo')).toBeVisible();
	await expect(suyo.locator('summary').first()).toContainText('Resuelto');
	await cabe(page);
	await suyo.getByRole('button', { name: 'Ver paso a paso mcd(9, 0)' }).click();
	const pasos = page.locator('section', { hasText: 'La que falla, paso a paso' });
	await expect(pasos.locator('.ahora')).toContainText('línea 2');
	await page.goto('aprender/1');
	await expect(page.locator('main li').first()).toContainText('1 de 5 problemas');
});

test('a partir de la etapa 2, los datos los pone quien la rompe', async ({ page }) => {
	await page.goto('fichas/cambio-de-base-numerica/resolver');
	await page.getByRole('heading', { name: 'Diez cifras son suficientes' }).click();
	const suyo = page.locator('details[open]', { hasText: 'Diez cifras son suficientes' });
	const probar = async (datos: string) => {
		await suyo.getByLabel('¿Con qué datos falla?').fill(datos);
		await suyo.getByRole('button', { name: 'Probar', exact: true }).click();
	};
	const dicho = suyo.getByRole('status');
	await probar('100');
	await expect(dicho).toContainText('Eso no son datos para a_base');
	await probar('100, 20');
	await expect(dicho).toHaveText('La base va de 2 a 16, y el número no puede ser negativo.');
	await probar('100, 16');
	await expect(dicho).toContainText('Aguanta');
	await probar('255, 16');
	await expect(dicho).toContainText('¡Rota! Con a_base(255, 16) falla.');
	await expect(suyo.getByText('Cada dato que recibe la función tiene sus extremos')).toBeVisible();
});

for (const [ficha, titulo] of [
	['suma-transpuesta-y-traza', 'Dos bucles casi iguales'],
	['juego-de-la-vida', 'Sin gastar otra hoja'],
	['busqueda-binaria', 'Un igual que sobraba'],
	['biseccion', 'Si se pasa, hacia la izquierda'],
	['derivada-numerica', 'Antes de salir no hay nada'],
	['factorial-y-conteo', 'Tres pruebas que salen bien'],
	['generar-permutaciones', 'Tres listas que salen bien'],
	['regla-de-simpson', 'Todo cuadra']
] as const) {
	test(`${ficha}: quien se rinde ve unos datos que la rompen @telefono`, async ({ page }) => {
		await page.goto(`fichas/${ficha}/resolver`);
		await page.getByRole('heading', { name: titulo }).click();
		const suyo = page.locator('details[open]', { hasText: titulo });
		await suyo.getByText('Ver unos datos que la rompen').click();
		await suyo.getByRole('button', { name: 'Probarlos' }).click();
		await expect(suyo.getByRole('status')).toContainText('¡Rota!');
		await cabe(page);
	});
}

test('las tres prácticas son accesibles', async ({ page }) => {
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await page.goto('fichas/euclides/resolver');
	await expect(editor(page)).toBeVisible();
	await anadir(page, null, '18');
	await comprobar(page);
	await expect(filas(page)).toHaveCount(5);
	await page.getByRole('button', { name: 'Ver paso a paso trozo(90, 36)' }).click();
	await expect(page.locator('.ahora')).toBeVisible();
	await page.getByRole('button', { name: 'Añadir un caso tuyo' }).click();
	await revisar();
	await page.goto('fichas/criba-de-eratostenes/resolver');
	await page.getByRole('heading', { name: 'Con tres primos basta' }).click();
	await expect(page.getByLabel('¿Con qué datos falla?')).toBeVisible();
	await revisar();
});
