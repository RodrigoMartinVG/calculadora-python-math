<script lang="ts" module>
	import { esquemas } from './esquemas.ts';

	/** Los que se mueven tienen su dibujo aquí; los demás están en esquemas.ts. */
	const CON_MOVIMIENTO: Record<string, number> = {
		mcd: 4,
		multiplicar: 5,
		potencia: 5,
		es_primo: 5,
		raiz: 5,
		criba: 4
	};

	/** Cuántas fases tiene el esquema de un algoritmo, por el nombre de su función. */
	export const fasesDe = (funcion: string) => CON_MOVIMIENTO[funcion] ?? esquemas[funcion]?.fases;
</script>

<script lang="ts">
	// El esquema pequeño de la portada, con el ejemplo de cada ficha.
	let { funcion, fase }: { funcion: string; fase: number } = $props();

	const W = 160;
	const H = 60;

	// mcd(48, 18): lados de los cuadrados y vuelta en la que aparecen.
	const e = W / 48;
	const cuadros = [
		[0, 0, 18, 1],
		[18, 0, 18, 1],
		[36, 0, 12, 2],
		[36, 12, 6, 3],
		[42, 12, 6, 3]
	] as const;

	// multiplicar(13, 24) = 24 + 96 + 192, y potencia(3, 13) = 3¹ × 3⁴ × 3⁸: las vueltas impares de 13.
	const m = W / 13;
	const dobles = [
		{ largo: 1, antes: 0, impar: true },
		{ largo: 2, antes: 1, impar: false },
		{ largo: 4, antes: 1, impar: true },
		{ largo: 8, antes: 5, impar: true }
	];

	// es_primo(91): los puntos se reparten en grupos de 2, de 3… hasta que no sobra ninguno.
	const d = $derived(2 + Math.min(fase, 5));
	const puntos = $derived.by(() => {
		const c = Math.min(W / Math.ceil(91 / d), H / d, 9);
		return Array.from({ length: 91 }, (_, i) => ({
			x: (Math.floor(i / d) + 0.5) * c,
			y: H - ((i % d) + 0.5) * c,
			r: c * 0.32,
			resalta: d === 7 ? i < 7 : i >= 91 - (91 % d)
		}));
	});

	// raiz(30): el tramo donde puede estar la respuesta, vuelta a vuelta.
	const z = W / 31;
	const tramos = [
		[0, 31],
		[0, 15],
		[0, 7],
		[3, 7],
		[5, 7],
		[5, 6]
	] as const;

	// criba(30): cada fase tacha los múltiplos de un primo, y al final quedan los que son.
	const numeros = Array.from({ length: 30 }, (_, i) => ({
		x: (i % 10) * 16 + 1.5,
		y: Math.floor(i / 10) * 21 + 1.5,
		tacha: [2, 3, 5].findIndex((p) => i + 1 > p && (i + 1) % p === 0) + 1,
		primo: i > 0
	}));
</script>

