import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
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

const AREAS = 'def area(lado):\n    return lado * lado\n';
const contenido = (page: Page, nombre: string) =>
	page.getByRole('textbox', { name: `Contenido de ${nombre}`, exact: true });
const archivo = (page: Page, nombre: string) =>
	page.getByRole('region', { name: `Archivo ${nombre}` });

test('un archivo propio se crea, se ejecuta y se usa desde un bloque @telefono', async ({
	page
}) => {
	await abrir(page, ['']);
	await irACosas(page);
	await page.getByRole('button', { name: 'Archivo de funciones nuevo' }).click();
	const nombre = page.getByLabel('Nombre', { exact: true });
	await nombre.fill('random');
	await page.getByRole('button', { name: 'Crear archivo' }).click();
	await expect(page.getByRole('alert')).toContainText('Python ya usa el nombre random');
	await nombre.fill('areas');
	await page.getByRole('button', { name: 'Crear archivo' }).click();
	await contenido(page, 'areas.py').fill(
		`${AREAS}\nif __name__ == "__main__":\n    print(area(3))`
	);
	await page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
	await expect(archivo(page, 'areas.py').locator('.salida pre')).toHaveText('9');

	await archivo(page, 'areas.py').getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(codigo(page, 1)).toHaveText('from areas import area');
	await codigo(page, 1).fill('from areas import area\narea(4)');
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('16');
	// Lo que hay bajo `if __name__` solo pasa al ejecutarlo entero.
	await expect(bloque(page, 1).locator('.salida pre')).toHaveCount(1);
	const ancho = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
	expect(ancho).toBeLessThanOrEqual(0);

	// Un cambio se nota al repetir el import, y todo sigue ahí al volver.
	await abrirCosa(page, 'areas.py');
	await contenido(page, 'areas.py').fill(AREAS.replace('lado * lado', 'lado / 0'));
	await abrirCosa(page, 'Cuaderno 1');
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.salida')).toContainText('Línea 2 de areas.py.');
	await page.reload();
	await abrirCosa(page, 'areas.py');
	await expect(contenido(page, 'areas.py')).toContainText('lado / 0');
});

test('un archivo cambia de nombre, se borra y se recupera', async ({ page }) => {
	await abrir(page, ['x = 1'], { 'areas.py': AREAS, 'datos.csv': 'a,b\n1,2\n' });
	await abrirCosa(page, 'areas.py');
	await opcion(page, 'Cambiar el nombre');
	await page.getByLabel('Nombre nuevo').fill('datos.csv');
	await page.keyboard.press('Enter');
	await expect(page.getByRole('alert')).toContainText('Ya hay un archivo');
	await page.getByLabel('Nombre nuevo').fill('figuras');
	await page.keyboard.press('Enter');
	await expect(contenido(page, 'figuras.py')).toContainText('def area');
	await expect(cosa(page, 'areas.py')).toHaveCount(0);

	await opcion(page, 'Borrar');
	await expect(cosa(page, 'figuras.py')).toHaveCount(0);
	await expect(codigo(page, 1)).toBeVisible();
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(contenido(page, 'figuras.py')).toContainText('def area');

	await abrirCosa(page, 'datos.csv');
	await expect(page.getByRole('button', { name: 'Ejecutar', exact: true })).toHaveCount(0);
});

test('abre un archivo del equipo, y lo que escribe un programa aparece', async ({ page }) => {
	await abrir(page, [
		'total = sum(int(n) for n in open("ventas.txt"))\nwith open("total.txt", "w") as f:\n    print("Son", total, file=f)'
	]);
	const elegir = page.getByLabel('Abrir un archivo…');
	await elegir.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('a') });
	await expect(page.getByRole('alert')).toContainText('no se puede abrir');
	const buffer = Buffer.from('10\n20\n');
	await elegir.setInputFiles({ name: 'ventas.txt', mimeType: 'text/plain', buffer });
	await expect(contenido(page, 'ventas.txt')).toContainText('20');
	await abrirCosa(page, 'Cuaderno 1');
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Guardado: total.txt');
	await abrirCosa(page, 'total.txt');
	await expect(contenido(page, 'total.txt')).toContainText('Son 30');
});

test('un archivo que ya estaba se cambia por el nuevo, y se puede deshacer', async ({ page }) => {
	await abrir(page, ['x = 1'], { 'ventas (1).csv': 'a,b\n1,2\n' });
	const elegir = page.getByLabel('Abrir un archivo…');
	// Windows pone a veces la extensión en mayúsculas, y el navegador, un número entre paréntesis.
	const buffer = Buffer.from('a,b\n7,8\n');
	await elegir.setInputFiles({ name: 'ventas (1).CSV', mimeType: 'text/csv', buffer });
	await expect(page.getByText('ya estaba, y se ha cambiado')).toBeVisible();
	await expect(archivo(page, 'ventas (1).csv')).toContainText('8');
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(archivo(page, 'ventas (1).csv')).toContainText('2');
	await expect(archivo(page, 'ventas (1).csv')).not.toContainText('8');
});

