<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista, matriz } from './numeros.ts';
	import type { Casilla } from './Rejilla.svelte';
	import Tabla from './Tabla.svelte';

	let { recorrido, actual, alElegir }: PropsFigura = $props();

	// Con b arriba y a al lado, cada casilla queda en el cruce de su fila y su columna.
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const a = $derived(matriz(inicio.a));
	const b = $derived(matriz(inicio.b));
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const armando = $derived([6, 7, 8].includes(paso.linea));
	const hechas = $derived(matriz(paso.variables.resultado));
	const nueva = $derived(armando ? lista(paso.variables.nueva) : []);
	const valores = $derived(armando ? [...hechas, nueva] : hechas);
	const calculando = $derived(paso.linea === 7);
	const [i, j] = $derived([hechas.length, nueva.length]);

	/** Primero se señala una fila y después una columna, o al revés. */
	let eleccion = $state<{ paso: number; fila?: number; columna?: number }>({ paso: -1 });
	const elegida = $derived(alElegir && eleccion.paso === actual ? eleccion : { paso: actual });
	function elegir(parte: { fila: number } | { columna: number }) {
		eleccion = { ...elegida, ...parte };
		const { fila, columna } = eleccion;
		if (fila !== undefined && columna !== undefined) alElegir?.(`fila ${fila}, columna ${columna}`);
	}

	const deA = $derived(
		a.map((fila, f) =>
			fila.map((texto): Casilla => ({
				texto,
				respuesta: `${f}`,
				nombre: `${texto}, en la fila ${f} de a`,
				dicha: elegida.fila === f,
				ahora: calculando && !alElegir && f === i
			}))
		)
	);
	const deB = $derived(
		b.map((fila) =>
			fila.map((texto, c): Casilla => ({
				texto,
				respuesta: `${c}`,
				nombre: `${texto}, en la columna ${c} de b`,
				dicha: elegida.columna === c,
				ahora: calculando && !alElegir && c === j
			}))
		)
	);
	const resultado = $derived(
		a.map((_, f) =>
			b[0]!.map((_, c): Casilla => {
				const ahora = calculando && f === i && c === j;
				const texto = ahora && alElegir ? '?' : (valores[f]?.[c] ?? '');
				return {
					texto,
					ahora,
					estado: fin ? 'resultado' : texto || ahora ? undefined : 'pendiente'
				};
			})
		)
	);
</script>

<div
	class="cruce"
	style:--columnas={a[0]!.length + b[0]!.length}
	role={alElegir ? 'group' : 'img'}
	aria-label="Las matrices a y b, y las filas del resultado: {JSON.stringify(valores)}"
>
	<div class="b">
		<Tabla
			nombre="b"
			filas={deB}
			alElegir={alElegir && ((columna) => elegir({ columna: Number(columna) }))}
		/>
	</div>
	<Tabla nombre="a" filas={deA} alElegir={alElegir && ((fila) => elegir({ fila: Number(fila) }))} />
	<Tabla nombre={nueva.length ? 'resultado y nueva' : 'resultado'} filas={resultado} />
</div>

<style>
	.cruce {
		display: grid;
		grid-template-columns: max-content max-content;
		gap: 1rem;
	}
	.b {
		grid-column: 2;
	}
</style>
