import { globSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrir, bloque, codigo, consulta, ejecutar, irACosas, panel, crear } from './cuaderno.ts';

const resultados = (page: Page) =>
	page.getByRole('list', { name: 'Resultados' }).getByRole('listitem');

test('se entra por un tema, y cada cosa tiene su página @telefono', async ({ page }) => {
	await page.goto('');
	await page.getByRole('link', { name: 'Consulta', exact: true }).click();
	// El de Python va aparte, debajo de los demás.
	const temas = globSync('ayuda/temas/*.md').length - 1;
	await expect(page.getByRole('list', { name: 'Temas' }).getByRole('listitem')).toHaveCount(temas);
	await page.getByRole('link', { name: /^Divisores y primos/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Divisores y primos');

	// Un algoritmo: su código, un ejemplo, lo que trae Python y su ficha.
	await page.getByRole('link', { name: /^mcd\(a, b\)/ }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('mcd(a, b)');
	await expect(page.getByText('resto = a % b').first()).toBeVisible();
	await expect(page.getByText('(6, 6, -6, 6)')).toBeVisible();
	await page.goBack();

	// Una librería: lo principal se ve de un vistazo, y se abre lo que interesa.
	await page.getByRole('link', { name: /^math/ }).click();
	const isqrt = page.locator('details').filter({ hasText: 'math.isqrt(n)' });
	await expect(isqrt.getByText('(5, 10000000000)')).toBeHidden();
	await isqrt.locator('summary').click();
	await expect(isqrt.getByText('(5, 10000000000)')).toBeVisible();
	await page.getByRole('link', { name: 'numpy', exact: true }).click();
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('numpy');
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});

test('se busca en todo, y se abre lo que se elige', async ({ page }) => {
	await page.goto('consulta');
	const busca = page.getByRole('searchbox', { name: 'Buscar en Consulta' });
	await busca.fill('math.gcd');
	await expect(resultados(page).first()).toContainText('math.gcd(a, b)');
	await busca.fill('raíz');
	await expect(resultados(page).first()).toContainText('Algoritmo');
	// Resuelve dos límites de su ficha, y aun así sale una sola vez.
	await busca.fill('heron_seguro');
	await expect(resultados(page).first()).toContainText('Variante');
	await expect(resultados(page).filter({ hasText: 'heron_seguro' })).toHaveCount(1);
	await busca.fill('orden criterio');
	await expect(resultados(page).first()).toContainText('Ordenar por un criterio');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/\/consulta\/listas#ordenar-por-un-criterio$/);
	await expect(page.locator('details[open] summary')).toHaveText('Ordenar por un criterio');
	await page.goBack();
	await busca.fill('elif');
	await resultados(page).first().getByRole('link').click();
	await expect(page.getByText('Es un «si no» con otra condición')).toBeVisible();
});

test('un ejemplo se prueba en su página, o se lleva al laboratorio', async ({ page }) => {
	await page.goto('consulta/datos#leer-un-archivo-de-texto');
	const receta = page.locator('details[open]');
	await expect(receta).toContainText('Con este archivo, medidas.txt');
	await receta.getByRole('button', { name: 'Probarlo aquí' }).click();
	await expect(receta.locator('.valor, .salida pre')).toHaveText('[12, 7, 30] 49\n');
	await receta
		.getByLabel('Código del ejemplo')
		.fill('with open("medidas.txt") as a:\n    n = 1 / 0');
	await receta.getByRole('button', { name: 'Ejecutar' }).click();
	await expect(receta.locator('.aviso')).toContainText('se divide entre 0');
	await expect(receta.getByRole('button', { name: 'Ver la ayuda' })).toHaveCount(0);
	// Un bucle sin fin se puede parar.
	await receta.getByLabel('Código del ejemplo').fill('while True:\n    pass');
	await receta.getByRole('button', { name: 'Ejecutar' }).click();
	await receta.getByRole('button', { name: 'Detener' }).click();
	await expect(receta.locator('.aviso')).toContainText('Detenido');

	await receta.getByRole('button', { name: 'Llevar al laboratorio' }).click();
	await expect(codigo(page, 1)).toContainText('open("medidas.txt")');
	await irACosas(page);
	await expect(page.getByRole('button', { name: 'medidas.txt', exact: true })).toBeVisible();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.salida')).toContainText('[12, 7, 30] 49');
});

test('en el laboratorio sigue al cursor, y se puede fijar', async ({ page }) => {
	await abrir(page, [
		'import math as m\nfrom itertools import (\n    pairwise,\n)\nm.gcd(12, 18)',
		'producto(1, 2)',
		'"mcd"  # mcd\npairwise'
	]);
	await panel(page, 'Consulta').click();
	const titulo = consulta(page).locator('.titulo');
	const abierto = consulta(page).locator('details[open] summary');
	await codigo(page, 2).getByText('producto').click();
	await expect(titulo).toHaveText('producto(a, b)');

	// Con su nombre corto, y una función que se trajo por el suyo.
	await codigo(page, 1).click();
	await page.keyboard.press('ControlOrMeta+End');
	await page.keyboard.press('Home');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await page.keyboard.press('ArrowRight');
	await expect(titulo).toHaveText('math');
	await expect(abierto).toContainText('math.gcd(a, b)');
	await codigo(page, 3).getByText('pairwise').click();
	await expect(titulo).toHaveText('itertools');
	await expect(abierto).toContainText('pairwise(lista)');

	// Lo que se elige se queda, y lo del cursor se ofrece.
	await consulta(page).getByRole('link', { name: 'math', exact: true }).click();
	await expect(titulo).toHaveText('math');
	await expect(consulta(page).getByRole('button', { name: 'Fijada' })).toBeVisible();
	await codigo(page, 2).getByText('producto').click();
	await expect(consulta(page).getByText('En el cursor: producto')).toBeVisible();
	await expect(titulo).toHaveText('math');
	await consulta(page).getByRole('link', { name: 'producto' }).click();
	await expect(titulo).toHaveText('producto(a, b)');
	await consulta(page).getByRole('button', { name: 'Atrás' }).click();
	await expect(titulo).toHaveText('math');

	// Dentro de un texto o de un comentario no hay nada que consultar.
	await consulta(page).getByRole('button', { name: 'Inicio' }).click();
	await codigo(page, 3).getByText('# mcd').click();
	await page.waitForTimeout(600);
	await expect(titulo).toHaveCount(0);

	// Cada formulario dice cómo se escribe a mano lo que escribe.
	await crear(page, 'Matriz');
	await page.getByRole('button', { name: 'Cómo se escribe a mano' }).click();
	await expect(titulo).toHaveText('Matrices y ecuaciones');
	await expect(abierto).toHaveText('Crear una matriz de ceros');
});

test('Consulta es accesible', async ({ page }) => {
	for (const ruta of [
		'',
		'/matrices',
		'/python',
		'/algoritmo/criba',
		'/algoritmo/transpuesta',
		'/libreria/matplotlib'
	]) {
		await page.goto(`consulta${ruta}`);
		const plegados = page.locator('summary');
		if (await plegados.count()) await plegados.first().click();
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [ruta, colorScheme, id, nodes[0]?.html])).toEqual(
				[]
			);
		}
	}
});
