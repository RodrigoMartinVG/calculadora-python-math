<script lang="ts">
	import { onMount } from 'svelte';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { completarNombre, esCodigo, malNombre, MIS_FUNCIONES } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';

	/** Mueve las funciones de un bloque a un archivo. El bloque se queda con su `import`. */
	interface Props {
		bloque: Trozo;
		lugar: number;
		alCerrar: () => void;
	}
	let { bloque, lugar, alCerrar }: Props = $props();

	const cuaderno = $derived(enCurso());
	const NUEVO = '';
	const propios = $derived(Object.keys(almacen.archivos).filter(esCodigo));
	let elegido = $state(
		MIS_FUNCIONES in almacen.archivos
			? MIS_FUNCIONES
			: (Object.keys(almacen.archivos).find(esCodigo) ?? NUEVO)
	);
	let escrito = $state(MIS_FUNCIONES in almacen.archivos ? '' : MIS_FUNCIONES);
	let nombres = $state<string[]>([]);
	let fallo = $state('');
	let hecho = $state<{
		archivo: string;
		texto: string;
		antes: string | null;
		despues: string;
		codigo: string;
	}>();
	/** Si después se ha escrito algo en el archivo, deshacerlo lo borraría. */
	const sigueIgual = $derived(!!hecho && almacen.archivos[hecho.archivo] === hecho.despues);

	onMount(async () => {
		try {
			const { linea, nombres: suyos } = await cuaderno.python.pedir('separar', bloque.codigo);
			nombres = suyos;
			if (linea) fallo = `El bloque está mal escrito en la línea ${linea}. Arréglala primero.`;
		} catch (error) {
			fallo = mensajeDe(error);
		}
	});

	async function pasar(evento: SubmitEvent) {
		evento.preventDefault();
		const archivo = elegido || completarNombre(escrito);
		fallo = elegido ? '' : malNombre(archivo, almacen.archivos);
		if (!fallo && !esCodigo(archivo)) fallo = 'Las funciones van en un archivo .py.';
		if (fallo) return;
		const antes = almacen.archivos[archivo] ?? null;
		const { codigo } = bloque;
		try {
			const r = await cuaderno.python.pedir('pasar_a', codigo, archivo, antes ?? '');
			if (r.linea !== null) {
				fallo = `${archivo} está mal escrito en la línea ${r.linea}. Arréglala primero.`;
				return;
			}
			almacen.guardarArchivo(archivo, r.contenido);
			almacen.escribir(bloque.id, r.bloque);
			const partes = [`Ahora ${r.nombres.join(', ')} está en ${archivo}.`];
			if (r.cambiadas.length) partes.push(`Reemplaza a la que había: ${r.cambiadas.join(', ')}.`);
			if (r.faltan.length)
				partes.push(
					`Usa ${r.faltan.join(', ')}, que solo existe en el cuaderno. En el archivo también hay que definirlo.`
				);
			hecho = { archivo, texto: partes.join(' '), antes, despues: r.contenido, codigo };
		} catch (error) {
			fallo = mensajeDe(error);
		}
	}
	function deshacer() {
		if (!hecho) return;
		almacen.guardarArchivo(hecho.archivo, hecho.antes);
		almacen.escribir(bloque.id, hecho.codigo);
		alCerrar();
	}
</script>

<div class="pasar" role="group" aria-label="Pasar a un archivo las funciones del bloque {lugar}">
	{#if hecho}
		<p role="status">{hecho.texto}</p>
		<div class="fila">
			<button type="button" onclick={() => hecho && mesa.abrirArchivo(hecho.archivo)}>
				Ver el archivo
			</button>
			{#if sigueIgual}
				<button type="button" class="discreto" onclick={deshacer}>Deshacer</button>
			{/if}
			<button type="button" class="discreto" onclick={alCerrar}>Cerrar</button>
		</div>
	{:else}
		<form onsubmit={pasar}>
			<p>
				{#if nombres.length}Pasar <code>{nombres.join(', ')}</code> a{:else}Pasar a{/if}
			</p>
			<div class="fila">
				{#if propios.length}
					<select aria-label="Archivo" bind:value={elegido}>
						{#each propios as nombre (nombre)}<option value={nombre}>{nombre}</option>{/each}
						<option value={NUEVO}>Un archivo nuevo</option>
					</select>
				{/if}
				{#if elegido === NUEVO}
					<input
						aria-label="Nombre del archivo nuevo"
						bind:value={escrito}
						spellcheck="false"
						autocapitalize="off"
					/>
				{/if}
				<button type="submit" class="principal" disabled={!nombres.length || cuaderno.ocupado}>
					Pasar
				</button>
				<button type="button" class="discreto" onclick={alCerrar}>Cancelar</button>
			</div>
		</form>
		{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
	{/if}
</div>

<style>
	.pasar {
		margin: 0.75rem 0;
	}
	p {
		margin: 0 0 0.5rem;
	}
	input {
		width: 15rem;
	}
</style>
