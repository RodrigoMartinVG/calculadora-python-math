/** Lo que se baja del navegador a un archivo. */
import type { Trozo } from './almacen.svelte.ts';

export function bajar(nombre: string, contenido: string, tipo: string) {
	const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
	const enlace = document.createElement('a');
	enlace.href = url;
	enlace.download = nombre;
	enlace.click();
	URL.revokeObjectURL(url);
}

/**
 * El cuaderno como un archivo de Python que funciona solo: delante van los algoritmos que usa.
 * Las marcas `# %%` separan los bloques, y muchos editores los ejecutan de uno en uno.
 */
export function comoPython(bloques: Trozo[], algoritmos: { nombre: string; codigo: string }[]) {
	const usados = new Set<string>();
	const buscar = (codigo: string) => {
		for (const algoritmo of algoritmos) {
			if (usados.has(algoritmo.nombre)) continue;
			if (!new RegExp(`\\b${algoritmo.nombre}\\b`).test(codigo)) continue;
			usados.add(algoritmo.nombre);
			buscar(algoritmo.codigo);
		}
	};
	bloques.forEach(({ codigo }) => buscar(codigo));
	const partes = [
		...algoritmos.filter(({ nombre }) => usados.has(nombre)).map(({ codigo }) => codigo),
		...bloques.map(({ codigo }, i) => `# %% Bloque ${i + 1}\n${codigo.trimEnd()}`)
	];
	return `# Cuaderno del laboratorio\n\n\n${partes.join('\n\n\n')}\n`;
}
