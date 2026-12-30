<script lang="ts">
	import Ellipsis from '@lucide/svelte/icons/ellipsis';
	import type { Component } from 'svelte';

	/** Un botón que abre una lista de acciones. */
	interface Props {
		/** Lo que pone el botón. Sin él, son tres puntos. */
		texto?: string;
		Icono?: Component;
		/** Lo que oye quien no ve la pantalla, si el texto no basta. */
		etiqueta?: string;
		/** Las que no se pueden usar ahora no se enseñan. */
		acciones: {
			texto: string;
			Icono?: Component;
			hacer: () => void;
			si?: boolean;
			/** Un ejemplo del código que sale. */
			detalle?: string;
			/** Empieza un grupo nuevo. */
			corte?: boolean;
		}[];
		clase?: string;
	}
	let { texto, Icono = Ellipsis, etiqueta, acciones, clase }: Props = $props();

	const id = $props.id();
	let boton: HTMLButtonElement;
	let lista: HTMLDivElement;

	/** Justo debajo del botón, o encima si no hay sitio. */
	function colocar({ newState }: ToggleEvent) {
		if (newState !== 'open') return;
		const { top, bottom, left, right } = boton.getBoundingClientRect();
		const arriba = bottom > innerHeight * 0.6;
		const derecha = left > innerWidth / 2;
		Object.assign(lista.style, {
			top: arriba ? 'auto' : `${bottom + 4}px`,
			bottom: arriba ? `${innerHeight - top + 4}px` : 'auto',
			left: derecha ? 'auto' : `${left}px`,
			right: derecha ? `${innerWidth - right}px` : 'auto'
		});
	}
	const opciones = () => [...lista.querySelectorAll('button')];
	function mover(evento: KeyboardEvent) {
		const todas = opciones();
		const aqui = todas.indexOf(document.activeElement as HTMLButtonElement);
		const lugar = { ArrowDown: aqui + 1, ArrowUp: aqui - 1, Home: 0, End: -1 }[evento.key];
		if (evento.key === 'Tab') lista.hidePopover();
		if (lugar === undefined) return;
		evento.preventDefault();
		todas.at(lugar % todas.length)?.focus();
	}
</script>

<svelte:window onscrollcapture={() => lista?.matches(':popover-open') && lista.hidePopover()} />

<button
	type="button"
	class={clase ?? (texto ? 'discreto' : 'icono')}
	bind:this={boton}
	popovertarget={id}
	aria-haspopup="menu"
	aria-label={etiqueta}
	title={texto ? undefined : etiqueta}
>
	<Icono />
	{texto}
</button>
<div
	{id}
	popover
	role="menu"
	tabindex="-1"
	aria-label={etiqueta ?? texto}
	bind:this={lista}
	onbeforetoggle={colocar}
	ontoggle={({ newState }) => newState === 'open' && opciones()[0]?.focus()}
	onkeydown={mover}
>
	{#each acciones.filter(({ si = true }) => si) as { texto, Icono, hacer, detalle, corte } (texto)}
		{#if corte}<hr />{/if}
		<button
			type="button"
			role="menuitem"
			tabindex="-1"
			onclick={() => {
				lista.hidePopover();
				hacer();
			}}
		>
			{#if Icono}<Icono />{/if}
			{texto}
			{#if detalle}<code aria-hidden="true">{detalle}</code>{/if}
		</button>
	{/each}
</div>

<style>
	[popover] {
		position: fixed;
		min-width: 12rem;
		max-height: 70dvh;
		margin: 0;
		padding: 0.35rem;
		overflow: auto;
		color: var(--texto);
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 8px;
	}
	[role='menuitem'] {
		display: flex;
		justify-content: flex-start;
		width: 100%;
		min-height: 2.25rem;
		padding: 0 0.65rem;
		font-size: 0.875rem;
		font-weight: 400;
		text-align: left;
		border: 0;
		border-radius: 5px;
	}
	hr {
		margin: 0.35rem 0.75rem;
		border: 0;
		border-top: 1px solid var(--linea);
	}
	[role='menuitem'] :global(.lucide-icon) {
		color: var(--gris);
	}
	code {
		margin-left: auto;
		padding-left: 1.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	[role='menuitem']:is(:hover, :focus-visible) {
		background: var(--sutil);
	}
	@media (pointer: coarse) {
		[role='menuitem'] {
			min-height: 2.75rem;
		}
	}
</style>
