<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Repasable } from '#lib/fichas.ts';
	import Codigo from './Codigo.svelte';
	import Prediccion from './Prediccion.svelte';

	let { fichas }: { fichas: Repasable[] } = $props();

	let elegidas = $state.raw<Repasable[]>([]);

	// Las tres que hace más tiempo que no se ven. Las que no se hicieron van al final.
	onMount(() => {
		almacen.abrir();
		const ultimaVez = ({ id }: Repasable) => {
			const { resuelta, repasada } = almacen.avance(id);
			return repasada ?? resuelta ?? '9999';
		};
		elegidas = fichas.toSorted((a, b) => ultimaVez(a).localeCompare(ultimaVez(b))).slice(0, 3);
	});
</script>

<section aria-labelledby="repaso">
	<h2 id="repaso">Repaso</h2>
	<p>
		Tres preguntas de etapas anteriores. Vuelve dentro de unas semanas: siempre salen las que hace
		más tiempo que no contestas.
	</p>
	{#each elegidas as { id, titulo, predecir, fuente, lineas } (id)}
		<Prediccion bloque={predecir} {fuente} alContestar={() => almacen.repasar(id)} />
		<details>
			<summary>Ver el código de <b>{titulo}</b></summary>
			<Codigo {lineas} />
			<p>
				<a href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}>
					Abrir la ficha
				</a>
			</p>
		</details>
	{/each}
</section>

<style>
	section {
		margin-top: 5rem;
	}
	h2 {
		margin: 0 0 0.75rem;
		font-size: 1.5rem;
	}
	details {
		margin-top: 1rem;
	}
	summary {
		cursor: pointer;
		color: var(--gris);
	}
</style>