test('un cuaderno bajado como .py vuelve a ser un cuaderno', async ({ page }) => {
	await abrir(page, ['a = 1\n\nmcd(a, 6)']);
	await page.getByRole('button', { name: 'Añadir una nota al final' }).click();
	await page.keyboard.type('Una nota\n\n- con su lista');
	const bajada = page.waitForEvent('download');
	await opcion(page, 'Bajar');
	const buffer = await readFile(await (await bajada).path());
	await page
		.getByLabel('Abrir un archivo…')
		.setInputFiles({ name: 'cuaderno_1.py', mimeType: 'text/x-python', buffer });
	await expect(page.getByRole('heading', { name: 'Cuaderno 1 2' })).toBeVisible();
	await expect(codigo(page, 1).locator('.cm-line')).toHaveText(['a = 1', '', 'mcd(a, 6)']);
	await expect(page.getByRole('region', { name: 'Nota 2' }).getByRole('listitem')).toHaveText(
		'con su lista'
	);
});

test('dice qué no se puede guardar, y qué archivo cambió después de importarlo', async ({
	page
}) => {
	await abrir(
		page,
		[
			'with open("grande.txt", "w") as f:\n    f.write("a" * 2_000_000)',
			'import areas\nareas.area(3)',
			'areas.area(3)'
		],
		{
			'areas.py': AREAS
		}
	);
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Sin guardar: grande.txt.');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('9');
	await expect(bloque(page, 2)).not.toContainText('Sin guardar');
	await abrirCosa(page, 'areas.py');
	await contenido(page, 'areas.py').fill('def area(lado):\n    return 1000');
	await abrirCosa(page, 'Cuaderno 1');
	await ejecutar(page, 3);
	await expect(bloque(page, 3)).toContainText('areas.py ha cambiado. Para usar lo nuevo');
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('1000');
	await expect(bloque(page, 2)).not.toContainText('ha cambiado');
});

test('las funciones de un bloque pasan a un archivo', async ({ page }) => {
	const mcm = 'def mcm(a, b):\n    return a // mcd(a, b) * b * factor\n\nmcm(4, 6)';
	await abrir(page, ['factor = 1', mcm]);
	await ejecutar(page, 1);
	await expect(memoria(page)).toContainText('factor');
	await accion(page, 2, 'Pasar a un archivo');
	await bloque(page, 2).getByRole('button', { name: 'Pasar', exact: true }).click();
	await expect(bloque(page, 2)).toContainText('Ahora mcm está en mis_funciones.py.');
	await expect(bloque(page, 2)).toContainText('Usa factor, que solo existe en el cuaderno.');
	await expect(codigo(page, 2)).toContainText('from mis_funciones import mcm');
	await bloque(page, 2).getByRole('button', { name: 'Deshacer' }).click();
	await expect(codigo(page, 2)).toContainText('def mcm');
	await expect(cosa(page, 'mis_funciones.py')).toHaveCount(0);

	await codigo(page, 2).fill(mcm.replace(' * factor', ''));
	await accion(page, 2, 'Pasar a un archivo');
	await bloque(page, 2).getByRole('button', { name: 'Pasar', exact: true }).click();
	await ejecutar(page, 2);
	await expect(bloque(page, 2).locator('.valor')).toHaveText('12');
	await bloque(page, 2).getByRole('button', { name: 'Ver el archivo' }).click();
	await expect(contenido(page, 'mis_funciones.py')).toContainText('from algoritmos import mcd');
});

test('lo que se resuelve en una ficha se guarda en tu librería', async ({ page }) => {
	await page.goto('fichas/vectores/cambiar');
	await page
		.getByRole('textbox', { name: 'Tu código' })
		.fill('def distancia_cuadrada(u, v):\n    return sum((a - b) ** 2 for a, b in zip(u, v))');
	await page.getByRole('button', { name: 'Comprobar' }).click();
	await page.getByRole('button', { name: 'Guardar en mis_funciones.py' }).click();
	const linea = 'from mis_funciones import distancia_cuadrada';
	await expect(page.getByText(linea)).toBeVisible();
	await page.getByRole('button', { name: 'Ver mis funciones' }).click();
	await expect(contenido(page, 'mis_funciones.py')).toContainText('def distancia_cuadrada');
	await page.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await codigo(page, 1).fill(`${linea}\ndistancia_cuadrada([0, 0], [3, 4])`);
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('25');
});

