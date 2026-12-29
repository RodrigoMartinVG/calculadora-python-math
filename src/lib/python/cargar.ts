/// <reference lib="webworker" />
/** Enciende Python en un hilo aparte, para no congelar la página, y atiende lo que se le pide. */
import { loadPyodide, version, type PyodideAPI } from 'pyodide';
import cuaderno from './cuaderno.py?raw';
import motor from './motor.py?raw';

const algoritmos = import.meta.glob<string>('/algoritmos/*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});

declare const self: DedicatedWorkerGlobalScope;

type Atender = (orden: string, argumentos: string) => string;

async function encender(modulo: string) {
	const python = await loadPyodide({
		indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`
	});
	python.FS.mkdir('algoritmos');
	for (const [ruta, codigo] of Object.entries(algoritmos))
		python.FS.writeFile(ruta.slice(1), codigo);
	python.FS.writeFile('motor.py', motor);
	python.FS.writeFile('cuaderno.py', cuaderno);
	return { python, atender: python.pyimport(modulo).atender as Atender };
}

/** `antes` prepara lo que haga falta para cada pedido, como descargar librerías. */
export function atender(
	modulo: 'motor' | 'cuaderno',
	antes?: (python: PyodideAPI, orden: string, argumentos: unknown[]) => Promise<unknown>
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
	self.onmessage = async ({ data }: MessageEvent) => {
		try {
			const { python, atender } = await listo;
			await antes?.(python, data.orden, data.argumentos);
			const salida = JSON.parse(atender(data.orden, JSON.stringify(data.argumentos)));
			self.postMessage({ tipo: 'respuesta', id: data.id, salida });
		} catch (error) {
			self.postMessage({ tipo: 'error', id: data.id, mensaje: String(error) });
		}
	};
}
