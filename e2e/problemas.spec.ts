import { globSync, readFileSync } from 'node:fs';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const guardado = (page: Page) =>
	page.evaluate(() => JSON.parse(localStorage.getItem('algoritmos') ?? 'null'));
const editor = (page: Page, funcion: string) =>
	page.getByRole('textbox', { name: `Tu código para ${funcion}`, exact: true });
const problema = (page: Page, titulo: string) => page.locator('details', { hasText: titulo });
const comprobar = (page: Page) => page.getByRole('button', { name: 'Comprobar' }).last().click();
/** Hasta entonces la página puede no contestar todavía. */
const python = (page: Page) =>
	expect(page.getByRole('status').first()).toContainText('Python listo');

let errores: string[];
test.beforeEach(({ page }) => {
	errores = [];
	page.on('pageerror', (error) => errores.push(String(error)));
});
test.afterEach(() => expect(errores).toEqual([]));

test('un problema se resuelve, se guarda y no se olvida @telefono', async ({ page }) => {
	await page.goto('fichas/euclides/en-la-practica');
	await page.getByRole('link', { name: 'Resolver →' }).click();
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Todavía no.');
	const despues = page.getByText('lo difícil no es escribir el algoritmo');
	await expect(despues).toBeHidden();
	await editor(page, 'trozo').fill('def trozo(una, otra):\n    return mcd(una, otra)');
	await page.keyboard.press('ControlOrMeta+Enter');
	await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');
	await expect(despues).toBeVisible();
	await page.getByRole('button', { name: 'Guardar en mis_funciones.py' }).click();
	await expect(page.getByText('from mis_funciones import trozo')).toBeVisible();
	expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);

	// Al volver se abre el primero que falta.
	await page.reload();
	await expect(editor(page, 'trozo_de_tres')).toBeVisible();
	await expect(problema(page, 'Cortar dos cuerdas').first()).toContainText('Resuelto');
	await expect(editor(page, 'trozo')).toBeHidden();
	const { fichas, archivos } = await guardado(page);
	expect(fichas.euclides.problemas).toEqual(['trozo']);
	expect(archivos['mis_funciones.py']).toContain('def trozo(una, otra):');

	await page.getByRole('link', { name: 'Multiplicación campesina →' }).click();
	await expect(page).toHaveTitle('Multiplicación campesina · A mano');
});

test('lo que da cada prueba se ve sin desplazarse @telefono', async ({ page }) => {
	await page.goto('fichas/busqueda-binaria/resolver');
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Todavía no.');
	const tabla = page.locator('.rueda');
	await expect(tabla).toContainText('"pino"], "zorro")');
	expect(await tabla.evaluate((caja) => caja.scrollWidth - caja.clientWidth)).toBe(0);
	// Ese None lo devuelve `buscar_ordenada`: no falta ningún return.
	await expect(tabla.getByText('None', { exact: true })).toHaveCount(4);
	await expect(tabla).not.toContainText('¿Falta el return?');
});

test('la explicación también se lee al mirar la solución', async ({ page }) => {
	await page.goto('fichas/raiz-cuadrada-entera/resolver');
	await expect(editor(page, 'es_cuadrado')).toBeVisible();
	await page.getByText('Otra pista').click();
	await expect(page.getByText('7 × 7 no son 50')).toBeVisible();
	await page.getByText('Ver una solución').click();
	await expect(page.getByText('ya contesta True o False')).toBeVisible();
	await expect(page.getByText('Resuelto')).toHaveCount(0);
});

