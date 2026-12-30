<script lang="ts">
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso, type Resultado } from '#lib/python/cuaderno.svelte.ts';
	import { explicarBloque } from '#lib/python/errores.ts';
	import Matriz from './Matriz.svelte';

	interface Props {
		resultado: Resultado | undefined;
		/** De quién es: «del bloque 2» o «de dados.py». */
		de: string;
		/** Lo que se dice cuando termina bien y sin imprimir nada. */
		nada?: string;
	}
	let { resultado, de, nada = '' }: Props = $props();

	const cuaderno = $derived(enCurso());
	const TOPE = 1500;
	let entera = $state(false);
	$effect(() => {
		if (resultado?.estado === 'ejecutando') entera = false;
	});

	const error = $derived(
		resultado?.error ? explicarBloque(resultado.error, resultado.numero ?? null) : null
	);
	const larga = $derived(
		[resultado?.salida, resultado?.valor].some((texto) => (texto?.length ?? 0) > TOPE)
	);
	const cortar = (texto: string) => (entera ? texto : texto.slice(0, TOPE));
	const escritos = $derived(
		Object.entries(resultado?.archivos ?? {}).flatMap(([n, contenido]) =>
			contenido === null ? [] : [n]
		)
	);
</script>

<div class="salida" aria-live="polite">
	{#if resultado?.estado === 'ejecutando'}
		<p class="nota">
			{cuaderno.python.estado === 'cargando'
				? 'Preparando Python…'
				: cuaderno.python.aviso || 'Ejecutando…'}
		</p>
	{:else if resultado?.estado === 'espera'}
		<p class="nota">En espera</p>
	{:else if resultado?.estado === 'detenido'}
		<p class="nota">Detenido</p>
	{:else if resultado?.fallo}
		<p class="aviso">{resultado.fallo}</p>
	{:else if resultado}
		{#if resultado.salida}<pre>{cortar(resultado.salida)}</pre>{/if}
		{#each resultado.graficas as grafica, i (i)}
			<img src="data:image/png;base64,{grafica}" alt="Gráfica {i + 1} {de}" />
		{/each}
		{#if error}
			<p class="aviso">{error.explicacion}</p>
			<pre class="original">{error.original}</pre>
			{#if error.falta}
				<button type="button" onclick={() => mesa.pedirLibreria(error.falta)}>
					Buscar {error.falta} en las librerías
				</button>
			{:else if error.tema}
				<button type="button" onclick={() => mesa.buscar(error.tema)}>Ver la ayuda</button>
			{/if}
		{:else if resultado.valor}
			<pre class="valor">{cortar(resultado.valor)}</pre>
			{#if resultado.forma === 'matriz' && !larga}<Matriz texto={resultado.valor} />{/if}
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
	{/if}
</div>

<style>
	img {
		display: block;
		max-width: 100%;
		margin: 0.75rem 0;
		border-radius: 5px;
	}
	.salida p {
		margin: 0.75rem 0 0;
	}
	pre {
		margin: 0.75rem 0 0;
		font: 0.9375rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.valor {
		font-weight: 500;
		color: var(--acento);
	}
	.original {
		margin-top: 0.25rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.salida > :global(.rueda) {
		margin-top: 0.75rem;
	}
	button {
		margin-top: 0.75rem;
	}
</style>
