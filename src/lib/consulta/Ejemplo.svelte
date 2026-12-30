<script lang="ts">
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { usar } from '#lib/laboratorio.svelte.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import type { Ejemplo } from '#lib/server/consulta.ts';
	import Probar from './Probar.svelte';

	/** Un código y lo que da. En su página se puede probar; en el laboratorio, pasa al cuaderno. */
	let { ejemplo }: { ejemplo: Ejemplo } = $props();

	const enMesa = $derived(page.route.id === '/laboratorio');
	const archivos = $derived(Object.entries(ejemplo.archivos));
	let probando = $state(false);
</script>

{#each archivos as [nombre, contenido] (nombre)}
	<p class="archivo">Con este archivo, <code>{nombre}</code>:</p>
	<pre>{contenido}</pre>
{/each}
{#if probando}
	<Probar codigo={ejemplo.codigo} archivos={ejemplo.archivos} />
{:else}
	<!-- prettier-ignore -->
	<pre>{#each ejemplo.lineas as linea, i (i)}{@html linea + '\n'}{/each}</pre>
	{#if ejemplo.salida}
		<p class="oculto">Da:</p>
		<pre class="da">{ejemplo.salida}</pre>
	{/if}
	{#each ejemplo.graficas as { archivo, describe } (archivo)}
		<img
			src={asset(`graficas/${archivo}` as Parameters<typeof asset>[0])}
			alt={describe}
			loading="lazy"
		/>
	{/each}
{/if}
<div class="fila">
	{#if enMesa}
		<button type="button" onclick={() => usar(ejemplo.codigo, ejemplo.archivos)}>
			Añadir al cuaderno
		</button>
	{:else}
		{#if !probando}
			<button type="button" onclick={() => (probando = true)}>Probarlo aquí</button>
		{/if}
		<button
			type="button"
			class="discreto"
			onclick={() => llevarAlLaboratorio(ejemplo.codigo, ejemplo.archivos)}
		>
			Llevar al laboratorio
		</button>
	{/if}
</div>

<style>
	pre {
		margin: 0.75rem 0;
		font: 0.875rem/1.7 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.da {
		padding-left: 0.75rem;
		color: var(--acento);
		border-left: 2px solid var(--linea);
	}
	.archivo {
		margin: 0.75rem 0 -0.25rem;
		color: var(--gris);
	}
	img {
		display: block;
		width: 100%;
		max-width: 26rem;
		margin: 0.75rem 0;
		border-radius: 5px;
	}
	button {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	@media (pointer: coarse) {
		button {
			min-height: 2.75rem;
		}
	}
</style>
