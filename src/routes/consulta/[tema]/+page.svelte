<script lang="ts">
	import { resolve } from '$app/paths';
	import Tema from '#lib/consulta/Tema.svelte';

	let { data } = $props();
</script>

<svelte:head><title>{data.tema.titulo} · Consulta</title></svelte:head>

<p class="etapa"><a href={resolve('/consulta')}>Consulta</a></p>
<Tema tema={data.tema} />
