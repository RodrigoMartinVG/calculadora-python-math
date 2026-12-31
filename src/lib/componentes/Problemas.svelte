<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Problema } from '#lib/fichas.ts';
	import Reto from './Reto.svelte';

	interface Props {
		/** La ficha de la que son, o `mezclados-1`. */
		id: string;
		problemas: Problema[];
		/** Si empiezan todos cerrados. */
		plegados?: boolean;
	}
	let { id, problemas, plegados = false }: Props = $props();

	const resueltos = $derived(almacen.avance(id).problemas ?? []);
	let abiertos = $state<Record<string, boolean>>({});

	// Se empieza con el primero que falta a la vista.
	onMount(() => {
		almacen.abrir();
		if (plegados) return;
		const falta = problemas.find(({ funcion }) => !resueltos.includes(funcion));
		if (falta) abiertos[falta.funcion] = true;
	});
</script>

{#each problemas as problema (problema.funcion)}
	{const resuelto = $derived(resueltos.includes(problema.funcion))}
	<details class="problema" bind:open={abiertos[problema.funcion]}>
		<summary>
			<h2>{problema.titulo}</h2>
			<span class={{ resuelto }}>
				{#if resuelto}<Check />Resuelto{:else}{problema.clase ?? ''}{/if}
			</span>
		</summary>
		{@html problema.enunciado}
		{#if abiertos[problema.funcion]}
			<Reto
				clave="{id}:{problema.funcion}"
				etiqueta="Tu código para {problema.funcion}"
				inicio={problema.inicio}
				casos={problema.casos}
				pistas={problema.pistas}
				solucion={problema.solucion}
				{resuelto}
				alResolver={() => almacen.resolverProblema(id, problema.funcion)}
				conSolucion
			>
				{@html problema.despues}
			</Reto>
		{/if}
	</details>
{/each}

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
