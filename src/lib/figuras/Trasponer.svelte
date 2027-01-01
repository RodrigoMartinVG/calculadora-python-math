<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista, matriz } from './numeros.ts';
	import type { Casilla } from './Rejilla.svelte';
	import Tabla from './Tabla.svelte';

	let { recorrido, actual, dicha, alElegir }: PropsFigura = $props();

	const a = $derived(matriz(recorrido.pasos[0]!.variables.a));
	const alto = $derived(a[0]!.length);
	const ancho = $derived(a.length);
	const paso = $derived(recorrido.pasos[actual]!);
	const [i, j] = $derived([Number(paso.variables.i), Number(paso.variables.j)]);
	const copiando = $derived(paso.linea === 6);
	const armando = $derived([5, 6, 7].includes(paso.linea));
	const nueva = $derived([
		...matriz(paso.variables.nueva),
		...(armando ? [lista(paso.variables.fila)] : [])
	]);
	const fin = $derived(paso.devuelve !== undefined);

	const vieja = $derived(
		a.map((fila, f) =>
			fila.map((texto, c): Casilla => ({
				texto,
				ahora: copiando && f === i && c === j,
				// Mientras se pregunta, la columna no se señala: sería dar la respuesta.
				usada: armando && !alElegir && c === j
			}))
		)
	);
	const casillas = $derived(
		Array.from({ length: alto }, (_, f) =>
			Array.from({ length: ancho }, (_, c): Casilla => {
				const texto = nueva[f]?.[c] ?? '';
				const respuesta = `(${f}, ${c})`;
				return {
					texto,
					respuesta,
					nombre: `Fila ${f}, columna ${c}: ${texto || 'vacía'}`,
					ahora: copiando && !alElegir && f === j && c === i,
					dicha: !!alElegir && dicha === respuesta,
					estado: fin ? 'resultado' : texto ? undefined : 'pendiente'
				};
			})
		)
	);
</script>

<div
	class="par"
	style:--columnas={Math.max(alto, ancho)}
	role={alElegir ? 'group' : 'img'}
	aria-label="La matriz a, de {ancho} por {alto}, y la nueva, de {alto} por {ancho}"
>
	<Tabla nombre="a" filas={vieja} />
	<Tabla nombre="nueva" filas={casillas} {alElegir} />
</div>

<style>
	.par {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 1.5rem 3rem;
	}
</style>
