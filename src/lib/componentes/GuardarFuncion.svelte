<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { MIS_FUNCIONES, modulo } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { python } from '#lib/python/python.svelte.ts';

	/** Guarda en tu librería lo que escribiste en una ficha. */
	let { codigo }: { codigo: string } = $props();

	let hecho = $state<{ texto: string; antes: string | null } | null>(null);
	let fallo = $state('');

	async function guardar() {
		fallo = '';
		almacen.abrir();
		const antes = almacen.archivos[MIS_FUNCIONES] ?? null;
		try {
			const r = await python.pedir('guardar', antes ?? '', codigo);
			if (r.linea !== null) {
				fallo = `${MIS_FUNCIONES} está mal escrito en la línea ${r.linea}. Arréglala en el laboratorio y vuelve a guardar.`;
				return;
			}
			almacen.guardarArchivo(MIS_FUNCIONES, r.contenido);
			const cual = r.cambiadas.length ? ' Reemplaza a la que habías guardado.' : '';
			hecho = {
				texto: `Guardada. En el laboratorio: from ${modulo(MIS_FUNCIONES)} import ${r.nombres.join(', ')}.${cual}`,
				antes
			};
		} catch (error) {
			fallo = mensajeDe(error);
		}
	}
	function deshacer() {
		if (hecho) almacen.guardarArchivo(MIS_FUNCIONES, hecho.antes);
		hecho = null;
	}
	function ver() {
		mesa.abrirArchivo(MIS_FUNCIONES);
		goto(resolve('/laboratorio'));
	}
</script>

{#if hecho}
	<div class="hecho">
		<p role="status">{hecho.texto}</p>
		<div class="fila">
			<button type="button" onclick={ver}>Ver mis funciones</button>
			<button type="button" class="discreto" onclick={deshacer}>Deshacer</button>
		</div>
	</div>
{:else}
	<button type="button" onclick={guardar}>Guardar en {MIS_FUNCIONES}</button>
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
{/if}

<style>
	.hecho {
		width: 100%;
	}
	p {
		margin: 0 0 0.5rem;
	}
</style>
