/// <reference lib="webworker" />
/** Enciende Python en un hilo aparte, para no congelar la página, y atiende lo que se le pide. */
import { loadPyodide, version, type PyodideAPI } from 'pyodide';

/** El Python de la web: el motor de las fichas, el cuaderno y lo que usan. */
const propios = import.meta.glob<string>('./*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});
const algoritmos = import.meta.glob<string>('/algoritmos/*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});

declare const self: DedicatedWorkerGlobalScope;

/**
 * `@cache` está escrito en C, y ahí cada llamada ocupa mucho más sitio: con cien seguidas, en
 * Safari se rompe Python. Sin esa pieza, `functools` usa la que trae escrita en Python.
 */
const SIN_ROMPERSE = `
import _functools, functools, importlib
del _functools._lru_cache_wrapper
importlib.reload(functools)`;

type Atender = (orden: string, argumentos: string) => string;
/** Pide algo a Python, como desde la página. */
type Pedir = (orden: string, ...argumentos: unknown[]) => unknown;

async function encender(modulo: string) {
	const python = await loadPyodide({
		indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`
	});
	python.runPython(SIN_ROMPERSE);
	python.registerJsModule('_web', {
		decir: (texto: string) => self.postMessage({ tipo: 'impreso', texto })
	});
	python.FS.mkdir('algoritmos');
	for (const [ruta, codigo] of Object.entries(algoritmos))
		python.FS.writeFile(ruta.slice(1), codigo);
	for (const [ruta, codigo] of Object.entries(propios)) python.FS.writeFile(ruta.slice(2), codigo);
	return { python, atender: python.pyimport(modulo).atender as Atender };
}

/** Sin sitio para más llamadas, o sin memoria, el Python de la web se rompe y ya no sirve. */
const caido = (error: unknown) =>
	error instanceof RangeError ||
	error instanceof WebAssembly.RuntimeError ||
	String(error).includes('fatally failed');

/** `propias` son los pedidos que atiende el navegador y no Python, como descargar librerías. */
export function atender(
	modulo: 'motor' | 'cuaderno',
	propias: Record<
		string,
		(python: PyodideAPI, pedir: Pedir, ...argumentos: never[]) => Promise<unknown>
	> = {}
) {
	const listo = encender(modulo);
	listo.then(
		({ python }) =>
			self.postMessage({
				tipo: 'listo',
				version: python.runPython('import platform; platform.python_version()')
			}),
		(error) => self.postMessage({ tipo: 'fallo', mensaje: String(error) })
	);
	const contestar = async ({ data }: MessageEvent) => {
		try {
			const { python, atender } = await listo;
			const pedir: Pedir = (orden, ...datos) => JSON.parse(atender(orden, JSON.stringify(datos)));
			const propia = propias[data.orden];
			const salida = propia
				? await propia(python, pedir, ...(data.argumentos as never[]))
				: pedir(data.orden, ...data.argumentos);
			self.postMessage({ tipo: 'respuesta', id: data.id, salida });
		} catch (error) {
			self.postMessage({ tipo: caido(error) ? 'caida' : 'error', id: data.id });
		}
	};
	// De uno en uno y en orden: mientras se descarga una librería también pueden llegar pedidos.
	let cola = Promise.resolve();
	self.onmessage = (mensaje) => {
		cola = cola.then(() => contestar(mensaje));
	};
}
