<script lang="ts">
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Cierre from '#lib/componentes/Cierre.svelte';
	import FilaFicha from '#lib/componentes/FilaFicha.svelte';
	import Pie from '#lib/componentes/Pie.svelte';
	import { PASOS } from '#lib/fichas.ts';

	let { data } = $props();

	const etapa = $derived(data.etapa);
	const mezclados = $derived(data.mezclados);
	const mezcladosHechos = $derived(
		mezclados ? (almacen.avance(mezclados.id).problemas?.length ?? 0) : 0
	);
	/** Las que todavía no están escritas. */
	const faltan = $derived(
		etapa.temas.filter((tema) => !etapa.fichas.some(({ titulo }) => titulo === tema))
	);
	function estado(id: string, problemas: number) {
		const { paso, leida, resuelta, problemas: hechos = [] } = almacen.avance(id);
		if (!paso) return '';
		const titulo = PASOS.find((otro) => otro.id === paso)?.titulo;
		return [
			leida ? 'Leída' : `Vas por ${titulo}`,
			resuelta ? 'reto resuelto' : '',
			hechos.length ? `${hechos.length} de ${problemas} problemas` : ''
		]
			.filter(Boolean)
			.join(' · ');
	}
</script>

<svelte:head><title>{etapa.titulo} · Algoritmos</title></svelte:head>

<p class="etapa"><a href={resolve('/aprender')}>Aprender</a> · Etapa {etapa.numero}</p>
<h1>{etapa.titulo}</h1>
<p class="pregunta">{@html etapa.pregunta}</p>
{#if etapa.presentacion}<p class="lectura">{@html etapa.presentacion}</p>{/if}

<ol class="pieza filas">
	{#each etapa.fichas as { id, titulo, resumen, aprendes, funcion, problemas } (id)}
		<li>
			<FilaFicha
				{funcion}
				{titulo}
				{resumen}
				{aprendes}
				estado={estado(id, problemas)}
				href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: almacen.pasoDe(id) })}
			/>
		</li>
	{/each}
</ol>
{#if faltan.length}
	<p class="faltan lectura">En preparación: {faltan.join(', ')}.</p>
{/if}

{#if mezclados}
	<section class="lectura" aria-labelledby="mezclados">
		<h2 id="mezclados">{mezclados.titulo}</h2>
		{@html mezclados.presentacion}
		<div class="fila">
			<a class="boton" href={resolve('/aprender/[etapa]/mezclados', { etapa: `${etapa.numero}` })}>
				Ver los problemas
			</a>
			{#if mezcladosHechos}
				<span>{mezcladosHechos} de {mezclados.problemas.length} resueltos</span>
			{/if}
		</div>
	</section>
{/if}

{#if data.cierre}
	<div class="lectura"><Cierre cierre={data.cierre} /></div>
{/if}

{#if etapa.respuesta}
	<details class="lectura">
		<summary>Al terminar: {@html etapa.pregunta}</summary>
		<p>{@html etapa.respuesta}</p>
	</details>
{/if}

<Pie>
	{#if data.anterior}
		<a href={resolve('/aprender/[etapa]', { etapa: data.anterior.numero })}>
			← {data.anterior.titulo}
		</a>
	{:else}
		<a href={resolve('/aprender')}>← Todas las etapas</a>
	{/if}
	{#if data.siguiente}
		<a class="sigue" href={resolve('/aprender/[etapa]', { etapa: data.siguiente.numero })}>
			{data.siguiente.titulo} →
		</a>
	{:else}
		<a class="sigue" href={resolve('/aprender')}>Todas las etapas →</a>
	{/if}
</Pie>

<style>
	.pregunta {
		margin: 0.75rem 0 0;
		font-size: 1.25rem;
	}
	section span {
		margin-left: 0.5rem;
		color: var(--gris);
	}
	details {
		margin-top: 3rem;
	}
	summary {
		font-weight: 500;
	}
	ol {
		margin-top: 2rem;
	}
	.faltan {
		margin-top: 1rem;
		color: var(--gris);
	}
</style>
