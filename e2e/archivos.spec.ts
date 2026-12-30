import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { abrir, bloque, codigo, definido, ejecutar, pestana } from './cuaderno.ts';

const AREAS = 'def area(lado):\n    return lado * lado\n';
const contenido = (page: Page, nombre: string) =>
	page.getByRole('textbox', { name: `Contenido de ${nombre}`, exact: true });
const archivo = (page: Page, nombre: string) =>
	page.getByRole('region', { name: `Archivo ${nombre}` });

test('un archivo propio se crea, se ejecuta y se usa desde un bloque @telefono', async ({
	page
}) => {
	await abrir(page, ['']);
	await page.getByRole('button', { name: 'Archivo nuevo' }).click();
	const nombre = page.getByLabel('Nombre', { exact: true });
	await nombre.fill('random');
	await page.getByRole('button', { name: 'Crear', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('Python ya usa el nombre random');
	await nombre.fill('areas');
	await page.getByRole('button', { name: 'Crear', exact: true }).click();
	await contenido(page, 'areas.py').fill(
		`${AREAS}\nif __name__ == "__main__":\n    print(area(3))`
	);
	await archivo(page, 'areas.py').getByRole('button', { name: 'Ejecutar' }).click();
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
	await pestana(page, 'areas.py').click();
	await contenido(page, 'areas.py').fill(AREAS.replace('lado * lado', 'lado / 0'));
	await pestana(page, 'Cuaderno').click();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.salida')).toContainText('Línea 2 de areas.py.');
	await page.reload();
	await pestana(page, 'areas.py').click();
	await expect(contenido(page, 'areas.py')).toContainText('lado / 0');
});

test('un archivo cambia de nombre, se borra y se recupera', async ({ page }) => {
	await abrir(page, ['x = 1'], { 'areas.py': AREAS, 'datos.csv': 'a,b\n1,2\n' });
	await pestana(page, 'areas.py').click();
	await page.getByRole('button', { name: 'Cambiar el nombre' }).click();
	await page.getByLabel('Nombre nuevo').fill('datos.csv');
	await page.getByRole('button', { name: 'Cambiar', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('Ya hay un archivo');
	await page.getByLabel('Nombre nuevo').fill('figuras');
	await page.getByRole('button', { name: 'Cambiar', exact: true }).click();
	await expect(contenido(page, 'figuras.py')).toContainText('def area');
	await expect(pestana(page, 'areas.py')).toHaveCount(0);

	await page.getByRole('button', { name: 'Borrar', exact: true }).click();
	await expect(pestana(page, 'figuras.py')).toHaveCount(0);
	await expect(codigo(page, 1)).toBeVisible();
	await page.getByRole('button', { name: 'Deshacer' }).click();
	await expect(contenido(page, 'figuras.py')).toContainText('def area');

	await pestana(page, 'datos.csv').click();
	await expect(archivo(page, 'datos.csv').getByRole('button', { name: 'Ejecutar' })).toHaveCount(0);
});

test('abre un archivo del equipo, y lo que escribe un programa aparece', async ({ page }) => {
	await abrir(page, [
		'total = sum(int(n) for n in open("ventas.txt"))\nwith open("total.txt", "w") as f:\n    print("Son", total, file=f)'
	]);
	await page.getByRole('button', { name: 'Archivo nuevo' }).click();
	const elegir = page.getByLabel('Abrir uno de tu equipo');
	await elegir.setInputFiles({ name: 'foto.png', mimeType: 'image/png', buffer: Buffer.from('a') });
	await expect(page.getByRole('alert')).toContainText('El nombre tiene que acabar en');
	const buffer = Buffer.from('10\n20\n');
	await elegir.setInputFiles({ name: 'ventas.txt', mimeType: 'text/plain', buffer });
	await expect(contenido(page, 'ventas.txt')).toContainText('20');
	await pestana(page, 'Cuaderno').click();
	await ejecutar(page, 1);
	await expect(bloque(page, 1)).toContainText('Guardado: total.txt');
	await pestana(page, 'total.txt').click();
	await expect(contenido(page, 'total.txt')).toContainText('Son 30');
});

test('las funciones de un bloque pasan a un archivo', async ({ page }) => {
	const mcm = 'def mcm(a, b):\n    return a // mcd(a, b) * b * factor\n\nmcm(4, 6)';
	await abrir(page, ['factor = 1', mcm]);
	await ejecutar(page, 1);
	await expect(definido(page)).toContainText('factor');
	await bloque(page, 2).getByRole('button', { name: 'Pasar a un archivo' }).click();
	await bloque(page, 2).getByRole('button', { name: 'Pasar', exact: true }).click();
	await expect(bloque(page, 2)).toContainText('Ahora mcm está en mis_funciones.py.');
	await expect(bloque(page, 2)).toContainText('Usa factor, que solo existe en el cuaderno.');
	await expect(codigo(page, 2)).toContainText('from mis_funciones import mcm');
	await bloque(page, 2).getByRole('button', { name: 'Deshacer' }).click();
	await expect(codigo(page, 2)).toContainText('def mcm');
	await expect(pestana(page, 'mis_funciones.py')).toHaveCount(0);

	await codigo(page, 2).fill(mcm.replace(' * factor', ''));
	await bloque(page, 2).getByRole('button', { name: 'Pasar a un archivo' }).click();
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
	await codigo(page, 3).fill(`${linea}\ndistancia_cuadrada([0, 0], [3, 4])`);
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.valor')).toHaveText('25');
});

test('el cuaderno se baja junto con los archivos que usa', async ({ page }) => {
	await abrir(page, ['from areas import area\nprint(area(3), mcd(48, 18))'], {
		'areas.py': AREAS,
		'suelto.txt': 'nada'
	});
	await expect(page.getByText('Python 3.')).toBeVisible();
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar el cuaderno' }).click();
	const zip = await descarga;
	expect(zip.suggestedFilename()).toBe('cuaderno.zip');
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
	await expect(definido(page)).toContainText('mi_lista');
	const lista = page.getByRole('listbox');
	await codigo(page, 2).pressSequentially('mi_l');
	await expect(lista).toContainText('mi_lista');
	await page.keyboard.press('Tab');
	await codigo(page, 2).pressSequentially('.so');
	await expect(lista).toContainText('sort');
	// Intro no acepta: es una línea nueva.
	await page.keyboard.press('Enter');
	await expect(lista).toHaveCount(0);
	await codigo(page, 2).pressSequentially('from ar');
	await expect(lista).toContainText('areas');
	await page.keyboard.press('Tab');
	await codigo(page, 2).pressSequentially(' import a');
	await expect(lista).toContainText('area');
	await page.keyboard.press('Tab');
	await expect(codigo(page, 2)).toHaveText('mi_lista.sofrom areas import area');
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
	const ayuda = page.getByRole('region', { name: 'Ayuda' });
	await expect(ayuda).toContainText('Recorrer una lista sabiendo la posición');
	await ayuda.getByRole('searchbox').fill('LEER tabla');
	await ayuda.getByText('Leer una tabla de un archivo CSV').click();
	await ayuda.getByRole('button', { name: 'Añadir al cuaderno' }).click();
	await expect(pestana(page, 'ventas.csv')).toBeVisible();
	await ejecutar(page, 3);
	await expect(bloque(page, 3).locator('.salida')).toContainText('enero 355');
	await ayuda.getByRole('searchbox').fill('xyzxyz');
	await expect(ayuda.getByRole('status')).toContainText('No hay nada con «xyzxyz»');
});

test('trae una librería de PyPI, y la recuerda', async ({ page }) => {
	test.slow(); // depende de la red
	await abrir(page, ['import primefac\nprimefac.isprime(97)', 'import galois']);
	await ejecutar(page, 1);
	await bloque(page, 1).getByRole('button', { name: 'Buscar primefac en las librerías' }).click();
	const librerias = page.getByRole('region', { name: 'Librerías' });
	await expect(librerias.getByLabel('Nombre de la librería')).toHaveValue('primefac');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(librerias).toContainText('Las que trajiste');
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('True');
	await page.reload();
	await ejecutar(page, 1);
	await expect(bloque(page, 1).locator('.valor')).toHaveText('True');

	await pestana(page, 'Librerías').click();
	await librerias.getByLabel('Nombre de la librería').fill('no-existe-esta-libreria-xyz');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('No encuentro no-existe-esta-libreria-xyz');
	await librerias.getByLabel('Nombre de la librería').fill('galois');
	await librerias.getByRole('button', { name: 'Traer', exact: true }).click();
	await expect(page.getByRole('alert')).toContainText('necesita numba');
});

const FUERA = ['numpy', 'sympy', 'networkx', 'scipy', 'pandas', 'gmpy2', 'matplotlib'];
test('los ejemplos de las librerías que se descargan funcionan', async ({ page }) => {
	test.setTimeout(180_000); // unos 50 MB
	await abrir(page, ['']);
	await pestana(page, 'Librerías').click();
	const librerias = page.getByRole('region', { name: 'Librerías' });
	for (const nombre of FUERA) {
		const ficha = librerias.locator(`[data-libreria="${nombre}"]`);
		await ficha.locator('summary').click();
		await ficha.getByRole('button', { name: 'Añadir al cuaderno' }).click();
		const lugar = FUERA.indexOf(nombre) + 1;
		await expect(codigo(page, lugar)).toContainText(nombre);
		await ejecutar(page, lugar);
	}
	for (const [i, nombre] of FUERA.entries()) {
		const salida = bloque(page, i + 1).locator('.salida');
		const bien = nombre === 'matplotlib' ? salida.getByRole('img') : salida.locator('.valor');
		await expect(bien, nombre).toBeVisible({ timeout: 90_000 });
	}
});

test('los archivos, la ayuda y las librerías son accesibles', async ({ page }) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await abrir(page, ['def f(x):\n    return x'], { 'areas.py': `${AREAS}\narea("a")` });
	const revisar = async () => {
		for (const colorScheme of ['light', 'dark'] as const) {
			await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
		}
	};
	await expect(page.getByText('Python 3.')).toBeVisible();
	await pestana(page, 'Ayuda').click();
	await page.getByText('Escribir una función').click();
	await bloque(page, 1).getByRole('button', { name: 'Pasar a un archivo' }).click();
	await revisar();
	await pestana(page, 'Librerías').click();
	await page.getByText('numpy', { exact: true }).first().click();
	await page.getByRole('button', { name: 'Archivo nuevo' }).click();
	await revisar();
	await pestana(page, 'areas.py').click();
	await archivo(page, 'areas.py').getByRole('button', { name: 'Ejecutar' }).click();
	await expect(archivo(page, 'areas.py').locator('.original')).toBeVisible();
	await revisar();
});
