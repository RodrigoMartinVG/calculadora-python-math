import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const ahora = (page: Page) => page.getByRole('region', { name: 'Ahora tú' });
const codigo = (page: Page) => page.getByRole('textbox', { name: 'Tu código' });
const ejecutar = (page: Page) =>
	page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
const salida = (page: Page) => page.locator('.codigo .salida');
const pasar = (page: Page, nombre: string | RegExp) =>
	page.getByRole('navigation', { name: 'Páginas del tour' }).getByRole('link', { name: nombre });
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
/** Cuánto hay que bajar, y cuánto se sale por un lado. */
const sobra = (page: Page) =>
	page.evaluate(() => {
		const { scrollHeight, scrollWidth, clientWidth } = document.documentElement;
		return { bajar: scrollHeight - innerHeight, lado: scrollWidth - clientWidth };
	});

test('todas las páginas se pueden hacer, y caben en la pantalla', async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 790 });
	await page.goto('tour');
	await page.getByRole('link', { name: 'Empezar' }).click();
	const paginas = 13;
	for (let i = 1; i <= paginas; i++) {
		await expect(page.getByText(`${i} de ${paginas}`)).toBeVisible();
		await expect(codigo(page)).toBeVisible();
		const nombre = await titulo(page).innerText();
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
		expect((await sobra(page)).bajar, nombre).toBeLessThanOrEqual(0);
		await pasar(page, i < paginas ? /→$/ : 'Terminar').click();
		await expect(titulo(page)).not.toHaveText(nombre);
	}
	await expect(titulo(page)).toHaveText('Hasta aquí');
	await expect(page.getByText(/^Sin hacer te/)).toHaveCount(0);
	await expect(page.getByRole('link', { name: /^Empezar por/ })).toBeVisible();
	// Y la entrada lo recuerda.
	await page.getByRole('link', { name: 'El tour de Python' }).click();
	await expect(page.getByRole('link', { name: 'Ver qué puedes hacer ya' })).toBeVisible();
	await expect(page.getByLabel('hecha')).toHaveCount(paginas);
});

test('se corrige lo que sale en la pantalla @telefono', async ({ page }) => {
	await page.goto('tour/textos');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('Ana tiene 30 años');
	// El código tal como venía no es un fallo.
	await expect(ahora(page).locator('.responde')).toHaveCount(0);

	const con = (texto: string) => `nombre = "Ana"\nedad = 30\nprint(f"${texto}")`;
	await codigo(page).fill(con('{nombre} cumple {edad} años'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir Ana cumple 31 años.');
	await expect(ahora(page).getByText('Todavía no.')).toBeInViewport();
	await codigo(page).fill(con('{nombre} cumple 31 años'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Haz que lo calcule el programa.');
	await codigo(page).fill(con('{nombre} cumple {edad + 1} años'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	expect((await sobra(page)).lado).toBe(0);

	// Al volver, sigue hecho y con lo que se escribió.
	await page.reload();
	await expect(ahora(page)).toContainText('Hecho');
	await expect(codigo(page)).toContainText('{edad + 1}');
	await page.getByRole('button', { name: 'Volver al código del principio' }).click();
	await expect(codigo(page)).toContainText('{nombre} tiene {edad} años');
});

test('un error se explica, y lo de una página no lo ve otra', async ({ page }) => {
	await page.goto('tour/errores');
	await ejecutar(page);
	await expect(salida(page)).toContainText('Línea 2.');
	await expect(salida(page)).toContainText(
		'TypeError: can only concatenate str (not "int") to str'
	);
	await expect(ahora(page).locator('.responde')).toHaveCount(0);
	await codigo(page).fill('edad = 31');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('Ha terminado sin enseñar nada.');
	await codigo(page).fill('print(edad)');
	await ejecutar(page);
	await expect(salida(page)).toContainText("NameError: name 'edad' is not defined");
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
});

test('se recorre con el teclado, y nada obliga a hacerlo', async ({ page }) => {
	await page.goto('tour/ejecutar');
	await expect(codigo(page)).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await expect(page.getByText('2 de 13, 0 hechas')).toBeVisible();

	// Dentro del código, las flechas mueven el cursor. Escape sale de él.
	await codigo(page).click();
	await page.keyboard.press('Shift+Enter');
	await expect(salida(page)).toHaveText('3.4\n3\n2');
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await page.keyboard.press('Escape');
	await page.keyboard.press('ArrowLeft');
	await expect(titulo(page)).toHaveText('Ejecutar un programa');

	await page.goto('tour/programa');
	await expect(codigo(page)).toBeVisible();
	await pasar(page, 'Terminar').click();
	await expect(page.getByText('Te quedan 13 páginas sin hacer')).toBeVisible();
	await page.goto('tour');
	await expect(page.getByRole('link', { name: /^Seguir con Un programa entero/ })).toBeVisible();
});

test('lo hecho va en la copia de seguridad', async ({ page }) => {
	await page.goto('tour/nombres');
	await ahora(page).getByRole('button', { name: '12' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 12.');
	const aprender = page.getByRole('navigation', { name: 'Principal' }).getByText('Aprender');
	await aprender.click();
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar una copia' }).click();
	const copia = await (await descarga).path();

	await page.evaluate(() => localStorage.clear());
	await page.goto('tour/ejecutar');
	await expect(page.getByText('1 de 13, 0 hechas')).toBeVisible();
	await expect(codigo(page)).toBeVisible();
	await aprender.click();
	await page.getByLabel('Abrir una copia').setInputFiles(copia);
	await page.getByRole('button', { name: 'Reemplazar' }).click();
	await page.goto('tour');
	await expect(page.getByLabel('hecha')).toHaveCount(1);
	await expect(page.getByRole('link', { name: 'Seguir con Textos' })).toBeVisible();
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
	await ahora(page).getByRole('button', { name: '12' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 12.');
	const ir = (donde: string) =>
		page.getByRole('navigation', { name: 'Principal' }).getByText(donde, { exact: true }).click();
	const puerta = page.getByRole('region', { name: 'El tour de Python' });
	for (const donde of ['Algoritmos', 'Aprender']) {
		await ir(donde);
		await expect(puerta).toContainText('1 de ');
		await expect(puerta.getByRole('link', { name: 'Seguir con Textos' })).toBeVisible();
	}
	// Con todo hecho, no estorba.
	await ir('Tour');
	const todas = await page
		.locator('main li a')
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
		for (const ruta of ['', 'aprender', 'tour', 'tour/nombres', 'tour/textos', 'tour/hasta-aqui']) {
			await page.goto(ruta);
			if (ruta === 'tour/nombres') {
				await ahora(page).getByRole('button', { name: '5', exact: true }).click();
				await expect(ahora(page)).toContainText('Sale 12, y no 5.');
			}
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(
				violations.map(({ id, nodes }) => [id, nodes[0]?.html]),
				ruta
			).toEqual([]);
		}
	}
});
