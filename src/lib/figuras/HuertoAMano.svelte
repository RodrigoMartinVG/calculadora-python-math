<script lang="ts">
	import { cifras } from './numeros.ts';

	/** Un huerto al que se le corren dos vallas. Lo que gana son dos tiras, y una esquina que no es nada. */
	const [LARGO, ANCHO] = [10, 6];
	const CUANTO = [2, 1, 0.5, 0.1, 0.01];
	let cual = $state(0);
	const corre = $derived(CUANTO[cual]!);
	const derecha = $derived(corre * ANCHO);
	const abajo = $derived(corre * LARGO);
	const esquina = $derived(corre * corre);
	const gana = $derived(derecha + abajo + esquina);
	const medida = $derived(corre < 1 ? `${cifras(corre * 100)} cm` : `${corre} m`);
	const numero = (n: number) => String(Number(n.toFixed(4))).replace('.', ',');
</script>

<label>
	<span>Cada valla se corre <b>{medida}</b></span>
	<input
		type="range"
		min="0"
		max={CUANTO.length - 1}
		bind:value={cual}
		aria-valuetext={medida}
		style:--lleno="{(cual / (CUANTO.length - 1)) * 100}%"
	/>
</label>
<svg
	viewBox="-0.9 -0.9 14 9.9"
	role="img"
	aria-label="Un huerto de {LARGO} por {ANCHO} metros, con una tira a la derecha, otra abajo y una esquina"
>
	<rect class="huerto" width={LARGO} height={ANCHO} />
	<rect class="tira" x={LARGO} width={corre} height={ANCHO} />
	<rect class="tira" y={ANCHO} width={LARGO} height={corre} />
	<rect class="esquina" x={LARGO} y={ANCHO} width={corre} height={corre} />
	<text x={LARGO / 2} y="-0.3">10 m</text>
	<text x="-0.3" y={ANCHO / 2} transform="rotate(-90 -0.3 {ANCHO / 2})">6 m</text>
	<text x={LARGO / 2} y={ANCHO / 2 + 0.2}>60 m²</text>
</svg>
<dl>
	<div>
		<dt>La tira de la derecha</dt>
		<dd>{numero(derecha)} m²</dd>
	</div>
	<div>
		<dt>La tira de abajo</dt>
		<dd>{numero(abajo)} m²</dd>
	</div>
	<div class="esquina">
		<dt>La esquina</dt>
		<dd>{numero(esquina)} m²</dd>
	</div>
	<div class="total">
		<dt>Lo que gana, por cada metro que se corren</dt>
		<dd>{numero(gana / corre)}</dd>
	</div>
</dl>

<style>
	label {
		display: grid;
		gap: 0.25rem;
		width: min(100%, 20rem);
		margin-inline: auto;
		text-align: center;
		font-size: 0.875rem;
	}
	input {
		width: 100%;
		accent-color: var(--acento);
	}
	svg {
		display: block;
		width: min(100%, 26rem);
		margin: 0.5rem auto;
	}
	rect {
		stroke: var(--papel);
		stroke-width: 0.06;
		transition: all 0.4s var(--curva);
	}
	.huerto {
		fill: var(--tinte);
	}
	.tira {
		fill: var(--acento);
	}
	svg .esquina {
		fill: var(--gris);
	}
	text {
		font: 500 0.55px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	dl {
		display: grid;
		gap: 0.25rem;
		width: min(100%, 22rem);
		margin: 0 auto;
		font-size: 0.875rem;
	}
	div {
		display: flex;
		justify-content: space-between;
		gap: 1rem;
	}
	dt {
		color: var(--gris);
	}
	dd {
		margin: 0;
		font: 500 0.875rem/1.5 var(--mono);
		white-space: nowrap;
	}
	.total {
		padding-top: 0.25rem;
		border-top: 1px solid var(--linea);
	}
	.total dt {
		color: var(--texto);
	}
	.total dd {
		color: var(--acento);
	}
</style>
