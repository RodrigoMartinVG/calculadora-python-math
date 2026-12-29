<script lang="ts">
	import Casillas from './Casillas.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	let { recorrido, actual, dicha, alElegir }: PropsFigura = $props();

	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const paso = $derived(recorrido.pasos[actual]!);
	const tachado = $derived(lista(paso.variables.tachado));
	const primos = $derived(lista(paso.variables.primos));
	const cuantos = $derived(lista(recorrido.pasos.at(-1)!.variables.primos).length);
	const fin = $derived(paso.devuelve !== undefined);

	// En la línea 4 todavía se está pasando de un número al siguiente.
	const p = $derived([5, 6, 7, 8].includes(paso.linea) ? paso.variables.p : undefined);
	const multiplo = $derived(paso.linea === 8 ? paso.variables.multiplo : undefined);

	// Al acertar, la pregunta se cierra: esa casilla es lo que va a pasar ahora.
	const acertada = $derived(dicha !== undefined && !alElegir);

	const numeros = $derived(
		Array.from({ length: n + 1 }, (_, i) => {
			const texto = String(i);
			const usada = tachado.length > 0 && i > 1;
			return {
				texto,
				...(i > 1 && { respuesta: texto }),
				...(!usada
					? { estado: 'vacia' as const }
					: tachado[i] === 'True'
						? { estado: 'tachada' as const }
						: primos.includes(texto) && {
								estado: fin ? ('resultado' as const) : ('hallada' as const)
							}),
				ahora: texto === p || texto === multiplo || (acertada && texto === dicha),
				dicha: !acertada && texto === dicha
			};
		})
	);
	const halladas = $derived(
		primos.map((texto) => ({ texto, ...(fin && { estado: 'resultado' as const }) }))
	);
	const resumen = $derived(
		`Números del 0 al ${n}. Primos encontrados: ${primos.join(', ') || 'ninguno todavía'}.`
	);
</script>

<div class="criba" role={alElegir ? 'group' : 'img'} aria-label={resumen}>
	<Casillas nombre="tachado" casillas={numeros} {alElegir} />
	<Casillas nombre="primos" casillas={halladas} total={cuantos} />
</div>

<style>
	.criba {
		display: grid;
		gap: 1.25rem;
		container-type: inline-size;
	}
</style>
