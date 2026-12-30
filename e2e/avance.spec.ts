import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';

const guardado = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('algoritmos') ?? 'null'));

/** Euclides terminado, y la ficha siguiente a medias. */
const EMPEZADO = {
	formato: 1,
	codigos: { euclides: 'def vueltas_mcd(a, b):\n    return 7' },
	fichas: {
		euclides: { paso: 'al-limite', resuelta: '2026-01-05' },
		'multiplicacion-campesina': { paso: 'ejecutar' }
	},
	ultima: 'multiplicacion-campesina'
};
const empezar = (page: Page, datos: object = EMPEZADO) =>
	page.addInitScript((datos) => {
		if (!localStorage.getItem('algoritmos'))
			localStorage.setItem('algoritmos', JSON.stringify(datos));
	}, datos);

test('la portada dice por dónde ibas @telefono', async ({ page }) => {
	await page.goto('./');
	await page.getByRole('link', { name: 'Empezar por Algoritmo de Euclides' }).click();
	await page.getByRole('link', { name: 'Predecir →' }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · Predecir');
	await page.getByRole('link', { name: 'Algoritmos' }).click();
	await page.getByRole('link', { name: 'Seguir con Algoritmo de Euclides, en Predecir' }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · Predecir');
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('el avance se ve en el recorrido y en la etapa', async ({ page }) => {
	await empezar(page);
	await page.goto('aprender');
	await expect(page.getByRole('img', { name: '1 de 5 fichas resueltas' })).toHaveCount(1);
	await expect(page.locator('.resuelta')).toHaveCount(1);
	await expect(page.locator('.empezada')).toHaveCount(1);
	const temas = page.getByText('Raíz por el método de Herón');
	await expect(temas).toBeHidden();
	await page.getByText('En preparación').first().click();
	await expect(temas).toBeVisible();
	await page.getByRole('link', { name: 'Repetir y decidir' }).click();
	await expect(page.locator('main li').nth(0)).toContainText('Reto resuelto');
	await expect(page.locator('main li').nth(1)).toContainText('Vas por Ejecutar');
});

test('una ficha terminada da paso a la siguiente', async ({ page }) => {
	await empezar(page, { ...EMPEZADO, ultima: 'euclides' });
	await page.goto('./');
	await expect(
		page.getByRole('link', { name: 'Seguir con Multiplicación campesina, en Ejecutar' })
	).toBeVisible();
});

test('resolver un reto queda anotado', async ({ page }) => {
	await page.goto('fichas/vectores/cambiar');
	const editor = page.getByRole('textbox', { name: 'Tu código' });
	await editor.fill(
		'def distancia_cuadrada(u, v):\n    return sum((a - b) ** 2 for a, b in zip(u, v))'
	);
	await page.getByRole('button', { name: 'Comprobar' }).click();
	await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');
	await page.reload();
	// Lo que viene después del reto ya no se esconde.
	await expect(page.getByText('Es el teorema de Pitágoras')).toBeVisible();
	const { fichas, formato, ultima } = await guardado(page);
	expect(formato).toBe(2);
	expect(ultima).toBe('vectores');
	expect(fichas.vectores).toMatchObject({
		paso: 'cambiar',
		resuelta: expect.stringMatching(/^\d{4}-/)
	});
});

test('el repaso trae lo que hace más tiempo que no se ve', async ({ page }) => {
	const fichas = {
		euclides: { resuelta: '2026-03-01' },
		'potencia-rapida': { resuelta: '2026-01-01', repasada: '2026-05-01' },
		'regla-de-horner': { resuelta: '2026-02-01' }
	};
	await empezar(page, { ...EMPEZADO, fichas });
	await page.goto('aprender/3');
	const codigos = page.locator('summary', { hasText: 'Ver el código de' });
	const orden = [/Regla de Horner/, /Euclides/, /Potencia rápida/];
	await expect(codigos).toHaveText(orden);
	await page.getByRole('button', { name: 'No lo sé' }).first().click();
	await expect(page.locator('.veredicto')).toHaveText('Es 26.');
	await expect(codigos).toHaveText(orden); // no se mueven mientras se contestan
	await page.reload();
	await expect(codigos).toHaveText([/Euclides/, /Potencia rápida/, /Regla de Horner/]);

	await page.goto('aprender/1');
	await expect(page.getByRole('heading', { name: 'Repaso' })).toHaveCount(0);
});

test('lo que se guardó antes no se pierde', async ({ page }) => {
	// Así lo guardaba la primera versión publicada.
	await page.addInitScript(() => {
		if (!localStorage.getItem('algoritmos'))
			localStorage.setItem('codigo:euclides', 'def vueltas_mcd(a, b):\n    return 41');
	});
	await page.goto('fichas/euclides/cambiar');
	await expect(page.getByRole('textbox', { name: 'Tu código' })).toContainText('return 41');
	expect((await guardado(page)).codigos.euclides).toContain('return 41');

	// Lo de una versión más nueva se deja como está.
	const futuro = JSON.stringify({ ...EMPEZADO, formato: 99, nuevo: 'algo' });
	await page.evaluate((futuro) => localStorage.setItem('algoritmos', futuro), futuro);
	await page.reload();
	await expect(page.getByRole('textbox', { name: 'Tu código' })).toContainText('return 7');
	await page.getByRole('link', { name: 'Entender', exact: true }).click();
	await expect(page).toHaveTitle(/Entender/);
	expect(JSON.stringify(await guardado(page))).toBe(futuro);
});

test('dos pestañas no se pisan', async ({ context, page }) => {
	await page.goto('fichas/euclides/predecir');
	const otra = await context.newPage();
	await otra.goto('fichas/vectores/predecir');
	await expect.poll(async () => Object.keys((await guardado(page)).fichas).length).toBe(2);
	await page.getByRole('link', { name: 'Ejecutar', exact: true }).click();
	await expect
		.poll(async () => (await guardado(page)).fichas)
		.toEqual({ euclides: { paso: 'ejecutar' }, vectores: { paso: 'predecir' } });
});

test('una copia pasa todo a otro navegador', async ({ page, browser, baseURL }) => {
	await empezar(page);
	await page.goto('aprender');
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar una copia' }).click();
	const archivo = await descarga;
	expect(archivo.suggestedFilename()).toMatch(/^algoritmos-\d{4}-\d\d-\d\d\.json$/);
	const copia = await readFile(await archivo.path(), 'utf8');
	expect(JSON.parse(copia)).toMatchObject({ ...EMPEZADO, formato: 2 });

	const contexto = await browser.newContext({ baseURL: baseURL! });
	const otra = await contexto.newPage();
	await otra.goto('aprender');
	const abrir = (contenido: string) =>
		otra.getByLabel('Abrir una copia').setInputFiles({
			name: 'copia.json',
			mimeType: 'application/json',
			buffer: Buffer.from(contenido)
		});
	for (const mala of [
		'hola',
		'[]',
		'{"formato": 99}',
		JSON.stringify({ ...JSON.parse(copia), cuadernos: [3] }),
		JSON.stringify({ ...JSON.parse(copia), abierto: 7 })
	]) {
		await abrir(mala);
		await expect(otra.getByText('Ese archivo no es una copia de esta web.')).toBeVisible();
	}
	await abrir(copia);
	await expect(
		otra.getByText('La copia tiene 1 reto resuelto, 1 cuaderno y 0 archivos')
	).toBeVisible();
	await expect(otra.locator('.resuelta')).toHaveCount(0); // todavía no se ha tocado nada
	await otra.getByRole('button', { name: 'Reemplazar' }).click();
	await expect(otra.locator('.resuelta')).toHaveCount(1);
	await otra.reload();
	await expect(otra.locator('.resuelta')).toHaveCount(1);
	await contexto.close();
});
