<script lang="ts">
	import Inicio from '#lib/consulta/Inicio.svelte';

	let { data } = $props();
	let busca = $state('');
</script>

<svelte:head><title>Consulta · Algoritmos</title></svelte:head>

<Inicio indice={data.indice} bind:busca />
