/// <reference lib="webworker" />
/** Python dentro del navegador, en un hilo aparte para no congelar la página. */
import { loadPyodide, version } from 'pyodide';
import fuente from './motor.py?raw';

const modulos = import.meta.glob<string>('/algoritmos/*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});

declare const self: DedicatedWorkerGlobalScope;

type Atender = (orden: string, argumentos: string) => string;

const listo = (async () => {
	const python = await loadPyodide({
		indexURL: `https://cdn.jsdelivr.net/pyodide/v${version}/full/`
	});
	python.FS.mkdir('algoritmos');
	for (const [ruta, codigo] of Object.entries(modulos)) python.FS.writeFile(ruta.slice(1), codigo);
	python.runPython(fuente);
	return python.globals.get('atender') as Atender;
})();

listo.then(
	(atender) => self.postMessage({ tipo: 'listo', version: JSON.parse(atender('version', '[]')) }),
	(error) => self.postMessage({ tipo: 'fallo', mensaje: String(error) })
);

self.onmessage = async ({ data }: MessageEvent) => {
	try {
		const salida = (await listo)(data.orden, JSON.stringify(data.argumentos));
		self.postMessage({ tipo: 'respuesta', id: data.id, salida: JSON.parse(salida) });
	} catch (error) {
		self.postMessage({ tipo: 'error', id: data.id, mensaje: String(error) });
	}
};
