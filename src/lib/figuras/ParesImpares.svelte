<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista } from './numeros.ts';

	/**
	 * fft: cada llamada, un piso más abajo, con las medidas que le tocan. Al volver, cada pareja de
	 * notas de abajo (una de los pares y otra de los impares) da dos de las de arriba.
	 */
	let { recorrido, actual }: PropsFigura = $props();

	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const total = $derived(lista(llamadas[0]?.datos.senal).length);

	/** Cuánto hay de cada onda en esas medidas, que es lo que acabará en cada casilla. */
	const fuerzas = (medidas: number[]) =>
		medidas.map((_, k) =>
			Math.hypot(
				...[Math.cos, Math.sin].map((f) =>
					medidas.reduce((s, x, i) => s + x * f((2 * Math.PI * k * i) / medidas.length), 0)
				)
			)
		);
	const cajas = $derived.by(() => {
		const todas: {
			desde: number;
			medidas: number[];
			notas: number[];
			nivel: number;
			hijas: number[];
		}[] = [];
		for (const [i, { madre, datos, nivel }] of llamadas.entries()) {
			const medidas = lista(datos.senal).map(Number);
			const suya = madre === null ? null : todas[madre]!;
			const desde = suya ? suya.desde + suya.hijas.length * medidas.length : 0;
			todas.push({ desde, medidas, notas: fuerzas(medidas), nivel, hijas: [] });
			suya?.hijas.push(i);
		}
		return todas;
	});
	const acabada = (i: number) => {
		const { sale } = llamadas[i]!;
		return sale !== null && sale <= actual;
	};
	const visibles = $derived(llamadas.flatMap(({ entra }, i) => (entra <= actual ? [i] : [])));
	const hechos = $derived(recorrido.pasos.slice(0, actual));
	const veces = (linea: number, llamada?: number) =>
		hechos.filter(
			(uno) => uno.linea === linea && (llamada === undefined || uno.llamada === llamada)
		).length;
	/** Lo que se ve en una casilla: la medida que llegó o, si ya está, lo que hay de esa onda. */
	const casilla = $derived((i: number, j: number) => {
		const { medidas, notas } = cajas[i]!;
		const mitad = medidas.length / 2;
		const lista = acabada(i) || (j < mitad ? veces(12, i) > j : veces(13, i) > j - mitad);
		return { lista, texto: decir(lista ? notas[j]! : medidas[j]!, 3) };
	});
	/** La pareja de ahora: de dónde salen y a dónde van. */
	const pareja = $derived.by(() => {
		const i = paso.llamada;
		if (i === undefined || ![11, 12, 13].includes(paso.linea) || acabada(i)) return null;
		const { desde, medidas, nivel } = cajas[i]!;
		const [k, mitad] = [Number(paso.variables.k), medidas.length / 2];
		return { uno: desde + k, otro: desde + k + mitad, nivel };
	});

	const LADO = 40;
	const PISO = 58;
	const pisos = $derived(Math.max(...llamadas.map(({ nivel }) => nivel)) + 1);
	const x = (lugar: number) => lugar * LADO + LADO / 2;
	const multiplica = $derived(veces(11));
</script>

<svg
	viewBox="0 0 {total * LADO} {pisos * PISO - 20}"
	style:max-width="{total * 2.75}rem"
	role="img"
	aria-label="{visibles.length} llamadas. La de ahora tiene {cajas[paso.llamada ?? 0]!.medidas
		.length} medidas"
>
	{#each visibles as i (i)}
		{const { desde, medidas, nivel } = $derived(cajas[i]!)}
		{const esta = $derived(i === paso.llamada && !acabada(i))}
		<rect
			class={['caja', { esta, acabada: acabada(i) }]}
			x={desde * LADO + 2}
			y={nivel * PISO + 2}
			width={medidas.length * LADO - 4}
			height="34"
		/>
		{#each medidas as _, j (j)}
			{const { lista, texto } = $derived(casilla(i, j))}
			<text class={{ onda: lista }} x={x(desde + j)} y={nivel * PISO + 23.5}>{texto}</text>
		{/each}
	{/each}
	{#if pareja}
		{#each [pareja.uno, pareja.otro] as abajo (abajo)}
			{#each [pareja.uno, pareja.otro] as arriba (arriba)}
				<path
					d="M{x(abajo)} {(pareja.nivel + 1) * PISO + 1}L{x(arriba)} {pareja.nivel * PISO + 37}"
				/>
			{/each}
		{/each}
	{/if}
</svg>
<p class="leyenda">
	<span>Medidas</span> <span class="onda">Cuánto hay de cada onda</span>
</p>
<p aria-live="polite">
	<b>{multiplica}</b>
	{multiplica === 1 ? 'multiplicación' : 'multiplicaciones'}. Con la de antes serían
	<b>{decir(total * total)}</b>.
</p>

<style>
	svg {
		display: block;
		width: 100%;
		margin: 0 auto;
	}
	.caja {
		fill: none;
		stroke: var(--tenue);
	}
	.acabada {
		fill: var(--sutil);
		stroke: none;
	}
	.esta {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		text-anchor: middle;
		font-family: var(--mono);
		font-size: 12.5px;
		fill: var(--gris);
	}
	text.onda {
		fill: var(--acento);
		font-weight: 500;
	}
	path {
		fill: none;
		stroke: var(--acento);
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.leyenda {
		display: flex;
		justify-content: center;
		gap: 1rem;
		font-size: 0.75rem;
	}
	.leyenda .onda {
		color: var(--acento);
	}
</style>
