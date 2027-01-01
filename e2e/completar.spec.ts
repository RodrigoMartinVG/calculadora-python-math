/** Lo que se propone al escribir. Los casos, uno a uno, están en `pruebas/completar.mjs`. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { abrir, abrirCosa, codigo, ejecutar, memoria } from './cuaderno.ts';

test('propone y explica antes de ejecutar nada @telefono', async ({ page }) => {
	await abrir(page, ['from sympy import *\nM = Matrix([[2, 1], [1, 3]])', '']);
	const primera = page.getByRole('option').first();
	await codigo(page, 2).pressSequentially('M.in');
	await expect(primera).toHaveAccessibleName('inv La inversa.');
	// La lista se recorre con las flechas desde el editor, sin que el cursor salga de él.
	const { violations } = await new AxeBuilder({ page })
		.disableRules('scrollable-region-focusable')
		.analyze();
	expect(violations).toEqual([]);
	await expect(page.getByRole('listbox')).toHaveAccessibleName('Cómo puede seguir');
	await primera.click();
	await expect(codigo(page, 2)).toHaveText('M.inv');
	// Detrás de un paréntesis también se sabe qué es, y el cierre se escribe solo.
	await codigo(page, 2).pressSequentially('(');
	await expect(codigo(page, 2)).toHaveText('M.inv()');
	await codigo(page, 2).pressSequentially(').de');
	await expect(codigo(page, 2)).toHaveText('M.inv().de');
	await expect(primera).toHaveAccessibleName('det El determinante.');
});

test('al elegir algo sin importar, se añade su import', async ({ page }) => {
	await abrir(page, ['']);
	await codigo(page, 1).pressSequentially('raiz = sqr');
	const exacta = page.getByRole('option', { name: 'sympy' }).first();
	await expect(exacta).toContainText('La raíz cuadrada, exacta.');
	await page.keyboard.press('Enter');
	await expect(codigo(page, 1).locator('.cm-line')).toHaveText([
		'from sympy import sqrt',
		'',
		'raiz = sqrt'
	]);
	// El cursor sigue donde estaba.
	await codigo(page, 1).pressSequentially('(2)');
	await expect(codigo(page, 1).locator('.cm-line').last()).toHaveText('raiz = sqrt(2)');
});

test('pregunta a Python por lo que solo él sabe', async ({ page }) => {
	await abrir(page, ['from types import SimpleNamespace\ncaja = SimpleNamespace(largo=3)', '']);
	await ejecutar(page, 1);
	await expect(memoria(page)).toContainText('caja');
	await codigo(page, 2).pressSequentially('caja.lar');
	await expect(page.getByRole('option')).toHaveText(['largo']);
});

test('en un archivo solo cuenta lo que importa', async ({ page }) => {
	await abrir(page, ['velocidad = 3'], { 'areas.py': '' });
	await abrirCosa(page, 'areas.py');
	const editor = page.getByRole('textbox', { name: 'Contenido de areas.py' });
	await editor.pressSequentially('mcd');
	await expect(page.getByRole('option').first()).toContainText('algoritmos · El número más grande');
	// Ya está entero, pero le falta su import.
	await page.keyboard.press('Enter');
	await editor.pressSequentially(' + velo');
	await expect(page.getByRole('listbox')).toHaveCount(0);
	await expect(editor.locator('.cm-line')).toHaveText([
		'from algoritmos import mcd',
		'',
		'mcd + velo'
	]);
});
