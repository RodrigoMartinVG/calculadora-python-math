<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Pie from '#lib/componentes/Pie.svelte';
	import Problemas from '#lib/componentes/Problemas.svelte';
	import { python } from '#lib/python/python.svelte.ts';

	let { data } = $props();

	const etapa = $derived(resolve('/aprender/[etapa]', { etapa: `${data.etapa}` }));
	onMount(() => python.encender());
</script>

<svelte:head><title>{data.titulo} · {data.tituloEtapa}</title></svelte:head>

<p class="etapa">
	<a href={resolve('/aprender')}>Aprender</a> · <a href={etapa}>Etapa {data.etapa}</a>
</p>
<h1>{data.titulo}</h1>
<div class="lectura">
	{@html data.presentacion}
	{#key data.id}<Problemas id={data.id} problemas={data.problemas} />{/key}
</div>

<Pie><a href={etapa}>← Etapa {data.etapa}</a></Pie>
