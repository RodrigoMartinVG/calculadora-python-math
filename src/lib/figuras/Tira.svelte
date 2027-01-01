<script lang="ts" module>
	import type { Casilla } from './Rejilla.svelte';

	export interface Valor extends Casilla {
		/** Quién es, para que su barra viaje con él cuando cambia de lugar. Si no está, su posición. */
		id?: number;
	}
	/** Un nombre debajo de la posición a la que apunta. */
	export interface Marca {
		nombre: string;
		lugar: number | null;
	}
</script>

<script lang="ts">
	import Rejilla, { type Elegir } from './Rejilla.svelte';

	/** Una lista de números en fila: su barra, su casilla, su posición y quién apunta a ella. */
	interface Props {
		nombre: string;
		valores: Valor[];
		marcas?: Marca[];
		/** Una altura con la que comparar las barras. */
		altura?: number | null;
		alElegir?: Elegir;
	}
	let { nombre, valores, marcas = [], altura = null, alElegir }: Props = $props();

	/** Con muchos números quedan solo las barras. */
	const caben = $derived(valores.length <= 16);
	const numeros = $derived(valores.map(({ texto }) => Number(texto)));
	const alto = $derived(Math.max(0, altura ?? 0, ...numeros));
	const bajo = $derived(Math.min(0, altura ?? 0, ...numeros));
	/** En qué parte del alto queda un número, contando desde arriba. */
	const sitio = $derived((n: number) => ((alto - n) / (alto - bajo || 1)) * 100);
	const barras = $derived(
		valores
			.map(({ id, estado, ahora, dicha }, lugar) => {
				const [n, cero] = [numeros[lugar]!, sitio(0)];
				const arriba = Math.min(sitio(n), cero);
				return {
					id: id ?? lugar,
					lugar,
					estado,
					ahora,
					dicha,
					arriba,
					alto: Math.abs(sitio(n) - cero)
				};
			})
			// Siempre en el mismo orden: así cada barra es la misma y se la ve moverse.
			.sort((a, b) => a.id - b.id)
	);
</script>

<div class="tira" style:--n={valores.length} style:--hueco={caben ? '4px' : '1px'}>
	<code>{nombre}</code>
	<div class="barras">
		{#each barras as { id, lugar, estado, ahora, arriba, alto } (id)}
			<i
				class={[estado, { ahora }]}
				style:--lugar={lugar}
				style:top="{arriba}%"
				style:height="{alto}%"
			></i>
		{/each}
		{#if altura !== null}<hr style:top="{sitio(altura)}%" />{/if}
	</div>
	{#if caben}
		<Rejilla casillas={valores} porFila={valores.length} filas={1} {alElegir} />
		<div class="posiciones" aria-hidden="true">
			{#each valores as _, i (i)}<span>{i}</span>{/each}
		</div>
	{/if}
	<div class="marcas" style:--pisos={marcas.length}>
		{#each marcas as { nombre, lugar }, piso (nombre)}
			{#if lugar !== null}
				<code style:--lugar={lugar} style:--piso={piso}>{nombre}</code>
			{/if}
		{/each}
	</div>
</div>

<style>
	.tira {
		--lado: min(2.75rem, calc(100cqw / var(--n) - var(--hueco)));
		--paso: calc(var(--lado) + var(--hueco));
		width: calc(var(--n) * var(--paso));
	}
	.tira :global(.casilla) {
		font-size: clamp(0.6875rem, calc(var(--lado) * 0.42), 0.875rem);
	}
	code {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.barras {
		position: relative;
		height: 7rem;
		margin: 0.75rem 0 6px;
	}
	i {
		position: absolute;
		left: calc(var(--lugar) * var(--paso));
		width: var(--lado);
		min-height: 1px;
		background: var(--tenue);
		border-radius: 2px;
		transition:
			left 0.4s var(--curva),
			background 0.3s;
	}
	.vacia,
	.pendiente {
		background: var(--linea);
	}
	.hallada {
		background: var(--texto);
	}
	.ahora,
	.resultado {
		background: var(--acento);
	}
	hr {
		position: absolute;
		inset-inline: 0;
		margin: 0;
		border: 0;
		border-top: 1.5px dashed var(--acento);
	}
	.posiciones {
		display: grid;
		grid-template-columns: repeat(var(--n), var(--lado));
		gap: 4px;
		margin-top: 0.35rem;
		font: 0.75rem var(--mono);
		text-align: center;
		color: var(--gris);
	}
	.marcas {
		position: relative;
		height: calc(var(--pisos) * 1.2rem);
	}
	.marcas code {
		position: absolute;
		top: calc(var(--piso) * 1.2rem);
		left: calc(var(--lugar) * var(--paso) + var(--lado) / 2);
		transform: translateX(-50%);
		font-weight: 500;
		color: var(--texto);
		transition: left 0.3s var(--curva);
	}
</style>
