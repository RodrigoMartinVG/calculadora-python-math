<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { completarNombre, leer, malNombre, MAX_ARCHIVO, MIS_FUNCIONES } from '#lib/archivos.ts';

	/** Crea un archivo vacío o abre uno del equipo. */
	let { alCrear, alCerrar }: { alCrear: (nombre: string) => void; alCerrar: () => void } = $props();

	let escrito = $state(MIS_FUNCIONES in almacen.archivos ? '' : MIS_FUNCIONES);
	let fallo = $state('');
	let caja = $state<HTMLInputElement>();
	$effect(() => caja?.select());

	function crear(evento: SubmitEvent) {
		evento.preventDefault();
		const nombre = completarNombre(escrito);
		fallo = nombre ? malNombre(nombre, almacen.archivos) : 'Escribe un nombre, como areas.py.';
		if (fallo) return;
		almacen.guardarArchivo(nombre, '');
		alCrear(nombre);
	}
	async function abrir(entrada: HTMLInputElement) {
		const archivo = entrada.files?.[0];
		if (!archivo) return;
		const nombre = archivo.name.normalize();
		if (archivo.size > MAX_ARCHIVO) fallo = `${nombre} pasa de 1 MB, y aquí no cabe.`;
		else fallo = malNombre(nombre, almacen.archivos);
		if (!fallo) {
			almacen.guardarArchivo(nombre, await leer(archivo));
			alCrear(nombre);
		}
		entrada.value = '';
	}
</script>

<form onsubmit={crear} aria-label="Archivo nuevo">
	<label class="nombre">
		Nombre
		<input
			bind:this={caja}
			bind:value={escrito}
			spellcheck="false"
			autocapitalize="off"
			autocomplete="off"
		/>
	</label>
	<div class="fila">
		<button type="submit" class="principal">Crear</button>
		<label class="boton">
			<input
				type="file"
				class="oculto"
				accept=".py,.txt,.csv,.json"
				onchange={(evento) => abrir(evento.currentTarget)}
			/>
			Abrir uno de tu equipo
		</label>
		<button type="button" class="discreto" onclick={alCerrar}>Cancelar</button>
	</div>
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
	<p class="nota">
		En un <code>.py</code> van funciones que luego usas desde el cuaderno. En un <code>.txt</code>,
		<code>.csv</code> o <code>.json</code>, datos.
	</p>
</form>

<style>
	form {
		max-width: 36rem;
		margin: 0 0 2rem;
	}
	.nombre {
		display: grid;
		gap: 0.25rem;
		max-width: 20rem;
		margin-bottom: 0.75rem;
	}
	p {
		margin: 0.75rem 0 0;
	}
</style>
