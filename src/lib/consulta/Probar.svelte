<script lang="ts">
	import Play from '@lucide/svelte/icons/play';
	import { onMount, untrack, type Snippet } from 'svelte';
	import type { Archivos } from '#lib/almacen.svelte.ts';
	import Salida from '#lib/componentes/Salida.svelte';
	import { aparte, probar } from '#lib/python/aparte.svelte.ts';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';

	/** El ejemplo, en un editor y ya ejecutado, para cambiarlo y ver qué pasa. */
	interface Props {
		codigo: string;
		archivos: Archivos;
		/** Lo que va detrás de «Ejecutar», con lo que haya escrito. */
		detras: Snippet<[codigo: string]>;
	}
	let { codigo, archivos, detras }: Props = $props();

	let escrito = $state(untrack(() => codigo));
	let resultado = $state.raw<Resultado>();
	const ocupado = $derived(resultado?.estado === 'ejecutando');

	async function ejecutar() {
		resultado = { estado: 'ejecutando', codigo: escrito };
		resultado = await probar(escrito, archivos);
	}
	onMount(() => {
		void ejecutar();
		// Si se queda dando vueltas, los demás ejemplos no podrían ejecutar nada.
		return () => {
			if (ocupado && aparte.estado === 'listo') aparte.reiniciar('Detenido.');
		};
	});
</script>

<div class="editor" style:min-height="{codigo.split('\n').length * 1.6 + 1.1}rem">
	{#await import('#lib/componentes/Editor.svelte') then { default: Editor }}
		<Editor
			codigo={escrito}
			etiqueta="Código del ejemplo"
			alCambiar={(nuevo) => (escrito = nuevo)}
			alEjecutar={() => void (ocupado || ejecutar())}
		/>
	{/await}
</div>
<div class="fila mandos">
	{#if ocupado && aparte.estado === 'listo'}
		<button type="button" onclick={() => aparte.reiniciar('Detenido.')}>Detener</button>
	{:else}
		<button type="button" class="principal" disabled={ocupado} onclick={ejecutar}>
			<Play class="lleno" />Ejecutar
		</button>
	{/if}
	{@render detras(escrito)}
</div>
<div class="responde"><Salida {resultado} python={aparte} de="del ejemplo" /></div>

<style>
	.mandos {
		padding: 0.5rem 1rem;
		border-top: 1px solid var(--linea);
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