<svg viewBox="-1 -1 {W + 2} {H + 2}" aria-hidden="true">
	{#if funcion === 'mcd'}
		<rect class="trazo" width={W} height={H} />
		{#each cuadros as [x, y, l, f], i (i)}
			<rect
				class={['trazo', 'entra', { ver: fase >= f, fin: i === 4 && fase >= 4 }]}
				x={x * e}
				y={y * e}
				width={l * e}
				height={l * e}
			/>
		{/each}
	{:else if funcion === 'multiplicar'}
		{#each dobles as { largo, antes, impar }, i (i)}
			<rect
				class={['trazo', 'entra', { ver: fase > i }]}
				y={i * 11.5}
				width={largo * m}
				height="7"
			/>
			{#if impar}
				<rect
					class={['suma', { ver: fase > i }]}
					style:transform={fase >= 5 ? `translate(${antes * m}px, ${H - 7 - i * 11.5}px)` : 'none'}
					y={i * 11.5}
					width={largo * m}
					height="7"
				/>
			{/if}
		{/each}
	{:else if funcion === 'potencia'}
		{#each dobles as { largo, impar }, i (i)}
			<rect
				class={['trazo', 'crece', { ver: fase > i, usado: impar && fase >= 5 }]}
				x={(largo - 1) * 7 + i * 10}
				y={H - largo * 7}
				width={largo * 7}
				height={largo * 7}
			/>
		{/each}
	{:else if funcion === 'es_primo'}
		{#each puntos as { x, y, r, resalta }, i (i)}
			<circle
				class={{ resalta }}
				style:transform="translate({x}px, {y}px) scale({r})"
				style:transition-delay="{i * 2}ms"
				r="1"
			/>
		{/each}
	{:else if funcion === 'criba'}
		{#each numeros as { x, y, tacha, primo }, i (i)}
			<g transform="translate({x} {y})">
				<rect
					class={['trazo', { usado: primo && !tacha && fase >= 4, nada: !primo }]}
					width="13"
					height="13"
					rx="2"
				/>
				{#if tacha}
					<path
						class={['raya', { ver: fase >= tacha }]}
						style:transition-delay="{i * 12}ms"
						d="M3 10 10 3"
					/>
				{/if}
			</g>
		{/each}
	{:else if funcion === 'raiz'}
		{#each tramos as [bajo, alto], i (i)}
			<g class={['entra', { ver: fase >= i }]} transform="translate(0 {4 + i * 10.4})">
				<path class="fondo" d="M0 0H{W}" />
				{#if alto - bajo === 1}
					<circle class="hallado" cx={bajo * z} r="3.2" />
				{:else}
					<path class="tramo" d="M{bajo * z} 0H{alto * z}M{bajo * z} -3v6M{alto * z} -3v6" />
				{/if}
			</g>
		{/each}
	{:else}
		{#each esquemas[funcion]?.trazos as { d, texto, x, y, desde, hasta = Infinity, clase }, i (i)}
			{#if texto}
				<text class={['entra', clase, { ver: fase >= desde && fase < hasta }]} {x} {y} dy="0.35em">
					{texto}
				</text>
			{:else}
				<path class={['entra', 'pieza', clase, { ver: fase >= desde && fase < hasta }]} {d} />
			{/if}
		{/each}
	{/if}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	* {
		vector-effect: non-scaling-stroke;
	}
	.trazo {
		fill: transparent;
		stroke: var(--gris);
		stroke-width: 1.1;
		transition:
			fill 0.4s,
			stroke 0.4s,
			opacity 0.4s,
			transform 0.45s var(--curva);
	}
	.nada {
		stroke: var(--linea);
	}
	.raya {
		stroke: var(--gris);
		stroke-width: 1.1;
		transition: opacity 0.2s;
	}
	.entra,
	.crece,
	.raya,
	.suma {
		opacity: 0;
	}
	.entra {
		transition: opacity 0.4s;
	}
	.crece {
		transform-box: fill-box;
		transform-origin: left bottom;
		transform: scale(0.5);
	}
	.ver {
		opacity: 1;
	}
	.crece.ver {
		transform: none;
	}
	.trazo.fin {
		fill: var(--acento);
		stroke: var(--acento);
	}
	.trazo.usado {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.suma {
		fill: var(--acento);
		transition:
			opacity 0.3s,
			transform 0.7s var(--curva);
	}
	circle {
		fill: var(--gris);
		transition:
			transform 0.6s var(--curva),
			fill 0.3s;
	}
	circle.resalta {
		fill: var(--acento);
	}
	.fondo {
		stroke: var(--linea);
	}
	.tramo {
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	circle.hallado {
		fill: var(--acento);
	}
	.pieza {
		fill: none;
		stroke: var(--gris);
		stroke-width: 1.1;
	}
	.pieza.tenue {
		stroke: var(--tenue);
	}
	.pieza.tinte {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.pieza.pleno {
		fill: var(--acento);
		stroke: none;
	}
	text {
		font: 500 12px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	text.tenue {
		font-size: 10px;
		font-weight: 400;
		fill: var(--gris);
	}
</style>
