<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Seguir from '#lib/componentes/Seguir.svelte';

	let { data } = $props();

	const faltan = $derived(data.paginas.filter(({ id }) => !almacen.tour.hechas.includes(id)));
	/** Con muchas por hacer, la lista no ayuda: mejor ver todas. */
	const pocas = $derived(faltan.length <= 4);

	onMount(() => almacen.abrir());
</script>

<svelte:head><title>Hasta aquí · El tour de Python</title></svelte:head>

<p class="etapa"><a href={resolve('/tour')}>El tour de Python</a></p>
<h1>Hasta aquí</h1>
<p class="lectura">Con esto ya puedes {@html data.podras}.</p>
{#if almacen.abierto && faltan.length}
	<p class="nota lectura">
		{#if pocas}
			Sin hacer te {faltan.length === 1 ? 'queda' : 'quedan'}
			{#each faltan as { id, titulo }, i (id)}{i === 0
					? ''
					: i === faltan.length - 1
						? ' y '
						: ', '}<a href={resolve('/tour/[pagina]', { pagina: id })}>{titulo}</a>{/each}. No hace
			falta para seguir.
		{:else}
			Te quedan {faltan.length} <a href={resolve('/tour')}>páginas sin hacer</a>. No hace falta
			terminarlas para seguir.
		{/if}
	</p>
{/if}

<h2>¿Y ahora?</h2>
<p class="lectura">
	<strong>A Aprender,</strong> para usar todo esto en algo que merezca la pena. La primera ficha es un
	algoritmo de hace más de dos mil años. Cabe en seis líneas, y ya sabes leer las seis. Lo que no ha salido
	aquí, como las listas, se explica allí cuando hace falta.
</p>
<p class="lectura">
	<strong>O al laboratorio,</strong> para escribir programas tuyos. Allí también puedes ver un programa
	paso a paso: qué línea toca y cuánto vale cada variable.
</p>
<Seguir fichas={data.fichas} cierres={data.cierres}>
	<a class="boton" href={resolve('/laboratorio')}>Abrir el laboratorio</a>
</Seguir>

<style>
	.lectura {
		margin: 1rem 0 0;
	}
</style>
