/** Las recetas, las librerías y el Python que explican las fichas, para la ayuda del laboratorio. */
import { marked } from 'marked';
import { PASOS } from '#lib/fichas.ts';
import { fichas } from './fichas.ts';
import { resaltar } from './resaltar.ts';

const textos = import.meta.glob<string>('/ayuda/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

/** Cada apartado de un documento: su título, el texto y sus bloques de código. */
function leer(ruta: string) {
	return (textos[ruta] ?? '')
		.split(/^## /m)
		.slice(1)
		.map((apartado) => {
			const corte = apartado.indexOf('\n');
			const pesa = /^pesa: (.+)\n/m.exec(apartado);
			const partes = marked.lexer(apartado.slice(corte).replace(pesa?.[0] ?? '', ''));
			const codigos = partes.flatMap((p) =>
				p.type === 'code' ? [[p.lang as string, p.text as string] as const] : []
			);
			const codigo = codigos.find(([lenguaje]) => lenguaje === 'python')?.[1];
			if (!codigo) throw new Error(`${ruta}: falta el código de «${apartado.slice(0, corte)}»`);
			return {
				titulo: apartado.slice(0, corte),
				pesa: pesa?.[1] ?? '',
				texto: partes
					.filter(({ type }) => type === 'paragraph')
					.map((p) => marked.parser(Object.assign([p], { links: partes.links })))
					.join(''),
				codigo,
				lineas: resaltar(codigo),
				salida: codigos.find(([lenguaje]) => lenguaje === 'salida')?.[1] ?? '',
				archivos: Object.fromEntries(
					codigos.flatMap(([lenguaje, contenido]) =>
						lenguaje.startsWith('archivo ')
							? [[lenguaje.slice('archivo '.length), `${contenido}\n`]]
							: []
					)
				)
			};
		});
}

export type Receta = ReturnType<typeof leer>[number];

export const recetas = leer('/ayuda/recetas.md');
export const librerias = leer('/ayuda/librerias.md');

/** Un cuaderno que explica el laboratorio: lo que va entre códigos son notas. */
export const paseo = marked
	.lexer(textos['/ayuda/paseo.md'] ?? '')
	.reduce<{ codigo: string; nota?: boolean }[]>((bloques, parte) => {
		const ultimo = bloques.at(-1);
		if (parte.type === 'code') bloques.push({ codigo: parte.text });
		else if (ultimo?.nota) ultimo.codigo += parte.raw;
		else if (parte.type !== 'space') bloques.push({ codigo: parte.raw, nota: true });
		return bloques;
	}, [])
	.map((bloque) => ({ ...bloque, codigo: bloque.codigo.trim() }));

/** Lo que las fichas van explicando de Python, en el orden en que aparece, y en qué paso. */
export const terminos = fichas.flatMap(({ id, titulo, pasos }) =>
	pasos.flatMap((bloques, i) =>
		bloques
			.flatMap((bloque) => {
				if (bloque.tipo === 'python-nuevo') return bloque.terminos;
				if (bloque.tipo !== 'limite') return [];
				return bloque.casos.flatMap(({ arreglo }) => arreglo?.terminos ?? []);
			})
			.filter(({ termino }) => !termino.startsWith('Nada'))
			.map((termino) => ({
				...termino,
				ficha: id,
				tituloFicha: titulo,
				paso: PASOS[i]?.id ?? 'entender'
			}))
	)
);
export type Termino = (typeof terminos)[number];
