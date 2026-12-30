<script lang="ts">
	import { resolve } from '$app/paths';
	import Algoritmo from '#lib/consulta/Algoritmo.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.algoritmo.nombre} · Consulta</title></svelte:head>

<p class="etapa"><a href={resolve('/consulta')}>Consulta</a> · Algoritmo</p>
{#key data.algoritmo.nombre}<Algoritmo algoritmo={data.algoritmo} />{/key}
