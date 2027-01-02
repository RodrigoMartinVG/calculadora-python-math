import { readFile } from 'node:fs/promises';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
	abrir,
	abrirCosa,
	accion,
	bloque,
	codigo,
	consulta,
	cosa,
	ejecutar,
	irACosas,
	memoria,
	opcion,
	panel
} from './cuaderno.ts';

test('cada cuaderno tiene sus bloques y su memoria', async ({ page }) => {
	// Lo guardado con el formato de antes, con un solo cuaderno, pasa a ser el primero.
	await abrir(page, ['x = 5', 'x']);
	await ejecutar(page, 1);
	await expect(memoria(page)).toContainText('x int');
	await page.getByRole('button', { name: 'Cuaderno nuevo' }).click();
	await expect(page.getByRole('heading', { name: 'Cuaderno 2' })).toBeVisible();
	await page.getByRole('button', { name: 'Empezar con un bloque vacío' }).click();
	await expect(codigo(page, 1)).toBeFocused();
	await page.keyboard.type('x');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Usas un nombre que no existe');

	// Al volver, la memoria del primero sigue ahí.
	await cosa(page, 'Cuaderno 1').click();
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('5');

	await opcion(page, 'Cambiar el nombre');
	await page.getByLabel('Nombre nuevo').fill('Cuaderno 2');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('alert')).toContainText('Ya hay un cuaderno');
	await page.getByLabel('Nombre nuevo').fill('Áreas');
	await page.keyboard.press('Enter');
	await expect(cosa(page, 'Áreas')).toHaveAttribute('aria-current', 'page');
	await opcion(page, 'Duplicar');
	await expect(page.getByRole('heading', { name: 'Áreas (copia)' })).toBeVisible();
	await expect(codigo(page, 1)).toHaveText('x = 5');
	await opcion(page, 'Borrar');
	await expect(cosa(page, 'Áreas (copia)')).toHaveCount(0);
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(page.getByRole('heading', { name: 'Áreas (copia)' })).toBeVisible();

	await page.reload();
	await expect(page.getByRole('heading', { name: 'Áreas (copia)' })).toBeVisible();
	await expect(codigo(page, 1)).toHaveText('x = 5');
});

test('siempre queda un cuaderno, y vacío pregunta qué hacer', async ({ page }) => {
	await abrir(page, ['1 + 1']);
	await opcion(page, 'Borrar');
	await expect(page.getByRole('heading', { name: '¿Qué quieres hacer?' })).toBeVisible();
	await page.getByRole('button', { name: /^Probar un algoritmo/ }).click();
	await expect(codigo(page, 1)).toHaveText('mcd(48, 18)');
	await expect(consulta(page)).toContainText('mcd(a, b)');
	await accion(page, 1, 'Borrar');
	await page.getByRole('button', { name: /^Escribir una matriz/ }).click();
	await page.getByRole('form').getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(codigo(page, 1)).toHaveText('A = [[0, 0], [0, 0]]');
});

test('el paseo funciona entero', async ({ page }) => {
	await page.goto('laboratorio');
	await page.getByRole('button', { name: /^Dar un paseo/ }).click();
	await expect(cosa(page, 'Un paseo por el laboratorio')).toBeVisible();
	await expect(cosa(page, 'Cuaderno 1')).toHaveCount(0);
	await expect(page.getByRole('region', { name: 'Nota 1', exact: true })).toContainText(
		'Esto es un cuaderno'
	);
	const bloques = page.getByRole('region', { name: /^Bloque \d+$/ });
	await expect(bloques).toHaveCount(7);
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(bloques.last().locator('.valor')).toHaveText('12');
	await expect(page.locator('.salida .aviso')).toHaveCount(0);
});

test('las notas se escriben, se leen y se bajan', async ({ page }) => {
	await abrir(page, ['print(1)']);
	await accion(page, 1, 'Añadir una nota debajo');
	const texto = page.getByRole('textbox', { name: 'Texto de la nota 2' });
	await expect(texto).toBeFocused();
	await texto.fill(
		'## Un título\nCon **negrita** y <img src=x onerror="alert(1)">\n\n[malo](javascript:alert(1))'
	);
	await texto.press('Escape');
	const nota = page.getByRole('region', { name: 'Nota 2' });
	await expect(nota.getByRole('heading', { name: 'Un título' })).toBeVisible();
	await expect(nota.locator('strong')).toHaveText('negrita');
	await expect(nota.locator('img, a')).toHaveCount(0); // una nota no lleva código
	await expect(nota).toContainText('<img src=x');

	await page.getByRole('button', { name: 'Editar la nota 2' }).click();
	await expect(texto).toBeFocused();
	await page.getByRole('button', { name: 'Listo con la nota 2' }).click();
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(bloque(page, 1).locator('.salida')).toContainText('1');

	const descarga = page.waitForEvent('download');
	await opcion(page, 'Bajar');
	const bajado = await readFile(await (await descarga).path(), 'utf8');
	expect(bajado).toContain('# %% [markdown]\n# ## Un título\n# Con **negrita**');
});

