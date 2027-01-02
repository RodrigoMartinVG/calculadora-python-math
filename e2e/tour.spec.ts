import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readdirSync } from 'node:fs';

const ahora = (page: Page) => page.getByRole('region', { name: 'Ahora tú' });
const codigo = (page: Page) => page.getByRole('textbox', { name: 'Tu código' });
const ejecutar = (page: Page) =>
	page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
const salida = (page: Page) => page.locator('.codigo .salida');
const pasar = (page: Page, nombre: string | RegExp) =>
	page.getByRole('navigation', { name: 'Páginas del tour' }).getByRole('link', { name: nombre });
/** Las letras no miden igual en todos los ordenadores, y una palabra puede saltar de línea. */
const UNA_LINEA = 26;
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
/** Cuánto hay que bajar, y cuánto se sale por un lado. */
const sobra = (page: Page) =>
	page.evaluate(() => {
		const { scrollHeight, scrollWidth, clientWidth } = document.documentElement;
		return { bajar: scrollHeight - innerHeight, lado: scrollWidth - clientWidth };
	});

const bloques = readdirSync('tour').filter((archivo) => archivo.endsWith('.md'));
for (const numero of bloques.map((archivo) => parseInt(archivo)).sort((a, b) => a - b))
	test(`las páginas del bloque ${numero} se pueden hacer, y caben en la pantalla`, async ({
		page
	}) => {
		await page.setViewportSize({ width: 1280, height: 790 });
		await page.goto('tour');
		const bloque = page.locator('main details').nth(numero - 1);
		if (numero > 1) await bloque.locator('summary').click();
		await bloque.getByRole('link').first().click();
		let hechas = 0;
		do {
			await expect(codigo(page)).toBeVisible();
			const alto = (await sobra(page)).bajar;
			const nombre = await titulo(page).innerText();
			expect(alto, nombre).toBeLessThan(UNA_LINEA);
			const opciones = ahora(page).locator('.opciones button');
			if (await opciones.count()) await opciones.first().click();
			else {
				// Lo que se enseña como solución vale como respuesta.
				await ahora(page).getByText('Ver una solución').click();
				const lineas = await ahora(page).locator('.linea code').allTextContents();
				await ahora(page).getByText('Ver una solución').click();
				await codigo(page).fill(lineas.join('\n'));
				await ejecutar(page);
			}
			await expect(ahora(page).getByText('Hecho', { exact: true }), nombre).toBeVisible();
			// Lo que se escribe desde cero ocupa lo que ocupe.
			if (!nombre.startsWith('Desde cero'))
				expect((await sobra(page)).bajar, nombre).toBeLessThan(UNA_LINEA);
			hechas++;
			await pasar(page, /→$/).click();
			await expect(titulo(page)).not.toHaveText(nombre);
		} while ((await titulo(page).innerText()) !== 'Hasta aquí');
		await expect(page.getByText(/^Sin hacer te|^Te quedan/)).toHaveCount(0);
		const siguiente = page.getByRole('main').getByRole('link', { name: /^Seguir con/ });
		await expect(siguiente).toHaveCount(numero < bloques.length ? 1 : 0);
		// Y la entrada lo recuerda.
		await page.getByRole('main').getByRole('link', { name: 'El tour de Python' }).click();
		await expect(bloque.locator('summary')).toContainText('Hecho');
		await expect(bloque.locator('ol .lucide-check')).toHaveCount(hechas);
	});

