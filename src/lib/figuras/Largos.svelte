<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { cifras } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** potencia_modular: lo largo que sería cada número sin quitar vueltas, y lo que ocupa. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const [base, exp] = $derived([Number(primero.base), Number(primero.exp)]);
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));

	/** Las cifras de `base` elevado a `n`, sin calcularlo. */
	const largo = $derived((n: number) =>
		base > 1 ? Math.floor(n * Math.log10(base) + 1e-9) + 1 : 1
	);

	/** Cada valor que ha tenido `base`, y si se ha usado. */
	const bases = $derived.by(() => {
		const todas = [{ vale: primero.base!, eleva: 1, usada: false }];
		for (const [i, { linea }] of antes.entries()) {
			const despues = recorrido.pasos[i + 1]!.variables;
			if (linea === 5) todas.at(-1)!.usada = true;
			if (linea === 7)
				todas.push({ vale: despues.base!, eleva: todas.at(-1)!.eleva * 2, usada: false });
		}
		// La última que se calcula ya no hace falta.
		return todas.length > 1 && Number(v.exp) === 0 ? todas.slice(0, -1) : todas;
	});
	const lleva = $derived(
		bases.filter(({ usada }) => usada).reduce((suma, { eleva }) => suma + eleva, 0)
	);
	const filas = $derived(Math.max(1, Math.floor(Math.log2(Math.max(1, exp))) + 1));
	const mayor = $derived(Math.max(largo(exp), largo(2 ** (filas - 1)), 1));
	const deCifras = (n: number) => `${cifras(n)} ${n === 1 ? 'cifra' : 'cifras'}`;
	const ahora = $derived(paso.linea === 7 ? -1 : bases.length - 1);
</script>

{#snippet barras(eleva: number, vale: string)}
	<span class="barras">
		<span class="entera" style:width="{(100 * largo(eleva)) / mayor}%"></span>
		<span class="queda" style:width="{(100 * vale.length) / mayor}%"></span>
	</span>
	<span class="cuantas">{deCifras(largo(eleva))}</span>
{/snippet}

<div class="titulos">
	<span>sin quitar vueltas</span><span>en el reloj de {cifras(Number(primero.m))}</span>
</div>
<ol style:min-height="{filas * 2.125}rem">
	{#each bases as { vale, eleva, usada }, i (i)}
		<li class={{ usada, ahora: i === ahora && !fin }}>
			<span class="cual">{base}<sup>{cifras(eleva)}</sup></span>
			{@render barras(eleva, vale)}
			<b>{vale}</b>
		</li>
	{/each}
</ol>
<div class="total">
	<span class="cual">{base}<sup>{cifras(lleva)}</sup></span>
	{@render barras(lleva, v.total ?? '1')}
	<b>{v.total ?? '1'}</b>
</div>
<p>
	{#if alElegir}
		{v.base} × {v.base}, y fuera las vueltas.
	{:else if fin}
		{#if largo(exp) < primero.m!.length}
			Con estos datos, el número entero ya cabía en el reloj. Prueba con un exponente más grande.
		{:else}
			El número entero tendría {deCifras(largo(exp))}. No se ha llegado a escribir nunca.
		{/if}
	{:else}
		Con borde azul, las que se usan. Debajo, lo que se lleva multiplicado.
	{/if}
</p>
{#if alCambiar}
	<Tamano
		que="exp"
		tamanos={[13, 100, 1000]}
		elegido={exp}
		alElegir={(n) => alCambiar([primero.base!, `${n}`, primero.m!], fin)}
	/>
{/if}

<style>
	.titulos {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.375rem;
		font-size: 0.6875rem;
		color: var(--gris);
	}
	.titulos span:last-child {
		color: var(--acento);
	}
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li,
	.total {
		display: grid;
		grid-template-columns: 3.25rem 1fr 4.5rem minmax(2.25rem, auto);
		align-items: center;
		gap: 0.5rem;
		height: 1.875rem;
		margin-bottom: 0.25rem;
		padding: 0 0.5rem;
		font: 0.75rem var(--mono);
		border: 1px solid transparent;
		border-radius: 5px;
	}
	li.usada {
		border-color: var(--acento);
	}
	li.ahora {
		background: var(--tinte);
	}
	.total {
		height: 2.25rem;
		margin-top: 0.5rem;
		border-color: var(--tenue);
	}
	sup {
		font-size: 0.625rem;
		line-height: 0;
	}
	.barras {
		display: grid;
		gap: 2px;
	}
	.barras span {
		min-width: 2px;
		height: 5px;
		border-radius: 2px;
		transition: width 0.6s var(--curva);
	}
	.entera {
		background: var(--gris);
	}
	.queda {
		background: var(--acento);
	}
	.cuantas {
		font-size: 0.6875rem;
		text-align: right;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		text-align: right;
		color: var(--acento);
	}
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
