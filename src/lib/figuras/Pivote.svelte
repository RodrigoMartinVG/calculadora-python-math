<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Filas, { quitar, type Renglon } from './Filas.svelte';
	import { decir, lista, matriz } from './numeros.ts';

	/**
	 * resolver_estable: la tabla, con la fila que hace los ceros. Debajo, el mismo sistema en una
	 * calculadora de pocas cifras: cambiando las filas de sitio y sin cambiarlas.
	 */
	let { recorrido, actual, dicha, alElegir }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const dada = $derived(matriz(inicio.a).map((fila, f) => [...fila, lista(inicio.b)[f]!]));
	const n = $derived(dada.length);
	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const fin = $derived(paso.devuelve !== undefined);
	const ahora = $derived(actual === 0 ? dada : matriz(v.a));
	const i = $derived(v.i === undefined ? null : Number(v.i));
	const abajo = $derived(paso.linea >= 5 && paso.linea <= 9 && !fin);
	const subiendo = $derived(paso.linea >= 12 && paso.linea <= 13 && !fin);

	const orden = $derived.by(() => {
		const suyo = dada.map((_, f) => f);
		for (const { linea, variables } of recorrido.pasos.slice(0, actual)) {
			if (linea !== 6) continue;
			const [r, p] = [Number(variables.i), Number(variables.p)];
			[suyo[r], suyo[p]] = [suyo[p]!, suyo[r]!];
		}
		return suyo;
	});
	const cambia = $derived([8, 9].includes(paso.linea) && !fin ? Number(v.k) : null);
	const elegida = $derived(
		!abajo ? null : paso.linea === 6 ? Number(v.p) : paso.linea > 6 ? i : null
	);
	/** Los muy pequeños y los muy grandes, como los escribe Python. */
	const num = (x: number) =>
		x && (Math.abs(x) < 1e-4 || Math.abs(x) >= 1e7)
			? x.toPrecision(2).replace('.', ',').replace('-', '−')
			: decir(x, n > 2 ? 3 : 4);
	const filas = $derived(
		ahora.map((numeros, f): Renglon => ({
			id: orden[f]!,
			numeros: numeros.map((x) => num(Number(x))),
			estado: f === cambia ? 'cambia' : cambia !== null && f === elegida ? 'quita' : undefined
		}))
	);
	/** Lo que se le hace a la fila que cambia. Va debajo: a la derecha no cabe si hay decimales. */
	const resta = $derived(
		paso.linea === 9 && cambia !== null
			? `Fila ${cambia} ${quitar(`${Number(v.factor) < 0 ? '-' : ''}${num(Math.abs(Number(v.factor)))}`, i!)}`
			: ''
	);
	const marca = (f: number, c: number) => {
		if (subiendo) return f === i && c >= i! ? (c === i ? 'pivote' : 'escalon') : undefined;
		if (!abajo || c !== i) return undefined;
		return f === elegida ? 'pivote' : f >= i! && elegida === null ? 'ahora' : undefined;
	};

	/** La calculadora de debajo: cada cuenta se apunta con unas pocas cifras. */
	let guarda = $state(3);
	const nombres = $derived(n <= 3 ? ['x', 'y', 'z'].slice(0, n) : dada.map((_, j) => `${j + 1}.ª`));
	function calcular(cambiando: boolean) {
		const c = (x: number) => (Number.isFinite(x) ? Number(x.toPrecision(guarda)) : x);
		const t = dada.map((fila) => fila.map((x) => c(Number(x))));
		for (let r = 0; r < n; r++) {
			if (cambiando) {
				let p = r;
				for (let k = r + 1; k < n; k++) if (Math.abs(t[k]![r]!) > Math.abs(t[p]![r]!)) p = k;
				[t[r], t[p]] = [t[p]!, t[r]!];
			}
			for (let k = r + 1; k < n; k++) {
				const factor = c(t[k]![r]! / t[r]![r]!);
				t[k] = t[k]!.map((x, j) => c(x - c(factor * t[r]![j]!)));
			}
		}
		const salen = Array<number>(n).fill(0);
		for (let r = n - 1; r >= 0; r--) {
			let falta = t[r]![n]!;
			for (let j = r + 1; j < n; j++) falta = c(falta - c(t[r]![j]! * salen[j]!));
			salen[r] = c(falta / t[r]![r]!);
		}
		return salen;
	}
	const buena = $derived(recorrido.ademas as number[]);
	const casos = $derived([
		{ como: 'Sin cambiar filas', salen: calcular(false) },
		{ como: 'Con la mayor arriba', salen: calcular(true) }
	]);
	const mal = (x: number, j: number) => !(Math.abs(x - buena[j]!) <= 0.02 * Math.abs(buena[j]!));
	const escrito = (x: number) => (Number.isFinite(x) ? num(x) : 'no sale');
</script>

<div class={['caja', { muchas: n > 3 }]}>
	<Filas {filas} {marca} raya={n} {dicha} alElegir={alElegir && ((f) => alElegir(`${f}`))} />
	<p>{resta}</p>
</div>
<section>
	<label>
		<span>En una calculadora que guarda {guarda} cifras</span>
		<input
			type="range"
			min="2"
			max="16"
			bind:value={guarda}
			style:--lleno="{((guarda - 2) / 14) * 100}%"
		/>
	</label>
	<table>
		<thead>
			<tr>
				<td></td>
				{#each casos as { como } (como)}<th scope="col">{como}</th>{/each}
				<th scope="col">De verdad</th>
			</tr>
		</thead>
		<tbody>
			{#each buena as x, j (j)}
				<tr>
					<th scope="row">{nombres[j]}</th>
					{#each casos as { como, salen } (como)}
						<td class={{ mal: mal(salen[j]!, j) }}>{escrito(salen[j]!)}</td>
					{/each}
					<td class="buena">{num(x)}</td>
				</tr>
			{/each}
		</tbody>
	</table>
</section>

<style>
	.caja {
		display: grid;
		justify-items: center;
	}
	.muchas :global(.tablero) {
		font-size: 0.6875rem;
	}
	.muchas :global(.casilla) {
		padding: 0 0.1875rem;
	}
	/* Con sitio guardado: así nada se mueve cuando no hay nada que decir. */
	.caja p {
		min-height: 1.25rem;
		margin: 0.5rem 0 0;
		font: 500 0.75rem / 1.25rem var(--mono);
		color: var(--acento);
	}
	section {
		margin-top: 1.25rem;
		padding-top: 1rem;
		border-top: 1px solid var(--linea);
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	table {
		width: 100%;
		margin-top: 0.75rem;
		border-collapse: collapse;
		font-size: 0.8125rem;
	}
	th,
	td {
		padding: 0.35rem 0.25rem;
		border-top: 1px solid var(--linea);
		text-align: right;
		font-weight: 400;
		white-space: normal;
	}
	thead :is(th, td) {
		vertical-align: bottom;
		border-top: 0;
		color: var(--gris);
	}
	tbody th {
		text-align: left;
		color: var(--gris);
	}
	td {
		font-family: var(--mono);
		vertical-align: middle;
	}
	.mal {
		color: var(--mal);
	}
	.buena {
		color: var(--bien);
	}
</style>
