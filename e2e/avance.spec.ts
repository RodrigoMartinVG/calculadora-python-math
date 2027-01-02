import { globSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { expect, test, type Locator, type Page } from '@playwright/test';

const guardado = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('algoritmos') ?? 'null'));

const LEER = ['a-mano', 'predecir', 'ejecutar', 'entender', 'al-limite', 'variantes'];
const LEIDA = { paso: 'en-la-practica', vistos: [...LEER, 'en-la-practica'], leida: '2026-01-05' };
/** El día de hoy, más o menos unos cuantos. */
function dia(cuantos: number) {
	const fecha = new Date();
	fecha.setDate(fecha.getDate() + cuantos);
	return fecha.toLocaleDateString('sv');
}

/** Euclides terminado, y la ficha siguiente a medias, como se guardaban al principio. */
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
	await expect(page.getByRole('img', { name: '1 de 5 fichas leídas' })).toHaveCount(1);
	await expect(page.locator('.leida')).toHaveCount(1);
	await expect(page.locator('.empezada')).toHaveCount(1);
	// El recorrido está completo: las dieciséis etapas se abren, y no falta ninguna ficha.
	await expect(page.getByText('En preparación')).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Grandes datos' })).toBeVisible();
	await page.getByRole('link', { name: 'Repetir y decidir' }).click();
	await expect(page.locator('main li').nth(0)).toContainText('Leída · reto resuelto');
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
	expect(formato).toBe(3);
	expect(ultima).toBe('vectores');
	expect(fichas.vectores).toMatchObject({
		paso: 'cambiar',
		resuelta: expect.stringMatching(/^\d{4}-/)
	});
});

test('una ficha se termina leyendo, sin escribir código @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/a-mano');
	const pasos = page.getByRole('navigation', { name: 'Pasos de la ficha' });
	for (const paso of ['Predecir', 'Ejecutar', 'Entender', 'Llevar al límite', 'Variantes']) {
		await pasos.getByRole('link', { name: paso }).click();
		// Un paso cuenta cuando llega a verse.
		await expect(page).toHaveTitle(new RegExp(paso));
	}
	await expect(pasos.getByRole('img', { name: 'visto' })).toHaveCount(5);
	expect((await guardado(page)).fichas.euclides.leida).toBeUndefined();
	await pasos.getByRole('link', { name: 'En la práctica' }).click();
	await expect(page).toHaveTitle(/En la práctica/);
	await expect.poll(async () => (await guardado(page)).fichas.euclides.leida).toBe(dia(0));

	await page.goto('aprender/1');
	await expect(page.locator('main li').first()).toContainText('Leída');
	await expect(page.locator('main li').first()).not.toContainText('reto');
	await page.goto('./');
	await expect(
		page.getByRole('link', { name: 'Seguir con Multiplicación campesina', exact: true })
	).toBeVisible();
});

test('mirar otra ficha no cambia por dónde se iba', async ({ page }) => {
	const fichas = {
		euclides: LEIDA,
		'multiplicacion-campesina': { paso: 'ejecutar', vistos: ['a-mano', 'predecir', 'ejecutar'] }
	};
	await empezar(page, { ...EMPEZADO, formato: 3, cuadernos: undefined, fichas });
	await page.goto('fichas/juego-de-la-vida/a-mano');
	await expect.poll(async () => (await guardado(page)).ultima).toBe('juego-de-la-vida');
	await page.goto('aprender');
	const seguir = page.getByRole('link', { name: /^Seguir con/ });
	await expect(seguir).toHaveText('Seguir con Multiplicación campesina, en Ejecutar');
	// Con dos pasos abiertos ya no es solo mirar: se sigue ahí, y lo que falta se ofrece aparte.
	await page.goto('fichas/juego-de-la-vida/predecir');
	await expect
		.poll(async () => (await guardado(page)).fichas['juego-de-la-vida'].paso)
		.toBe('predecir');
	await page.goto('aprender');
	await expect(seguir).toHaveText('Seguir con Juego de la vida, en Predecir');
	await page.getByRole('link', { name: 'Lo primero que te falta: Multiplicación' }).click();
	await expect(page).toHaveTitle('Multiplicación campesina · Ejecutar');
});

