/** Cada acción en su sitio: lo de la web arriba, lo del cuaderno en su cabecera y lo del bloque en él. */
import { readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import {
	abrir,
	accion,
	bloque,
	codigo,
	consulta,
	cosa,
	crear,
	ejecutar,
	irACosas,
	memoria,
	opcion
} from './cuaderno.ts';

const todos = (page: Page) => page.locator('.cm-content');
const valor = (page: Page, lugar: number) => bloque(page, lugar).locator('.valor');

test('ejecuta hasta un bloque, empezando de cero', async ({ page }) => {
	await abrir(page, ['x = 1', 'x = x + 1\nx', 'x * 10', 'y']);
	await ejecutar(page, 1);
	await ejecutar(page, 2);
	await ejecutar(page, 2);
	await expect(valor(page, 2)).toHaveText('3');
	await ejecutar(page, 3);
	await expect(valor(page, 3)).toHaveText('30');
	await accion(page, 2, 'Ejecutar hasta aquí');
	await expect(valor(page, 2)).toHaveText('2');
	await expect(bloque(page, 2).locator('.orden')).toContainText('[2]');
	// Lo de más abajo no se ejecuta: sigue a la vista, pero sin número.
	await expect(valor(page, 3)).toHaveText('30');
	await expect(bloque(page, 3).locator('.orden')).toContainText('[ ]');
	await expect(bloque(page, 4)).not.toContainText('no existe');
});

test('limpiar quita los resultados, y no la memoria', async ({ page }) => {
	await abrir(page, ['x = 7\nx', 'x + 1', 'x + 2']);
	const limpiar = page.getByRole('button', { name: 'Limpiar los resultados' });
	await expect(limpiar).toBeDisabled();
	for (const i of [1, 2]) await ejecutar(page, i);
	await expect(valor(page, 2)).toHaveText('8');
	await accion(page, 1, 'Limpiar su resultado');
	await expect(valor(page, 1)).toHaveCount(0);
	await expect(valor(page, 2)).toHaveText('8');
	await limpiar.click();
	await expect(page.locator('.valor')).toHaveCount(0);
	await expect(limpiar).toBeDisabled();
	await expect(memoria(page)).toContainText('x int');
	await ejecutar(page, 3);
	await expect(valor(page, 3)).toHaveText('9');
});

test('el nombre se cambia con doble clic, y se ve si está guardado', async ({ page }) => {
	await abrir(page, ['1']);
	const titulo = (nombre: string) => page.getByRole('heading', { level: 1, name: nombre });
	const caja = page.getByLabel('Nombre nuevo');
	await titulo('Cuaderno 1').dblclick();
	await caja.fill('Otro');
	await page.keyboard.press('Escape');
	await expect(titulo('Cuaderno 1')).toBeVisible();
	await titulo('Cuaderno 1').dblclick();
	await expect(caja).toBeFocused();
	await page.keyboard.type('Primos'); // el nombre de antes ya está elegido
	await codigo(page, 1).click(); // salir también lo acepta
	await expect(titulo('Primos')).toBeVisible();
	await expect(cosa(page, 'Primos')).toBeVisible();

	await expect(page.locator('.guardado')).toHaveText('Guardado');
	await page.evaluate(() => {
		Storage.prototype.setItem = () => {
			throw new DOMException('No hay permiso', 'SecurityError');
		};
	});
	await codigo(page, 1).fill('2');
	await expect(page.locator('.guardado')).toHaveText('Sin guardar');
});

test('arriba se ve qué hace Python y desde cuándo', async ({ page }) => {
	await abrir(page, ['1', 'import time\ntime.sleep(30)']);
	const estado = page.getByRole('banner').getByRole('status');
	await expect(estado).toHaveText('Python listo');
	await ejecutar(page, 2);
	await expect(estado).toContainText('Ejecutando el bloque 2');
	await expect(estado).toContainText(/bloque 2\s+[1-9] s/);
	await expect(bloque(page, 2).locator('.salida')).toContainText(/Ejecutando…\s+\d+ s/);
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(bloque(page, 2)).toContainText('Detenido');
	await expect(estado).toHaveText('Python listo');
});

test('con el ratón, un bloque se mueve, se duplica y se borra', async ({ page }) => {
	await abrir(page, ['1', '2', '3', ...Array.from({ length: 12 }, (_, i) => `${i + 4}`)]);
	const boton = (lugar: number, nombre: string) => bloque(page, lugar).getByTitle(nombre);
	const mandos = (lugar: number) => bloque(page, lugar).locator('.mandos');
	await expect(mandos(3)).toHaveCSS('opacity', '0');
	await bloque(page, 3).hover();
	await expect(mandos(3)).toHaveCSS('opacity', '1');
	await expect(boton(1, 'Subir')).toBeDisabled();

	// Al moverlo, la página se desplaza con él: sigue debajo del ratón y se puede repetir.
	await bloque(page, 8).hover();
	await boton(8, 'Bajar').hover();
	const antes = await bloque(page, 8).boundingBox();
	await page.mouse.down();
	await page.mouse.up();
	await expect(todos(page).nth(8)).toHaveText('8');
	const ahora = await bloque(page, 9).boundingBox();
	expect(Math.abs(ahora!.y - antes!.y)).toBeLessThan(2);
	await page.mouse.down();
	await page.mouse.up();
	await expect(todos(page).nth(9)).toHaveText('8');

	await bloque(page, 1).hover();
	await boton(1, 'Duplicar').click();
	await expect(todos(page)).toHaveCount(16);
	await bloque(page, 2).hover();
	await boton(2, 'Borrar').click();
	await expect(todos(page)).toHaveCount(15);
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(todos(page)).toHaveCount(16);
});

test('lo que se añade cae en el borde que se pulsa', async ({ page, browserName }) => {
	await abrir(page, ['a = 1', 'b = 2', 'c = 3']);
	const visibles = page.locator('.entre.fijo');
	const codigoEn = (donde: string) => page.getByRole('button', { name: `Añadir código ${donde}` });
	// Se ve al final y debajo del bloque en el que se está.
	await expect(visibles).toHaveCount(1);
	await codigo(page, 1).click();
	await expect(visibles).toHaveCount(2);
	await expect(codigoEn('debajo del bloque 1')).toBeVisible();
	// En los demás sale al pasar el ratón, y nada se mueve al aparecer.
	const alto = async () => (await bloque(page, 3).boundingBox())!.y;
	const antes = await alto();
	await bloque(page, 2).hover();
	await expect(page.locator('.entre').nth(2)).toHaveCSS('opacity', '1');
	expect(await alto()).toBe(antes);
	await codigoEn('debajo del bloque 2').click();
	await expect(codigo(page, 3)).toBeFocused();
	await page.keyboard.type('nuevo');
	await expect(todos(page)).toHaveText(['a = 1', 'b = 2', 'nuevo', 'c = 3']);

	await codigo(page, 1).click();
	await page.getByRole('button', { name: 'Crear algo debajo del bloque 1' }).click();
	const lista = page.getByRole('menu');
	for (const grupo of ['Datos', 'Funciones y ecuaciones', 'Ver y comparar', 'Trozos de Python'])
		await expect(lista).toContainText(grupo);
	// El menú no se sale de la pantalla, aunque no quepa entero.
	const { y, height } = (await lista.boundingBox())!;
	expect(y + height).toBeLessThan(page.viewportSize()!.height);
	await page.getByRole('menuitem', { name: 'Repetir mientras' }).click();
	await expect(codigo(page, 2)).toContainText('while n > 1:');

	// Con el teclado: desde el bloque se llega a su borde, y se saltan los de los demás.
	await codigo(page, 1).click();
	await expect(codigoEn('debajo del bloque 1')).not.toHaveAttribute('tabindex');
	await expect(codigoEn('debajo del bloque 2')).toHaveAttribute('tabindex', '-1');
	// En un Mac, Safari se salta todos los botones si no se cambia en sus ajustes.
	if (browserName === 'webkit') return;
	await page.keyboard.press('Escape');
	await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Más acciones del bloque 1' })).toBeFocused();
	await page.keyboard.press('Tab');
	await expect(codigoEn('debajo del bloque 1')).toBeFocused();
	for (let i = 0; i < 3; i++) await page.keyboard.press('Tab');
	await expect(page.getByRole('button', { name: 'Ejecutar el bloque 2' })).toBeFocused();
});

test('en el explorador, cada fila tiene lo suyo sin abrirla @telefono', async ({ page }) => {
	await abrir(page, ['1'], { 'areas.py': 'a = 1\n', 'datos.csv': 'a,b\n' });
	await irACosas(page);
	const opcionDe = async (que: string, nombre: string) => {
		await page
			.getByRole('navigation', { name: 'Explorador' })
			.getByRole('button', { name: `Opciones para ${que}` })
			.click();
		await page.getByRole('menuitem', { name: nombre, exact: true }).click();
	};
	await opcionDe('el archivo areas.py', 'Cambiar el nombre');
	await expect(page.getByLabel('Nombre nuevo')).toBeFocused();
	await page.keyboard.type('figuras'); // sin tocar lo que va detrás del punto
	await page.keyboard.press('Enter');
	await expect(cosa(page, 'figuras.py')).toBeVisible();
	await expect(cosa(page, 'Cuaderno 1')).toHaveAttribute('aria-current', 'page');
	const descarga = page.waitForEvent('download');
	await opcionDe('el archivo figuras.py', 'Bajar');
	expect((await descarga).suggestedFilename()).toBe('figuras.py');
	await opcionDe('el archivo datos.csv', 'Borrar');
	await expect(cosa(page, 'datos.csv')).toHaveCount(0);
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(cosa(page, 'datos.csv')).toBeVisible();

	await page.getByRole('button', { name: 'Cuaderno nuevo' }).click();
	await irACosas(page);
	await opcionDe('el cuaderno Cuaderno 1', 'Borrar');
	await expect(cosa(page, 'Cuaderno 1')).toHaveCount(0);
	await expect(cosa(page, 'Cuaderno 2')).toHaveAttribute('aria-current', 'page');
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(cosa(page, 'Cuaderno 1')).toBeVisible();
	await expect(cosa(page, 'Cuaderno 2')).toHaveAttribute('aria-current', 'page');
});

test('al borrar el cuaderno abierto no queda nada a medias en el otro', async ({ page }) => {
	await abrir(page, ['a = 1', 'b = 2']);
	await page.getByRole('button', { name: 'Cuaderno nuevo' }).click();
	await page.getByRole('button', { name: 'Empezar con un bloque vacío' }).click();
	await crear(page, 'Matriz');
	await expect(page.getByRole('form')).toBeVisible();
	await opcion(page, 'Borrar');
	await expect(todos(page)).toHaveText(['a = 1', 'b = 2']);
	await expect(page.getByRole('form')).toHaveCount(0);
	await expect(page.locator('.entre.fijo')).toHaveCount(1); // solo la del final
});

test('un archivo se suelta encima y se abre', async ({ page }) => {
	await abrir(page, ['x = 1']);
	const soltar = async (nombre: string, texto: string) => {
		const datos = await page.evaluateHandle(
			([nombre, texto]) => {
				const datos = new DataTransfer();
				datos.items.add(new File([texto!], nombre!));
				return datos;
			},
			[nombre, texto]
		);
		await codigo(page, 1).dispatchEvent('dragover', { dataTransfer: datos });
		await expect(page.getByText('Suelta el archivo para abrirlo')).toBeVisible();
		await codigo(page, 1).dispatchEvent('drop', { dataTransfer: datos });
		await expect(page.getByText('Suelta el archivo para abrirlo')).toHaveCount(0);
	};
	await soltar('foto.png', 'nada');
	await expect(page.getByRole('alert')).toContainText('no se puede abrir');
	await soltar('ventas.csv', 'dia,total\n1,20\n');
	await expect(page.getByRole('heading', { level: 1, name: 'ventas.csv' })).toBeVisible();
	await expect(page.getByRole('region', { name: 'Tabla de ventas.csv' })).toContainText('total');
	await cosa(page, 'Cuaderno 1').click();
	await expect(codigo(page, 1)).toHaveText('x = 1'); // no se escribió dentro del bloque
});

test('los algoritmos están al comienzo del cuaderno, por etapas', async ({ page }) => {
	await abrir(page, ['mcd(48, 18)']);
	const franja = page.locator('details', { hasText: 'from algoritmos import *' });
	const cuantos = /__all__ = \[([^\]]+)\]/.exec(
		readFileSync('algoritmos/__init__.py', 'utf8')
	)![1]!;
	const todos = cuantos.match(/"\w+"/g)!.length;
	await expect(franja).toContainText(`${todos} algoritmos`);
	await expect(franja.getByRole('button', { name: 'mcd' })).toBeHidden();
	await franja.locator('summary').click();
	await expect(franja).toContainText('Repetir y decidir');
	await expect(franja.getByRole('button')).toHaveCount(todos);
	await franja.getByRole('button', { name: 'criba' }).click();
	await expect(consulta(page).getByRole('heading', { name: 'criba(n)' })).toBeVisible();
});

