<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { conDatos, type Predecir, type Repasable } from '#lib/fichas.ts';
	import Codigo from './Codigo.svelte';
	import Prediccion from './Prediccion.svelte';

	let { fichas }: { fichas: Repasable[] } = $props();

	const CUANTAS = 3;
	interface Pregunta {
		ficha: Repasable;
		bloque: Predecir;
	}
	/** Las que se están contestando. No cambian hasta pedir otras. */
	let tanda = $state.raw<Pregunta[]>([]);
	/** Cuántas veces se han pedido: las preguntas nuevas empiezan en blanco. */
	let vez = $state(0);
	let contestadas = $state<Record<string, boolean>>({});

	const { orden, tocan } = $derived(almacen.porRepasar(fichas));
	const acabada = $derived(tanda.every(({ ficha }) => ficha.id in contestadas));

	function pedir(cuantas: number) {
		tanda = orden.slice(0, cuantas).map(({ ficha }) => ({
			ficha,
			bloque: conDatos(ficha, almacen.avance(ficha.id).repaso?.veces ?? 0)
		}));
		contestadas = {};
		vez++;
	}
	function contestar(id: string, acierto: boolean) {
		if (id in contestadas) return;
		contestadas[id] = acierto;
		almacen.repasar(id, acierto);
	}

	onMount(() => {
		almacen.abrir();
		pedir(Math.min(CUANTAS, tocan));
	});

	/** «mañana» o «el sábado, 3 de enero». */
	function cuando(fecha: string) {
		const dia = new Date(`${fecha}T12:00`);
		const faltan = Math.round((dia.getTime() - new Date().setHours(12, 0, 0, 0)) / 86_400_000);
		if (faltan <= 0) return 'hoy';
		if (faltan === 1) return 'mañana';
		return `el ${dia.toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}`;
	}
</script>

{#key vez}
	{#each tanda as { ficha: { id, titulo, fuente, lineas }, bloque }, i (id)}
		<section aria-labelledby="repaso-{i}">
			<h2 id="repaso-{i}">{titulo}</h2>
			<Prediccion {bloque} {fuente} alContestar={(acierto) => contestar(id, acierto)} />
			<div class="pie">
				<details>
					<summary>Ver el código</summary>
					<Codigo {lineas} />
					<p>
						<a href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}>
							Abrir la ficha
						</a>
					</p>
				</details>
				{#if id in contestadas}
					<p class="vuelve">
						{#if contestadas[id]}<Check />{/if}Vuelve {cuando(almacen.tocaRepasar(id)!)}
					</p>
				{/if}
			</div>
		</section>
	{/each}
{/key}

{#if almacen.abierto && acabada}
	<div class="fin" aria-live="polite">
		{#if !orden.length}
			<p>
				Todavía no hay nada que repasar. Aquí saldrán preguntas de las fichas que leas, a los tres
				días de terminarlas.
			</p>
		{:else if tocan}
			<p>
				{tocan === 1 ? 'Queda una pregunta' : `Quedan ${tocan} preguntas`} para hoy. Puedes seguir o dejarlo
				aquí.
			</p>
			<button type="button" class="principal" onclick={() => pedir(Math.min(CUANTAS, tocan))}>
				Seguir repasando
			</button>
		{:else}
			<p>
				{tanda.length ? 'Terminado por hoy.' : 'Hoy no toca nada.'} La siguiente, de
				<b>{orden[0]!.ficha.titulo}</b>, es {cuando(orden[0]!.toca)}.
			</p>
			{#if !tanda.length}
				<button type="button" onclick={() => pedir(CUANTAS)}>Repasar igualmente</button>
			{/if}
		{/if}
	</div>
{/if}

<style>
	section {
		margin-top: 2.5rem;
	}
	h2 {
		margin: 0;
		font-size: 1.125rem;
	}
	section > :global(.pieza) {
		margin-top: 0.75rem;
	}
	.pie {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		align-items: baseline;
		justify-content: space-between;
	}
	details {
		flex: 1 1 14rem;
		min-width: 0;
		margin-top: 0.75rem;
	}
	summary {
		color: var(--gris);
	}
	.vuelve {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		margin: 0.75rem 0 0;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	.vuelve :global(.lucide-icon) {
		width: 1rem;
		height: 1rem;
		color: var(--bien);
	}
	.fin {
		margin-top: 2.5rem;
	}
</style>
