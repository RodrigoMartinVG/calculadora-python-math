<script lang="ts">
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso, type nuevoPython, type Resultado } from '#lib/python/cuaderno.svelte.ts';
	import { explicarBloque } from '#lib/python/errores.ts';
	import Formula from './Formula.svelte';
	import Grafica from './Grafica.svelte';
	import Matriz from './Matriz.svelte';
	import Segundos from './Segundos.svelte';
	import Tabla from './Tabla.svelte';

	interface Props {
		resultado: Resultado | undefined;
		/** De quién es: «del bloque 2» o «de dados.py». */
		de: string;
		/** Lo que se dice cuando termina bien y sin imprimir nada. */
		nada?: string;
		/** El Python que lo ejecuta, si no es el del cuaderno abierto. */
		python?: ReturnType<typeof nuevoPython>;
	}
	let { resultado, de, nada = '', python }: Props = $props();

	const suyo = $derived(python ?? enCurso().python);
	const vista = $derived(resultado?.vista);
	/** Encima de una tabla, el texto de Python solo hace falta para ver su principio. */
	const tope = $derived(vista && 'tabla' in vista ? 200 : 1500);
	let entera = $state(false);
	$effect(() => {
		if (resultado?.estado === 'ejecutando') entera = false;
	});

	const error = $derived(
		resultado?.error ? explicarBloque(resultado.error, resultado.numero ?? null, !python) : null
	);
	/** El texto de una tabla de pandas ya es un dibujo de la tabla: con ella delante, sobra. */
	const valor = $derived(resultado?.tipo === 'DataFrame' && vista ? '' : (resultado?.valor ?? ''));
	const larga = $derived((resultado?.salida?.length ?? 0) > 1500 || valor.length > tope);
	const cortar = (texto: string, hasta = 1500) =>
		entera || texto.length <= hasta ? texto : `${texto.slice(0, hasta)}…`;
	/** De lo que no ha terminado interesa lo último. */
	const acabar = (texto: string) => (texto.length > 1500 ? `…${texto.slice(-1500)}` : texto);
	const escritos = $derived(
		Object.entries(resultado?.archivos ?? {}).flatMap(([n, contenido]) =>
			contenido === null ? [] : [n]
		)
	);
</script>

<div class="salida" aria-live="polite">
	{#if resultado?.estado === 'ejecutando'}
		<p class="nota">
			{suyo.estado === 'cargando' ? 'Preparando Python…' : suyo.aviso || 'Ejecutando…'}
			{#if !python && enCurso().ahora}<Segundos desde={enCurso().ahora!.desde} />{/if}
		</p>
		<!-- Cambia sin parar: no se lee en voz alta. -->
		{#if suyo.impreso}<pre aria-hidden="true">{acabar(suyo.impreso)}</pre>{/if}
	{:else if resultado?.estado === 'espera'}
		<p class="nota">En espera</p>
	{:else if resultado?.estado === 'detenido'}
		{#if resultado.salida}<pre>{acabar(resultado.salida)}</pre>{/if}
		<p class="nota">Detenido</p>
	{:else if resultado?.fallo}
		{#if resultado.salida}<pre>{acabar(resultado.salida)}</pre>{/if}
		<p class="aviso">{resultado.fallo}</p>
	{:else if resultado}
		{#if resultado.salida}<pre>{cortar(resultado.salida)}</pre>{/if}
		{#each resultado.graficas as grafica, i (i)}
			<Grafica
				{...grafica}
				nombre="Gráfica {i + 1} {de}"
				pedirSvg={resultado.viejo ? null : (clave) => suyo.pedir('svg', clave)}
			/>
		{/each}
		{#if error}
			<p class="aviso">{error.explicacion}</p>
			<pre class="original">{error.original}</pre>
			{#if python}
				<!-- Fuera del laboratorio no hay a dónde ir. -->
			{:else if error.falta}
				<button type="button" onclick={() => mesa.pedirLibreria(error.falta)}>
					Traer {error.falta}
				</button>
			{:else}
				<button type="button" onclick={() => mesa.consultar(error.tema)}>Ver la ayuda</button>
			{/if}
		{:else if resultado.valor}
			{#if valor}<pre class="valor">{cortar(valor, tope)}</pre>{/if}
			{#if vista && 'formula' in vista}
				<Formula latex={vista.formula} />
			{:else if vista && 'matriz' in vista}
				<Matriz filas={vista.matriz} />
			{:else if vista && 'tabla' in vista}
				<Tabla {...vista.tabla} nombre={de} />
			{:else if resultado.forma === 'matriz' && !larga}
				<Matriz texto={resultado.valor} />
			{/if}
		{:else if nada && !resultado.salida && !resultado.graficas?.length}
			<p class="nota">{nada}</p>
		{/if}
		{#if larga}
			<button type="button" onclick={() => (entera = !entera)}>
				{entera ? 'Ver menos' : 'Ver la salida entera'}
			</button>
		{/if}
		{#if escritos.length}
			<p class="nota">
				Guardado: {#each escritos as nombre, i (nombre)}{i ? ', ' : ''}<code>{nombre}</code>{/each}
			</p>
		{/if}
		{#if resultado.sin_guardar?.length}
			<p class="aviso">
				Sin guardar: {resultado.sin_guardar.join(', ')}. Pasa de 1 MB o no es texto. Puedes usarlo
				hasta que se reinicie Python.
			</p>
		{/if}
		{#if resultado.atrasados?.length}
			<p class="aviso">
				{resultado.atrasados.join(' y ')}
				{resultado.atrasados.length > 1 ? 'han' : 'ha'} cambiado. Para usar lo nuevo, ejecuta otra vez
				su <code>import</code>.
			</p>
		{/if}
	{/if}
</div>

<style>
	.salida > :global(* + *) {
		margin-top: 0.6rem;
	}
	p {
		margin: 0;
	}
	pre {
		margin: 0;
		font: var(--codigo, 0.9375rem) / 1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.valor {
		font-weight: 500;
	}
	.original {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.salida > button {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	@media (pointer: coarse) {
		.salida > button {
			min-height: 2.75rem;
		}
	}
</style>
