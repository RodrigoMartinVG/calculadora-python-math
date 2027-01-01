import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import type { Red } from '../leerDatos.ts';
import { enPython } from '../redes.ts';
import { enNombre, hacer, type Accion } from './escribir.ts';

export function conRed(
	{ nombre: red }: Nombre,
	{ puntos, lineas, dirigida, pesada }: Red
): Accion[] {
	const primero = puntos.find((punto) => lineas.some(({ de }) => de === punto))!;
	const vistos = [primero];
	for (const punto of vistos)
		for (const { de, a } of lineas) {
			const otro = de === punto ? a : !dirigida && a === punto ? de : null;
			if (otro && !vistos.includes(otro)) vistos.push(otro);
		}
	const ultimo = vistos.at(-1)!;
	const llega = `${red}_desde_${enNombre(primero)}`;
	const Tipo = dirigida ? 'DiGraph' : 'Graph';
	// networkx quiere cada número con su nombre: {"A": {"B": {"weight": 4}}}.
	const suya = pesada
		? `nx.${Tipo}({p: {v: {"weight": n} for v, n in vecinos.items()} for p, vecinos in ${red}.items()})`
		: `nx.${Tipo}(${red})`;
	return [
		hacer(`Los vecinos de ${primero}`, `${red}[${enPython(primero)}]`),
		hacer(
			'Cuántas uniones tiene cada uno',
			`{punto: len(vecinos) for punto, vecinos in ${red}.items()}`,
			{ da: `${red}_uniones` }
		),
		{
			texto: `Hasta dónde se llega desde ${primero}`,
			codigo: `# De cada punto se apuntan los vecinos que aún no se habían visto.
${llega} = [${enPython(primero)}]
for punto in ${llega}:
    for vecino in ${red}[punto]:
        if vecino not in ${llega}:
            ${llega}.append(vecino)
${llega}`,
			da: llega
		},
		hacer(
			`El camino ${pesada ? 'que menos cuesta' : 'más corto'} de ${primero} a ${ultimo}`,
			`nx.shortest_path(
    ${suya},
    ${enPython(primero)},
    ${enPython(ultimo)},${pesada ? '\n    weight="weight",' : ''}
)`,
			{ trae: 'import networkx as nx', da: `${red}_camino` }
		),
		{
			texto: 'Dibujarla',
			codigo: `import matplotlib.pyplot as plt
import networkx as nx

nx.draw_circular(
    nx.${Tipo}(${red}), with_labels=True, node_size=900, font_color="white", edge_color="gray"
)
plt.show()`
		}
	];
}
