<script lang="ts">
	import { untrack } from 'svelte';
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	/** Hasta dónde llega el plano a cada lado del cero. */
	const R = 5;
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [ux, uy] = $derived(lista(inicio.u).map(Number) as [number, number]);
	const [vx, vy] = $derived(lista(inicio.v).map(Number) as [number, number]);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const eje = $derived(paso.linea === 4 ? Number(paso.variables.i) : null);

	let caja = $state(374);
	const L = $derived(Math.min(34, caja / (2 * R + 1)));
	const lado = $derived((2 * R + 1) * L);
	const x = $derived((valor: number) => lado / 2 + valor * L);
	const y = $derived((valor: number) => lado / 2 - valor * L);

	/** Una flecha desde el cero, con su punta. */
	const flecha = $derived((a: number, b: number) => {
		const largo = Math.hypot(a, b);
		if (!largo) return '';
		const [c, s] = [(a / largo) * 9, (-b / largo) * 9];
		const [px, py] = [x(a), y(b)];
		return `M${x(0)} ${y(0)}L${px} ${py}M${px - c - s * 0.5} ${py - s + c * 0.5}L${px} ${py}L${px - c + s * 0.5} ${py - s - c * 0.5}`;
	});

	const producto = $derived(ux * vx + uy * vy);
	const sinLargo = $derived(!(ux || uy) || !(vx || vy));
	/** Dónde cae la sombra de v sobre la línea de u. */
	const parte = $derived(sinLargo ? 0 : producto / (ux * ux + uy * uy));
	const [sx, sy] = $derived([ux * parte, uy * parte]);
	const recto = $derived(fin && producto === 0 && !sinLargo);
	const esquina = $derived.by(() => {
		const [u, v] = [Math.hypot(ux, uy), Math.hypot(vx, vy)];
		const [a, b, c, d] = [ux / u, uy / u, vx / v, vy / v].map((q) => q * 0.45) as number[];
		return `M${x(a!)} ${y(b!)}L${x(a! + c!)} ${y(b! + d!)}L${x(c!)} ${y(d!)}`;
	});

	const dentro = (valor: number) => Math.max(-R, Math.min(R, Math.round(valor)));
	/** Lo último que se pidió. Python contesta después, y otra tecla ya cuenta desde aquí. */
	let pedida = untrack(() => [vx, vy]) as [number, number];
	function llevar(a: number, b: number) {
		const [nx, ny] = [dentro(a), dentro(b)];
		if (nx === pedida[0] && ny === pedida[1]) return;
		pedida = [nx, ny];
		alCambiar?.([inicio.u ?? '', `[${nx}, ${ny}]`], true);
	}
	let plano: SVGSVGElement;
	function llevarA({ clientX, clientY }: MouseEvent) {
		const { left, top } = plano.getBoundingClientRect();
		llevar((clientX - left - lado / 2) / L, -(clientY - top - lado / 2) / L);
	}
	const FLECHAS: Record<string, [number, number]> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, 1],
		ArrowDown: [0, -1]
	};
	function mover(evento: KeyboardEvent) {
		const salto = FLECHAS[evento.key];
		if (!salto) return;
		evento.preventDefault();
		llevar(pedida[0] + salto[0], pedida[1] + salto[1]);
	}
</script>

<div class="caja" bind:clientWidth={caja}>
	<div class="plano" style:width="{lado}px">
		<!-- Con el teclado se mueve la punta, que es un botón. -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
		<svg
			bind:this={plano}
			viewBox="0 0 {lado} {lado}"
			role="img"
			aria-label="Dos flechas desde el cero: u llega a {ux}, {uy} y v llega a {vx}, {vy}"
			onclick={llevarA}
		>
			{#each { length: 2 * R + 1 }, i (i)}
				<path
					class={['guia', { eje: i === R }]}
					d="M{x(i - R)} {L / 2}V{lado - L / 2}M{L / 2} {y(i - R)}H{lado - L / 2}"
				/>
			{/each}
			{#if fin && !sinLargo}
				<path class="cae" d="M{x(vx)} {y(vy)}L{x(sx)} {y(sy)}" />
				<path class="sombra" d="M{x(0)} {y(0)}L{x(sx)} {y(sy)}" />
			{/if}
			{#if recto}<path class="recto" d={esquina} />{/if}
			<path class="flecha" d={flecha(ux, uy)} />
			<path class="flecha" d={flecha(vx, vy)} />
			{#if eje === 0}
				<path class="sombra" d="M{x(0)} {y(0) - 4}H{x(ux)}M{x(0)} {y(0) + 4}H{x(vx)}" />
			{:else if eje === 1}
				<path class="sombra" d="M{x(0) - 4} {y(0)}V{y(uy)}M{x(0) + 4} {y(0)}V{y(vy)}" />
			{/if}
			<text x={x(ux) + (ux < 0 ? -14 : 14)} y={y(uy)} dy="0.35em">u</text>
			<text x={x(vx) + (vx < 0 ? -18 : 18)} y={y(vy)} dy="0.35em">v</text>
		</svg>
		<button
			type="button"
			aria-label="Punta de v, en {vx}, {vy}. Se mueve con las flechas del teclado"
			style:left="{x(vx)}px"
			style:top="{y(vy)}px"
			onkeydown={mover}
			onpointerdown={(evento) => evento.currentTarget.setPointerCapture(evento.pointerId)}
			onpointermove={(evento) => evento.buttons && llevarA(evento)}
		></button>
	</div>
	<p aria-live="polite">
		{#if !fin}
			Se multiplica lo que avanzan en la misma dirección.
		{:else if recto}
			Da 0: son perpendiculares, y la sombra de v desaparece. Busca otra posición que también dé 0.
		{:else if sinLargo}
			Da 0 porque una de las flechas no tiene largo.
		{:else if producto > 0}
			En azul, la sombra de v sobre u. Arrastra la punta de v hasta que el producto dé 0.
		{:else}
			La sombra de v cae del otro lado: el producto es negativo. Sigue buscando el 0.
		{/if}
	</p>
</div>

<style>
	.plano {
		position: relative;
	}
	svg {
		display: block;
		width: 100%;
		cursor: pointer;
	}
	path {
		fill: none;
	}
	.guia {
		stroke: var(--linea);
	}
	.eje {
		stroke: var(--tenue);
	}
	.flecha {
		stroke: var(--texto);
		stroke-width: 1.75;
		stroke-linejoin: round;
	}
	.sombra {
		stroke: var(--acento);
		stroke-width: 4;
	}
	.cae {
		stroke: var(--gris);
		stroke-dasharray: 3 4;
	}
	.recto {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	text {
		font: 500 14px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	button {
		position: absolute;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		transform: translate(-50%, -50%);
		cursor: grab;
		touch-action: none;
	}
	button::after {
		content: '';
		width: 13px;
		height: 13px;
		border: 2px solid var(--acento);
		border-radius: 50%;
		background: var(--papel);
	}
	button:active {
		cursor: grabbing;
	}
	p {
		min-height: 3.2em;
		margin: 0.75rem 0 0;
	}
</style>
