<script lang="ts">
	import Cuadricula, { type Celda, type Lugar } from './Cuadricula.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { sinComillas } from './numeros.ts';

	/** distancia: lo que queda de cada palabra es una casilla, y a la que ya tiene número no se entra. */
	let { recorrido, actual }: PropsFigura = $props();

	let ancho = $state(0);
	const paso = $derived(recorrido.pasos[actual]!);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const [a, b] = $derived.by(() => {
		const { a, b } = recorrido.pasos[0]!.variables;
		return [[...sinComillas(a)], [...sinComillas(b)]] as const;
	});
	const fin = $derived(actual === recorrido.pasos.length - 1);
	const lugar = (datos: Record<string, string>): Lugar => [
		a.length - [...sinComillas(datos.a)].length,
		b.length - [...sinComillas(datos.b)].length
	];
	/** A qué casilla pregunta cada línea: quitar, poner, o las dos cosas a la vez. */
	const MIRA: Record<number, Lugar> = { 8: [1, 1], 9: [1, 0], 10: [0, 1], 11: [1, 1] };
	/** Las preguntas que no abrieron otra llamada: su respuesta ya estaba. */
	const leidas = $derived(
		recorrido.pasos.flatMap(({ linea, variables }, i) => {
			const mira = MIRA[linea];
			if (!mira || llamadas.some(({ entra }) => entra === i + 1)) return [];
			const [f, c] = lugar(variables);
			return [{ paso: i, lugar: [f + mira[0], c + mira[1]] as Lugar }];
		})
	);
	const yaLeidas = $derived(leidas.filter((una) => una.paso < actual));

	const valores = $derived(
		new Map(
			llamadas
				.filter(({ sale }) => sale !== null && sale <= actual)
				.map(({ datos, devuelve }) => [`${lugar(datos)}`, Number(devuelve)])
		)
	);
	const abiertas = $derived(
		llamadas.filter(({ entra, sale }) => entra <= actual && (sale === null || sale > actual))
	);
	/** El camino que menos cuesta, de las dos palabras enteras a ninguna letra. */
	const mejor = $derived.by(() => {
		if (!fin) return [];
		const camino: Lugar[] = [[0, 0]];
		for (let [f, c] = [0, 0]; f < a.length || c < b.length;) {
			const vale = ([i, j]: Lugar) => valores.get(`${[f + i, c + j]}`) ?? Infinity;
			const salidas: Lugar[] = [
				[1, 1],
				[1, 0],
				[0, 1]
			];
			const [i, j] =
				f === a.length || c === b.length
					? ([Number(f < a.length), Number(c < b.length)] as Lugar)
					: a[f] === b[c]
						? salidas[0]!
						: salidas.reduce((x, y) => (vale(y) < vale(x) ? y : x));
			[f, c] = [f + i, c + j];
			camino.push([f, c]);
		}
		return camino;
	});
	/** Cómo va quedando la palabra: lo que ya está arreglado y lo que falta. */
	const palabras = $derived([
		...new Set(mejor.map(([f, c]) => [...b.slice(0, c), ...a.slice(f)].join('') || '(nada)'))
	]);

	const celdas = $derived.by(() => {
		const tabla = Array.from({ length: a.length + 1 }, (_, f) =>
			Array.from({ length: b.length + 1 }, (_, c): Celda => {
				const valor = valores.get(`${[f, c]}`);
				return valor === undefined ? {} : { texto: `${valor}`, estado: 'hecha' };
			})
		);
		const marcar = ([f, c]: Lugar, estado: Celda['estado']) => {
			tabla[f]![c] = { ...tabla[f]![c], estado };
		};
		for (const { datos } of abiertas) marcar(lugar(datos), 'espera');
		if (fin) {
			marcar([0, 0], 'resultado');
			return tabla;
		}
		const [f, c] = lugar(paso.variables);
		const mira = MIRA[paso.linea];
		if (mira) marcar([f + mira[0], c + mira[1]], 'usada');
		const ultima = yaLeidas.at(-1);
		if (ultima?.paso === actual - 1) marcar(ultima.lugar, 'resultado');
		marcar([f, c], 'ahora');
		return tabla;
	});
	const camino = $derived(fin ? mejor : abiertas.map(({ datos }) => lugar(datos)));
</script>

<div
	bind:clientWidth={ancho}
	role="img"
	aria-label="Tabla con lo que queda de «{a.join('')}» en las filas y de «{b.join(
		''
	)}» en las columnas. Casillas calculadas: {valores.size}. Leídas sin volver a calcular: {yaLeidas.length}. {palabras.join(
		', '
	)}"
>
	<Cuadricula
		filas={[...a, '·']}
		columnas={[...b, '·']}
		{celdas}
		deFilas="a"
		deColumnas="b"
		{camino}
		{ancho}
	/>
	<p>Ya estaban contestadas: <b>{yaLeidas.length}</b></p>
	<p class="palabras" style:min-height="{Math.ceil(((a.length + b.length) * 1.5) / 6) * 1.5}rem">
		{#each palabras as palabra, i (i)}{i ? ' → ' : ''}<code>{palabra}</code>{/each}
	</p>
</div>

<style>
	p {
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		line-height: 1.5rem;
		color: var(--gris);
	}
	p b {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	.palabras {
		margin-top: 0.25rem;
	}
	code {
		color: var(--texto);
	}
</style>
