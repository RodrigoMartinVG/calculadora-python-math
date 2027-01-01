<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** acumular: cada total está en la frontera entre dos números. Un tramo son dos fronteras. */
	let { recorrido, actual }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const numeros = $derived(lista(recorrido.pasos[0]!.variables.lista).map(Number));
	const sumas = $derived(lista(paso.variables.sumas).map(Number));
	const n = $derived(numeros.length);

	let caja = $state(374);
	const ancho = $derived(Math.min(58, caja / (n + 1)));
	const x = $derived((frontera: number) => (frontera + 0.5) * ancho);
	const LADO = 40;
	/** Dónde empieza cada fila. */
	const [ARRIBA, ABAJO] = [22, 114];

	/** Los bordes del tramo, y lo que tiene que sumar el que hay que buscar. */
	let desde = $state(0);
	let hasta = $derived(Math.min(2, n));
	const buscado = $derived(numeros.slice(Math.floor(n / 2), n).reduce((a, b) => a + b, 0));

	const dentro = $derived(numeros.slice(desde, hasta));
	const suma = $derived(sumas[hasta]! - sumas[desde]!);
	/** El número que se está sumando ahora. */
	const nuevo = $derived(paso.linea === 4 ? sumas.length - 1 : null);
	const usada = $derived((k: number) => (fin ? k === desde || k === hasta : k === nuevo));
	const signo = (v: number) => `${v}`.replace('-', '−');
	const entre = (v: number) => (v < 0 ? `(${signo(v)})` : `${v}`);

	function llevar(cual: 'desde' | 'hasta', frontera: number) {
		if (cual === 'desde') desde = Math.max(0, Math.min(hasta, Math.round(frontera)));
		else hasta = Math.max(desde, Math.min(n, Math.round(frontera)));
	}
	let dibujo: HTMLDivElement;
	function arrastrar(cual: 'desde' | 'hasta', evento: PointerEvent) {
		if (evento.buttons)
			llevar(cual, (evento.clientX - dibujo.getBoundingClientRect().left) / ancho - 0.5);
	}
	const SALTOS: Record<string, number> = {
		ArrowLeft: -1,
		ArrowDown: -1,
		ArrowRight: 1,
		ArrowUp: 1
	};
	function mover(cual: 'desde' | 'hasta', evento: KeyboardEvent) {
		const salto = SALTOS[evento.key];
		if (!salto) return;
		evento.preventDefault();
		llevar(cual, (cual === 'desde' ? desde : hasta) + salto);
	}
</script>

<div bind:clientWidth={caja}>
	<div class="fronteras" bind:this={dibujo} style:width="{(n + 1) * ancho}px">
		<svg
			viewBox="0 0 {(n + 1) * ancho} 176"
			role="img"
			aria-label="Lista: {numeros.join(', ')}. Totales: {sumas.join(', ') || 'ninguno todavía'}"
		>
			<text class="rotulo" x={x(0) + 2} y="5">lista</text>
			<text class="rotulo" x="2" y={ABAJO + LADO + 15}>sumas</text>
			{#if fin && hasta > desde}
				<rect
					class="tramo"
					x={x(desde)}
					y={ARRIBA - 8}
					width={(hasta - desde) * ancho}
					height={LADO + 16}
				/>
			{/if}
			{#each numeros as numero, k (k)}
				<rect
					class={{ usada: k === nuevo }}
					x={x(k) + 2}
					y={ARRIBA}
					width={ancho - 4}
					height={LADO}
					rx="4"
				/>
				<text x={x(k) + ancho / 2} y={ARRIBA + LADO / 2}>{signo(numero)}</text>
			{/each}
			{#each { length: n + 1 }, k (k)}
				<path
					class={{ usada: usada(k) }}
					d="M{x(k)} {fin && usada(k) ? ARRIBA - 8 : ARRIBA + LADO + 6}V{ABAJO - 6}"
				/>
				<rect
					class={{ usada: usada(k), vacia: sumas[k] === undefined }}
					x={x(k) - ancho / 2 + 2}
					y={ABAJO}
					width={ancho - 4}
					height={LADO}
					rx="4"
				/>
				<text x={x(k)} y={ABAJO + LADO / 2}>{sumas[k] === undefined ? '' : signo(sumas[k])}</text>
			{/each}
			{#if nuevo !== null}
				<!-- Del último total y el número nuevo sale el siguiente. -->
				<path
					class="usada"
					d="M{x(nuevo) + ancho / 2} {ARRIBA + LADO + 6}L{x(nuevo + 1) - 6} {ABAJO - 8}"
				/>
			{/if}
		</svg>
		{#if fin && n > 0}
			{#each [['desde', desde, 'Comienzo del tramo'], ['hasta', hasta, 'Final del tramo']] as const as [cual, lugar, nombre] (cual)}
				<button
					type="button"
					role="slider"
					aria-label={nombre}
					aria-valuemin={cual === 'desde' ? 0 : desde}
					aria-valuemax={cual === 'desde' ? hasta : n}
					aria-valuenow={lugar}
					style:left="{x(lugar)}px"
					onpointerdown={(evento) => evento.currentTarget.setPointerCapture(evento.pointerId)}
					onpointermove={(evento) => arrastrar(cual, evento)}
					onkeydown={(evento) => mover(cual, evento)}
				></button>
			{/each}
		{/if}
	</div>
	<p aria-live="polite">
		{#if !fin}
			Arriba, la lista. Abajo, los totales, cada uno en su frontera.
		{:else if hasta === desde}
			Un tramo vacío: {signo(sumas[hasta]!)} − {entre(sumas[desde]!)} = 0. Separa los dos bordes.
		{:else}
			{dentro.map((v, k) => (k ? entre(v) : signo(v))).join(' + ')}{dentro.length > 1
				? ` = ${signo(suma)}`
				: ''}. Con una resta: {signo(sumas[hasta]!)} − {entre(sumas[desde]!)} = {signo(suma)}.
			{suma === buscado
				? 'Es el que buscabas.'
				: `Mueve los bordes hasta que sume ${signo(buscado)}.`}
		{/if}
	</p>
</div>

<style>
	.fronteras {
		position: relative;
	}
	svg {
		display: block;
		width: 100%;
		height: 176px;
		overflow: visible;
	}
	rect {
		fill: var(--papel);
		stroke: var(--tenue);
	}
	.vacia {
		stroke: var(--linea);
	}
	rect.usada {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.tramo {
		fill: var(--tinte);
		stroke: none;
	}
	path {
		fill: none;
		stroke: var(--linea);
	}
	path.usada {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		font: 500 14px var(--mono);
		text-anchor: middle;
		dominant-baseline: central;
		fill: var(--texto);
	}
	.rotulo {
		font: 13px var(--mono);
		text-anchor: start;
		fill: var(--gris);
	}
	button {
		position: absolute;
		top: 0;
		width: 2.75rem;
		height: 110px;
		padding: 0;
		border: 0;
		transform: translateX(-50%);
		cursor: ew-resize;
		touch-action: none;
	}
	button::after {
		content: '';
		position: absolute;
		top: 81px;
		width: 13px;
		height: 13px;
		border: 2px solid var(--acento);
		border-radius: 50%;
		background: var(--papel);
	}
	p {
		min-height: 4.8em;
		margin: 1rem 0 0;
	}
</style>
