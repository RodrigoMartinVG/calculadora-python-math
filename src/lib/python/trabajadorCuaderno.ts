import { atender } from './cargar.ts';

atender('cuaderno', async (python, orden, [codigo]) => {
	if (orden !== 'ejecutar') return;
	// Las librerías grandes se descargan la primera vez que se importan, y se avisa.
	await python.loadPackagesFromImports(String(codigo), {
		messageCallback: (mensaje) => {
			const libreria = /^Loading (.+)/.exec(mensaje)?.[1];
			if (libreria) self.postMessage({ tipo: 'aviso', mensaje: `Descargando ${libreria}…` });
		}
	});
});
