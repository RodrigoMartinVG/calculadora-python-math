/// <reference lib="webworker" />
/** Enciende Python en un hilo aparte, para no congelar la página, y atiende lo que se le pide. */
import { loadPyodide, version, type PyodideAPI } from 'pyodide';
import carpeta from './carpeta.py?raw';
import colores from './colores.py?raw';
import cuaderno from './cuaderno.py?raw';
import dibujar from './_dibujar.py?raw';
import motor from './motor.py?raw';
import pasar from './pasar.py?raw';
import pasos from './pasos.py?raw';
import vistas from './vistas.py?raw';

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
	python.FS.writeFile('carpeta.py', carpeta);
	python.FS.writeFile('colores.py', colores);
	python.FS.writeFile('pasar.py', pasar);
	python.FS.writeFile('motor.py', motor);
	python.FS.writeFile('pasos.py', pasos);
	python.FS.writeFile('vistas.py', vistas);
	python.FS.writeFile('_dibujar.py', dibujar);
	python.FS.writeFile('cuaderno.py', cuaderno);
	return { python, atender: python.pyimport(modulo).atender as Atender };
}

/** `propias` son los pedidos que atiende el navegador y no Python, como descargar librerías. */
export function atender(
	modulo: 'motor' | 'cuaderno',
	propias: Record<string, (python: PyodideAPI, ...argumentos: never[]) => Promise<unknown>> = {}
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
			const propia = propias[data.orden];
			const salida = propia
				? await propia(python, ...(data.argumentos as never[]))
				: JSON.parse(atender(data.orden, JSON.stringify(data.argumentos)));
			self.postMessage({ tipo: 'respuesta', id: data.id, salida });
		} catch (error) {
			self.postMessage({ tipo: 'error', id: data.id, mensaje: String(error) });
		}
	};
	// De uno en uno y en orden: mientras se descarga una librería también pueden llegar pedidos.
	let cola = Promise.resolve();
	self.onmessage = (mensaje) => {
		cola = cola.then(() => contestar(mensaje));
	};
}
