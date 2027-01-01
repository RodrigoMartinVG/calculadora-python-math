import { indice } from '#lib/server/consulta.ts';
import { bloques, breves, cierresBreves } from '#lib/server/fichas.ts';
import { bloques as delTour } from '#lib/server/tour.ts';

/** Tres preguntas de Consulta, para que se vea cómo se entra. Tienen que existir. */
const PREGUNTAS = [
	'Derivar una fórmula',
	'Leer una tabla de un archivo CSV',
	'Encontrar el camino más corto'
];
for (const pregunta of PREGUNTAS)
	if (!indice.some(({ texto }) => texto === pregunta))
		throw new Error(`La portada enseña «${pregunta}», y no está en Consulta`);

export const load = () => ({
	fichas: breves,
	cierres: cierresBreves,
	preguntas: PREGUNTAS,
	paginasDelTour: delTour.flatMap(({ paginas }) => paginas).length,
	bloques: bloques.map(({ titulo, podras, etapas }) => ({
		titulo,
		podras,
		desde: etapas[0]!.numero,
		hasta: etapas.at(-1)!.numero
	}))
});
