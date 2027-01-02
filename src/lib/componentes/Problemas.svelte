<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { enlazar } from '#lib/consulta/enlaces.ts';
	import type { Problema, Rompible } from '#lib/fichas.ts';
	import Reto from './Reto.svelte';
	import Romper from './Romper.svelte';

	interface Props {
		/** La ficha de la que son, o `mezclados-1`. */
		id: string;
		problemas: Problema[];
		/** Al final, una función con un fallo que hay que sacar a la luz. */
		romper?: Rompible | null;
		/** Si empiezan todos cerrados. */
		plegados?: boolean;
	}
	/** Con qué nombre se anota, junto a los de las funciones que se escriben. */
	const ROMPER = 'rómpelo';
	let { id, problemas, romper = null, plegados = false }: Props = $props();

	const resueltos = $derived(almacen.avance(id).problemas ?? []);
	let abiertos = $state<Record<string, boolean>>({});

	// Se empieza con el primero que falta a la vista.
	onMount(() => {
		almacen.abrir();
		if (plegados) return;
		const todos = [...problemas.map(({ funcion }) => funcion), ...(romper ? [ROMPER] : [])];
		const falta = todos.find((uno) => !resueltos.includes(uno));
		if (falta) abiertos[falta] = true;
	});
</script>

{#snippet cabecera(titulo: string, clase: string, resuelto: boolean)}
	<summary>
		<h2>{titulo}</h2>
		<span class={{ resuelto }}>
			{#if resuelto}<Check />Resuelto{:else}{clase}{/if}
		</span>
	</summary>
{/snippet}

{#each problemas as problema (problema.funcion)}
	{const resuelto = $derived(resueltos.includes(problema.funcion))}
	<details class="problema" bind:open={abiertos[problema.funcion]}>
		{@render cabecera(problema.titulo, problema.clase ?? '', resuelto)}
		{@html enlazar(problema.enunciado)}
		{#if abiertos[problema.funcion]}
			<Reto
				clave="{id}:{problema.funcion}"
				etiqueta="Tu código para {problema.funcion}"
				funcion={problema.funcion}
				inicio={problema.inicio}
				casos={problema.casos}
				pistas={problema.pistas}
				solucion={problema.solucion}
				oficial={problema.oficial}
				tuyo={problema.tuyo}
				{resuelto}
				alResolver={() => almacen.resolverProblema(id, problema.funcion)}
				conSolucion
			>
				{@html enlazar(problema.despues)}
			</Reto>
		{/if}
	</details>
{/each}
{#if romper}
	{const resuelto = $derived(resueltos.includes(ROMPER))}
	<details class="problema" bind:open={abiertos[ROMPER]}>
		{@render cabecera(romper.titulo, 'Rómpelo', resuelto)}
		{@html enlazar(romper.enunciado)}
		{#if abiertos[ROMPER]}
			<Romper {romper} {resuelto} alRomper={() => almacen.resolverProblema(id, ROMPER)} />
		{/if}
	</details>
{/if}

<style>
	.problema {
		border-top: 1px solid var(--linea);
	}
	.problema:first-of-type {
		margin-top: 2rem;
	}
	.problema:last-of-type {
		margin-bottom: 2.5rem;
		border-bottom: 1px solid var(--linea);
	}
	.problema[open] {
		padding-bottom: 2.5rem;
	}
	.problema > summary {
		padding: 1rem 0.5rem;
	}
	.problema:not([open]) > summary:hover {
		background: var(--sutil);
	}
	h2 {
		display: inline;
		margin: 0;
		font-size: 1.125rem;
		letter-spacing: -0.01em;
	}
	span {
		display: inline-flex;
		gap: 0.35rem;
		align-items: center;
		margin-left: 0.75rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.resuelto {
		color: var(--bien);
	}
</style>
