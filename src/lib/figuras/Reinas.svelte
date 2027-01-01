<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { cifras, leer, lista } from './numeros.ts';
	import Tablero, { seAtacan, type Reina } from './Tablero.svelte';
	import Tamano from './Tamano.svelte';

	/** reinas: el tablero de la llamada de ahora. Al volver atrás, la reina se quita. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const n = $derived(Number(primero.n));
	const fijadas = $derived(lista(primero.puestas).map(Number));
	const v = $derived(paso.variables);
	const puestas = $derived(lista(v.puestas).map(Number));
	const fila = $derived(puestas.length);
	const columna = $derived(v.columna === undefined ? null : Number(v.columna));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	/** El tablero lleno, cuando ya se tiene y va de vuelta. */
	const lleno = $derived(
		leer(fin ? paso.devuelve : paso.linea === 10 ? v.puestas : v.tablero) as number[] | null
	);
	const estadoDe = (f: number): Reina['estado'] => (f < fijadas.length ? 'fija' : undefined);
	const reinas = $derived.by((): Reina[] => {
		const puestasYa = (lleno ?? puestas).map((c, f) => ({ f, c, estado: estadoDe(f) }));
		if (lleno || columna === null) return puestasYa;
		if (paso.linea === 13) return [...puestasYa, { f: fila, c: columna, estado: 'ahora' }];
		if (paso.linea === 14) return [...puestasYa, { f: fila, c: columna, estado: 'quitada' }];
		return puestasYa;
	});
	const mira = $derived(
		paso.linea === 12 && columna !== null ? { f: fila, c: columna } : undefined
	);
	/** Quien ataca la casilla que se prueba: la primera que encuentra `cabe`. Al final, todas. */
	const rayas = $derived.by((): [Reina, Reina][] => {
		if (fin)
			return reinas.flatMap((una, i) =>
				reinas
					.slice(i + 1)
					.filter((otra) => seAtacan(una, otra))
					.map((otra): [Reina, Reina] => [una, otra])
			);
		const ataca = mira && reinas.find((reina) => seAtacan(reina, mira));
		return ataca ? [[ataca, mira]] : [];
	});
	const grises = $derived.by(() => {
		const todas = new Set<string>();
		if (lleno || alElegir) return todas; // mientras se pregunta, no se dice cuáles valen
		for (let f = fila; f < n; f++)
			for (let c = 0; c < n; c++)
				if (puestas.some((suya, g) => seAtacan({ f: g, c: suya }, { f, c })))
					todas.add(`${f},${c}`);
		return todas;
	});
	/** Las que habría que poner si solo se comprobara con el tablero lleno, hasta dar con este. */
	const sinComprobar = $derived.by(() => {
		if (!fin) return 0;
		let suma = 0;
		for (let f = fijadas.length; f < n; f++) {
			const antes = lleno
				? lleno.slice(fijadas.length, f + 1).reduce((cuenta, c) => cuenta * n + c, 0) + 1
				: n ** (f - fijadas.length + 1);
			suma += antes;
		}
		return suma;
	});

	function fijar(f: number, c: number) {
		const nuevas = fijadas.slice(0, f);
		if (fijadas[f] !== c) nuevas.push(c);
		alCambiar?.([`${n}`, `[${nuevas.join(', ')}]`], fin);
	}
</script>

<Tablero
	{n}
	{reinas}
	{grises}
	{rayas}
	{mira}
	dice="Tablero de {n} por {n}. Columnas de las reinas puestas: {(lleno ?? puestas).join(', ') ||
		'ninguna'}"
	tocable={(f) => (alElegir ? f === fila : f <= fijadas.length)}
	alTocar={alElegir ? (_, c) => alElegir(`${c}`) : alCambiar && fijar}
/>
{#if alElegir}
	<p>Toca su casilla, en la fila {fila}.</p>
	<button type="button" aria-pressed={dicha === '-1'} onclick={() => alElegir('-1')}>
		No cabe en ninguna
	</button>
{:else}
	<p>
		{#if fin && lleno}
			Se han puesto {cifras(recorrido.total_llamadas - 1)}. Comprobando solo con el tablero lleno
			serían {cifras(sinComprobar)}.
		{:else if fin}
			Ha mirado todo lo que podía valer{fijadas.length ? ' con esas puestas' : ''}: no hay ninguna
			manera.
		{:else}
			Con una raya, las casillas que ya ataca alguna.
		{/if}
		{#if alCambiar}
			{fijadas.length
				? 'En gris, las que has fijado tú. Toca una para quitarla.'
				: 'Toca una casilla de la fila 0 para fijar ahí la primera.'}
		{/if}
	</p>
{/if}
{#if alCambiar}
	<Tamano
		que="Reinas"
		tamanos={[4, 5, 6, 8]}
		elegido={n}
		alElegir={(cuantas) => alCambiar([`${cuantas}`, '[]'], fin)}
	/>
{/if}

<style>
	p {
		min-height: 2.625rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	button {
		display: block;
		margin: 0.25rem auto 0;
	}
</style>
