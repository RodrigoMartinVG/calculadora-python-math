<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { PASOS, type CierreBreve, type FichaBreve } from '#lib/fichas.ts';

	interface Props {
		fichas: FichaBreve[];
		cierres: CierreBreve[];
		/** Con lo primero que falta, si no es lo mismo, y el repaso, aunque hoy no toque nada. */
		entero?: boolean;
		/** Otro botón, detrás de los suyos. */
		children?: Snippet;
	}
	let { fichas, cierres, entero = false, children }: Props = $props();

	const sigue = $derived(almacen.siguiente(fichas, cierres));
	const falta = $derived(entero ? almacen.falta(fichas) : undefined);
	const { orden, tocan } = $derived(almacen.porRepasar(fichas));
	/** Al final de la ruta, la primera ficha a la que le quedan problemas. */
	const conProblemas = $derived(
		fichas.find(({ id, problemas }) => (almacen.avance(id).problemas?.length ?? 0) < problemas)
	);
	const nombreDe = (paso: string) => PASOS.find(({ id }) => id === paso)?.titulo;
</script>

<div class="seguir">
	{#if sigue && 'id' in sigue}
		{const empezada = $derived(almacen.avance(sigue.id).paso)}
		{const paso = $derived(almacen.pasoDe(sigue.id))}
		<a class="boton principal" href={resolve('/fichas/[ficha]/[paso]', { ficha: sigue.id, paso })}>
			<span>
				{#if empezada}
					Seguir con <b>{sigue.titulo}</b>, en {nombreDe(paso)}
				{:else}
					{almacen.ultima ? 'Seguir con' : 'Empezar por'} <b>{sigue.titulo}</b>
				{/if}
			</span>
			<ArrowRight />
		</a>
	{:else if sigue}
		<a
			class="boton principal"
			href="{resolve('/aprender/[etapa]', { etapa: `${sigue.etapa}` })}#cierre"
		>
			<span>Cerrar la etapa {sigue.etapa}: <b>{sigue.titulo}</b></span>
			<ArrowRight />
		</a>
	{:else}
		<p>
			Has llegado al final: {fichas.length} fichas leídas y {cierres.length} etapas cerradas. Ahora te
			toca a ti.
		</p>
		<a class="boton principal" href={resolve('/laboratorio')}>
			<span>Escribir un programa tuyo</span>
			<ArrowRight />
		</a>
		{#if conProblemas}
			<a
				class="boton"
				href={resolve('/fichas/[ficha]/[paso]', { ficha: conProblemas.id, paso: 'resolver' })}
			>
				Problemas sin resolver: {conProblemas.titulo}
			</a>
		{/if}
	{/if}
	{#if tocan || (entero && orden.length)}
		<a class="boton" href={resolve('/aprender/repaso')}>
			<RotateCcw />
			{tocan
				? `Repaso: hoy ${tocan === 1 ? 'toca 1 pregunta' : `tocan ${tocan} preguntas`}`
				: 'Repaso'}
		</a>
	{/if}
	{@render children?.()}
	{#if falta && falta !== sigue}
		<a
			class="falta"
			href={resolve('/fichas/[ficha]/[paso]', { ficha: falta.id, paso: almacen.pasoDe(falta.id) })}
		>
			Lo primero que te falta: {falta.titulo}
		</a>
	{/if}
</div>

<style>
	.seguir {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem;
		align-items: center;
		margin-top: 1.5rem;
	}
	.boton {
		padding-block: 0.5rem;
	}
	p {
		flex: 1 0 100%;
		margin: 0;
	}
	b {
		font-weight: 600;
	}
	.falta {
		padding: 0.5rem 0.25rem;
		font-size: 0.9375rem;
	}
</style>