test('lo que se escribe desde cero se prueba con varios datos', async ({ page }) => {
	await page.goto('tour/horas');
	const casos = page.locator('.codigo li');
	await codigo(page).fill('segundos = 4000\nprint("1 h, 6 min y 40 s")');
	await ejecutar(page);
	// Escribir la respuesta vale para un dato, y no para los demás.
	await expect(ahora(page)).toContainText('Todavía no. Con 1 va bien, y con 2 no.');
	await expect(casos.nth(1)).toContainText('0 h, 0 min y 59 s, pero da 1 h, 6 min y 40 s');
	await codigo(page).fill('print("1 h, 6 min y 40 s")');
	await ejecutar(page);
	await expect(casos.first()).toContainText('40 s, pero falta la línea segundos = …');
	// Escrito sin espacios también se prueba.
	await codigo(page).fill('segundos=4000\nprint(segundos)');
	await ejecutar(page);
	await expect(casos.nth(1)).toContainText('pero da 59');

	await page.goto('tour/divisores');
	await codigo(page).fill('def divisores(n):\n    while n != 12:\n        pass\n    return 6');
	await ejecutar(page);
	await expect(casos.first().getByLabel('Bien:')).toBeVisible();
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(casos.nth(1)).toContainText('pero da Detenido.');
	await codigo(page).fill('def divisores(n):\n    print(n)');
	await ejecutar(page);
	await expect(casos.first()).toContainText('6, pero da None');
	await expect(ahora(page)).toContainText('No da lo que tiene que dar con ningún dato.');
});

