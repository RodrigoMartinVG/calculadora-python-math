<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { entero, lista } from './numeros.ts';
	import Tira from './Tira.svelte';

	/** mejor_tramo: el tramo que se lleva y, al final, el mejor. Después, la lista puede crecer. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const MAYOR = 64;
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const numeros = $derived(lista(paso.variables.lista).map(Number));
	/** Cuántos números se han sumado ya: en la línea 5, el de ahora todavía no. */
	const llegadas = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 5).length
	);
	const mirado = $derived([5, 6].includes(paso.linea) ? llegadas - 1 : null);

	/** Los bordes del tramo de ahora y del mejor, siguiendo la misma regla que el código. */
	const tramos = $derived.by(() => {
		let [suma, comienzo, mejor, desde, hasta] = [0, 0, 0, 0, 0];
		numeros.slice(0, paso.linea === 5 ? llegadas - 1 : llegadas).forEach((x, i) => {
			suma += x;
			if (suma < 0) [suma, comienzo] = [0, i + 1];
			if (suma > mejor) [mejor, desde, hasta] = [suma, comienzo, i + 1];
		});
		return { comienzo, mejor: { desde, hasta } };
	});

	const valores = $derived(
		numeros.map((numero, k) => {
			const esMejor = k >= tramos.mejor.desde && k < tramos.mejor.hasta;
			const estado = fin
				? esMejor
					? ('resultado' as const)
					: ('pendiente' as const)
				: k >= llegadas
					? ('pendiente' as const)
					: k >= tramos.comienzo
						? ('hallada' as const)
						: undefined;
			return { texto: `${numero}`, estado, ahora: k === mirado };
		})
	);
	const sumas = $derived(entero(paso.variables.mejor) ?? 0);

	/** Los que se añaden suben y bajan sin orden, pero son siempre los mismos. */
	function duplicar() {
		const largo = numeros.length;
		const nuevos = Array.from({ length: largo }, (_, i) => (((largo + i) ** 2 * 11) % 19) - 9);
		alCambiar?.([`[${[...numeros, ...nuevos].join(', ')}]`], true);
	}
</script>

<div
	role="img"
	aria-label="Lista de {numeros.length} números. El mejor tramo hasta ahora suma {sumas}."
>
	<Tira nombre="lista" {valores} />
</div>
{#if fin && alCambiar && numeros.length > 0}
	<div class="fila">
		<button type="button" disabled={numeros.length * 2 > MAYOR} onclick={duplicar}>
			Duplicar la lista
		</button>
		<span>{numeros.length} números</span>
	</div>
{/if}

<style>
	.fila {
		margin-top: 1rem;
	}
	span {
		margin-left: 0.5rem;
		color: var(--gris);
	}
</style>
