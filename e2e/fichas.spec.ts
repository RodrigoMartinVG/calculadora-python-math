import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';

const FICHAS = {
	euclides: ['mcd(48, 18) = 6', 'en 3 vueltas'],
	'multiplicacion-campesina': ['multiplicar(13, 24) = 312', 'en 4 vueltas'],
	'potencia-rapida': ['potencia(3, 13) = 1594323', 'en 4 vueltas'],
	'primalidad-por-tanteo': ['es_primo(91) = False', 'en 6 vueltas'],
	'raiz-cuadrada-entera': ['raiz(30) = 5', 'en 5 vueltas']
};

const solucion = (ficha: string) => {
	const orden = Object.keys(FICHAS).indexOf(ficha) + 1;
	const md = readFileSync(`fichas/etapa-1/${orden}-${ficha}.md`, 'utf8');
	return /```solucion\n([\s\S]*?)\n```/.exec(md)?.[1] ?? '';
};

const editor = (page: Page) => page.getByRole('textbox', { name: 'Tu código' });
const comprobar = (page: Page) => page.getByRole('button', { name: 'Comprobar' }).click();

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', (error) => errores.push(String(error)));
});
test.afterEach(() => expect(errores).toEqual([]));

test('desde la portada se llega a todos los pasos y Python sigue encendido @telefono', async ({
	page
}) => {
	let motores = 0;
	page.on('worker', () => motores++);
	await page.goto('./');
	await expect(page.locator('main li')).toHaveCount(5);
	await page.getByRole('link', { name: 'Algoritmo de Euclides' }).click();
	const pasos = ['Predecir', 'Ejecutar', 'Entender', 'Cambiar', 'Llevar al límite'];
	for (const paso of pasos) {
		await page.getByRole('link', { name: `${paso} →` }).click();
		await expect(page).toHaveTitle(`Algoritmo de Euclides · ${paso}`);
		const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
		expect(ancho, `${paso} se sale de la pantalla`).toBeLessThanOrEqual(0);
	}
	await page.getByRole('link', { name: 'Siguiente ficha →' }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Multiplicación campesina');
	await expect(page.getByRole('status')).toContainText('Python 3');
	expect(motores).toBe(1);
});

test('el navegador usa el mismo Python que las pruebas', async ({ page }) => {
	const esperado = readFileSync('.python-version', 'utf8').trim();
	await page.goto('fichas/euclides/a-mano');
	await expect(page.getByRole('status')).toContainText(`Python ${esperado}.`);
});

for (const [ficha, [resultado, vueltas]] of Object.entries(FICHAS)) {
	test(`${ficha}: cada paso tiene su dibujo y su frase`, async ({ page }) => {
		await page.goto(`fichas/${ficha}/ejecutar`);
		const paso = page.getByRole('slider', { name: 'Paso' });
		const dibujo = page.locator('.escena').getByRole('img');
		const frase = page.locator('.frase');
		await expect(dibujo).toBeVisible();
		const ultimo = Number(await paso.getAttribute('max'));
		for (let i = 1; i <= ultimo; i++) {
			await paso.press('ArrowRight');
			await expect(page.getByText(`${i + 1} de ${ultimo + 1}`)).toBeVisible();
			await expect(frase).not.toContainText(/línea|undefined|null|NaN/);
			expect(await dibujo.innerHTML()).not.toMatch(/undefined|NaN|Infinity/);
		}
		await expect(frase).toHaveText(`Devuelve ${resultado?.split(' = ')[1]}.`);
	});

	test(`${ficha}: ejecuta, y su solución funciona`, async ({ page }) => {
		await page.goto(`fichas/${ficha}/ejecutar`);
		await expect(page.locator('.resultado')).toHaveText(`${resultado} ${vueltas}`);

		await page.getByRole('link', { name: 'Cambiar' }).click();
		await expect(editor(page)).toBeVisible();
		await comprobar(page);
		await expect(page.locator('.veredicto')).toHaveText('Todavía no.');
		await editor(page).fill(solucion(ficha));
		await comprobar(page);
		await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');
	});
}

test('predecir compara con lo que da Python', async ({ page }) => {
	await page.goto('fichas/euclides/predecir');
	await page.getByRole('button', { name: 'resto = a % b' }).click();
	await expect(page.getByText('Línea 3.')).toBeVisible();
	await page.getByRole('textbox').fill('3');
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Es 4. Tú dijiste 3.');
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
	await expect(page.getByText('8 cabe 2 veces en 20.')).toBeVisible();
	await expect(filas).toHaveText([/^\s*1\s*20\s*8\s*$/]);
	await page.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(page.getByText('Devuelve 4.')).toBeVisible();
	await expect(filas).toHaveCount(3);

	await page.getByRole('textbox', { name: 'a', exact: true }).fill('0,5');
	await page.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(page.getByRole('alert')).toContainText('«0,5» no es un número');
});

test('se reproduce solo hasta el final, y avisa si no puede dibujar', async ({ page }) => {
	await page.goto('fichas/euclides/ejecutar');
	const probar = async (a: string, b: string) => {
		await page.getByRole('textbox', { name: 'a', exact: true }).fill(a);
		await page.getByRole('textbox', { name: 'b', exact: true }).fill(b);
		await page.getByRole('button', { name: 'Ejecutar' }).click();
	};
	await probar('7', '7');
	await expect(page.locator('.resultado')).toHaveText('mcd(7, 7) = 7 en 1 vuelta');
	await page.getByRole('button', { name: 'Reproducir' }).click();
	await expect(page.getByText('7 de 7')).toBeVisible();
	await expect(page.locator('.frase')).toHaveText('Devuelve 7.');
	await expect(page.getByRole('button', { name: 'Reproducir' })).toBeVisible();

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
	await probar('def mcd(a, b)\n    return a', 'Línea 1. Python no entiende');
	await probar('def mdc(a, b):\n    return a', 'No encuentro la función mcd');
	await probar('def mcd(a, b):\n    a = b', 'falta el return');
	await probar('def mcd(a, b):\n    while b != 0:\n        a = a', 'un bucle que nunca termina');
	// Este crece sin parar: hay que apagar Python y volver a encenderlo.
	await probar(
		'def mcd(a, b):\n    a = 3\n    while b != 0:\n        a = a * a',
		'Tardaba demasiado'
	);
	await probar(solucion('euclides'), 'Funciona en todos los casos.');
});

test('el código propio se guarda y se puede volver al inicial', async ({ page }) => {
	await page.goto('fichas/euclides/cambiar');
	await editor(page).fill('def mcd(a, b):\n    return 7');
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
	await editor(page).fill(solucion('primalidad-por-tanteo'));
	await comprobar(page);
	await expect(cierre).toBeVisible();
});

test('los casos límite se ejecutan, también el que hay que detener', async ({ page }) => {
	await page.goto('fichas/primalidad-por-tanteo/al-limite');
	await page.getByRole('button', { name: 'Ejecutar es_primo(1)' }).click();
	await expect(page.locator('li', { hasText: 'es_primo(1)' })).toContainText('False');
	await page.getByRole('button', { name: 'es_primo(2305843009213693951)' }).click();
	await expect(page.getByText('Se detuvo después de 1.000.000 líneas')).toBeVisible();
});

test('una dirección que no existe lo dice', async ({ page }) => {
	await page.goto('fichas/no-existe/a-mano');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Esta página no existe');
});
