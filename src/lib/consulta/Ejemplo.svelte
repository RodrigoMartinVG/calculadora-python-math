<script lang="ts">
	import FileText from '@lucide/svelte/icons/file-text';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import Play from '@lucide/svelte/icons/play';
	import Plus from '@lucide/svelte/icons/plus';
	import { asset } from '$app/paths';
	import { page } from '$app/state';
	import { usar } from '#lib/laboratorio.svelte.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import type { Muestra } from '#lib/fichas.ts';
	import Probar from './Probar.svelte';

	/** Un código y lo que da. En su página se puede probar; en el laboratorio, pasa al cuaderno. */
	interface Props {
		ejemplo: Muestra;
		/** Dentro de otra pieza, sin su borde. */
		suelto?: boolean;
	}
	let { ejemplo, suelto = false }: Props = $props();

	const enMesa = $derived(page.route.id === '/laboratorio');
	const archivos = $derived(Object.entries(ejemplo.archivos));
	let probando = $state(false);

	const imagen = (archivo: string) => asset(`graficas/${archivo}` as Parameters<typeof asset>[0]);
</script>

{#snippet llevar(codigo: string)}
	<button
		type="button"
		class="discreto"
		onclick={() => llevarAlLaboratorio(codigo, ejemplo.archivos)}
	>
		<FlaskConical />Llevar al laboratorio
	</button>
{/snippet}

<div class={{ pieza: !suelto, suelto }}>
	{#each archivos as [nombre, contenido] (nombre)}
		<p class="cabecera"><FileText /><span>Con este archivo, <code>{nombre}</code>:</span></p>
		<pre class="archivo">{contenido}</pre>
	{/each}
	{#if probando}
		<Probar codigo={ejemplo.codigo} archivos={ejemplo.archivos} detras={llevar} />
	{:else}
		<!-- prettier-ignore -->
		<pre>{#each ejemplo.lineas as linea, i (i)}{@html linea + '\n'}{/each}</pre>
		{#if ejemplo.salida || ejemplo.graficas.length}
			<div class="responde">
				{#if ejemplo.salida}
					<p class="oculto">Da:</p>
					<pre class="da">{ejemplo.salida}</pre>
				{/if}
				{#each ejemplo.graficas as { archivo, describe } (archivo)}
					<img class="solo-claro" src={imagen(archivo)} alt={describe} loading="lazy" />
					<img
						class="solo-oscuro"
						src={imagen(archivo.replace('.png', '-oscuro.png'))}
						alt={describe}
						loading="lazy"
					/>
				{/each}
			</div>
		{/if}
		<div class="fila mandos">
			{#if enMesa}
				<button type="button" onclick={() => usar(ejemplo.codigo, ejemplo.archivos)}>
					<Plus />Añadir al cuaderno
				</button>
			{:else}
				<button type="button" onclick={() => (probando = true)}><Play />Probarlo aquí</button>
				{@render llevar(ejemplo.codigo)}
			{/if}
		</div>
	{/if}
</div>

<style>
	.pieza {
		margin: 0.75rem 0;
	}
	.suelto {
		border-top: 1px solid var(--linea);
	}
	pre {
		margin: 0;
		padding: 0.75rem 1rem;
		font: 0.875rem/1.7 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.archivo {
		border-bottom: 1px solid var(--linea);
	}
	.responde {
		border-radius: 0;
	}
	.da {
		padding: 0;
	}
	img {
		width: 100%;
		max-width: 26rem;
	}
	.da ~ img {
		margin-top: 0.75rem;
	}
	.mandos {
		padding: 0.5rem 1rem;
		border-top: 1px solid var(--linea);
	}
	button {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	.discreto {
		padding: 0 0.25rem;
	}
	@media (pointer: coarse) {
		button {
			min-height: 2.75rem;
		}
	}
</style>
