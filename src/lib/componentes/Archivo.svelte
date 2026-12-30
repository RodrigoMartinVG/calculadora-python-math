<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { esCodigo, modulo } from '#lib/archivos.ts';
	import { mesa, usar } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Salida from './Salida.svelte';

	let { nombre }: { nombre: string } = $props();

	const cuaderno = $derived(enCurso());
	const contenido = $derived(almacen.archivos[nombre] ?? '');
	const codigo = $derived(esCodigo(nombre));
	/** La línea que lo usa desde un bloque. */
	const uso = $derived.by(() => {
		if (!codigo) return `open("${nombre}").read()`;
		const nombres = [...contenido.matchAll(/^(?:def|class)\s+([\p{L}\p{N}_]+)/gmu)].map(
			(m) => m[1]
		);
		return nombres.length
			? `from ${modulo(nombre)} import ${nombres.join(', ')}`
			: `import ${modulo(nombre)}`;
	});
</script>

<section aria-label="Archivo {nombre}">
	<div class="editor" style:min-height="{Math.max(8, contenido.split('\n').length) * 1.6 + 1.1}rem">
		{#await Promise.all( [import('./Editor.svelte'), import('#lib/completar.ts')] ) then [{ default: Editor }, { completar }]}
			<Editor
				codigo={contenido}
				etiqueta="Contenido de {nombre}"
				plano={!codigo}
				alCambiar={(nuevo) => almacen.guardarArchivo(nombre, nuevo)}
				alEjecutar={codigo ? () => cuaderno.ejecutarArchivo(nombre) : undefined}
				alEntrar={(escribir) => (mesa.escribir = escribir)}
				alMover={(palabra) => (mesa.palabra = codigo ? palabra : '')}
				completar={codigo ? completar : undefined}
			/>
		{/await}
	</div>

	<Salida
		resultado={cuaderno.resultados[nombre]}
		de="de {nombre}"
		nada="Se ejecutó sin imprimir nada. En un archivo, para ver un valor hace falta print."
	/>

	<div class="uso">
		<p class="nota">{codigo ? 'Desde el cuaderno se usa así:' : 'Desde el cuaderno se lee así:'}</p>
		<div class="fila">
			<code>{uso}</code>
			<button type="button" onclick={() => usar(uso)}>Añadir al cuaderno</button>
		</div>
	</div>
</section>

<style>
	.editor {
		margin-bottom: 1rem;
	}
	.editor :global(.cm-editor) {
		min-height: 14rem;
		border-color: var(--linea);
		border-radius: 8px;
	}
	.editor :global(.cm-editor.cm-focused) {
		border-color: var(--acento);
		outline: 0;
	}
	.uso {
		margin-top: 2rem;
	}
	.uso .fila {
		margin-top: 0.5rem;
		gap: 1rem;
	}
	.uso code {
		overflow-wrap: anywhere;
	}
</style>
