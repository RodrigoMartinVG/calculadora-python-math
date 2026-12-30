/** Lo que comparten las pruebas del laboratorio. */
import { expect, type Page } from '@playwright/test';

export const bloque = (page: Page, lugar: number) =>
	page.getByRole('region', { name: `Bloque ${lugar}`, exact: true });
export const codigo = (page: Page, lugar: number) =>
	page.getByRole('textbox', { name: `Código del bloque ${lugar}`, exact: true });
export const definido = (page: Page) => page.getByRole('region', { name: 'Lo que hay definido' });
/** Una pestaña, de las del trabajo o de las de consulta. */
export const pestana = (page: Page, nombre: string) =>
	page.getByRole('navigation').getByRole('button', { name: nombre, exact: true });

export async function ejecutar(page: Page, lugar: number) {
	await page.getByRole('button', { name: `Ejecutar el bloque ${lugar}`, exact: true }).click();
}

/** Abre el laboratorio con estos bloques y estos archivos. */
export async function abrir(page: Page, codigos: string[], archivos: Record<string, string> = {}) {
	await page.addInitScript(
		([codigos, archivos]) => {
			if (localStorage.getItem('algoritmos')) return;
			const cuaderno = codigos.map((codigo, i) => ({ id: i + 1, codigo }));
			const datos = { formato: 1, codigos: {}, fichas: {}, ultima: null, cuaderno, problema: null };
			localStorage.setItem('algoritmos', JSON.stringify({ ...datos, archivos }));
		},
		[codigos, archivos] as const
	);
	await page.goto('laboratorio');
	await expect(page.locator('.cm-content')).toHaveCount(codigos.length);
}
