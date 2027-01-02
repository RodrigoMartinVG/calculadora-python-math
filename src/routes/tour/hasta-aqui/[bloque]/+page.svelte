<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Codigo from '#lib/componentes/Codigo.svelte';
	import Seguir from '#lib/componentes/Seguir.svelte';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import Archivos from '#lib/tour/Archivos.svelte';

	let { data } = $props();

	const faltan = $derived(data.paginas.filter(({ id }) => !almacen.tour.hechas.includes(id)));
	/** Con muchas por hacer, la lista no ayuda: mejor ver todas. */
	const pocas = $derived(faltan.length <= 4);

	onMount(() => almacen.abrir());
</script>

<svelte:head><title>Hasta aquí: {data.titulo} · El tour de Python</title></svelte:head>

<p class="etapa"><a href={resolve('/tour')}>El tour de Python</a> · {data.titulo}</p>
<h1>Hasta aquí</h1>
<p class="lectura">Con esto ya puedes {@html data.podras}.</p>
{#if almacen.abierto && faltan.length}
	<p class="nota lectura">
		{#if pocas}
			Sin hacer te {faltan.length === 1 ? 'queda' : 'quedan'}
			{#each faltan as { id, titulo }, i (id)}{i === 0
					? ''
					: i === faltan.length - 1
						? ' y '
						: ', '}<a href={resolve('/tour/[pagina]', { pagina: id })}>{titulo}</a>{/each}. No hace
			falta para seguir.
		{:else}
			Te quedan {faltan.length} <a href={resolve('/tour')}>páginas sin hacer</a>. No hace falta
			terminarlas para seguir.
		{/if}
	</p>
{/if}

{#if data.euclides}
	<h2>Ya sabes leer esto</h2>
	<p class="lectura">
		Es el algoritmo de Euclides, de hace más de dos mil años. Dice cuál es el número más grande que
		divide a otros dos. Son seis líneas, y has visto todo lo que llevan.
	</p>
	<div class="euclides"><Codigo lineas={data.euclides} /></div>
	<p class="lectura">
		Por qué funciona se ve en la primera ficha de Aprender. Lo que no ha salido aquí, como las
		listas, se explica allí cuando hace falta.
	</p>
	<Seguir fichas={data.fichas} cierres={data.cierres} />
{/if}

{#if data.suyo && (!data.puerta || data.puerta === 'laboratorio')}
	{#if data.puerta}
		<h2>Ahora, con un archivo tuyo</h2>
		<p class="lectura">
			Este es el programa del bloque. Llévalo al laboratorio, que es donde se trabaja con lo tuyo:
			se guarda lo que escribes, y puedes abrir archivos de tu ordenador. Cambia allí el nombre del
			archivo y lo que se hace con cada línea.
		</p>
	{:else}
		<h2>El programa, entero</h2>
		<p class="lectura">
			{data.programa[0]!.toUpperCase() + data.programa.slice(1)}. Ya has visto todo lo que lleva, y
			en el laboratorio puedes cambiarlo.
		</p>
	{/if}
	<div class="programa pieza">
		{#if Object.keys(data.suyo.archivos).length}<Archivos archivos={data.suyo.archivos} />{/if}
		<Codigo lineas={data.suyo.lineas} suelto />
		<pre class="responde">{data.suyo.salida}</pre>
	</div>
	<button
		type="button"
		class={{ principal: data.puerta }}
		disabled={!almacen.abierto}
		onclick={() => data.suyo && llevarAlLaboratorio(data.suyo.codigo, data.suyo.archivos)}
	>
		<FlaskConical />Llevar al laboratorio
	</button>
{/if}

{#if data.usos.length}
	<h2>Dónde se usa esto de verdad</h2>
	<p class="lectura">
		Ya tienes las piezas del lenguaje. En Aprender hay {data.fichas.length} algoritmos que las usan, y
		estos son los que más se parecen a lo último que has visto.
	</p>
	<ul class="pieza filas">
		{#each data.usos as { id, titulo, etapa, para } (id)}
			<li>
				<a href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}>
					<strong>{titulo}</strong><span>{para}</span><small>Etapa {etapa}</small>
				</a>
			</li>
		{/each}
	</ul>
	<Seguir fichas={data.fichas} cierres={data.cierres} />
{/if}

{#if data.siguiente}
	{const { titulo, pregunta, programa, acabado, pagina } = $derived(data.siguiente)}
	<h2>{data.puerta ? 'O sigue con el tour' : 'Lo siguiente'}</h2>
	<section class={['pieza', { entera: !acabado }]} aria-label={titulo}>
		<div class="cuenta">
			<h3>{titulo}</h3>
			<p>{pregunta}</p>
			<p>
				{#if programa}Vas a hacer un programa que {programa}.
				{:else}Son páginas que van cada una por su cuenta, para cuando te hagan falta.{/if}
			</p>
			<a
				class={['boton', { principal: !data.puerta }]}
				href={resolve('/tour/[pagina]', { pagina })}
			>
				<span>Seguir con <b>{titulo}</b></span><ArrowRight />
			</a>
		</div>
		{#if acabado}
			<div class="acabado">
				<Codigo lineas={acabado.lineas} suelto />
				<pre class="responde">{acabado.salida}</pre>
			</div>
		{/if}
	</section>
{/if}
{#if !data.siguiente}
	<h2>Y ahora</h2>
	<p class="lectura">
		El tour acaba aquí. Lo demás se aprende usándolo: en Aprender, con los algoritmos, o en
		<a href={resolve('/laboratorio')}>el laboratorio</a>, con programas tuyos.
	</p>
	<div class="euclides"><Seguir fichas={data.fichas} cierres={data.cierres} /></div>
{:else if !data.puerta}
	<p class="nota lectura">
		¿Prefieres parar aquí? Lo que ya sabes lo puedes usar en
		<a href={resolve('/laboratorio')}>el laboratorio</a>, con programas tuyos.
	</p>
{/if}

<style>
	.lectura {
		margin: 1rem 0 0;
	}
	.euclides,
	.programa {
		max-width: 30rem;
		margin-top: 1rem;
	}
	.programa {
		max-width: 42rem;
		margin-bottom: 1.25rem;
		overflow: clip;
	}
	.filas {
		margin: 1rem 0 1.25rem;
	}
	.filas a {
		display: grid;
		grid-template-columns: 15rem 1fr auto;
		gap: 0 1rem;
		padding: 0.75rem 1.25rem;
		text-decoration: none;
	}
	.filas span,
	.filas small {
		color: var(--gris);
	}
	section {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr);
		margin-top: 1rem;
		overflow: clip;
	}
	.entera {
		grid-template-columns: minmax(0, 1fr);
	}
	.cuenta {
		padding: 1.25rem 1.5rem 1.5rem;
	}
	h3 {
		margin: 0;
		font-size: 1.125rem;
	}
	.cuenta p {
		margin: 0.5rem 0 0;
	}
	.cuenta .boton {
		margin-top: 1.25rem;
	}
	.acabado {
		border-left: 1px solid var(--linea);
	}
	pre {
		margin: 0;
		font: 0.875rem/1.6 var(--mono);
	}
	@media (max-width: 48rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.filas a {
			grid-template-columns: 1fr auto;
		}
		.filas span {
			grid-row: 2;
			grid-column: 1 / -1;
		}
		.acabado {
			border-top: 1px solid var(--linea);
			border-left: 0;
		}
	}
</style>
