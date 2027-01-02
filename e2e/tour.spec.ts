import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

const ahora = (page: Page) => page.getByRole('region', { name: 'Ahora tú' });
const codigo = (page: Page) => page.getByRole('textbox', { name: 'Tu código' });
const ejecutar = (page: Page) =>
	page.getByRole('button', { name: 'Ejecutar', exact: true }).click();
const salida = (page: Page) => page.locator('.codigo .salida');
const pasar = (page: Page, nombre: string | RegExp) =>
	page.getByRole('navigation', { name: 'Páginas del tour' }).getByRole('link', { name: nombre });
/** Las letras no miden igual en todos los ordenadores, y una palabra puede saltar de línea. */
const UNA_LINEA = 26;
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });
/** Cuánto hay que bajar, y cuánto se sale por un lado. */
const sobra = (page: Page) =>
	page.evaluate(() => {
		const { scrollHeight, scrollWidth, clientWidth } = document.documentElement;
		return { bajar: scrollHeight - innerHeight, lado: scrollWidth - clientWidth };
	});

/** Lo que se enseña como solución, línea por línea. */
async function solucion(page: Page) {
	const abrir = ahora(page).getByText('Ver una solución');
	await abrir.click();
	const lineas = await ahora(page).locator('.linea code').allTextContents();
	const valores = await ahora(page).locator('.ayudas td').allInnerTexts();
	await abrir.click();
	return { lineas, valores };
}
const filas = (page: Page) => page.locator('.codigo ol li');
const enOrden = (page: Page) =>
	filas(page).evaluateAll((todas) => todas.map((f) => f.querySelector('code')?.textContent ?? '—'));
/** Lleva una línea a su sitio con las flechas. */
async function llevar(page: Page, de: number, a: number) {
	await filas(page).nth(de).getByRole('button').focus();
	for (let i = 0; i < Math.abs(a - de); i++)
		await page.keyboard.press(a < de ? 'ArrowUp' : 'ArrowDown');
}
/** Lo que se enseña como solución vale como respuesta. */
async function hacer(page: Page) {
	const opciones = ahora(page).locator('.opciones button');
	if (await opciones.count()) {
		await opciones.first().click();
		return;
	}
	const { lineas, valores } = await solucion(page);
	const casillas = ahora(page).locator('.pide td');
	if (await casillas.count()) {
		for (const [i, valor] of valores.entries()) {
			const casilla = casillas.nth(i).getByRole('textbox');
			if (await casilla.count()) await casilla.fill(valor);
		}
		await ahora(page).getByRole('button', { name: 'Comprobar' }).click();
		return;
	}
	if (await filas(page).count()) {
		const buenas = lineas.filter((linea) => linea.trim());
		for (const [i, buena] of buenas.entries())
			await llevar(page, (await enOrden(page)).indexOf(buena, i), i);
		// Lo que queda por encima del corte es la que sobra.
		if ((await enOrden(page)).at(-1) === '—') await llevar(page, buenas.length, buenas.length + 1);
	} else await codigo(page).fill(lineas.join('\n'));
	await ejecutar(page);
}

const bloques = readdirSync('tour')
	.filter((archivo) => archivo.endsWith('.md'))
	.sort((a, b) => parseInt(a) - parseInt(b));
/** Los bloques que acaban una parte: llevan a Aprender, al laboratorio o a las etapas. */
const puertas = bloques
	.filter((archivo) => readFileSync(`tour/${archivo}`, 'utf8').includes('\npuerta: '))
	.map((archivo) => parseInt(archivo));