test('se corrige lo que sale en la pantalla @telefono', async ({ page }) => {
	await page.goto('tour/textos');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('8 min');
	// El código tal como venía no es un fallo.
	await expect(ahora(page).locator('.responde')).toHaveCount(0);

	const con = (texto: string) => `segundos = 500\nprint(f"${texto}")`;
	await codigo(page).fill(con('{segundos // 60} min y {segundos} s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir 8 min y 20 s.');
	await expect(ahora(page).getByText('Todavía no.')).toBeInViewport();
	await codigo(page).fill(con('{segundos // 60} min y 20 s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Haz que lo calcule el programa.');
	await codigo(page).fill(con('{segundos // 60} min y {segundos % 60} s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	expect((await sobra(page)).lado).toBe(0);
	// Ya está hecho, pero se contesta a lo último. Y la solución sigue a mano, para comparar.
	await codigo(page).fill(con('nada'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir');
	await expect(ahora(page)).toContainText('Hecho');
	await ahora(page).getByText('Ver una solución').click();
	await expect(ahora(page).locator('.linea')).toHaveCount(2);

	// Al volver, sigue hecho y con lo que se escribió.
	await codigo(page).fill(con('{segundos // 60} min y {segundos % 60} s'));
	await page.reload();
	await expect(ahora(page)).toContainText('Hecho');
	await expect(codigo(page)).toContainText('{segundos % 60}');
	await page.getByRole('button', { name: 'Volver al código del principio' }).click();
	await expect(codigo(page)).not.toContainText('{segundos % 60}');
});

test('un error se explica, y lo de una página no lo ve otra', async ({ page }) => {
	await page.goto('tour/errores');
	await ejecutar(page);
	await expect(salida(page)).toContainText('Línea 2.');
	await expect(salida(page)).toContainText(
		"TypeError: unsupported operand type(s) for //: 'str' and 'int'"
	);
	await expect(ahora(page).locator('.responde')).toHaveCount(0);
	await codigo(page).fill('segundos = 31');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('Ha terminado sin enseñar nada.');
	await codigo(page).fill('print(segundos)');
	await ejecutar(page);
	await expect(salida(page)).toContainText("NameError: name 'segundos' is not defined");
	await expect(salida(page)).not.toContainText('bloque');
});

test('lo que no acaba se detiene', async ({ page }) => {
	await page.goto('tour/mientras');
	await codigo(page).fill('while True:\n    pass');
	await ejecutar(page);
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(salida(page)).toContainText('Detenido.');
	await codigo(page).fill('print("sigue")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('sigue');

	// Si se pasa de página sin detenerlo, la siguiente funciona.
	await codigo(page).fill('while True:\n    pass');
	await ejecutar(page);
	await expect(page.getByRole('button', { name: 'Detener' })).toBeVisible();
	await pasar(page, /→$/).click();
	await expect(titulo(page)).toHaveText('La vuelta que no acaba');
	await codigo(page).fill('print("otra")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('otra');
});

test('al adivinar no se pierde lo que se había escrito', async ({ page }) => {
	await page.goto('tour/mientras');
	await codigo(page).fill('print("mío")');
	await ahora(page).getByRole('button', { name: '7', exact: true }).click();
	await expect(salida(page)).toHaveText('7');
	await expect(page.getByText('Es lo que da el código del principio.')).toBeVisible();
	await expect(codigo(page)).toHaveText('print("mío")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('mío');
	await expect(page.getByText('Es lo que da el código del principio.')).toHaveCount(0);
});

test('«else:» vuelve a la altura de su «if»', async ({ page }) => {
	await page.goto('tour/decidir');
	await codigo(page).fill('');
	await codigo(page).pressSequentially('if 1 > 2:\nprint("sí")\nelse:\nprint("no")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('no');
});

test('se recorre con el teclado, y nada obliga a hacerlo', async ({ page }) => {
	await page.goto('tour/ejecutar');
	await expect(codigo(page)).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await expect(page.getByText('2 de 6, 0 hechas')).toBeVisible();

	// Dentro del código, las flechas mueven el cursor. Escape sale de él.
	await codigo(page).click();
	await page.keyboard.press('Shift+Enter');
	await expect(salida(page)).toHaveText('8.333333333333334\n8\n20');
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await page.keyboard.press('Escape');
	await page.keyboard.press('ArrowLeft');
	await expect(titulo(page)).toHaveText('Ejecutar un programa');

	await page.goto('tour/horas');
	await expect(codigo(page)).toBeVisible();
	await pasar(page, 'Terminar').click();
	await expect(page.getByText('Te quedan 6 páginas sin hacer')).toBeVisible();
	await page.goto('tour');
	await expect(
		page.getByRole('link', { name: /^Seguir con Desde cero: también las horas/ })
	).toBeVisible();
});

test('una página trae su archivo, y el programa de una parte se lleva al laboratorio', async ({
	page
}) => {
	await page.goto('tour/archivo');
	const archivos = page.locator('.codigo figure');
	await expect(archivos).toContainText('ana 7');
	await codigo(page).fill(
		'with open("notas.txt", "a") as f:\n    f.write("luis 5")\nprint(open("notas.txt").read())'
	);
	// Cada vez se empieza de cero: lo que escribió la primera no lo ve la segunda.
	for (let vez = 0; vez < 2; vez++) {
		await ejecutar(page);
		await expect(salida(page)).toHaveText('ana 7\neva 9\nluis 5');
	}
	await codigo(page).fill('open("nota.txt")');
	await ejecutar(page);
	await expect(salida(page)).toContainText('No hay ningún archivo con ese nombre.');

	// Las pruebas de la página en blanco también los ven.
	await page.goto('tour/notas');
	await expect(archivos).toHaveCount(3);
	await codigo(page).fill('ruta = "notas.txt"\nprint(open(ruta).read())');
	await ejecutar(page);
	await expect(page.locator('.codigo li').last()).toContainText('10.0, pero da mar 10');

	await page.goto('tour/hasta-aqui/6');
	await page.getByRole('button', { name: 'Llevar al laboratorio' }).click();
	await expect(page).toHaveURL(/laboratorio/);
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(page.getByRole('main')).toContainText('La media es 8.0');
});

test('lo hecho va en la copia de seguridad', async ({ page }) => {
	await page.goto('tour/nombres');
	await ahora(page).getByRole('button', { name: '8 20' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 8 20.');
	const aprender = page.getByRole('navigation', { name: 'Principal' }).getByText('Aprender');
	await aprender.click();
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar una copia' }).click();
	const copia = await (await descarga).path();

	await page.evaluate(() => localStorage.clear());
	await page.goto('tour/ejecutar');
	await expect(page.getByText('1 de 6, 0 hechas')).toBeVisible();
	await expect(codigo(page)).toBeVisible();
	await aprender.click();
	await page.getByLabel('Abrir una copia').setInputFiles(copia);
	await page.getByRole('button', { name: 'Reemplazar' }).click();
	await page.goto('tour');
	await expect(page.getByLabel('hecha')).toHaveCount(1);
	await expect(page.getByRole('link', { name: /^Seguir con Textos/ })).toBeVisible();
});

test('se llega desde todas partes @telefono', async ({ page }) => {
	// La portada y Aprender tienen la misma pieza, y lleva a la primera página.
	for (const desde of ['', 'aprender']) {
		await page.goto(desde);
		expect((await sobra(page)).lado).toBe(0);
		await page.getByRole('link', { name: 'Ver todas las páginas' }).click();
		await expect(titulo(page)).toHaveText('El tour de Python');
		await page.goBack();
		await page.getByRole('link', { name: 'Empezar el tour' }).click();
		await expect(titulo(page)).toHaveText('Ejecutar un programa');
		await page.evaluate(() => localStorage.clear());
	}
	await page.goto('consulta/python');
	await page.getByRole('main').getByRole('link', { name: 'El tour de Python' }).click();
	await expect(titulo(page)).toHaveText('El tour de Python');
	await page
		.getByRole('navigation', { name: 'Principal' })
		.getByRole('link', { name: 'Tour' })
		.click();
	expect((await sobra(page)).lado).toBe(0);
	await page.getByRole('button', { name: /^Buscar/ }).click();
	await page.getByRole('combobox', { name: 'Buscar' }).fill('tour');
	await expect(page.getByRole('option').first()).toContainText('El tour de Python');
	await page.getByRole('combobox', { name: 'Buscar' }).fill('escribir una función');
	// Quien pregunta cómo se hace algo quiere la respuesta, no una clase.
	await expect(page.getByRole('option').first()).not.toContainText('Tour');
	await page.getByRole('option').filter({ hasText: 'Tour' }).first().click();
	await expect(titulo(page)).toHaveText('Escribir una función');
});

test('la puerta del tour dice por dónde vas', async ({ page }) => {
	await page.goto('tour/nombres');
	await ahora(page).getByRole('button', { name: '8 20' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 8 20.');
	const ir = (donde: string) =>
		page.getByRole('navigation', { name: 'Principal' }).getByText(donde, { exact: true }).click();
	const puerta = page.getByRole('region', { name: 'El tour de Python' });
	for (const donde of ['Algoritmos', 'Aprender']) {
		await ir(donde);
		await expect(puerta).toContainText('1 de ');
		await expect(puerta.getByRole('link', { name: /^Seguir con Textos/ })).toBeVisible();
	}
	// Con todo hecho, no estorba.
	await ir('Tour');
	const todas = await page
		.locator('main ol a')
		.evaluateAll((enlaces) => enlaces.map((a) => a.getAttribute('href')!.split('/').pop()!));
	await page.evaluate((hechas) => {
		const datos = JSON.parse(localStorage.getItem('algoritmos')!);
		datos.tour.hechas = hechas;
		localStorage.setItem('algoritmos', JSON.stringify(datos));
	}, todas);
	await page.goto('aprender');
	await expect(page.getByText('Has hecho el tour de Python')).toBeVisible();
	await expect(puerta).toHaveCount(0);
});

test('se puede usar con un lector de pantalla y en los dos temas', async ({ page }) => {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		for (const ruta of [
			'',
			'aprender',
			'tour',
			'tour/nombres',
			'tour/textos',
			'tour/horas',
			'tour/hasta-aqui/1',
			'tour/hasta-aqui/3',
			'tour/notas',
			'tour/hasta-aqui/6',
			'tour/hasta-aqui/9',
			'tour/hasta-aqui/10'
		]) {
			await page.goto(ruta);
			if (ruta === 'tour/nombres') {
				await ahora(page).getByRole('button', { name: '0 20' }).click();
				await expect(ahora(page)).toContainText('Sale 8 20, y no 0 20.');
			}
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(
				violations.map(({ id, nodes }) => [id, nodes[0]?.html]),
				ruta
			).toEqual([]);
		}
	}
});
