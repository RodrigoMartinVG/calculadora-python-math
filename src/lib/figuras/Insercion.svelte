<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { entero, lista } from './numeros.ts';
	import Tira from './Tira.svelte';

	/** insercion: el número nuevo retrocede entre los que ya están ordenados. */
	let { recorrido, actual, dicha, alElegir }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const i = $derived(entero(paso.variables.i));
	const j = $derived([5, 6, 7].includes(paso.linea) ? entero(paso.variables.j) : null);
	/** En la línea 7 ya se intercambiaron, y `j` todavía no lo sabe. */
	const viajero = $derived(paso.linea === 7 ? j! - 1 : paso.linea === 4 ? i : j);

	/** Quién está en cada lugar: se siguen los intercambios desde el principio. */
	const orden = $derived.by(() => {
		const ids = lista(recorrido.pasos[0]!.variables.lista).map((_, k) => k);
		for (const { linea, variables } of recorrido.pasos.slice(0, actual + 1)) {
			const k = Number(variables.j);
			if (linea === 7) [ids[k - 1], ids[k]] = [ids[k]!, ids[k - 1]!];
		}
		return ids;
	});

	const valores = $derived(
		lista(paso.variables.lista).map((texto, k) => ({
			texto,
			id: orden[k]!,
			nombre: `${texto}, en la posición ${k}`,
			...(alElegir && i !== null && k <= i && { respuesta: `${k}` }),
			estado: fin
				? ('resultado' as const)
				: k > (i ?? 0)
					? ('pendiente' as const)
					: ('hallada' as const),
			ahora: k === viajero,
			dicha: alElegir !== undefined && `${k}` === dicha
		}))
	);
</script>

<div role={alElegir ? 'group' : 'img'} aria-label="Lista: {valores.map((v) => v.texto).join(', ')}">
	<Tira
		nombre="lista"
		{valores}
		marcas={[
			{ nombre: 'i', lugar: fin ? null : i },
			{ nombre: 'j', lugar: fin ? null : j }
		]}
		{alElegir}
	/>
</div>