/** Cuántas páginas tiene el primero. */
const primeras = readFileSync(`tour/${bloques[0]}`, 'utf8').match(/^## /gm)!.length;
for (const numero of bloques.keys().map((i) => i + 1))
	test(`las páginas del bloque ${numero} se pueden hacer, y caben en la pantalla`, async ({
		page
	}) => {
		test.slow(); // son muchas tareas seguidas
		await page.setViewportSize({ width: 1280, height: 790 });
		await page.goto('tour');
		const bloque = page.locator('main details').nth(numero - 1);
		if (numero > 1) await bloque.locator('summary').click();
		await bloque.getByRole('link').first().click();
		await expect(titulo(page)).not.toHaveText('El tour de Python');
		let hechas = 0;
		do {
			const nombre = await titulo(page).innerText();
			const otra = ahora(page).getByRole('link', { name: 'Otra, un poco más difícil' });
			for (let tarea = 1; ; tarea++) {
				const cual = `${nombre}, tarea ${tarea}`;
				await expect(codigo(page).or(filas(page).first())).toBeVisible();
				expect((await sobra(page)).bajar, cual).toBeLessThan(UNA_LINEA);
				await hacer(page);
				await expect(ahora(page).getByText('Hecho', { exact: true }), cual).toBeVisible();
				// Lo que se escribe desde cero ocupa lo que ocupe.
				if (tarea < 3 && !nombre.startsWith('Desde cero'))
					expect((await sobra(page)).bajar, cual).toBeLessThan(UNA_LINEA);
				if (!(await otra.count())) break;
				await otra.click();
				await expect(ahora(page).locator('[aria-current]')).toHaveText(`${tarea + 1}`);
			}
			hechas++;
			await pasar(page, /→$/).click();
			await expect(titulo(page)).not.toHaveText(nombre);
		} while ((await titulo(page).innerText()) !== 'Hasta aquí');
		await expect(page.getByText(/^Sin hacer te|^Te quedan/)).toHaveCount(0);
		const siguiente = page.getByRole('main').getByRole('link', { name: /^Seguir con/ });
		await expect(siguiente).toHaveCount(numero < bloques.length ? 1 : 0);
		// Y la entrada lo recuerda.
		await page.getByRole('main').getByRole('link', { name: 'El tour de Python' }).click();
		await expect(bloque.locator('summary')).toContainText('Hecho');
		await expect(bloque.locator('ol .lucide-check')).toHaveCount(hechas);
	});

test('lo que se escribe desde cero se prueba con varios datos', async ({ page }) => {
	await page.goto('tour/horas');
	const casos = page.locator('.codigo li');
	await codigo(page).fill('segundos = 4000\nprint("1 h, 6 min y 40 s")');
	await ejecutar(page);
	// Escribir la respuesta vale para un dato, y no para los demás.
	await expect(ahora(page)).toContainText('Todavía no. Con 1 va bien, y con 2 no.');
	await expect(casos.nth(1)).toContainText('0 h, 0 min y 59 s, pero da 1 h, 6 min y 40 s');
	await codigo(page).fill('print("1 h, 6 min y 40 s")');
	await ejecutar(page);
	await expect(casos.first()).toContainText('40 s, pero falta la línea segundos = …');
	// Escrito sin espacios también se prueba.
	await codigo(page).fill('segundos=4000\nprint(segundos)');
	await ejecutar(page);
	await expect(casos.nth(1)).toContainText('pero da 59');

	await page.goto('tour/divisores');
	await codigo(page).fill('def divisores(n):\n    while n != 12:\n        pass\n    return 6');
	await ejecutar(page);
	await expect(casos.first().getByLabel('Bien:')).toBeVisible();
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(casos.nth(1)).toContainText('pero da Detenido.');
	await codigo(page).fill('def divisores(n):\n    print(n)');
	await ejecutar(page);
	await expect(casos.first()).toContainText('6, pero da None');
	await expect(ahora(page)).toContainText('No da lo que tiene que dar con ningún dato.');
});

test('una página se llena con sus tareas, y con la primera ya está hecha @telefono', async ({
	page
}) => {
	const marca = page.locator('.marcas .ahora');
	const tarea = (numero: number) => ahora(page).getByRole('link', { name: `Tarea ${numero}` });
	await page.goto('tour');
	await page.goto('tour/repetir');
	await ahora(page).getByText('Una pista').click();
	await codigo(page).fill(
		'ahorro = 0\nfor mes in range(1, 6):\n    ahorro += 30\n    print(mes, ahorro)'
	);
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	await expect(marca).toHaveAttribute('style', /--parte: 0\.33/);
	await expect(pasar(page, /→$/)).toHaveClass(/principal/);
	expect((await sobra(page)).lado).toBe(0);

	// La segunda tiene su código. La explicación habla del de la primera, y se pliega.
	await ahora(page).getByRole('link', { name: 'Otra, un poco más difícil' }).click();
	await expect(ahora(page)).toBeFocused();
	await expect(codigo(page)).toContainText('print("fin")');
	await expect(page.getByText('Repasar la explicación')).toBeVisible();
	await expect(ahora(page)).not.toContainText('Hecho');
	// Hacer la tercera da por hecha la segunda, y la dirección recuerda en cuál se estaba.
	await tarea(3).click();
	await codigo(page).fill('n = 3\nfor i in range(n):\n    print((i + 1) ** 2)');
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	await expect(marca).toHaveAttribute('style', /--parte: 1/);
	await expect(tarea(2)).toHaveAccessibleName('Tarea 2, hecha');
	await page.reload();
	await expect(codigo(page)).toContainText('(i + 1) ** 2');
	// Lo de cada tarea se guarda por separado.
	await tarea(1).click();
	await expect(codigo(page)).toContainText('ahorro += 30');
	// Cambiar de tarea no es pasar de página.
	await page.goBack();
	await expect(titulo(page)).toHaveText('El tour de Python');
});

test('las líneas se ordenan con el ratón y con el teclado', async ({ page }) => {
	await page.goto('tour/nombres#2');
	const linea = (texto: string) => filas(page).filter({ hasText: texto });
	async function arrastrar(texto: string, hasta: string) {
		const de = (await linea(texto).boundingBox())!;
		const a = (await filas(page).filter({ hasText: hasta }).boundingBox())!;
		await page.mouse.move(de.x + 80, de.y + de.height / 2);
		await page.mouse.down();
		await page.mouse.move(de.x + 80, a.y + a.height / 2 + (a.y > de.y ? 6 : -6), { steps: 5 });
		await page.mouse.up();
	}
	await arrastrar('minutos = 200', 'print');
	await arrastrar('print', 'horas = minutos // 60');
	await expect
		.poll(() => enOrden(page))
		.toEqual([
			'minutos = 200',
			'resto = minutos % 60',
			'minutos = minutos // 60',
			'horas = minutos // 60',
			'print(horas, resto)',
			'—'
		]);
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir 3 20.');
	// Al soltarla se queda elegida, y sigue con las flechas.
	await arrastrar('minutos = minutos // 60', 'horas = minutos // 60');
	await expect(linea('minutos = minutos // 60').getByRole('button')).toBeFocused();
	await page.keyboard.press('Shift+Enter');
	await expect(ahora(page)).toContainText('hay una línea que no hace falta');
	await page.keyboard.press('ArrowDown');
	await page.keyboard.press('ArrowDown');
	await expect(page.getByText('Fuera del programa')).toBeAttached();
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	await page.reload();
	await expect.poll(async () => (await enOrden(page)).at(-1)).toBe('minutos = minutos // 60');
	await page.getByRole('button', { name: 'Volver al código del principio' }).click();
	await expect.poll(async () => (await enOrden(page))[0]).toBe('print(horas, resto)');
});

test('las líneas se ordenan con el dedo @telefono', async ({ page }) => {
	await page.goto('tour/decidir#2');
	await expect(filas(page)).toHaveCount(7);
	// Con una elegida, dos botones.
	await filas(page).nth(4).getByRole('button').click();
	const subir = page.getByRole('button', { name: 'Subir la línea elegida' });
	for (let i = 0; i < 4; i++) await subir.click();
	await expect(subir).toBeDisabled();
	expect((await enOrden(page))[0]).toBe('n = 7');
	// O arrastrándola del asa.
	await filas(page)
		.nth(3)
		.locator('.asa')
		.evaluate((asa) => {
			const caja = asa.getBoundingClientRect();
			const tocar = (tipo: string, baja: number) =>
				asa.dispatchEvent(
					new PointerEvent(tipo, {
						bubbles: true,
						pointerType: 'touch',
						clientX: caja.x + 10,
						clientY: caja.y + 10 + baja
					})
				);
			tocar('pointerdown', 0);
			tocar('pointermove', 20);
			tocar('pointermove', caja.height * 4);
			tocar('pointerup', caja.height * 4);
		});
	await expect.poll(async () => (await enOrden(page)).at(-1)).toBe('if n % 2 = 0:');
	expect((await sobra(page)).lado).toBe(0);
});

test('lo que vale cada cosa se escribe en una tabla, y se comprueba paso a paso', async ({
	page
}) => {
	await page.goto('tour/mientras#2');
	const casilla = (nombre: string) => ahora(page).getByRole('textbox', { name: nombre });
	const comprobar = ahora(page).getByRole('button', { name: 'Comprobar' });
	await casilla('n, con vuelta 2').fill('5');
	await comprobar.click();
	await expect(ahora(page)).toContainText('Va bien. Faltan 5 casillas.');
	await casilla('n > 1, con vuelta 2').fill('True');
	await casilla('n, con vuelta 3').fill('2.5');
	await casilla('n, con vuelta 3').press('Enter');
	await expect(ahora(page)).toContainText('Todavía no. Hay una casilla que no vale eso.');
	await expect(casilla('n, con vuelta 3')).toHaveAttribute('aria-invalid', 'true');

	// El paso a paso ocupa el sitio del código, y la tabla sigue a la vista.
	await page.getByRole('button', { name: 'Ver paso a paso' }).click();
	const pasos = page.getByRole('region', { name: 'Tu código, paso a paso' });
	await expect(pasos).toContainText('1 de 17');
	await expect(codigo(page)).toHaveCount(0);
	// Las flechas son suyas: no pasan de página.
	await pasos.getByRole('button', { name: 'Siguiente' }).focus();
	for (let i = 0; i < 8; i++) await page.keyboard.press('ArrowRight');
	await expect(pasos).toContainText('9 de 17');
	await expect(titulo(page)).toHaveText('Repetir con while');
	await pasos.getByRole('button', { name: 'Cerrar' }).click();
	await expect(page.getByRole('button', { name: 'Ver paso a paso' })).toBeFocused();

	await casilla('n, con vuelta 3').fill('2');
	await casilla('n > 1, con vuelta 3').fill('true');
	await casilla('n, con vuelta 4').fill('1');
	await casilla('n > 1, con vuelta 4').fill('False');
	await comprobar.click();
	await expect(ahora(page)).toContainText('Eso es.');
	await page.reload();
	await expect(casilla('n, con vuelta 3')).toHaveValue('2');
	await expect(ahora(page)).toContainText('Hecho');
});

test('el paso a paso ve los archivos de la página, y dice dónde falla', async ({ page }) => {
	await page.goto('tour/archivo');
	await page.getByRole('button', { name: 'Ver paso a paso' }).click();
	const pasos = page.getByRole('region', { name: 'Tu código, paso a paso' });
	await expect(pasos.getByRole('button', { name: 'Siguiente' })).toBeVisible();
	await pasos.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(pasos.locator('.responde')).toContainText('ana 7');
	await page.goto('tour/errores');
	await page.getByRole('button', { name: 'Ver paso a paso' }).click();
	await pasos.getByRole('slider', { name: 'Paso' }).press('End');
	await expect(pasos).toContainText('línea 2');
	await expect(pasos).not.toContainText('programa.py');
});

test('se corrige lo que sale en la pantalla @telefono', async ({ page }) => {
	await page.goto('tour/textos');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('8 min');
	// El código tal como venía no es un fallo.
	await expect(ahora(page).locator('.responde')).toHaveCount(0);

	const con = (texto: string) => `segundos = 500\nprint(f"${texto}")`;
	await codigo(page).fill(con('{segundos // 60} min y {segundos} s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir 8 min y 20 s.');
	await expect(ahora(page).getByText('Todavía no.')).toBeInViewport();
	await codigo(page).fill(con('{segundos // 60} min y 20 s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Haz que lo calcule el programa.');
	await codigo(page).fill(con('{segundos // 60} min y {segundos % 60} s'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Eso es.');
	expect((await sobra(page)).lado).toBe(0);
	// Ya está hecho, pero se contesta a lo último. Y la solución sigue a mano, para comparar.
	await codigo(page).fill(con('nada'));
	await ejecutar(page);
	await expect(ahora(page)).toContainText('Todavía no. Tiene que salir');
	await expect(ahora(page)).toContainText('Hecho');
	await ahora(page).getByText('Ver una solución').click();
	await expect(ahora(page).locator('.linea')).toHaveCount(2);

	// Al volver, sigue hecho y con lo que se escribió.
	await codigo(page).fill(con('{segundos // 60} min y {segundos % 60} s'));
	await page.reload();
	await expect(ahora(page)).toContainText('Hecho');
	await expect(codigo(page)).toContainText('{segundos % 60}');
	await page.getByRole('button', { name: 'Volver al código del principio' }).click();
	await expect(codigo(page)).not.toContainText('{segundos % 60}');
});

test('un error se explica, y lo de una página no lo ve otra', async ({ page }) => {
	await page.goto('tour/errores');
	await ejecutar(page);
	await expect(salida(page)).toContainText('Línea 2.');
	await expect(salida(page)).toContainText(
		"TypeError: unsupported operand type(s) for //: 'str' and 'int'"
	);
	await expect(ahora(page).locator('.responde')).toHaveCount(0);
	await codigo(page).fill('segundos = 31');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('Ha terminado sin enseñar nada.');
	await codigo(page).fill('print(segundos)');
	await ejecutar(page);
	await expect(salida(page)).toContainText("NameError: name 'segundos' is not defined");
	await expect(salida(page)).not.toContainText('bloque');
});

test('lo que no acaba se detiene', async ({ page }) => {
	await page.goto('tour/mientras');
	await codigo(page).fill('while True:\n    pass');
	await ejecutar(page);
	await page.getByRole('button', { name: 'Detener' }).click();
	await expect(salida(page)).toContainText('Detenido.');
	await codigo(page).fill('print("sigue")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('sigue');

	// Si se pasa de página sin detenerlo, la siguiente funciona.
	await codigo(page).fill('while True:\n    pass');
	await ejecutar(page);
	await expect(page.getByRole('button', { name: 'Detener' })).toBeVisible();
	await pasar(page, /→$/).click();
	await expect(titulo(page)).toHaveText('La vuelta que no acaba');
	await codigo(page).fill('print("otra")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('otra');
});

test('al adivinar no se pierde lo que se había escrito', async ({ page }) => {
	await page.goto('tour/mientras');
	await codigo(page).fill('print("mío")');
	await ahora(page).getByRole('button', { name: '7', exact: true }).click();
	await expect(salida(page)).toHaveText('7');
	await expect(page.getByText('Es lo que da el código del principio.')).toBeVisible();
	await expect(codigo(page)).toHaveText('print("mío")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('mío');
	await expect(page.getByText('Es lo que da el código del principio.')).toHaveCount(0);
});

test('«else:» vuelve a la altura de su «if»', async ({ page }) => {
	await page.goto('tour/decidir');
	await codigo(page).fill('');
	await codigo(page).pressSequentially('if 1 > 2:\nprint("sí")\nelse:\nprint("no")');
	await ejecutar(page);
	await expect(salida(page)).toHaveText('no');
});

test('se recorre con el teclado, y nada obliga a hacerlo', async ({ page }) => {
	await page.goto('tour/ejecutar');
	await expect(codigo(page)).toBeVisible();
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await expect(page.getByText(`2 de ${primeras}, 0 hechas`)).toBeVisible();

	// Dentro del código, las flechas mueven el cursor. Escape sale de él.
	await codigo(page).click();
	await page.keyboard.press('Shift+Enter');
	await expect(salida(page)).toHaveText('8.333333333333334\n8\n20');
	await page.keyboard.press('ArrowRight');
	await expect(titulo(page)).toHaveText('Números y cuentas');
	await page.keyboard.press('Escape');
	await page.keyboard.press('ArrowLeft');
	await expect(titulo(page)).toHaveText('Ejecutar un programa');

	await page.goto('tour/horas');
	await expect(codigo(page)).toBeVisible();
	await pasar(page, 'Terminar').click();
	await expect(page.getByText(`Te quedan ${primeras} páginas sin hacer`)).toBeVisible();
	await page.goto('tour');
	await expect(
		page.getByRole('link', { name: /^Seguir con Desde cero: también las horas/ })
	).toBeVisible();
});

test('una página trae su archivo, y el programa de una parte se lleva al laboratorio', async ({
	page
}) => {
	await page.goto('tour/archivo');
	const archivos = page.locator('.codigo figure');
	await expect(archivos).toContainText('ana 7');
	await codigo(page).fill(
		'with open("notas.txt", "a") as f:\n    f.write("luis 5")\nprint(open("notas.txt").read())'
	);
	// Cada vez se empieza de cero: lo que escribió la primera no lo ve la segunda.
	for (let vez = 0; vez < 2; vez++) {
		await ejecutar(page);
		await expect(salida(page)).toHaveText('ana 7\neva 9\nluis 5');
	}
	await codigo(page).fill('open("nota.txt")');
	await ejecutar(page);
	await expect(salida(page)).toContainText('No hay ningún archivo con ese nombre.');

	// Las pruebas de la página en blanco también los ven.
	await page.goto('tour/notas');
	await expect(archivos).toHaveCount(3);
	await codigo(page).fill('ruta = "notas.txt"\nprint(open(ruta).read())');
	await ejecutar(page);
	await expect(page.locator('.codigo li').last()).toContainText('10.0, pero da mar 10');

	await page.goto(`tour/hasta-aqui/${puertas[1]}`);
	await page.getByRole('button', { name: 'Llevar al laboratorio' }).click();
	await expect(page).toHaveURL(/laboratorio/);
	await page.getByRole('button', { name: 'Ejecutar todo' }).click();
	await expect(page.getByRole('main')).toContainText('La media es 8.0');
});

test('lo hecho va en la copia de seguridad', async ({ page }) => {
	await page.goto('tour/nombres');
	await ahora(page).getByRole('button', { name: '8 20' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 8 20.');
	const aprender = page.getByRole('navigation', { name: 'Principal' }).getByText('Aprender');
	await aprender.click();
	const descarga = page.waitForEvent('download');
	await page.getByRole('button', { name: 'Bajar una copia' }).click();
	const copia = await (await descarga).path();

	await page.evaluate(() => localStorage.clear());
	await page.goto('tour/ejecutar');
	await expect(page.getByText(`1 de ${primeras}, 0 hechas`)).toBeVisible();
	await expect(codigo(page)).toBeVisible();
	await aprender.click();
	await page.getByLabel('Abrir una copia').setInputFiles(copia);
	await page.getByRole('button', { name: 'Reemplazar' }).click();
	await page.goto('tour');
	await expect(page.getByLabel('hecha')).toHaveCount(1);
	await expect(page.getByRole('link', { name: /^Seguir con El orden/ })).toBeVisible();
});

test('se llega desde todas partes @telefono', async ({ page }) => {
	// La portada y Aprender tienen la misma pieza, y lleva a la primera página.
	for (const desde of ['', 'aprender']) {
		await page.goto(desde);
		expect((await sobra(page)).lado).toBe(0);
		await page.getByRole('link', { name: 'Ver todas las páginas' }).click();
		await expect(titulo(page)).toHaveText('El tour de Python');
		await page.goBack();
		await page.getByRole('link', { name: 'Empezar el tour' }).click();
		await expect(titulo(page)).toHaveText('Ejecutar un programa');
		await page.evaluate(() => localStorage.clear());
	}
	await page.goto('consulta/python');
	await page.getByRole('main').getByRole('link', { name: 'El tour de Python' }).click();
	await expect(titulo(page)).toHaveText('El tour de Python');
	await page
		.getByRole('navigation', { name: 'Principal' })
		.getByRole('link', { name: 'Tour' })
		.click();
	expect((await sobra(page)).lado).toBe(0);
	await page.getByRole('button', { name: /^Buscar/ }).click();
	await page.getByRole('combobox', { name: 'Buscar' }).fill('tour');
	await expect(page.getByRole('option').first()).toContainText('El tour de Python');
	await page.getByRole('combobox', { name: 'Buscar' }).fill('escribir una función');
	// Quien pregunta cómo se hace algo quiere la respuesta, no una clase.
	await expect(page.getByRole('option').first()).not.toContainText('Tour');
	await page.getByRole('option').filter({ hasText: 'Tour' }).first().click();
	await expect(titulo(page)).toHaveText('Escribir una función');
});

test('la puerta del tour dice por dónde vas', async ({ page }) => {
	await page.goto('tour/nombres');
	await ahora(page).getByRole('button', { name: '8 20' }).click();
	await expect(ahora(page)).toContainText('Sí, sale 8 20.');
	const ir = (donde: string) =>
		page.getByRole('navigation', { name: 'Principal' }).getByText(donde, { exact: true }).click();
	const puerta = page.getByRole('region', { name: 'El tour de Python' });
	for (const donde of ['Algoritmos', 'Aprender']) {
		await ir(donde);
		await expect(puerta).toContainText('1 de ');
		await expect(puerta.getByRole('link', { name: /^Seguir con El orden/ })).toBeVisible();
	}
	// Con todo hecho, no estorba.
	await ir('Tour');
	const todas = await page
		.locator('main ol a')
		.evaluateAll((enlaces) => enlaces.map((a) => a.getAttribute('href')!.split('/').pop()!));
	await page.evaluate((hechas) => {
		const datos = JSON.parse(localStorage.getItem('algoritmos')!);
		datos.tour.hechas = hechas;
		localStorage.setItem('algoritmos', JSON.stringify(datos));
	}, todas);
	await page.goto('aprender');
	await expect(page.getByText('Has hecho el tour de Python')).toBeVisible();
	await expect(puerta).toHaveCount(0);
});

test('se puede usar con un lector de pantalla y en los dos temas', async ({ page }) => {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		for (const ruta of [
			'',
			'aprender',
			'tour',
			'tour/nombres',
			'tour/textos',
			'tour/nombres#2',
			'tour/mientras#2',
			'tour/horas',
			'tour/hasta-aqui/1',
			'tour/notas',
			...[...puertas, bloques.length].map((numero) => `tour/hasta-aqui/${numero}`)
		]) {
			await page.goto(ruta);
			if (ruta === 'tour/nombres') {
				await ahora(page).getByRole('button', { name: '0 20' }).click();
				await expect(ahora(page)).toContainText('Sale 8 20, y no 0 20.');
			}
			const { violations } = await new AxeBuilder({ page }).analyze();
			expect(
				violations.map(({ id, nodes }) => [id, nodes[0]?.html]),
				ruta
			).toEqual([]);
		}
	}
});
