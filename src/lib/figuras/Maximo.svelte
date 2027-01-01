<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { entero, lista } from './numeros.ts';
	import Tira from './Tira.svelte';

	/** buscar_maximo: la barra que resalta es el mejor de los que ya se vieron. */
	let { recorrido, actual }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const mejor = $derived(entero(paso.variables.mejor));
	const mirada = $derived([6, 7].includes(paso.linea) ? entero(paso.variables.i) : null);
	/** Hasta dónde se vio: en la línea 5 todavía no se pasó al siguiente. */
	const vistos = $derived(fin ? Infinity : (mirada ?? entero(paso.variables.i) ?? mejor ?? -1));

	const valores = $derived(
		lista(paso.variables.lista).map((texto, k) => ({
			texto,
			estado:
				k === mejor
					? fin
						? ('resultado' as const)
						: ('hallada' as const)
					: k > vistos
						? ('pendiente' as const)
						: undefined,
			ahora: k === mirada
		}))
	);
	const resumen = $derived(
		mejor === null
			? 'Todavía no se vio ningún número.'
			: `El mejor hasta ahora es el ${valores[mejor]!.texto}, en la posición ${mejor}.`
	);
</script>

<div role="img" aria-label={resumen}>
	<Tira
		nombre="lista"
		{valores}
		marcas={[
			{ nombre: 'mejor', lugar: mejor },
			{ nombre: 'i', lugar: fin ? null : entero(paso.variables.i) }
		]}
	/>
</div>
