/** Los cuadernos de Jupyter: archivos `.ipynb`, que por dentro son JSON. */
import type { Archivos, Trozo } from './almacen.svelte.ts';
import type { Resultado } from './python/cuaderno.svelte.ts';

/** Un texto por líneas, como lo guarda Jupyter. */
const lineas = (texto: string) => texto.split(/(?<=\n)/);

interface Celda {
	cell_type: string;
	source: string | string[];
	metadata?: { algoritmos?: boolean };
}

/** Lo que dio un bloque. Si su código cambió después, nada: sería de otro. */
function salidas(codigo: string, r: Resultado | undefined) {
	if (r?.estado !== 'hecho' || r.fallo || r.codigo !== codigo) return [];
	const { salida, graficas = [], error, valor, vista } = r;
	const dibujos = graficas.map(({ png }) => ({
		output_type: 'display_data',
		data: { 'image/png': png, 'text/plain': ['<Figure>'] },
		metadata: {}
	}));
	return [
		...(salida ? [{ output_type: 'stream', name: 'stdout', text: lineas(salida) }] : []),
		...dibujos,
		...(error
			? [
					{
						output_type: 'error',
						ename: error.tipo,
						evalue: error.mensaje,
						traceback: [`${error.tipo}: ${error.mensaje}`]
					}
				]
			: []),
		...(valor && !error
			? [
					{
						output_type: 'execute_result',
						execution_count: r.viejo ? null : (r.numero ?? null),
						data: {
							'text/plain': lineas(valor),
							...(vista && 'formula' in vista && { 'text/latex': [`$$${vista.formula}$$`] })
						},
						metadata: {}
					}
				]
			: [])
	];
}

/**
 * El cuaderno para Jupyter, con los resultados que están a la vista. `antes` es el código de los
 * algoritmos que usa. Los archivos los escriben unas celdas con `%%writefile`, que es de Jupyter.
 */
export function comoJupyter(
	nombre: string,
	bloques: Trozo[],
	resultados: Record<number, Resultado>,
	{ antes, libreria, archivos }: { antes: string; libreria: Archivos; archivos: Archivos }
) {
	const celda = (id: string, texto: string, metadata = {}) => ({
		cell_type: 'code',
		id,
		metadata,
		execution_count: null as number | null,
		outputs: [] as unknown[],
		source: lineas(texto)
	});
	const escribir = (de: Archivos, id: string, metadata = {}) =>
		Object.entries(de).map(([ruta, contenido], i) =>
			celda(`${id}-${i + 1}`, `%%writefile ${ruta}\n${contenido}`, {
				jupyter: { source_hidden: true },
				...metadata
			})
		);
	const suya = { algoritmos: true };
	const conLibreria = Object.keys(libreria).length > 0;
	const cells = [
		...(conLibreria
			? [celda('carpeta', 'import os\n\nos.makedirs("algoritmos", exist_ok=True)', suya)]
			: []),
		...escribir(libreria, 'libreria', suya),
		...escribir(archivos, 'archivo'),
		...(antes ? [celda('algoritmos', antes, suya)] : []),
		...bloques.map(({ id, codigo, nota }) => {
			if (nota)
				return { cell_type: 'markdown', id: `nota-${id}`, metadata: {}, source: lineas(codigo) };
			const r = resultados[id];
			const outputs = salidas(codigo, r);
			const execution_count = outputs.length && !r?.viejo ? (r?.numero ?? null) : null;
			return { ...celda(`bloque-${id}`, codigo), execution_count, outputs };
		})
	];
	const metadata = {
		title: nombre,
		kernelspec: { display_name: 'Python 3', language: 'python', name: 'python3' },
		language_info: { name: 'python' }
	};
	return JSON.stringify({ cells, metadata, nbformat: 4, nbformat_minor: 5 }, null, 1);
}

/** Lo que hay en un `.ipynb`, sin sus resultados. Si no es uno, da lo que tiene de malo. */
export function deJupyter(texto: string) {
	let leido: { cells?: Celda[]; metadata?: { title?: unknown }; worksheets?: unknown };
	try {
		leido = JSON.parse(texto);
	} catch {
		return { fallo: 'no es un cuaderno de Jupyter.' };
	}
	if (!Array.isArray(leido?.cells))
		return {
			fallo: leido?.worksheets
				? 'es de una versión antigua de Jupyter. Ábrelo allí y guárdalo otra vez.'
				: 'no es un cuaderno de Jupyter.'
		};
	const archivos: Archivos = {};
	const bloques: Omit<Trozo, 'id'>[] = [];
	/** Había órdenes de Jupyter, que ahora son comentarios. */
	let ordenes = false;
	for (const { cell_type, source, metadata } of leido.cells) {
		if (metadata?.algoritmos) continue; // aquí ya están
		const codigo = [source].flat().join('');
		if (cell_type !== 'code') {
			bloques.push({ codigo, nota: true });
			continue;
		}
		const archivo = /^%%writefile (\S+)\n([\s\S]*)$/.exec(codigo);
		if (archivo) {
			archivos[archivo[1]!] = archivo[2]!;
			continue;
		}
		// `%%html` o `%%bash` cambian el lenguaje de toda la celda; `%%time`, solo su línea.
		const entera = /^\s*%%(?!time|capture|prun)/.test(codigo);
		const limpio = codigo.replace(entera ? /^/gm : /^(?=[%!])/gm, '# ');
		ordenes ||= limpio !== codigo;
		bloques.push({ codigo: limpio });
	}
	const { title } = leido.metadata ?? {};
	return { nombre: typeof title === 'string' ? title : '', bloques, archivos, ordenes };
}
