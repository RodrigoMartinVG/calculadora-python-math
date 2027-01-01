<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista, matriz } from './numeros.ts';

	/**
	 * minimos_cuadrados: cada medida, lo que tendría que haber salido con una respuesta y lo que se
	 * equivoca, hecho cuadrado. La respuesta se mueve a mano, para intentar ganarle a la función.
	 */
	let { recorrido, actual }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const a = $derived(matriz(recorrido.pasos[0]!.variables.a).map((fila) => fila.map(Number)));
	const b = $derived(lista(recorrido.pasos[0]!.variables.b).map(Number));
	const n = $derived(a[0]!.length);
	const buena = $derived(lista(recorrido.resultado ?? undefined).map(Number));
	const NOMBRES = ['x', 'y', 'z'];

	const da = (fila: number[], x: number[]) => fila.reduce((suma, c, j) => suma + c * x[j]!, 0);
	const cuadrados = $derived((x: number[]) =>
		a.reduce((suma, fila, i) => suma + (da(fila, x) - b[i]!) ** 2, 0)
	);
	/** Para empezar, cada incógnita vale lo que dice la primera medida que solo la tiene a ella. */
	const primera = $derived(
		Array.from({ length: n }, (_, j) => {
			const sola = a.findIndex((fila) => fila.every((c, k) => (k === j ? c !== 0 : c === 0)));
			return sola < 0 ? 0 : b[sola]! / a[sola]![j]!;
		})
	);
	let mia = $derived(primera);
	/** Lo que se puede mover cada una: que quepa la buena, sin que esté en el medio. */
	const margen = $derived.by(() => {
		const lejos = Math.max(...primera.map((x, j) => Math.abs(x - buena[j]!)), 0.1);
		return Number((lejos * 3).toPrecision(1));
	});
	const mios = $derived(cuadrados(mia));
	const suyos = $derived(cuadrados(buena));
	/** Con esto, el mayor de los cuadrados del principio ocupa el sitio que hay. */
	const SITIO = 34;
	const escala = $derived(
		SITIO / Math.max(...a.map((fila, i) => Math.abs(da(fila, primera) - b[i]!)), 1e-9)
	);
	const lado = $derived((i: number) => Math.min(SITIO, Math.abs(da(a[i]!, mia) - b[i]!) * escala));
	const ecuaciones = $derived.by(() => {
		const { juntas, totales } = paso.variables;
		if (!juntas) return [];
		const filas = matriz(juntas).map((fila) => fila.map(Number));
		const suyos = totales ? lista(totales).map(Number) : [];
		return filas.map((fila, i) => {
			const suma = fila.map((c, j) => `${decir(c, 4)}${NOMBRES[j]}`).join(' + ');
			return `${suma.replaceAll('+ −', '− ')} = ${suyos.length ? decir(suyos[i]!, 4) : '…'}`;
		});
	});
	const gana = $derived(mios <= suyos * 1.0001 + 1e-9);
	function mover(j: number, valor: number) {
		mia = mia.map((x, k) => (k === j ? valor : x));
	}
</script>

<table>
	<thead>
		<tr>
			{#each NOMBRES.slice(0, n) as nombre (nombre)}<th scope="col">{nombre}</th>{/each}
			<th scope="col">Medido</th>
			<th scope="col">Saldría</th>
			<th scope="col">Falla</th>
		</tr>
	</thead>
	<tbody>
		{#each a as fila, i (i)}
			<tr>
				{#each fila as c, j (j)}<td class="c">{decir(c, 3)}</td>{/each}
				<td>{decir(b[i]!, 4)}</td>
				<td>{decir(da(fila, mia), 4)}</td>
				<td class="falla">
					<span>{decir(da(fila, mia) - b[i]!, 3)}</span>
					<i style:width="{lado(i)}px" style:height="{lado(i)}px"></i>
				</td>
			</tr>
		{/each}
	</tbody>
</table>

<div class="mueve">
	{#each NOMBRES.slice(0, n) as nombre, j (nombre)}
		{const [desde, hasta] = $derived([primera[j]! - margen, primera[j]! + margen])}
		<label>
			<span>{nombre} = <b>{decir(mia[j]!, 3)}</b></span>
			<input
				type="range"
				min={desde}
				max={hasta}
				step={margen / 60}
				value={mia[j]}
				oninput={(evento) => mover(j, evento.currentTarget.valueAsNumber)}
				style:--lleno="{((mia[j]! - desde) / (hasta - desde)) * 100}%"
			/>
		</label>
	{/each}
</div>
<p aria-live="polite">
	Con tus números, los cuadrados suman <b>{decir(mios, 3)}</b>.
	{#if fin}
		Con los de la función, <b>{decir(suyos, 3)}</b>{gana ? ': empate.' : '.'}
	{/if}
</p>
{#if fin}
	<div class="mandos">
		<button type="button" onclick={() => (mia = buena)}>Poner los de la función</button>
	</div>
{/if}
{#if ecuaciones.length}
	<div class="ecuaciones">
		<span>{a.length} medidas, {n === 1 ? 'una ecuación' : `${n} ecuaciones`}</span>
		{#each ecuaciones as una, i (i)}<code>{una}</code>{/each}
	</div>
{/if}

<style>
	table {
		width: 100%;
		margin: 0;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}
	th {
		padding: 0.25rem;
		font-weight: 400;
		color: var(--gris);
		text-align: right;
	}
	td {
		height: 2.5rem;
		vertical-align: middle;
		padding: 0 0.25rem;
		border-top: 1px solid var(--linea);
		font-family: var(--mono);
		text-align: right;
	}
	.c {
		color: var(--gris);
	}
	.falla {
		width: 6.5rem;
		white-space: nowrap;
	}
	.falla span {
		display: inline-block;
		width: 3.4rem;
		vertical-align: middle;
	}
	i {
		display: inline-block;
		margin-left: 0.5rem;
		vertical-align: middle;
		background: var(--tinte);
		box-shadow: inset 0 0 0 1px var(--acento);
	}
	/* El número no se mueve cuando el cuadrado crece. */
	.falla {
		text-align: left;
	}
	.falla span {
		text-align: right;
	}
	.mueve {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.75rem;
	}
	label {
		display: grid;
		grid-template-columns: 5.5rem 1fr;
		align-items: center;
		font-size: 0.8125rem;
	}
	label span {
		font-family: var(--mono);
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		margin-top: 0.5rem;
		text-align: center;
	}
	.ecuaciones {
		display: grid;
		justify-items: center;
		gap: 0.25rem;
		margin-top: 0.75rem;
		padding-top: 0.75rem;
		border-top: 1px solid var(--linea);
		font-size: 0.8125rem;
		color: var(--gris);
	}
	code {
		font-size: 0.8125rem;
		color: var(--texto);
	}
</style>
