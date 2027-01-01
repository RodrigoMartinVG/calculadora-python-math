<script lang="ts">
	import { almacen, leerCopia, type Guardado } from '#lib/almacen.svelte.ts';
	import { bajar } from '#lib/archivos.ts';
	import { apagar } from '#lib/python/cuaderno.svelte.ts';

	/** Todo lo guardado, en un archivo: tu avance, tu código, los bloques y tus archivos. */
	let { sinTitulo = false }: { sinTitulo?: boolean } = $props();
	let elegida = $state.raw<Guardado | null>(null);
	let mensaje = $state('');

	const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
	const resumen = $derived.by(() => {
		if (!elegida) return '';
		const resueltas = Object.values(elegida.fichas).filter(({ resuelta }) => resuelta).length;
		const retos = contar(resueltas, 'reto resuelto', 'retos resueltos');
		const cuadernos = contar(elegida.cuadernos.length, 'cuaderno', 'cuadernos');
		const archivos = contar(Object.keys(elegida.archivos).length, 'archivo', 'archivos');
		return `${retos}, ${cuadernos} y ${archivos}`;
	});

	async function abrir(entrada: HTMLInputElement) {
		const archivo = entrada.files?.[0];
		if (!archivo) return;
		elegida = leerCopia(await archivo.text());
		mensaje = elegida ? '' : 'Ese archivo no es una copia de esta web.';
		entrada.value = '';
	}
	function reemplazar() {
		apagar(); // lo que hay en memoria es de los cuadernos de antes
		if (elegida) almacen.reemplazar(elegida);
		elegida = null;
		mensaje = 'Copia abierta.';
	}
	const hoy = () => new Date().toLocaleDateString('sv');
</script>

<section aria-label="Tu copia" class={{ suelta: !sinTitulo }}>
	{#if !sinTitulo}<h2>Tu copia</h2>{/if}
	<p>
		Tu avance, tu código, los cuadernos y tus archivos se guardan solo en este navegador. Con una
		copia puedes tenerlo aparte o pasarlo a otro dispositivo.
	</p>
	{#if elegida}
		<p>
			La copia tiene {resumen}. Al abrirla <b>reemplaza</b> lo que hay en este navegador.
		</p>
		<div class="fila">
			<button type="button" class="principal" onclick={reemplazar}>Reemplazar</button>
			<button type="button" class="discreto" onclick={() => (elegida = null)}>Cancelar</button>
		</div>
	{:else}
		<div class="fila">
			<button
				type="button"
				onclick={() => bajar(`algoritmos-${hoy()}.json`, almacen.copia(), 'application/json')}
			>
				Bajar una copia
			</button>
			<label class="boton">
				<input
					type="file"
					class="oculto"
					accept=".json,application/json"
					onchange={(evento) => abrir(evento.currentTarget)}
				/>
				Abrir una copia
			</label>
		</div>
	{/if}
	<p class="nota" aria-live="polite">{mensaje}</p>
</section>

<style>
	.suelta {
		max-width: 42rem;
		margin-top: 4rem;
	}
	h2 {
		font-size: 1rem;
	}
</style>