test('el cuaderno se baja junto con los archivos que usa', async ({ page }) => {
	await abrir(page, ['from areas import area\nprint(area(3), mcd(48, 18))'], {
		'areas.py': AREAS,
		'suelto.txt': 'nada'
	});
	await expect(page.getByText('Python listo')).toBeVisible();
	const descarga = page.waitForEvent('download');
	await opcion(page, 'Bajar');
	const zip = await descarga;
	expect(zip.suggestedFilename()).toBe('cuaderno_1.zip');
	const carpeta = await mkdtemp(join(tmpdir(), 'cuaderno-'));
	execFileSync('unzip', ['-q', await zip.path(), '-d', carpeta]);
	expect(execFileSync('python3', ['cuaderno.py'], { cwd: carpeta, encoding: 'utf8' })).toBe(
		'9 6\n'
	);
	await expect(readFile(join(carpeta, 'suelto.txt'))).rejects.toThrow();
});

test('propone cómo sigue lo que se escribe', async ({ page }) => {
	await abrir(page, ['mi_lista = [3, 1]', ''], { 'areas.py': AREAS });
	await ejecutar(page, 1);
	await expect(memoria(page)).toContainText('mi_lista');
	const lista = page.getByRole('listbox');
	await codigo(page, 2).pressSequentially('mi_l');
	await expect(lista).toContainText('mi_lista');
	await page.keyboard.press('Tab');
	await codigo(page, 2).pressSequentially('.so');
	await expect(lista).toContainText('sort');
	// Intro también acepta. Con el nombre ya entero, es una línea nueva.
	await page.keyboard.press('Enter');
	await expect(codigo(page, 2)).toHaveText('mi_lista.sort');
	await page.keyboard.press('Enter');
	await codigo(page, 2).pressSequentially('from ar');
	await expect(lista).toContainText('areas');
	await page.keyboard.press('Tab');
	await codigo(page, 2).pressSequentially(' import a');
	await expect(lista).toContainText('area');
	await page.keyboard.press('Tab');
	await expect(codigo(page, 2)).toHaveText('mi_lista.sortfrom areas import area');
	// Con el teclado se puede salir del editor: Escape y después Tab.
	await page.keyboard.press('Escape');
	await page.keyboard.press('Tab');
	await expect(codigo(page, 2)).not.toBeFocused();
});

test('la ayuda se busca y se añade al cuaderno', async ({ page }) => {
	await abrir(page, ['help(mcd)', '[1, 2][5]', '']);
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('el máximo común divisor');
	await ejecutar(page, 2);
	await bloque(page, 2).getByRole('button', { name: 'Ver la ayuda' }).click();
	await expect(consulta(page).locator('details[open] summary')).toHaveText(
		'Recorrer una lista sabiendo la posición'
	);
	await consulta(page).getByRole('button', { name: 'Inicio' }).click();
	await consulta(page).getByRole('searchbox').fill('LEER tabla');
	await consulta(page).getByText('Leer una tabla de un archivo CSV').click();
	await consulta(page).getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(cosa(page, 'ventas.csv')).toBeVisible();
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.salida')).toContainText('enero 355');
	await consulta(page).getByRole('button', { name: 'Atrás' }).click();
	await consulta(page).getByRole('searchbox').fill('xyzxyz');
	await expect(consulta(page).getByRole('status')).toContainText('No hay nada con «xyzxyz»');
});

test('trae una librería de PyPI, y la recuerda', async ({ page }) => {
	test.slow(); // depende de la red
	await abrir(page, ['import primefac\nprimefac.isprime(97)', 'import galois']);
	await ejecutar(page, 1);
	await bloque(page, 1).getByRole('button', { name: 'Traer primefac' }).click();
	const librerias = consulta(page);
	await expect(librerias.getByLabel('Nombre de la librería')).toHaveValue('primefac');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(librerias).toContainText('Las que trajiste');
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('True');
	await page.reload();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('True');

	// La página abierta también se recuerda.
	await librerias.getByLabel('Nombre de la librería').fill('no-existe-esta-libreria-xyz');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('No encuentro no-existe-esta-libreria-xyz');
	await librerias.getByLabel('Nombre de la librería').fill('galois');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('necesita numba');
});

test('los archivos y Consulta son accesibles', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['def f(x):\n    return x'], { 'areas.py': `${AREAS}\narea("a")` });
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await expect(page.getByText('Python listo')).toBeVisible();
	await panel(page, 'Consulta').click();
	await revisar();
	await consulta(page)
		.getByRole('link', { name: /^Python básico/ })
		.click();
	await page.getByText('Escribir una función', { exact: true }).click();
	await accion(page, 1, 'Pasar a un archivo');
	await revisar();
	await consulta(page).getByRole('button', { name: 'Inicio' }).click();
	await consulta(page).getByRole('link', { name: 'math', exact: true }).click();
	await consulta(page).getByText('math.gcd(a, b)').click();
	await page.getByRole('button', { name: 'Archivo de datos nuevo' }).click();
	await revisar();
	await abrirCosa(page, 'areas.py');
	await page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
	await expect(archivo(page, 'areas.py').locator('.original')).toBeVisible();
	await revisar();
});
