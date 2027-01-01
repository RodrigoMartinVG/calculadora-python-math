<script lang="ts">
	import { renombrar, type Documento } from '#lib/documentos.ts';

	/** Cambia el nombre en su sitio: Intro lo acepta, y Escape lo deja como estaba. */
	interface Props {
		documento: Documento;
		nombre: string;
		alCerrar: () => void;
	}
	let { documento, nombre, alCerrar }: Props = $props();

	const id = $props.id();
	// svelte-ignore state_referenced_locally
	let escrito = $state(nombre);
	let fallo = $state('');
	/** Al quitar la caja también se sale de ella, y eso no es aceptar. */
	let cerrada = false;

	function aceptar() {
		if (cerrada) return;
		fallo = renombrar(documento, escrito);
		if (!fallo) cerrar();
	}
	function cerrar() {
		cerrada = true;
		alCerrar();
	}
	/** De un archivo se elige solo el nombre, sin lo que va detrás del punto. */
	function elegir(caja: HTMLInputElement) {
		const punto = typeof documento === 'string' ? nombre.lastIndexOf('.') : -1;
		caja.focus();
		caja.setSelectionRange(0, punto > 0 ? punto : nombre.length);
	}
</script>

<form
	onsubmit={(evento) => {
		evento.preventDefault();
		aceptar();
	}}
>
	<input
		aria-label="Nombre nuevo"
		aria-describedby={fallo ? id : undefined}
		aria-invalid={!!fallo}
		bind:value={escrito}
		class={{ archivo: typeof documento === 'string' }}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		enterkeyhint="done"
		onblur={aceptar}
		onkeydown={(evento) => {
			if (evento.key !== 'Escape') return;
			evento.stopPropagation();
			cerrar();
		}}
		{@attach elegir}
	/>
	{#if fallo}<p {id} class="aviso" role="alert">{fallo}</p>{/if}
</form>

<style>
	form {
		flex: 1;
		min-width: 0;
	}
	input {
		width: 100%;
		max-width: 18rem;
		min-height: 2.125rem;
		padding: 0 0.5rem;
		font: 0.9375rem var(--letra);
	}
	input.archivo {
		font: 0.875rem var(--mono);
	}
	p {
		margin: 0.25rem 0;
		font-size: 0.875rem;
	}
	@media (pointer: coarse) {
		input {
			min-height: 2.75rem;
			font-size: 1rem; /* con menos, un iPhone amplía la página */
		}
	}
</style>