test('se busca desde cualquier página', async ({ page }) => {
	await page.goto('fichas/euclides/a-mano');
	await expect(page.getByRole('button', { name: /^Buscar/ })).toBeVisible();
	const busca = page.getByRole('combobox', { name: 'Buscar' });
	await page.keyboard.press('ControlOrMeta+k');
	await busca.fill('eratostenes');
	await expect(page.getByRole('option').first()).toContainText('Ficha');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/fichas\/criba-de-eratostenes\/a-mano$/);
	await page.keyboard.press('ControlOrMeta+k');
	await busca.fill('numpy');
	await page.getByRole('option').first().click();
	await expect(page).toHaveURL(/consulta\/libreria\/numpy$/);
	await page.keyboard.press('ControlOrMeta+k');
	await busca.fill('cuaderno 1');
	await page.keyboard.press('Enter');
	await expect(page).toHaveURL(/laboratorio$/);
	await expect(page.getByRole('heading', { name: '¿Qué quieres hacer?' })).toBeVisible();
});

test('todo lo nuevo es accesible @telefono', async ({ page, isMobile }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['x = 1', 'y = 2'], { 'areas.py': 'a = 1\n' });
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await codigo(page, 1).click();
	await page.locator('summary').click();
	await revisar();
	await page.getByRole('button', { name: 'Crear algo debajo del bloque 1' }).click();
	await revisar();
	await page.keyboard.press('Escape');
	if (isMobile) await irACosas(page);
	await page.getByRole('button', { name: 'Opciones para el archivo areas.py' }).click();
	await page.getByRole('menuitem', { name: 'Cambiar el nombre' }).click();
	await page.getByLabel('Nombre nuevo').fill('random');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('alert')).toContainText('Python ya usa el nombre');
	await revisar();
	const sobra = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(sobra).toBeLessThanOrEqual(0);
});
