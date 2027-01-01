<script lang="ts">
	import { resolve } from '$app/paths';
	import Libreria from '#lib/consulta/Libreria.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.libreria.nombre} · Consulta</title></svelte:head>

<p class="etapa"><a href={resolve('/consulta')}>Consulta</a> · Librería</p>
{#key data.libreria.nombre}<Libreria libreria={data.libreria} />{/key}