test('al leer toda la etapa se ofrece cerrarla, y antes hay un escalón', async ({ page }) => {
	const ids = [
		'euclides',
		'multiplicacion-campesina',
		'potencia-rapida',
		'primalidad-por-tanteo',
		'raiz-cuadrada-entera'
	];
	const fichas = Object.fromEntries(ids.map((id) => [id, LEIDA]));
	await empezar(page, { ...EMPEZADO, fichas, formato: 3, ultima: 'raiz-cuadrada-entera' });
	await page.goto('./');
	await page.getByRole('link', { name: 'Cerrar la etapa 1: Los primos hasta 1000' }).click();
	await expect(page.locator('#cierre')).toBeInViewport();

	await page.locator('summary', { hasText: 'Los múltiplos de 7' }).click();
	const editor = page.getByRole('textbox', { name: 'Tu código para cuantos_multiplos' });
	await page.getByRole('button', { name: 'Comprobar' }).click();
	const veredicto = page.locator('.veredicto');
	await expect(veredicto).toHaveText('Línea 4. Queda un hueco ___ por rellenar.');
	const codigo = (await editor.locator('.cm-line').allInnerTexts()).join('\n');
	await editor.fill(codigo.replace('___', 'n <= hasta').replace('___', 'cuantos + 1'));
	await page.getByRole('button', { name: 'Comprobar' }).click();
	await expect(veredicto).toHaveText('Funciona en todos los casos.');
	await expect(page.getByText('Tiene tres piezas')).toBeVisible();
	// El escalón no cierra la etapa.
	const { fichas: ahora } = await guardado(page);
	expect(ahora['cierre-1']).toEqual({ problemas: ['cuantos_multiplos'] });
});

test('el repaso pregunta solo lo que se leyó, y vuelve cuando toca @telefono', async ({ page }) => {
	const leida = (cuando: number, mas = {}) => ({ ...LEIDA, leida: dia(cuando), ...mas });
	const fichas = {
		euclides: leida(-9),
		'potencia-rapida': leida(-20, { repaso: { toca: dia(-1), espera: 6, veces: 1 } }),
		'regla-de-horner': leida(-4),
		vectores: leida(-1),
		'busqueda-binaria': { paso: 'ejecutar', vistos: ['a-mano', 'predecir', 'ejecutar'] }
	};
	await empezar(page, { ...EMPEZADO, formato: 3, fichas, ultima: 'euclides' });
	await page.goto('./');
	await page.getByRole('link', { name: 'Repaso: hoy tocan 3 preguntas' }).click();
	const preguntas = page.locator('main section[aria-labelledby]');
	await expect(preguntas.getByRole('heading')).toHaveText([
		'Algoritmo de Euclides',
		'Potencia rápida',
		'Regla de Horner'
	]);
	const [euclides, potencia, horner] = [0, 1, 2].map((n) => preguntas.nth(n)) as [
		Locator,
		Locator,
		Locator
	];
	await expect(euclides).toContainText('mcd(30, 12)');
	await expect(euclides.locator('pre')).toBeHidden();
	await euclides.getByRole('textbox').fill('2');
	await euclides.getByRole('textbox').press('Enter');
	await expect(euclides.locator('.veredicto')).toHaveText('Sí, es 2.');
	await expect(euclides).toContainText(/Vuelve el \S+, \d+ de/);
	// Ya se preguntó una vez: ahora trae los segundos números.
	await expect(potencia).toContainText('potencia(2, 64)');
	await potencia.getByRole('textbox').fill('7');
	await potencia.getByRole('textbox').press('Enter');
	await expect(potencia.locator('.veredicto')).toHaveText('Sí, es 7.');
	await horner.getByRole('button', { name: 'No lo sé' }).click();
	await expect(horner.locator('.veredicto')).toHaveText('Es 35.');
	await expect(horner).toContainText('Vuelve mañana');
	await expect(page.getByText('Terminado por hoy.')).toContainText('La siguiente, de');

	const { fichas: ahora } = await guardado(page);
	expect(ahora.euclides.repaso).toEqual({ toca: dia(6), espera: 6, veces: 1 });
	expect(ahora['potencia-rapida'].repaso).toEqual({ toca: dia(12), espera: 12, veces: 2 });
	expect(ahora['regla-de-horner'].repaso).toEqual({ toca: dia(1), espera: 1, veces: 1 });

	await page.reload();
	await expect(page.getByText('Hoy no toca nada.')).toBeVisible();
	await expect(preguntas).toHaveCount(0);
	await page.getByRole('button', { name: 'Repasar igualmente' }).click();
	await expect(preguntas).toHaveCount(3);
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);
});