test('los problemas mezclados pueden usar tus funciones', async ({ page }) => {
	await page.addInitScript(() => {
		if (localStorage.getItem('algoritmos')) return;
		const mias = 'from algoritmos import mcd\n\n\ndef mcm(a, b):\n    return a // mcd(a, b) * b\n';
		localStorage.setItem(
			'algoritmos',
			JSON.stringify({
				formato: 1,
				codigos: {},
				archivos: { 'mis_funciones.py': mias },
				fichas: {}
			})
		);
	});
	await page.goto('aprender/1');
	await page.getByRole('link', { name: 'Ver los problemas' }).click();
	await editor(page, 'faros').fill(
		'from mis_funciones import mcm\n\ndef faros(a, b, c):\n    return mcm(mcm(a, b), c)'
	);
	await comprobar(page);
	await expect(page.locator('.veredicto')).toHaveText('Funciona en todos los casos.');
	await expect(page.getByText('Venía de Euclides.')).toBeVisible();
	await page.getByRole('link', { name: '← Etapa 1' }).click();
	await expect(page.getByText('1 de 6 resueltos')).toBeVisible();
});

for (const ruta of globSync('fichas/etapa-*/[0-9]*.md')) {
	const md = readFileSync(ruta, 'utf8');
	const arreglos = [...md.matchAll(/```arreglo\n([\s\S]*?)\n```/g)].map(([, a = '']) => ({
		caso: /^caso: (.+)$/m.exec(a)?.[1] ?? '',
		pruebas: (/^prueba: (.+)$/m.exec(a)?.[1] ?? '').split('; ').map((p) => p.split(/ = (?=[^=]*$)/))
	}));
	if (!arreglos.length) continue;
	const ficha = ruta.replace(/.*\/\d+-|\.md$/g, '');
	test(`${ficha}: los casos que fallan se resuelven`, async ({ page }) => {
		await page.goto(`fichas/${ficha}/al-limite`);
		await python(page);
		for (const { caso, pruebas } of arreglos) {
			const suyo = page.locator('li', {
				has: page.getByRole('button', { name: `Ejecutar ${caso}`, exact: true })
			});
			await expect(suyo.getByText('¿Cómo lo resolverías?')).toBeHidden();
			await suyo.getByRole('button', { name: `Ejecutar ${caso}` }).click();
			await suyo.getByText('¿Cómo lo resolverías?').click();
			await suyo.getByText('Ver cómo se resuelve').click();
			await suyo.getByRole('button', { name: 'Probarlo' }).click();
			for (const [expresion = '', esperado = ''] of pruebas) {
				// La ficha escribe los textos entre comillas dobles, y Python los da entre simples.
				const valor = `→ ${esperado.replaceAll('"', "'")}`;
				// De un error, la página dice antes en qué línea ha sido.
				await expect(suyo.locator('.resultado', { hasText: `${expresion} →` })).toContainText(
					esperado.endsWith('Error') ? esperado : valor
				);
			}
		}
		await revisar(page);
	});
}

test('detener un cálculo enorme no se lleva a los que esperaban', async ({ page }) => {
	await page.clock.install();
	await page.goto('fichas/torres-de-hanoi/al-limite');
	await python(page);
	const caso = (expresion: string) => {
		const boton = page.getByRole('button', { name: `Ejecutar ${expresion}`, exact: true });
		return { boton, salida: page.locator('li', { has: boton }).locator('p.resultado') };
	};
	const enorme = caso('hanoi(64, "A", "C", "B")');
	const rapido = caso('hanoi(0, "A", "C", "B")');
	await enorme.boton.click();
	await rapido.boton.click();
	await page.clock.fastForward(10_000);
	await expect(enorme.salida).toContainText('Tardaba demasiado');
	await expect(rapido.salida).toHaveText('[]');
});

/** Contraste, nombres y teclado, con los colores claros y con los oscuros. */
async function revisar(page: Page) {
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
		const { violations } = await new AxeBuilder({ page }).analyze();
		expect(violations.map(({ id, nodes }) => [colorScheme, id, nodes[0]?.html])).toEqual([]);
	}
}

test('los problemas son accesibles', async ({ page }) => {
	for (const ruta of ['fichas/euclides/resolver', 'aprender/1/mezclados', 'aprender/1']) {
		await page.goto(ruta);
		if (ruta !== 'aprender/1') await expect(page.getByRole('textbox')).toBeVisible();
		await revisar(page);
	}
});
