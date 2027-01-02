<script lang="ts">
	import Inicio from '#lib/consulta/Inicio.svelte';
	import type { Snapshot } from './$types';

	let { data } = $props();
	let busca = $state('');
	/** Al abrir un resultado y volver, sigue lo que se buscaba. */
	export const snapshot: Snapshot<string> = {
		capture: () => busca,
		restore: (antes) => (busca = antes)
	};
</script>

<svelte:head>
	<title>Consulta · Algoritmos</title>
	<meta
		name="description"
		content="Cómo se hace en Python lo de cada día, y qué hace cada librería y cada algoritmo, con ejemplos que se ejecutan en el navegador."
	/>
</svelte:head>

<Inicio indice={data.indice} bind:busca />