test('los bloques se mueven y se duplican, y dicen si cambiaron', async ({ page }) => {
	await abrir(page, ['1', '2']);
	const todos = page.locator('.cm-content');
	await accion(page, 1, 'Bajar');
	await expect(todos).toHaveText(['2', '1']);
	await accion(page, 2, 'Subir');
	await expect(todos).toHaveText(['1', '2']);
	await accion(page, 1, 'Duplicar');
	await expect(todos).toHaveText(['1', '1', '2']);

	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('2');
	await expect(bloque(page, 3)).not.toContainText('Sin ejecutar');
	await codigo(page, 3).fill('3');
	await expect(bloque(page, 3)).toContainText('Sin ejecutar');
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('3');
	await expect(bloque(page, 3)).not.toContainText('Sin ejecutar');

	// Con el teclado: el menú se abre, se recorre y se cierra.
	await page.getByRole('button', { name: 'Más acciones del bloque 3' }).focus();
	await page.keyboard.press('Enter');
	await expect(page.getByRole('menuitem', { name: 'Ejecutar hasta aquí' })).toBeFocused();
	await page.keyboard.press('ArrowUp');
	await expect(page.getByRole('menuitem', { name: 'Borrar' })).toBeFocused();
	await page.keyboard.press('Escape');
	await expect(page.getByRole('menuitem')).toHaveCount(0);
	await expect(page.getByRole('button', { name: 'Más acciones del bloque 3' })).toBeFocused();

	await page.getByRole('button', { name: 'Reiniciar' }).click();
	await expect(page.getByText('La memoria se vació')).toBeVisible();
	await expect(bloque(page, 3).locator('.orden')).not.toContainText('5');
});

test('se busca cualquier cosa por su nombre', async ({ page }) => {
	await abrir(page, ['x = 1'], { 'areas.py': 'def area(lado):\n    return lado * lado\n' });
	const busca = page.getByRole('combobox', { name: 'Buscar' });
	const opciones = page.getByRole('option');
	await page.keyboard.press('ControlOrMeta+k');
	await expect(busca).toBeFocused();
	await busca.fill('area');
	await expect(opciones.first()).toContainText('areas.py');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('heading', { name: 'areas.py' })).toBeVisible();

	await page.getByRole('button', { name: /^Buscar/ }).click();
	await busca.fill('lista');
	await page.keyboard.press('ArrowDown');
	await expect(opciones.nth(1)).toHaveAttribute('aria-selected', 'true');
	await busca.fill('numpy');
	await opciones.first().click();
	await expect(consulta(page).getByRole('heading', { name: 'numpy' })).toBeVisible();

	await page.keyboard.press('ControlOrMeta+k');
	await busca.fill('xyzxyz');
	await expect(page.getByRole('dialog')).toContainText('No hay nada con «xyzxyz»');
	await page.keyboard.press('Escape');
	await expect(busca).toHaveCount(0);
});

test('también se encuentran las pantallas y lo que hay en ellas', async ({ page }) => {
	const cuadro = page.getByRole('combobox', { name: 'Buscar' });
	await page.goto('.');
	for (const [busca, sale] of [
		['laboratorio', 'Laboratorio'],
		['copia de seguridad', 'Copia de seguridad'],
		['depurar', 'Ver un código paso a paso'],
		['exportar cuaderno', 'Bajar un cuaderno']
	]) {
		// Recién cargada, la página tarda un momento en atender al teclado.
		await expect(async () => {
			await page.keyboard.press('ControlOrMeta+k');
			await expect(cuadro).toBeVisible({ timeout: 500 });
		}).toPass();
		await cuadro.fill(busca!);
		await expect(page.getByRole('option').first(), busca).toContainText(sale!);
		await page.keyboard.press('Escape');
	}
});

test('los lados se pliegan, y al volver siguen igual', async ({ page }) => {
	await abrir(page, ['x = 1']);
	const ancho = async () => (await page.locator('.cm-editor').boundingBox())!.width;
	const antes = await ancho();
	await page.getByRole('button', { name: 'Plegar el explorador' }).click();
	await page.getByRole('button', { name: 'Plegar el panel' }).click();
	expect(await ancho()).toBeGreaterThan(antes * 1.4);
	await page.reload();
	await expect(codigo(page, 1)).toBeVisible();
	await expect(memoria(page)).toHaveCount(0);
	await expect(cosa(page, 'Cuaderno 1')).toHaveCount(0);
	await panel(page, 'Memoria').click();
	await expect(memoria(page)).toBeVisible();
});

test('en un teléfono se ve una zona cada vez @telefono', async ({ page, isMobile }) => {
	test.skip(!isMobile);
	await abrir(page, ['x = 1'], { 'areas.py': 'a = 1\n' });
	await expect(codigo(page, 1)).toBeVisible();
	await expect(memoria(page)).toHaveCount(0);
	await ejecutar(page, 1);
	await panel(page, 'Memoria').click();
	await expect(memoria(page)).toContainText('x int');
	await expect(codigo(page, 1)).toHaveCount(0);
	await irACosas(page);
	await expect(cosa(page, 'areas.py')).toBeVisible();
	await abrirCosa(page, 'Cuaderno 1');

	await codigo(page, 1).fill('lista = ');
	const teclas = page.getByRole('group', { name: 'Teclas para escribir código' });
	await teclas.getByText('[', { exact: true }).click();
	await page.keyboard.type('3');
	await teclas.getByText(']', { exact: true }).click();
	await expect(codigo(page, 1)).toBeFocused();
	await expect(codigo(page, 1)).toHaveText('lista = [3]');
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});

test('la mesa es accesible @telefono', async ({ page, isMobile }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['x = 1'], { 'areas.py': 'a = 1\n' });
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await accion(page, 1, 'Añadir una nota debajo');
	await revisar();
	await page.getByRole('button', { name: 'Más acciones del bloque 1' }).click();
	await revisar();
	await page.keyboard.press('Escape');
	if (isMobile) await irACosas(page);
	await revisar();
	await page.getByRole('button', { name: /^Buscar/ }).click();
	await revisar();
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'Copia de seguridad' }).click();
	await revisar();
	await page.keyboard.press('Escape');
	await page.getByRole('button', { name: 'Cuaderno nuevo' }).click();
	await revisar();
});
