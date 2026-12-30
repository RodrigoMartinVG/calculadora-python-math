<script lang="ts">
	import type { Snippet } from 'svelte';
	import { traerDelEquipo } from '#lib/documentos.ts';

	/** Elige un archivo del equipo, lo guarda en el laboratorio y lo abre. */
	let { children }: { children: Snippet } = $props();

	function abrir(entrada: HTMLInputElement) {
		const archivo = entrada.files?.[0];
		if (archivo) void traerDelEquipo(archivo);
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

<style>
	label {
		cursor: pointer;
	}
	label:focus-within {
		outline: 2px solid var(--acento);
		outline-offset: 2px;
	}
</style>
