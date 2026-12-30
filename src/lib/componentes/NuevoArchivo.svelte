<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { malNombre, MIS_FUNCIONES } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';

	/** Crea un archivo vacío y lo abre. */
	let { extension, alCerrar }: { extension: '.py' | '.csv'; alCerrar: () => void } = $props();

	// svelte-ignore state_referenced_locally
	let escrito = $state(
		extension === '.csv' ? 'datos.csv' : MIS_FUNCIONES in almacen.archivos ? '' : MIS_FUNCIONES
	);
	let fallo = $state('');

	function crear(evento: SubmitEvent) {
		evento.preventDefault();
		const nombre = escrito.trim();
		const completo = !nombre || nombre.includes('.') ? nombre : nombre + extension;
		fallo = completo ? malNombre(completo, almacen.archivos) : 'Escribe un nombre, como areas.py.';
		if (fallo) return;
		almacen.guardarArchivo(completo, '');
		alCerrar();
		mesa.abrirArchivo(completo);
	}
</script>

<form onsubmit={crear} aria-label="Archivo nuevo">
	<input
		aria-label="Nombre"
		bind:value={escrito}
		spellcheck="false"
		autocapitalize="off"
		autocomplete="off"
		{@attach (caja) => caja.select()}
	/>
	<div class="fila">
		<button type="submit" class="principal">Crear archivo</button>
		<button type="button" class="discreto" onclick={alCerrar}>Cancelar</button>
	</div>
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
</form>

<style>
	form {
		display: grid;
		gap: 0.5rem;
		margin: 0.25rem 0 0.75rem;
	}
	input {
		width: 100%;
		font-size: 0.875rem;
	}
	p {
		margin: 0;
	}
</style>
