/** Lo que comparten las pruebas del laboratorio. */
import { expect, type Page } from '@playwright/test';

export const bloque = (page: Page, lugar: number) =>
	page.getByRole('region', { name: `Bloque ${lugar}`, exact: true });
export const codigo = (page: Page, lugar: number) =>
	page.getByRole('textbox', { name: `Código del bloque ${lugar}`, exact: true });
export const memoria = (page: Page) => page.getByRole('region', { name: 'Memoria' });
export const consulta = (page: Page) => page.getByRole('region', { name: 'Consulta' });
/** Un botón de los que cambian de panel: arriba o, en un teléfono, abajo. */
export const panel = (page: Page, nombre: string) =>
	page
		.getByRole('navigation', { name: /^(Consultar|Zonas)$/ })
		.getByRole('button', { name: nombre, exact: true });
/** Un cuaderno o un archivo, en la lista de la izquierda. */
export const cosa = (page: Page, nombre: string) =>
	page
		.getByRole('navigation', { name: 'Explorador' })
		.getByRole('button', { name: nombre, exact: true });
/** Va a la lista, que en un teléfono no está a la vista. */
export async function irACosas(page: Page) {
	const zona = page.getByRole('navigation', { name: 'Zonas' }).getByText('Explorador');
	if (await zona.isVisible()) await zona.click();
}
export async function abrirCosa(page: Page, nombre: string) {
	await irACosas(page);
	await cosa(page, nombre).click();
}
/** Una acción del menú «•••» de un bloque. */
export async function accion(page: Page, lugar: number, nombre: string) {
	await page.getByRole('button', { name: `Más acciones del bloque ${lugar}`, exact: true }).click();
	await page.getByRole('menuitem', { name: nombre, exact: true }).click();
}
/** Una acción del menú «•••» de lo que está abierto, en su cabecera. */
export async function opcion(page: Page, nombre: string) {
	await page
		.locator('.centro')
		.getByRole('button', { name: /^Opciones para/ })
		.click();
	await page.getByRole('menuitem', { name: nombre, exact: true }).click();
}

/** Abre uno de los formularios de «+ Crear», debajo del bloque en el que se está. */
export async function crear(page: Page, que: string) {
	await page
		.locator('.fijo, .fila')
		.getByRole('button', { name: /^Crear (algo|otra cosa)/ })
		.first()
		.click();
	await page.getByRole('menuitem', { name: que, exact: true }).click();
}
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
