<script lang="ts">
	import type { LibreriaExplicada } from '#lib/server/consulta.ts';
	import { enlazar } from './enlaces.ts';
	import Ejemplo from './Ejemplo.svelte';
	import Plegado from './Plegado.svelte';
	import Titulo from './Titulo.svelte';

	let { libreria }: { libreria: LibreriaExplicada } = $props();
</script>

<Titulo><code>{libreria.nombre}</code></Titulo>
<p class="pesa">
	{libreria.pesa === 'viene con Python'
		? 'Viene con Python'
		: `Se descarga la primera vez que se usa: ${libreria.pesa}`}
</p>
<div class="lectura">
	{@html enlazar(libreria.texto)}

	{#if libreria.cuando}
		<h2>Cuándo usarla</h2>
		{@html enlazar(libreria.cuando)}
	{/if}

	<h2 id="para-empezar">Para empezar</h2>
	<Ejemplo ejemplo={libreria.primero} />

	{#each libreria.apartados as { titulo, ejemplos } (titulo)}
		<h2>{titulo}</h2>
		<div class="pieza filas">
			{#each ejemplos as uno (uno.id)}
				<Plegado ejemplo={uno} funcion={titulo === 'Lo principal'} />
			{/each}
		</div>
	{/each}

	{#if libreria.dentro}
		<h2 id="por-dentro">Por dentro</h2>
		{@html enlazar(libreria.dentro.texto)}
		<Ejemplo ejemplo={libreria.dentro} />
	{/if}

	{#if libreria.ademas}
		<h2>Además</h2>
		{@html enlazar(libreria.ademas)}
	{/if}
	<p>
		<a href={libreria.documentacion} rel="external">Documentación de {libreria.nombre}</a>
	</p>
</div>

<style>
	.pesa {
		margin: 0.5rem 0 0;
		color: var(--gris);
	}
	h2 {
		margin: 2rem 0 0.75rem;
	}
	.lectura :global(p) {
		margin: 1rem 0 0;
	}
	.lectura :global(ul) {
		margin: 0;
		padding-left: 1.1rem;
	}
	.lectura :global(li) {
		margin: 0.35rem 0;
	}
</style>
