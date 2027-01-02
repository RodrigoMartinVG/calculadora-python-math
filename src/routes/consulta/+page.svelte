<script lang="ts">
	import Inicio from '#lib/consulta/Inicio.svelte';

	let { data } = $props();
	let busca = $state('');
</script>

<svelte:head>
	<title>Consulta · Algoritmos</title>
	<meta
		name="description"
		content="Cómo se hace en Python lo de cada día, y qué hace cada librería y cada algoritmo, con ejemplos que se ejecutan en el navegador."
	/>
</svelte:head>

<Inicio indice={data.indice} bind:busca />
