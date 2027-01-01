<script lang="ts">
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { esCodigo, modulo } from '#lib/archivos.ts';
	import Elegir from '#lib/crear/Elegir.svelte';
	import { leerCsv } from '#lib/csv.ts';
	import { mesa, usar } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import PasoAPaso from './PasoAPaso.svelte';
	import Salida from './Salida.svelte';
	import Tabla from './Tabla.svelte';

	interface Props {
		nombre: string;
		/** Los algoritmos de la librería, con su ficha. */
		funciones: { nombre: string; id: string }[];
	}
	let { nombre, funciones }: Props = $props();

	/** Si ya hay pasos que ver. Hasta entonces, el editor sigue debajo. */
	let grabado = $state(false);

	// Se venía de otra página, quizá más larga.
	onMount(() => scrollTo(0, 0));

	const cuaderno = $derived(enCurso());
	const contenido = $derived(almacen.archivos[nombre] ?? '');
	const codigo = $derived(esCodigo(nombre));
	const csv = $derived(nombre.endsWith('.csv') ? leerCsv(contenido) : null);
	const conTabla = $derived(!!csv && csv.filas.length > 0 && csv.columnas.length > 1);
	// svelte-ignore state_referenced_locally
	let como = $state<'tabla' | 'texto'>(conTabla ? 'tabla' : 'texto');
	const cuantos = (n: number, que: string) =>
		`${n.toLocaleString('es')} ${que}${n === 1 ? '' : 's'}`;
	const SEPARADOR: Record<string, string> = {
		',': 'comas',
		';': 'puntos y coma',
		'\t': 'tabuladores'
	};

	/** Las líneas que lo usan desde un bloque. */
	const uso = $derived.by(() => {
		if (csv) {
			const { separador, conNombres } = csv;
			const aparte = separador === ',' ? '' : `, delimiter=${JSON.stringify(separador)}`;
			const lector = conNombres ? 'DictReader' : 'reader';
			return `import csv\n\nwith open("${nombre}") as archivo:\n    filas = list(csv.${lector}(archivo${aparte}))\nfilas`;
		}
		if (nombre.endsWith('.json'))
			return `import json\n\nwith open("${nombre}") as archivo:\n    datos = json.load(archivo)\ndatos`;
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
	{#if conTabla && csv}
		<div class="fila vistas">
			<Elegir
				opciones={[
					{ id: 'tabla', texto: 'Tabla' },
					{ id: 'texto', texto: 'Texto' }
				]}
				bind:valor={como}
			/>
			<p class="nota">
				{cuantos(csv.filas.length, 'fila')} y {cuantos(csv.columnas.length, 'columna')}, separadas
				por {SEPARADOR[csv.separador]}
			</p>
		</div>
	{/if}
	{#if conTabla && csv && como === 'tabla'}
		<Tabla
			columnas={csv.columnas.slice(0, 50)}
			filas={csv.filas.slice(0, 200).map((fila) => fila.slice(0, 50))}
			indice={null}
			medida={[csv.filas.length, csv.columnas.length]}
			nombre="de {nombre}"
			entera
		/>
	{:else}
		{#if mesa.siguiendo?.que === 'archivo'}
			<PasoAPaso
				que={{ que: 'archivo', archivo: nombre }}
				codigo={contenido}
				titulo={nombre}
				{funciones}
				bind:grabado
				alCerrar={() => (mesa.siguiendo = null)}
			/>
		{/if}
		<div
			class="pieza editor"
			hidden={grabado && mesa.siguiendo?.que === 'archivo'}
			style:min-height="{Math.max(8, contenido.split('\n').length) * 1.6 + 1.1}rem"
		>
			{#await Promise.all( [import('./Editor.svelte'), import('#lib/completar/completar.ts')] ) then [{ default: Editor }, { enArchivo }]}
				<Editor
					codigo={contenido}
					etiqueta="Contenido de {nombre}"
					plano={!codigo}
					alCambiar={(nuevo) => almacen.guardarArchivo(nombre, nuevo)}
					alEjecutar={codigo ? () => cuaderno.ejecutarArchivo(nombre) : undefined}
					alEntrar={(escribir) => (mesa.escribir = escribir)}
					alMover={(palabra) => (mesa.palabra = codigo ? palabra : '')}
					completar={codigo ? enArchivo : undefined}
				/>
			{/await}
		</div>
	{/if}

	<Salida
		resultado={mesa.siguiendo ? undefined : cuaderno.resultados[nombre]}
		de="de {nombre}"
		nada="Se ejecutó sin imprimir nada. En un archivo, para ver un valor hace falta print."
	/>

	<div class="uso">
		<p class="nota">{codigo ? 'Desde el cuaderno se usa así:' : 'Desde el cuaderno se lee así:'}</p>
		<div class="fila">
			<!-- En un teléfono se desplaza, y con el teclado hay que poder entrar. -->
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<pre tabindex="0">{uso}</pre>
			<button type="button" onclick={() => usar(uso)}>Añadir al cuaderno</button>
		</div>
	</div>
</section>

<style>
	.editor[hidden] {
		display: none;
	}
	.editor {
		margin-bottom: 1rem;
	}
	.editor :global(.cm-editor) {
		min-height: 14rem;
	}
	.uso {
		margin-top: 2rem;
	}
	.uso .fila {
		align-items: end;
		margin-top: 0.5rem;
		gap: 1rem;
	}
	.uso pre {
		max-width: 100%;
		margin: 0;
		overflow: auto;
		font: 0.875rem/1.6 var(--mono);
	}
	.vistas {
		gap: 0.5rem 1rem;
		margin-bottom: 0.75rem;
	}
	.vistas .nota {
		margin: 0;
	}
</style>
