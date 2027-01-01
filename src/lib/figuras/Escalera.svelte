<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// La tabla que se hace en papel: a la izquierda lo que queda, a la derecha sus divisores.
	const n = $derived(recorrido.pasos[0]!.variables.n ?? '');
	const paso = $derived(recorrido.pasos[actual]!);
	const total = $derived(lista(recorrido.resultado ?? '').length + 1);
	const fin = $derived(paso.devuelve !== undefined);

	const filas = $derived.by(() => {
		const filas: { queda: string; factor?: string }[] = [{ queda: n }];
		recorrido.pasos.slice(0, actual).forEach(({ linea, variables }, i) => {
			if (linea === 6) filas.at(-1)!.factor = variables.d ?? '';
			if (linea === 7) filas.push({ queda: recorrido.pasos[i + 1]!.variables.n ?? '' });
			if (linea === 11) {
				filas.at(-1)!.factor = variables.n ?? '';
				filas.push({ queda: '1' });
			}
		});
		return filas;
	});
	const factores = $derived(filas.flatMap(({ factor }) => (factor ? [factor] : [])));
	const queda = $derived(filas.at(-1)!);
	/** El divisor que se está probando, que todavía no se sabe si vale. */
	const prueba = $derived([4, 5, 6, 9].includes(paso.linea) ? paso.variables.d : undefined);
	const producto = $derived(
		[...factores, ...(queda.factor || queda.queda === '1' ? [] : [queda.queda])].join(' × ')
	);
</script>

<div role="img" aria-label="{n} = {producto}">
	<dl style:--filas={total}>
		{#each filas as { queda, factor }, i (i)}
			<dt class={{ ahora: i === filas.length - 1 && !fin }}>{queda}</dt>
			<dd class={{ prueba: !factor, fin, falla: paso.linea === 9 && !factor }}>
				{factor ?? (i === filas.length - 1 ? prueba : '')}
			</dd>
		{/each}
	</dl>
	<p>{n} = {producto}</p>
</div>

<style>
	div {
		font: 500 1.0625rem/1 var(--mono);
	}
	dl {
		display: grid;
		grid-template-columns: max-content 6rem;
		grid-auto-rows: 2.25rem;
		align-content: start;
		min-height: calc(var(--filas) * 2.25rem);
		margin: 0;
	}
	dt,
	dd {
		display: flex;
		align-items: center;
		margin: 0;
		padding: 0 1.25rem;
	}
	dt {
		justify-content: flex-end;
		padding-left: 0;
		border-right: 1.25px solid var(--texto);
	}
	dt.ahora {
		color: var(--acento);
	}
	.prueba {
		font-weight: 400;
		color: var(--gris);
	}
	.falla {
		text-decoration: line-through;
	}
	.fin {
		color: var(--acento);
	}
	p {
		margin: 1.25rem 0 0;
		line-height: 1.5;
	}
</style>
