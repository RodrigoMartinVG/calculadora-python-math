<script lang="ts">
	import { untrack } from 'svelte';
	import type { Archivos } from '#lib/almacen.svelte.ts';
	import Salida from '#lib/componentes/Salida.svelte';
	import { aparte, probar } from '#lib/python/aparte.svelte.ts';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';

	/** El ejemplo, en un editor y ya ejecutado, para cambiarlo y ver qué pasa. */
	let { codigo, archivos }: { codigo: string; archivos: Archivos } = $props();

	let escrito = $state(untrack(() => codigo));
	let resultado = $state.raw<Resultado>();
	const ocupado = $derived(resultado?.estado === 'ejecutando');

	async function ejecutar() {
		resultado = { estado: 'ejecutando', codigo: escrito };
		resultado = await probar(escrito, archivos);
	}
	$effect(() => untrack(() => void ejecutar()));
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
<div class="fila">
	{#if ocupado && aparte.estado === 'listo'}
		<button type="button" onclick={() => aparte.reiniciar('Detenido.')}>Detener</button>
	{:else}
		<button type="button" class="principal" disabled={ocupado} onclick={ejecutar}>Ejecutar</button>
	{/if}
</div>
<div class="salida"><Salida {resultado} python={aparte} de="del ejemplo" /></div>

<style>
	.editor {
		margin: 0.75rem 0;
	}
	.salida {
		margin-bottom: 1rem;
	}
</style>
