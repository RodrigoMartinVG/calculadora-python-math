<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Llegadas from './Llegadas.svelte';
	import { lista } from './numeros.ts';
	import Nudos, { type Nudo } from './Nudos.svelte';

	/** ordenar_con_arbol: por dónde baja cada número, y la parte que ya no hay que mirar. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const numeros = $derived(lista(recorrido.pasos[0]!.variables.numeros));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const leyendo = $derived(fin || paso.linea === 28 || paso.linea === 22);
	const datos = $derived((paso.objetos?.todos ?? []).map((uno) => uno.datos));

	/** De izquierda a derecha, ya van en orden: el sitio de cada uno es el que tendrá en la lista. */
	const forma = $derived.by(() => {
		const orden: number[] = [];
		const pisos: number[] = [];
		const madres: (number | null)[] = [];
		const bajar = (i: number, piso: number, madre: number | null) => {
			const { menor, mayor } = datos[i]!;
			[pisos[i], madres[i]] = [piso, madre];
			if (typeof menor === 'number') bajar(menor, piso + 1, i);
			orden.push(i);
			if (typeof mayor === 'number') bajar(mayor, piso + 1, i);
		};
		if (datos.length) bajar(0, 0, null);
		return { orden, pisos, madres };
	});
	/** El camino desde arriba hasta donde está el que baja. */
	const camino = $derived.by(() => {
		const vistos: number[] = [];
		const esta = paso.dentro === 'insertar' ? paso.objetos!.variables.self! : null;
		for (let i: number | null = esta; i !== null; i = forma.madres[i]!) vistos.push(i);
		return vistos;
	});
	/** Al leerlo, los que ya se han juntado con lo que tenían debajo. */
	const leidos = $derived(
		new Set(
			recorrido.pasos
				.slice(0, actual + 1)
				.filter(({ dentro }) => dentro === 'en_orden')
				.map(({ objetos }) => objetos?.variables.self)
		)
	);
	const leido = $derived(paso.dentro === 'en_orden' ? paso.objetos?.variables.self : undefined);
	const debajo = (i: number, de: number): boolean =>
		i === de || (forma.madres[i] !== null && debajo(forma.madres[i]!, de));
	const nudos = $derived(
		datos.map(({ valor }, i): Nudo => {
			const sigue = !camino.length || camino.includes(i) || debajo(i, camino[0]!);
			return {
				id: i,
				texto: `${valor}`,
				x: (forma.orden.indexOf(i) + 0.5) / datos.length,
				piso: forma.pisos[i]!,
				estado:
					alElegir && `${valor}` === dicha
						? 'dicha'
						: i === (camino[0] ?? leido)
							? 'ahora'
							: camino.includes(i)
								? 'camino'
								: sigue
									? undefined
									: 'fuera'
			};
		})
	);
	const uniones = $derived(
		nudos.flatMap((a, i) => {
			const madre = forma.madres[i];
			if (madre == null) return [];
			return {
				de: nudos[madre]!,
				a,
				estado: camino.includes(i)
					? ('camino' as const)
					: a.estado === 'fuera'
						? ('fuera' as const)
						: undefined
			};
		})
	);
	const pisos = $derived(Math.max(0, ...forma.pisos) + 1);
	/** Para guardar el sitio desde el principio. */
	const total = $derived.by(() => {
		const todos = recorrido.pasos.at(-1)!.objetos?.todos ?? [];
		const hondo = (i: string | number): number => {
			const uno = todos[Number(i)];
			return typeof i === 'number' && uno
				? 1 + Math.max(hondo(uno.datos.menor!), hondo(uno.datos.mayor!))
				: 0;
		};
		return hondo(0);
	});
	const van = $derived(
		datos.length
			? recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 26).length + 1
			: 0
	);
	/** El que baja va al lado por el que va a seguir. */
	const lado = $derived(Math.sign(Number(v.valor) - Number(v['self.valor'])));
	const deja = $derived(nudos.filter(({ estado }) => estado === 'fuera').length);
</script>

<Llegadas
	{numeros}
	{van}
	entrando={!leyendo && van <= numeros.length}
	alCambiar={alCambiar && !alElegir
		? (otros) => alCambiar([`[${otros.join(', ')}]`], fin)
		: undefined}
/>
<div class="hueco">
	<Nudos
		{nudos}
		{uniones}
		pisos={Math.max(total, 1)}
		sitios={numeros.length}
		dice="Un árbol con {nudos.length} números en {pisos} pisos"
		alTocar={alElegir}
	>
		{#if camino.length}
			{const { x, piso } = $derived(nudos[camino[0]!]!)}
			<span
				class="baja"
				style:left="calc({x * 100}% + {lado} * 2.1rem)"
				style:top="calc({piso + 0.5} * var(--piso) - {lado ? 0 : 1.6}rem)"
			>
				{v.valor}
			</span>
		{/if}
	</Nudos>
	{#if leyendo}
		<div class="leida" style:width="min(100%, {numeros.length * 2.75}rem)">
			{#each forma.orden as i (i)}
				<span class={{ falta: !leidos.has(i) }}>{datos[i]!.valor}</span>
			{/each}
		</div>
	{/if}
</div>
<p>
	{#if alElegir}
		Toca el número del que se va a colgar.
	{:else if deja}
		{deja === 1 ? 'Hay uno' : `Hay ${deja}`} que ya no hace falta mirar.
	{:else if fin}
		{nudos.length}
		{nudos.length === 1 ? 'número' : 'números'} en {pisos}
		{pisos === 1 ? 'piso' : 'pisos'}.
	{/if}
</p>

<style>
	.hueco {
		margin-top: 1.25rem;
	}
	.baja {
		position: absolute;
		padding: 0.125rem 0.375rem;
		font: 500 0.8125rem var(--mono);
		color: var(--sobre-acento);
		background: var(--acento);
		border-radius: 4px;
		transform: translate(-50%, -50%);
		transition:
			left 0.4s var(--curva),
			top 0.4s var(--curva);
	}
	/* Cada número, justo debajo de su sitio en el árbol. */
	.leida {
		display: flex;
		margin-inline: auto;
		padding-top: 0.375rem;
		border-top: 1px dashed var(--tenue);
	}
	.leida span {
		flex: 1;
		text-align: center;
		font: 500 0.8125rem var(--mono);
		transition: color 0.3s;
	}
	.leida .falta {
		color: transparent;
	}
	p {
		min-height: 1.3125rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