test('sin nada leído, el repaso dice qué saldrá ahí', async ({ page }) => {
	await page.goto('aprender/repaso');
	await expect(page.getByText('Todavía no hay nada que repasar.')).toBeVisible();
	await page.goto('aprender');
	await expect(page.getByRole('link', { name: /^Repaso/ })).toHaveCount(0);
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
	await expect.poll(async () => Object.keys((await guardado(page))?.fichas ?? {}).length).toBe(2);
	await page.getByRole('link', { name: 'Ejecutar', exact: true }).click();
	await expect
		.poll(async () => (await guardado(page)).fichas)
		.toEqual({
			euclides: { paso: 'ejecutar', vistos: ['predecir', 'ejecutar'] },
			vectores: { paso: 'predecir', vistos: ['predecir'] }
		});
});

test('una copia pasa todo a otro navegador', async ({ page, browser, baseURL }) => {
	await empezar(page);
	await page.goto('aprender');
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar una copia' }).click();
	const archivo = await descarga;
	expect(archivo.suggestedFilename()).toMatch(/^algoritmos-\d{4}-\d\d-\d\d\.json$/);
	const copia = await readFile(await archivo.path(), 'utf8');
	expect(JSON.parse(copia)).toMatchObject({ ...EMPEZADO, formato: 3 });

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
	await expect(otra.locator('.leida')).toHaveCount(0); // todavía no se ha tocado nada
	await otra.getByRole('button', { name: 'Reemplazar' }).click();
	await expect(otra.locator('.leida')).toHaveCount(1);
	await otra.reload();
	await expect(otra.locator('.leida')).toHaveCount(1);
	await contexto.close();
});

test('al final de la ruta se dice, y se propone qué hacer', async ({ page }) => {
	const ids = globSync('fichas/etapa-*/[0-9]*.md').map((ruta) => /\d-([^/]+)\.md$/.exec(ruta)![1]!);
	const fichas: Record<string, object> = Object.fromEntries(ids.map((id) => [id, LEIDA]));
	for (let etapa = 1; etapa <= 15; etapa++) fichas[`cierre-${etapa}`] = { resuelta: '2026-01-05' };
	await empezar(page, { formato: 1, codigos: {}, fichas, ultima: 'euclides' });
	// Con todo leído, falta un cierre.
	await page.goto('./');
	const cierre = page.getByRole('link', { name: /^Cerrar la etapa 16/ });
	await expect(cierre).toBeVisible();
	await page.evaluate(() => {
		const datos = JSON.parse(localStorage.getItem('algoritmos')!);
		datos.fichas['cierre-16'] = { resuelta: '2026-01-05' };
		localStorage.setItem('algoritmos', JSON.stringify(datos));
	});
	await page.reload();
	await expect(page.getByText('Has llegado al final: 91 fichas leídas y 16 etapas')).toBeVisible();
	await expect(cierre).toHaveCount(0);
	await expect(page.getByRole('link', { name: 'Escribir un programa tuyo' })).toBeVisible();
	await page.getByRole('link', { name: 'Problemas sin resolver: Algoritmo de Euclides' }).click();
	await expect(page).toHaveTitle('Algoritmo de Euclides · Resolver');
});
