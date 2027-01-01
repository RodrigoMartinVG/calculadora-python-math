<script lang="ts">
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual, alElegir }: PropsFigura = $props();

	// Multiplicar y elevar son el mismo dibujo: cada vuelta dobla la barra,
	// y las de número impar bajan a formar el total.
	const SUMA = 5; // la línea que añade la barra al total
	const eleva = $derived('exp' in recorrido.pasos[0]!.variables);
	const base = $derived(recorrido.pasos[0]!.variables.base ?? '');

	const exponente = (n: number) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)]).join('');
	const corto = (texto: string) => (texto.length > 12 ? `${texto.slice(0, 6)}…` : texto);

	const filas = $derived.by(() => {
		let antes = 0;
		return recorrido.vueltas
			.filter((vuelta) => vuelta.numero)
			.map(({ paso, cierre, valores }, i) => {
				const cuenta = Number(eleva ? valores.exp : valores.a);
				const impar = cuenta % 2 === 1;
				const largo = 2 ** i;
				const suma = recorrido.pasos.findIndex((p, j) => j > paso && p.linea === SUMA);
				const fila = {
					paso,
					cierre: cierre ?? Infinity,
					cuenta,
					impar,
					largo,
					antes,
					suma,
					texto: eleva
						? `${corto(valores.base ?? '')}${i ? ` = ${base}${exponente(largo)}` : ''}`
						: (valores.b ?? '')
				};
				if (impar) antes += largo;
				return fila;
			});
	});
	const total = $derived(filas.reduce((suma, fila) => suma + (fila.impar ? fila.largo : 0), 0));
	const acumulado = $derived(recorrido.pasos[actual]!.variables.total ?? '');

	const IZQ = 52;
	const ALTO = 36;
	const ARRIBA = 26;
	let caja = $state(620);
	const s = $derived(Math.max(0, caja - IZQ - 2) / total);
	const vistas = $derived(
		filas.map((fila, i) => ({
			fila,
			y: ARRIBA + i * ALTO,
			visible: actual >= fila.paso,
			ahora: actual >= fila.paso && actual < fila.cierre,
			// Mientras se pregunta si se suma, no se dice.
			par: !fila.impar && (actual >= fila.cierre || !alElegir),
			baja: fila.impar && actual > fila.suma
		}))
	);
	const fondo = $derived(ARRIBA + filas.length * ALTO + 28);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {fondo + 14}"
		role="img"
		aria-label="Barras que se doblan en cada vuelta; las que se usan forman el total"
	>
		<text class="titulo" y="10">{eleva ? 'exp' : 'a'}</text>
		<text class="titulo" x={IZQ} y="10">{eleva ? 'base' : 'b'}</text>
		{#each vistas as { fila, y, visible, ahora, par, baja } (fila.paso)}
			<g class={['fila', { visible, ahora, par }]}>
				<text {y} dy="0.95em">{fila.cuenta}</text>
				<text class="valor" x={IZQ} {y} dy="0.95em">{fila.texto}</text>
				<rect x={IZQ} y={y + 19} width={Math.max(2, fila.largo * s)} height="9" />
			</g>
			{#if fila.impar}
				<rect
					class={['pieza', { visible: baja }]}
					style:transform={baja
						? `translate(${fila.antes * s}px, ${fondo - y - 19}px)`
						: 'translate(0, 0)'}
					x={IZQ}
					y={y + 19}
					width={Math.max(1, fila.largo * s - 1.5)}
					height="12"
				/>
			{/if}
		{/each}
		<text class="titulo" y={fondo} dy="0.8em">total</text>
		<text class="valor" x={IZQ} y={fondo - 8}>
			{acumulado.length > 40 ? corto(acumulado) : acumulado}
		</text>
		<path d="M{IZQ} {fondo + 13.5}H{caja}" />
	</svg>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	text {
		font: 500 13px var(--mono);
		fill: var(--gris);
	}
	.titulo {
		font-weight: 400;
	}
	.valor {
		fill: var(--texto);
	}
	path {
		stroke: var(--linea);
	}
	.fila {
		opacity: 0;
		transition: opacity 0.4s;
	}
	.fila rect {
		fill: transparent;
		stroke: var(--tenue);
		stroke-width: 1.25;
		transition:
			fill 0.4s,
			stroke 0.4s;
	}
	.fila.par rect {
		stroke-dasharray: 3 3;
	}
	.fila.par .valor {
		fill: var(--gris);
	}
	.fila.ahora rect {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.fila.ahora text:first-child {
		fill: var(--acento);
	}
	.pieza {
		opacity: 0;
		fill: var(--acento);
		transition:
			opacity 0.25s,
			transform 0.7s var(--curva);
	}
	.visible {
		opacity: 1;
	}
</style>
