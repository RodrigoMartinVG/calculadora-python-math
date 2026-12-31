<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Llamadas, { type Caja, type Carta } from './Llamadas.svelte';
	import { lista } from './numeros.ts';

	/** mergesort: las cartas bajan al partir la lista y suben, ya en orden, al juntarla. */
	let { recorrido, actual }: PropsFigura = $props();

	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);

	/** De cada llamada: dónde está, qué cartas recibe, en qué orden las devuelve y a quién llama. */
	const suyas = $derived.by(() => {
		const todas: { desde: number; ids: number[]; orden: number[]; hijas: number[] }[] = [];
		for (const [i, { madre, datos }] of llamadas.entries()) {
			const cuantas = lista(datos.lista).length;
			const suya = madre === null ? null : todas[madre]!;
			const antes = suya?.hijas.reduce((suma, hija) => suma + todas[hija]!.ids.length, 0) ?? 0;
			const ids = suya?.ids.slice(antes, antes + cuantas) ?? [...Array(cuantas).keys()];
			todas.push({ desde: (suya?.desde ?? 0) + antes, ids, orden: ids, hijas: [] });
			suya?.hijas.push(i);
		}
		// Las de dentro terminan antes: se empieza por la última.
		for (const [i, suya] of [...todas.entries()].reverse()) {
			const [a, b] = suya.hijas.map((hija) => todas[hija]!.orden);
			if (!a || !b) continue;
			let [i0, j0] = [0, 0];
			suya.orden = [];
			for (const { llamada, dentro, variables } of recorrido.pasos) {
				if (llamada !== i || !dentro) continue;
				const [i1, j1] = [Number(variables.i), Number(variables.j)];
				suya.orden.push(...a.slice(i0, i1), ...b.slice(j0, j1));
				[i0, j0] = [i1, j1];
			}
			suya.orden.push(...a.slice(i0), ...b.slice(j0));
		}
		return todas;
	});

	const acabada = (cual: number) => {
		const { sale } = llamadas[cual]!;
		return sale !== null && sale <= actual;
	};
	const visibles = $derived(llamadas.flatMap(({ entra }, i) => (entra <= actual ? [i] : [])));

	const cartas = $derived.by(() => {
		const valores = lista(llamadas[0]?.datos.lista);
		const puestas: Carta[] = valores.map((texto) => ({ texto, lugar: 0, nivel: 0 }));
		const poner = (ids: number[], cual: number, estado?: Carta['estado']) =>
			ids.forEach((id, k) => {
				const [lugar, nivel] = [suyas[cual]!.desde + k, llamadas[cual]!.nivel];
				puestas[id] = { texto: valores[id]!, lugar, nivel, estado };
			});
		// De fuera a dentro: lo que ya recibió la de dentro está más abajo.
		for (const i of visibles) {
			const { madre } = llamadas[i]!;
			if (madre !== null && acabada(madre)) continue;
			const { ids, orden } = suyas[i]!;
			if (acabada(i)) poner(orden, i, i ? 'hallada' : 'resultado');
			else poner(ids, i);
		}
		if (paso.dentro) {
			const cual = paso.llamada!;
			const [a, b] = suyas[cual]!.hijas.map((hija) => suyas[hija]!.orden);
			const [i, j] = [Number(paso.variables.i), Number(paso.variables.j)];
			poner(suyas[cual]!.orden.slice(0, i + j), cual, 'hallada');
			// Mientras quedan en los dos montones, se comparan las dos de delante.
			const [una, otra] = [a?.[i], b?.[j]];
			if (una !== undefined && otra !== undefined)
				for (const id of [una, otra]) puestas[id] = { ...puestas[id]!, estado: 'ahora' };
		}
		return puestas;
	});

	const cajas = $derived(
		visibles.map((i): Caja => {
			const { madre, nivel } = llamadas[i]!;
			const suya = i === paso.llamada && !acabada(i);
			const lado = paso.dentro && madre === paso.llamada ? suyas[madre!]!.hijas.indexOf(i) : -1;
			return {
				desde: suyas[i]!.desde,
				ancho: suyas[i]!.ids.length,
				nivel,
				estado: suya ? 'ahora' : acabada(i) ? 'acabada' : 'espera',
				nombre: suya ? (paso.dentro ? 'juntas' : 'lista') : ['a', 'b'][lado]
			};
		})
	);
	const resumen = $derived.by(() => {
		if (paso.devuelve !== undefined) return `En orden: ${paso.devuelve}`;
		const { a, b, juntas } = paso.variables;
		if (paso.dentro) return `Se juntan ${a} y ${b}. Van ${lista(juntas).length} en su sitio.`;
		const nivel = llamadas[paso.llamada ?? 0]?.nivel;
		return `Ordenar ${paso.variables.lista}${nivel ? `, ${nivel} más abajo que la primera` : ''}`;
	});
</script>

<div role="img" aria-label={resumen}>
	<Llamadas {cajas} {cartas} pisos={Math.max(...llamadas.map(({ nivel }) => nivel)) + 1} />
</div>
