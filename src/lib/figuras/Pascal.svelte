<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista, matriz } from './numeros.ts';
	import type { Casilla } from './Rejilla.svelte';
	import Tabla from './Tabla.svelte';

	let { recorrido, actual, alElegir }: PropsFigura = $props();

	const total = $derived(Number(recorrido.pasos[0]!.variables.filas));
	const paso = $derived(recorrido.pasos[actual]!);
	const n = $derived(Number(paso.variables.n));
	const k = $derived(Number(paso.variables.k));
	const sumando = $derived(paso.linea === 6);
	/** Las filas guardadas y, si se está armando una, esa también. */
	const valores = $derived([
		...matriz(paso.variables.triangulo),
		...([5, 6, 7].includes(paso.linea) ? [lista(paso.variables.fila)] : [])
	]);

	const filas = $derived(
		Array.from({ length: total }, (_, i) =>
			Array.from({ length: i + 1 }, (_, j): Casilla => {
				const ahora = sumando && i === n && j === k;
				const texto = ahora && alElegir ? '?' : (valores[i]?.[j] ?? '');
				if (texto === '') return { texto, estado: 'pendiente' };
				const usada = sumando && i === n - 1 && (j === k - 1 || j === k);
				return { texto, ahora, usada };
			})
		)
	);
</script>

<div role="img" aria-label="Triángulo con {valores.length} de {total} filas">
	<Tabla nombre="triangulo" {filas} ancho={total} />
</div>
