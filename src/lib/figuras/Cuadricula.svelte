<script lang="ts" module>
	export interface Celda {
		texto?: string;
		/** Sin estado, todavía no se ha llegado a ella. */
		estado?: 'hecha' | 'espera' | 'usada' | 'ahora' | 'resultado' | undefined;
	}
	/** Una casilla: su fila y su columna. */
	export type Lugar = [number, number];
</script>

<script lang="ts">
	/** Una tabla que se rellena, con un nombre en cada fila y en cada columna, y un camino por ella. */
	interface Props {
		filas: string[];
		columnas: string[];
		celdas: Celda[][];
		/** Qué son las filas y qué son las columnas, en una palabra. */
		deFilas: string;
		deColumnas: string;
		/** Las casillas por las que pasa, en orden. */
		camino?: Lugar[];
		/** El sitio que hay, en píxeles. */
		ancho: number;
	}
	let { filas, columnas, celdas, deFilas, deColumnas, camino = [], ancho }: Props = $props();

	const IZQUIERDA = 18;
	const ARRIBA = 38;
	const paso = $derived(
		Math.min(38, Math.floor((ancho - IZQUIERDA - 2) / Math.max(1, columnas.length)))
	);
	const lado = $derived(paso - 4);
	const x = (columna: number) => IZQUIERDA + (columna + 0.5) * paso;
	const y = (fila: number) => ARRIBA + (fila + 0.5) * paso;
	const total = $derived(IZQUIERDA + columnas.length * paso);
	const linea = $derived(camino.map(([f, c], i) => `${i ? 'L' : 'M'}${x(c)} ${y(f)}`).join(''));
	const letra = $derived(Math.min(14, lado * 0.52));
</script>

{#if ancho > 0}
	<svg width={total} height={ARRIBA + filas.length * paso}>
		<text class="eje" x="0" y="8" text-anchor="start">{deFilas} ↓</text>
		<text class="eje" x={total - 2} y="8" text-anchor="end">{deColumnas} →</text>
		{#each columnas as nombre, c (c)}<text x={x(c)} y="27">{nombre}</text>{/each}
		{#each filas as nombre, f (f)}<text x={IZQUIERDA / 2 - 2} y={y(f)}>{nombre}</text>{/each}
		{#each celdas as fila, f (f)}
			{#each fila as { estado }, c (c)}
				<rect
					class={estado}
					x={x(c) - lado / 2}
					y={y(f) - lado / 2}
					width={lado}
					height={lado}
					rx="4"
				/>
			{/each}
		{/each}
		{#if camino.length > 1}<path d={linea} />{/if}
		{#each celdas as fila, f (f)}
			{#each fila as { texto, estado }, c (c)}
				{#if texto}
					<text class={['valor', estado]} x={x(c)} y={y(f)} style:font-size="{letra}px">
						{texto}
					</text>
				{:else if estado === 'espera'}
					<circle cx={x(c)} cy={y(f)} r="2.5" />
				{/if}
			{/each}
		{/each}
	</svg>
{/if}

<style>
	svg {
		display: block;
		margin-inline: auto;
		overflow: visible;
	}
	text {
		font: 500 0.75rem var(--mono);
		fill: var(--gris);
		text-anchor: middle;
		dominant-baseline: central;
	}
	.eje {
		font-size: 0.6875rem;
	}
	.eje[text-anchor='start'] {
		text-anchor: start;
	}
	.eje[text-anchor='end'] {
		text-anchor: end;
	}
	rect {
		fill: var(--papel);
		stroke: var(--linea);
		transition:
			fill 0.3s,
			stroke 0.3s;
	}
	rect.hecha {
		stroke: var(--tenue);
	}
	rect:is(.espera, .usada, .ahora) {
		stroke: var(--acento);
	}
	rect.usada {
		stroke-width: 1.5;
	}
	rect.ahora {
		fill: var(--tinte);
		stroke-width: 1.5;
	}
	rect.resultado {
		fill: var(--acento);
		stroke: var(--acento);
	}
	path {
		fill: none;
		stroke: var(--acento);
		stroke-width: 1.5;
		stroke-linejoin: round;
	}
	circle {
		fill: var(--acento);
	}
	/* El camino pasa por detrás de los números. */
	.valor {
		fill: var(--texto);
		stroke: var(--papel);
		stroke-width: 4px;
		stroke-linejoin: round;
		paint-order: stroke;
	}
	.valor.ahora {
		stroke: var(--tinte);
	}
	.valor.resultado {
		fill: var(--sobre-acento);
		stroke: var(--acento);
	}
</style>
