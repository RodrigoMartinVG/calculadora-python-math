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
			/** Va detrás de una raya. */
			corte?: boolean;
			/** El nombre del grupo que empieza aquí. */
			grupo?: string;
		}[];
		clase?: string;
		tabindex?: number;
	}
	let { texto, Icono = Ellipsis, etiqueta, acciones, clase, tabindex }: Props = $props();

	const id = $props.id();
	let boton: HTMLButtonElement;
	let lista: HTMLDivElement;
	/** Hay muchos menús en la página, y casi siempre están todos cerrados. */
	let abierto = $state(false);

	/** Dónde estaba el botón al abrir. */
	let alto = 0;
	const seFue = () => Math.abs(boton.getBoundingClientRect().top - alto) > 2;

	/** Justo debajo del botón, o encima si no hay sitio. */
	function colocar({ newState }: ToggleEvent) {
		if (newState !== 'open') return;
		abierto = true;
		const { top, bottom, left, right } = boton.getBoundingClientRect();
		alto = top;
		const arriba = bottom > innerHeight * 0.6;
		const derecha = left > innerWidth / 2;
		Object.assign(lista.style, {
			top: arriba ? 'auto' : `${bottom + 4}px`,
			bottom: arriba ? `${innerHeight - top + 4}px` : 'auto',
			left: derecha ? 'auto' : `${left}px`,
			right: derecha ? `${innerWidth - right}px` : 'auto',
			// Si no cabe entero, se desplaza por dentro.
			maxHeight: `min(70dvh, ${(arriba ? top : innerHeight - bottom) - 12}px)`
		});
	}
	/** Se vacía cuando ya está cerrado: antes, el navegador no sabría devolver el foco al botón. */
	function alCambiar({ newState }: ToggleEvent) {
		if (newState === 'open') opciones()[0]?.focus();
		else abierto = false;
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

<!-- La lista no se mueve con la página: si el botón cambia de sitio, se cierra. -->
<svelte:window onscrollcapture={() => abierto && seFue() && lista.hidePopover()} />

<button
	type="button"
	class={clase ?? (texto ? 'discreto' : 'icono')}
	bind:this={boton}
	popovertarget={id}
	aria-haspopup="menu"
	aria-label={etiqueta}
	title={texto ? undefined : etiqueta}
	{tabindex}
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
	ontoggle={alCambiar}
	onkeydown={mover}
>
	{#each abierto ? acciones.filter(({ si = true }) => si) : [] as { texto, Icono, hacer, detalle, corte, grupo } (texto)}
		{#if corte}<hr />{/if}
		{#if grupo}<div class="grupo" aria-hidden="true">{grupo}</div>{/if}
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
	.grupo {
		padding: 0.35rem 0.65rem 0.15rem;
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gris);
	}
	* + .grupo {
		margin-top: 0.35rem;
		padding-top: 0.6rem;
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
