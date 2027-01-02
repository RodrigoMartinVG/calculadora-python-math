import type { PyodideAPI } from 'pyodide';
import type { Archivos, Libreria } from '#lib/almacen.svelte.ts';
import { esCodigo, losQueUsa, menciona } from '#lib/archivos.ts';
import { atender } from './cargar.ts';

const avisar = (nombre: string) =>
	self.postMessage({ tipo: 'aviso', mensaje: `Descargando ${nombre}…` });

/**
 * sympy y pandas dibujan con matplotlib, que no se importa. Sin él, uno dibuja con letras y el otro
 * falla.
 */
const conDibujo = (codigo: string) =>
	(menciona(codigo, 'sympy') && /\bplot/.test(codigo)) ||
	(menciona(codigo, 'pandas') && /\.(plot|hist|boxplot)\b/.test(codigo))
		? `${codigo}\nimport matplotlib`
		: codigo;

/** Las de PyPI que ya están en este Python. */
const puestas = new Set<string>();

async function instalar(python: PyodideAPI, nombre: string, version = '') {
	avisar(nombre);
	await python.loadPackage('micropip', { messageCallback: () => {} });
	await python.pyimport('micropip').install(version ? `${nombre}==${version}` : nombre);
	puestas.add(nombre);
}

atender('cuaderno', {
	/** Descarga lo que importa un código, y también lo que importan los archivos que usa. */
	async preparar(python, _, codigo: string, archivos: Archivos, librerias: Libreria[]) {
		const suyos = Object.entries(losQueUsa(codigo, archivos));
		const textos = [codigo, ...suyos.flatMap(([n, contenido]) => (esCodigo(n) ? [contenido] : []))];
		for (const texto of textos)
			await python.loadPackagesFromImports(conDibujo(texto), {
				messageCallback: (mensaje) => {
					const libreria = /^Loading (.+)/.exec(mensaje)?.[1];
					if (libreria) avisar(libreria);
				}
			});
		for (const { nombre, version, modulos } of librerias) {
			if (puestas.has(nombre)) continue;
			if (!modulos.some((m) => textos.some((texto) => menciona(texto, m)))) continue;
			// Si no se puede, el `import` lo dirá con su error de siempre.
			await instalar(python, nombre, version).catch(() => {});
		}
	},

	/** Trae una librería de PyPI y dice cómo se importa, o por qué no se puede. */
	async traer(python, pedir, nombre: string) {
		try {
			await instalar(python, nombre);
			return pedir('traida', nombre);
		} catch (error) {
			return { fallo: String(error) };
		}
	}
});
