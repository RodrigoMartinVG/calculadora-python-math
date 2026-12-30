<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { bajar, completarNombre, esCodigo, malNombre, modulo } from '#lib/archivos.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import Salida from './Salida.svelte';

	interface Props {
		nombre: string;
		alRenombrar: (nombre: string) => void;
		alBorrar: () => void;
		/** Añade una línea al cuaderno y lo abre. */
		alUsar: (codigo: string) => void;
	}
	let { nombre, alRenombrar, alBorrar, alUsar }: Props = $props();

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

	let renombrando = $state(false);
	let escrito = $state('');
	let fallo = $state('');

	function renombrar(evento: SubmitEvent) {
		evento.preventDefault();
		const nuevo = completarNombre(escrito);
		if (nuevo !== nombre) {
			fallo = malNombre(nuevo, almacen.archivos);
			if (fallo) return;
			cuaderno.olvidar(nombre);
			almacen.renombrarArchivo(nombre, nuevo);
			alRenombrar(nuevo);
		}
		renombrando = false;
	}
</script>

<section aria-label="Archivo {nombre}">
	{#if renombrando}
		<form class="fila" onsubmit={renombrar}>
			<input
				aria-label="Nombre nuevo"
				bind:value={escrito}
				spellcheck="false"
				autocapitalize="off"
			/>
			<button type="submit" class="principal">Cambiar</button>
			<button type="button" class="discreto" onclick={() => (renombrando = false)}>Cancelar</button>
		</form>
		{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
	{:else}
		<div class="fila">
			{#if codigo}
				<button
					type="button"
					class="principal"
					disabled={cuaderno.ocupado}
					onclick={() => cuaderno.ejecutarArchivo(nombre)}
				>
					Ejecutar
				</button>
				{#if cuaderno.ocupado}
					<button type="button" onclick={() => cuaderno.detener()}>Detener</button>
				{/if}
			{/if}
			<button
				type="button"
				class="discreto"
				onclick={() => ((escrito = nombre), (fallo = ''), (renombrando = true))}
			>
				Cambiar el nombre
			</button>
			<button type="button" class="discreto" onclick={() => bajar(nombre, contenido)}>Bajar</button>
			<button type="button" class="discreto" onclick={alBorrar}>Borrar</button>
		</div>
	{/if}

	<div class="editor" style:min-height="{Math.max(8, contenido.split('\n').length) * 1.6 + 1.1}rem">
		{#await Promise.all( [import('./Editor.svelte'), import('#lib/completar.ts')] ) then [{ default: Editor }, { completar }]}
			<Editor
				codigo={contenido}
				etiqueta="Contenido de {nombre}"
				plano={!codigo}
				alCambiar={(nuevo) => almacen.guardarArchivo(nombre, nuevo)}
				alEjecutar={codigo ? () => cuaderno.ejecutarArchivo(nombre) : undefined}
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
			<button type="button" onclick={() => alUsar(uso)}>Añadir al cuaderno</button>
		</div>
	</div>
</section>

<style>
	.editor {
		margin: 1rem 0;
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
