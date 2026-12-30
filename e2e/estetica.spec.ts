import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { abrir, bloque, codigo, crear, ejecutar, memoria } from './cuaderno.ts';

const fondo = (css: string) => css.match(/\d+/g)!.slice(0, 3).map(Number);

test('el tema es el del equipo, y se puede elegir otro @telefono', async ({ page }) => {
	const color = () =>
		page.evaluate(() => getComputedStyle(document.body).backgroundColor).then(fondo);
	await page.emulateMedia({ colorScheme: 'light' });
	await page.goto('');
	const claro = await color();
	await page.getByRole('button', { name: 'Tema oscuro' }).click();
	const oscuro = await color();
	expect(oscuro[0]).toBeLessThan(60);
	await page.reload();
	expect(await color()).toEqual(oscuro);
	// Al volver al del equipo, lo sigue otra vez.
	await page.getByRole('button', { name: 'Tema claro' }).click();
	expect(await color()).toEqual(claro);
	await page.emulateMedia({ colorScheme: 'dark' });
	expect(await color()).toEqual(oscuro);
	await expect(page.getByRole('button', { name: 'Tema claro' })).toBeVisible();
});

test('las gráficas salen con los colores de la pantalla', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await abrir(page, [
		'import matplotlib.pyplot as plt\nplt.plot([1, 3, 2])\nplt.show()',
		'plt.style.use("ggplot")\nplt.plot([1, 3, 2])\nplt.gca().get_facecolor()[0] > 0.8'
	]);
	/** El primer píxel de la gráfica, y el fondo de la pieza en la que está. */
	const colores = () =>
		bloque(page, 1)
			.getByRole('img')
			.evaluate(async (imagen: HTMLImageElement) => {
				await imagen.decode();
				const lienzo = document.createElement('canvas').getContext('2d')!;
				lienzo.drawImage(imagen, 0, 0);
				const pieza = getComputedStyle(imagen.closest('.debajo')!).backgroundColor;
				return [[...lienzo.getImageData(0, 0, 1, 1).data].slice(0, 3).join(), pieza];
			});
	const iguales = async () => {
		const [imagen, pieza] = await colores();
		expect(imagen).toBe(fondo(pieza!).join());
	};
	await ejecutar(page, 1);
	await expect(bloque(page, 1).getByRole('img')).toBeVisible({ timeout: 40_000 });
	await iguales();
	await page.getByRole('button', { name: 'Tema claro' }).click();
	const antes = await bloque(page, 1).getByRole('img').getAttribute('src');
	await ejecutar(page, 1);
	await expect(bloque(page, 1).getByRole('img')).not.toHaveAttribute('src', antes!);
	await iguales();
	// Si quien escribe elige un estilo, manda el suyo.
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('True');
});

test('cada valor dice de qué tipo es', async ({ page }) => {
	await abrir(page, ['A = [[2, 1, 0], [1, 3, 0]]\nA', 'x = 7 / 2\nx', 'v = [3, 8]', '1 / 0']);
	for (const i of [1, 2, 3, 4]) await ejecutar(page, i);
	const etiqueta = (i: number) => bloque(page, i).locator('.debajo .etiqueta');
	await expect(etiqueta(1)).toHaveText('list 2 × 3');
	await expect(etiqueta(2)).toHaveText('float');
	await expect(bloque(page, 4).locator('.tiempo')).toHaveClass(/mal/);
	await expect(etiqueta(3)).toHaveCount(0);
	await expect(etiqueta(4)).toHaveCount(0);
	await expect(memoria(page).getByRole('button', { name: /^v list de 2/ })).toBeVisible();
});

test('hay un solo botón azul @telefono', async ({ page }) => {
	const azules = page.locator('.mesa .principal:visible');
	await abrir(page, ['x = 1']);
	await expect(azules).toHaveText(['Ejecutar todo']);
	await crear(page, 'Lista');
	await expect(azules).toHaveText(['Añadir al cuaderno']);
});

test('fuera del laboratorio también hay un solo botón azul', async ({ page }) => {
	const azules = page.locator('main .principal:visible');
	await page.goto('');
	await expect(azules).toHaveText(['Empezar por Algoritmo de Euclides']);
	await page.goto('aprender');
	await expect(azules).toHaveText(['Empezar por Algoritmo de Euclides']);
	await page.goto('fichas/euclides/ejecutar');
	await expect(azules).toHaveText(['Reproducir']);
	// Con un dato mal escrito no hay dibujo, y lo principal es volver a ejecutar.
	await page.getByRole('textbox', { name: 'a', exact: true }).fill('hola');
	await page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
	await expect(page.getByRole('alert')).toBeVisible();
	await expect(azules).toHaveText(['Ejecutar']);
	for (const paso of ['predecir', 'cambiar', 'resolver']) {
		await page.goto(`fichas/euclides/${paso}`);
		await expect(azules).toHaveText(['Comprobar']);
	}
});

test('las gráficas de los ejemplos son las del tema puesto', async ({ page }) => {
	await page.emulateMedia({ colorScheme: 'dark' });
	await page.goto('consulta/libreria/matplotlib');
	const grafica = page.locator('.responde').first().getByRole('img');
	await expect(grafica).toHaveCount(1);
	await expect(grafica).toHaveAttribute('src', /-oscuro\.png$/);
	await page.getByRole('button', { name: 'Tema claro' }).click();
	await expect(grafica).toHaveCount(1);
	await expect(grafica).not.toHaveAttribute('src', /-oscuro/);
	const ancho = () => grafica.evaluate((imagen: HTMLImageElement) => imagen.naturalWidth);
	await expect.poll(ancho).toBeGreaterThan(100);
});

for (const colorScheme of ['light', 'dark'] as const)
	test(`el laboratorio se lee bien con el tema ${colorScheme}`, async ({ page }) => {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		await abrir(page, ['for i in range(2):\n    print("a", i)  # nada', 'x = 1\nx', '1 / 0']);
		for (const i of [1, 2, 3]) await ejecutar(page, i);
		await expect(bloque(page, 3).locator('.aviso')).toBeVisible();
		await codigo(page, 2).click();
		await page.keyboard.type('# ');
		await expect(bloque(page, 2).locator('.cambiado')).toBeVisible();
		await memoria(page)
			.getByRole('button', { name: /^x int/ })
			.click();
		const revisar = async () =>
			expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
		await revisar();
		await page.getByRole('button', { name: 'Más acciones del bloque 1' }).click();
		await revisar();
	});
