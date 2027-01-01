<script lang="ts">
	import { decir } from './numeros.ts';

	/**
	 * Dos condiciones, como dos rectas que se cruzan en (1, 1). Un total puede estar un poco mal: la
	 * segunda recta se mueve, y el cruce resbala por la primera. Cuanto más se parecen, más lejos.
	 */
	let separa = $state(60);
	let mal = $state(0);
	/** Lo que la segunda recta gira respecto a la primera, en grados. */
	const giro = $derived(-45 + separa);
	const ANCHO = 0.08;

	const LADO = 220;
	const escala = LADO / 4;
	const x = (v: number) => (v + 1) * escala;
	const y = (v: number) => LADO - (v + 1) * escala;
	const radianes = (grados: number) => (grados * Math.PI) / 180;
	/** Dónde cruza la primera, x + y = 2, si la segunda se aparta `cuanto` de (1, 1). */
	const cruce = (cuanto: number) => {
		const avanza = (cuanto * ANCHO) / Math.sin(radianes(separa));
		return [1 - avanza * Math.SQRT1_2, 1 + avanza * Math.SQRT1_2] as const;
	};
	const punto = $derived(cruce(mal));
	const puntas = $derived([cruce(-1), cruce(1)] as const);
	const recta = (grados: number, aparta: number) => {
		const [dx, dy] = [Math.cos(radianes(grados)), Math.sin(radianes(grados))];
		const [px, py] = [1 - dy * aparta, 1 + dx * aparta];
		return `M${x(px - 6 * dx)} ${y(py - 6 * dy)}L${x(px + 6 * dx)} ${y(py + 6 * dy)}`;
	};
	const id = $props.id();
</script>

<svg
	viewBox="0 0 {LADO} {LADO}"
	role="img"
	aria-label="Dos rectas que se cruzan en {decir(punto[0], 3)} y {decir(punto[1], 3)}"
>
	<clipPath {id}><rect width={LADO} height={LADO} /></clipPath>
	<path class="eje" d="M{x(0)} 0V{LADO}M0 {y(0)}H{LADO}" />
	<g clip-path="url(#{id})">
		<path
			class="sitios"
			d="M{x(puntas[0][0])} {y(puntas[0][1])}L{x(puntas[1][0])} {y(puntas[1][1])}"
		/>
		<path class="una" d={recta(-45, 0)} />
		<path class="otra" d={recta(giro, mal * ANCHO)} />
		<circle cx={x(punto[0])} cy={y(punto[1])} r="5" />
	</g>
</svg>
<p aria-live="polite">
	Se cruzan en <b>{decir(punto[0], 3)}</b> y <b>{decir(punto[1], 3)}</b>. Según lo que falle el
	total, el primero sale entre {decir(puntas[1][0], 3)} y {decir(puntas[0][0], 3)}.
</p>
<label>
	<span>Cuánto se separan: {separa} grados</span>
	<input
		type="range"
		min="3"
		max="90"
		bind:value={separa}
		style:--lleno="{((separa - 3) / 87) * 100}%"
	/>
</label>
<label>
	<span>Cuánto falla el segundo total</span>
	<input
		type="range"
		min="-1"
		max="1"
		step="0.1"
		bind:value={mal}
		style:--lleno="{((mal + 1) / 2) * 100}%"
	/>
</label>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 15rem;
		margin: 0 auto;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.una {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	.otra {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	.sitios {
		stroke: var(--tinte);
		stroke-width: 12;
		stroke-linecap: round;
	}
	circle {
		fill: var(--acento);
	}
	p {
		min-height: 2.5rem;
		margin: 0.75rem 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	label {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
