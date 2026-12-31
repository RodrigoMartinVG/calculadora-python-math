<script lang="ts">
	import { resolve } from '$app/paths';
	import { onMount } from 'svelte';
	import Pie from '#lib/componentes/Pie.svelte';
	import Repaso from '#lib/componentes/Repaso.svelte';
	import { python } from '#lib/python/python.svelte.ts';

	let { data } = $props();

	onMount(() => python.encender());
</script>

<svelte:head><title>Repaso · Algoritmos</title></svelte:head>

<p class="etapa"><a href={resolve('/aprender')}>Aprender</a></p>
<h1>Repaso</h1>
<div class="lectura">
	<p>
		Preguntas de las fichas que ya leíste, con otros números cada vez. Intenta contestar antes de
		mirar el código: acordarse es lo que ayuda a no olvidarlo. Si aciertas a la primera, la pregunta
		tarda el doble en volver. Si no, vuelve al día siguiente.
	</p>
	<Repaso fichas={data.fichas} />
</div>

<Pie><a href={resolve('/aprender')}>← Todas las etapas</a></Pie>
