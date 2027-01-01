<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { entero, lista } from './numeros.ts';
	import Tira from './Tira.svelte';

	/** buscar_ordenada: lo descartado se apaga, y se mira siempre el del medio. */
	let { recorrido, actual }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const x = $derived(Number(paso.variables.x));
	const hallada = $derived(paso.devuelve === undefined ? null : entero(paso.devuelve));
	const desde = $derived(entero(paso.variables.desde) ?? 0);
	const hasta = $derived(entero(paso.variables.hasta) ?? Infinity);
	const medio = $derived(paso.linea > 5 && paso.linea < 12 ? entero(paso.variables.medio) : null);

	const valores = $derived(
		lista(paso.variables.lista).map((texto, k) => ({
			texto,
			estado:
				k === hallada
					? ('resultado' as const)
					: k < desde || k > hasta
						? ('vacia' as const)
						: undefined,
			ahora: k === medio && hallada === null
		}))
	);
	const resumen = $derived(
		hallada !== null
			? `El ${x} está en la posición ${hallada}.`
			: desde > hasta
				? `El ${x} no está en la lista.`
				: `El ${x} puede estar entre las posiciones ${desde} y ${Math.min(hasta, valores.length - 1)}.`
	);
</script>

<div role="img" aria-label={resumen}>
	<Tira
		nombre="lista"
		{valores}
		altura={x}
		marcas={[
			{ nombre: 'desde', lugar: entero(paso.variables.desde) },
			{ nombre: 'medio', lugar: medio },
			{ nombre: 'hasta', lugar: entero(paso.variables.hasta) }
		]}
	/>
</div>
