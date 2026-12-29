<script lang="ts">
	import { almacen, leerCopia, type Guardado } from '#lib/almacen.svelte.ts';
	import { bajar } from '#lib/archivos.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';

	/** Todo lo guardado, en un archivo: tu avance, tu código y los bloques del laboratorio. */
	let elegida = $state.raw<Guardado | null>(null);
	let mensaje = $state('');

	const contar = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
	const resumen = $derived.by(() => {
		if (!elegida) return '';
		const resueltas = Object.values(elegida.fichas).filter(({ resuelta }) => resuelta).length;
		const retos = contar(resueltas, 'reto resuelto', 'retos resueltos');
		return `${retos} y ${contar(elegida.cuaderno.length, 'bloque', 'bloques')} de laboratorio`;
	});

	async function abrir(entrada: HTMLInputElement) {
		const archivo = entrada.files?.[0];
		if (!archivo) return;
		elegida = leerCopia(await archivo.text());
		mensaje = elegida ? '' : 'Ese archivo no es una copia de esta web.';
		entrada.value = '';
	}
	function reemplazar() {
		if (elegida) almacen.reemplazar(elegida);
		cuaderno.resultados = {}; // eran de los bloques de antes
		elegida = null;
		mensaje = 'Copia abierta.';
	}
	const hoy = () => new Date().toLocaleDateString('sv');
</script>

<section aria-labelledby="copia">
	<h2 id="copia">Tu copia</h2>
	<p>
		Tu avance, tu código y los bloques del laboratorio se guardan solo en este navegador. Con un
		archivo puedes tener una copia o pasarlos a otro dispositivo.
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
			<label>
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
	section {
		max-width: 42rem;
		margin-top: 4rem;
	}
	h2 {
		font-size: 1rem;
	}
	label {
		display: inline-flex;
		align-items: center;
		min-height: 2.75rem;
		padding: 0 1rem;
		font-weight: 500;
		font-size: 0.9375rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
		cursor: pointer;
	}
	label:hover {
		border-color: var(--tenue);
	}
	label:focus-within {
		outline: 2px solid var(--acento);
		outline-offset: 2px;
	}
</style>
