<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Filas, { quitar, type Renglon } from './Filas.svelte';
	import { escribirTabla, matriz, subir } from './numeros.ts';

	/** escalonar: la tabla se vuelve una escalera, y el ticket que no decía nada se queda en ceros. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const dada = $derived(matriz(recorrido.pasos[0]!.variables.a));
	const a = $derived(matriz(v.a));
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));
	const dentro = $derived(paso.linea >= 7 && paso.linea <= 18 && !fin);
	const j = $derived(dentro ? Number(v.j) : null);
	const rango = $derived(Number(v.rango ?? 0));

	const orden = $derived.by(() => {
		const suyo = dada.map((_, f) => f);
		for (const { linea, variables } of antes) {
			if (linea !== 11) continue;
			const [r, p] = [Number(variables.rango), Number(variables.p)];
			[suyo[r], suyo[p]] = [suyo[p]!, suyo[r]!];
		}
		return suyo;
	});
	/** En qué columna empieza cada fila ya colocada, y qué columnas se quedaron sin ninguna. */
	const peldanos = $derived(
		antes.filter(({ linea }) => linea === 18).map(({ variables }) => Number(variables.j))
	);
	const libres = $derived(
		recorrido.pasos
			.slice(0, actual + 1)
			.filter(({ linea, variables }) => linea === 10 && Number(variables.p) === dada.length)
			.map(({ variables }) => Number(variables.j))
	);
	const mira = $derived([8, 9, 10, 11].includes(paso.linea) ? Number(v.p) : null);
	const cambia = $derived([15, 16, 17].includes(paso.linea) ? Number(v.i) : null);
	const usada = $derived(paso.linea >= 12 && dentro ? rango : null);

	const muerta = (numeros: string[]) => numeros.every((x) => x === '0');
	const filas = $derived(
		a.map((numeros, f): Renglon => {
			const ticket = `ticket ${orden[f]}`;
			if (paso.linea === 13 && f === rango)
				return { id: orden[f]!, numeros, estado: 'cambia', nota: `entre ${v.pivote}`, viva: true };
			if (f === cambia && f !== rango)
				return {
					id: orden[f]!,
					numeros,
					estado: 'cambia',
					nota: quitar(paso.linea === 17 ? v.factor : undefined, rango),
					viva: true
				};
			return {
				id: orden[f]!,
				numeros,
				estado: muerta(numeros)
					? 'muerta'
					: cambia !== null && f === usada && cambia !== rango
						? 'quita'
						: undefined,
				nota: ticket
			};
		})
	);
	const marca = (f: number, c: number) => {
		if (f === mira && c === j) return 'ahora';
		const empieza = f === usada ? j! : peldanos[f];
		if (empieza === undefined || c < empieza) return undefined;
		return c === empieza ? 'pivote' : 'escalon';
	};
	const cuantos = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;
</script>

<div class="caja">
	<Filas
		{filas}
		aparte
		{marca}
		{libres}
		columna={j}
		{dicha}
		alElegir={alElegir && ((f) => alElegir(`${f}`))}
		alPulsar={alCambiar && ((id, c) => alCambiar([escribirTabla(subir(dada, id, c))], fin))}
	/>
</div>
<p>
	{#if fin}
		<b>{cuantos(rango, 'fila dice', 'filas dicen')} algo.</b>
		{#if libres.length}
			{cuantos(libres.length, 'columna se queda', 'columnas se quedan')} sin fila.
		{:else}
			Cada columna tiene la suya.
		{/if}
	{:else if alElegir}
		Toca la fila.
	{:else}
		{peldanos.length
			? cuantos(peldanos.length, 'fila colocada', 'filas colocadas')
			: 'Todavía no hay ninguna fila colocada'}
	{/if}
</p>

<style>
	.caja {
		display: flex;
		justify-content: center;
	}
	p {
		min-height: 1.25rem;
		margin: 1rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--acento);
	}
</style>
