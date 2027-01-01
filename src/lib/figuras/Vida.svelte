<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista, matriz } from './numeros.ts';
	import type { Casilla } from './Rejilla.svelte';
	import Tabla from './Tabla.svelte';

	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const escrito = $derived(recorrido.pasos[0]!.variables.tablero ?? '');
	const tablero = $derived(matriz(escrito));
	const [alto, ancho] = $derived([tablero.length, tablero[0]!.length]);
	const paso = $derived(recorrido.pasos[actual]!);
	const [i, j] = $derived([Number(paso.variables.i), Number(paso.variables.j)]);
	const mirando = $derived(paso.linea >= 13 && paso.linea <= 17);
	const fin = $derived(paso.devuelve !== undefined);
	const valores = $derived([
		...matriz(paso.variables.nuevo),
		...(paso.linea >= 12 && paso.linea <= 18 ? [lista(paso.variables.fila)] : [])
	]);

	/** Las ocho de alrededor. Los bordes se tocan. */
	const vecina = (f: number, c: number) => {
		const lejos = (x: number, y: number, total: number) =>
			Math.min((x - y + total) % total, (y - x + total) % total);
		return lejos(f, i, alto) <= 1 && lejos(c, j, ancho) <= 1;
	};
	const lugar = (f: number, c: number) => `Fila ${f}, columna ${c}`;

	const actuales = $derived(
		tablero.map((fila, f) =>
			fila.map((valor, c): Casilla => {
				const ahora = mirando && f === i && c === j;
				const n = ahora && paso.linea > 13 ? paso.variables.n : undefined;
				return {
					texto: n ?? '',
					respuesta: `${f} ${c}`,
					nombre: `${lugar(f, c)}: ${valor === '1' ? 'viva' : 'muerta'}${n ? `. Vecinas: ${n}` : ''}`,
					ahora,
					usada: mirando && vecina(f, c),
					estado: valor === '1' ? 'viva' : 'pendiente'
				};
			})
		)
	);
	function cambiar(respuesta: string) {
		const nuevo = tablero.map((fila, f) =>
			fila.map((valor, c) => (`${f} ${c}` === respuesta ? 1 - Number(valor) : Number(valor)))
		);
		alCambiar?.([JSON.stringify(nuevo).replaceAll(',', ', ')]);
	}

	/** Las que se cree que van a vivir. Al cambiar el tablero se empieza de nuevo. */
	let apuesta = $state<{ tablero: string; vivas: string[] }>({ tablero: '', vivas: [] });
	const marcadas = $derived(apuesta.tablero === escrito ? apuesta.vivas : []);
	const marcar = (cual: string) =>
		(apuesta = {
			tablero: escrito,
			vivas: marcadas.includes(cual)
				? marcadas.filter((otra) => otra !== cual)
				: [...marcadas, cual]
		});

	const siguientes = $derived(
		tablero.map((fila, f) =>
			fila.map((_, c): Casilla => {
				const valor = valores[f]?.[c];
				const cual = `${f} ${c}`;
				const viva = valor === '1';
				return {
					texto: '',
					...(valor === undefined && { respuesta: cual }),
					nombre: `${lugar(f, c)}: ${valor === undefined ? 'sin calcular' : viva ? 'viva' : 'muerta'}`,
					dicha: marcadas.includes(cual) && !viva,
					ahora: mirando && f === i && c === j,
					estado: viva ? (fin ? 'resultado' : 'viva') : 'pendiente'
				};
			})
		)
	);
	const vivas = $derived(
		siguientes.flatMap((fila, f) =>
			fila.flatMap(({ estado }, c) => (estado === 'resultado' ? [`${f} ${c}`] : []))
		)
	);
	const acertadas = $derived(marcadas.filter((cual) => vivas.includes(cual)).length);
</script>

<div class={['par', { chicos: ancho <= 6 }]} style:--una={ancho}>
	<Tabla nombre="tablero" filas={actuales} alElegir={alCambiar && cambiar} />
	<Tabla nombre="nuevo" filas={siguientes} alElegir={marcar} />
</div>
<div class="pie">
	{#if fin}
		<button type="button" onclick={() => alCambiar?.([recorrido.resultado ?? ''], true)}>
			Siguiente generación
		</button>
	{/if}
	<p aria-live="polite">
		{#if fin && marcadas.length}
			Acertaste {acertadas} de las {vivas.length} que viven, y marcaste {marcadas.length -
				acertadas} de más.
		{:else if fin}
			Viven {vivas.length}.
		{:else}
			Toca <code>tablero</code> para cambiarlo. En <code>nuevo</code>, marca las que crees que van a
			vivir.
		{/if}
	</p>
</div>

<style>
	.par {
		--columnas: var(--una);
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1.5rem 2rem;
	}
	/* Si se usa con el ratón y caben, los dos tableros van uno al lado del otro. */
	@media (min-width: 56rem) {
		.chicos {
			--columnas: calc(2 * var(--una) + 1);
		}
	}
	.pie {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.75rem 1rem;
		min-height: 3.25rem;
		margin-top: 1rem;
	}
	p {
		margin: 0;
	}
</style>
