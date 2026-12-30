<script lang="ts">
	import type { Snippet } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { leer, malNombre, MAX_ARCHIVO } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';

	/** Elige un archivo del equipo, lo guarda en el laboratorio y lo abre. */
	let { children }: { children: Snippet } = $props();
	let fallo = $state('');

	async function abrir(entrada: HTMLInputElement) {
		const archivo = entrada.files?.[0];
		if (!archivo) return;
		const nombre = archivo.name.normalize();
		if (archivo.size > MAX_ARCHIVO) fallo = `${nombre} pasa de 1 MB, y aquí no cabe.`;
		else fallo = malNombre(nombre, almacen.archivos);
		if (!fallo) {
			almacen.guardarArchivo(nombre, await leer(archivo));
			mesa.abrirArchivo(nombre);
		}
		entrada.value = '';
	}
</script>

<label>
	<input
		type="file"
		class="oculto"
		accept=".py,.txt,.csv,.json"
		onchange={({ currentTarget }) => abrir(currentTarget)}
	/>
	{@render children()}
</label>
{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}

<style>
	label {
		cursor: pointer;
	}
	label:focus-within {
		outline: 2px solid var(--acento);
		outline-offset: 2px;
	}
	p {
		margin: 0.25rem 0;
	}
</style>
