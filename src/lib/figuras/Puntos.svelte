<script lang="ts">
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// n puntos repartidos en grupos de d. Si no sobra ninguno, d y n / d son divisores.
	const ALTO = 230;
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const paso = $derived(recorrido.pasos[actual]!);
	const delPaso = $derived(Number(paso.variables.d ?? 1));

	// También se puede elegir el alto a mano, hasta que se avanza otro paso.
	let elegido = $state<{ alto: number; paso: number } | null>(null);
	let visto = $state(0);
	const aMano = $derived(elegido?.paso === actual);
	const d = $derived(aMano && elegido ? elegido.alto : delPaso);
	function elegir(alto: number) {
		elegido = { alto, paso: actual };
		visto = Math.max(visto, alto);
	}

	const grupos = $derived(Math.floor(n / d));
	const sobran = $derived(n % d);
	const divide = $derived(sobran === 0 && d > 1 && (aMano || d < n));
	// Lo que sobra se señala al probar d; al empezar la vuelta todavía no se sabe.
	const probando = $derived(aMano || [6, 7, 8].includes(paso.linea));

	/** Las parejas que ya salieron. Las que pasan de la raíz son otras del revés. */
	const parejas = $derived(
		Array.from({ length: Math.min(visto, n) }, (_, i) => i + 1)
			.filter((d) => n % d === 0)
			.map((d) => ({ d, otro: n / d, repetida: d * d > n }))
	);

	let caja = $state(620);
	const medir = $derived((d: number) =>
		Math.min(Math.max(0, caja - 74) / Math.ceil(n / d), ALTO / d, 28)
	);
	const lado = $derived(medir(d));
	/** El alto del reparto más alto de todos, para que nada salte al avanzar. */
	const reserva = $derived(
		Math.max(...Array.from({ length: n }, (_, i) => (i + 1) * medir(i + 1)))
	);
	const puntos = $derived(
		Array.from({ length: n }, (_, i) => ({
			x: (Math.floor(i / d) + 0.5) * lado,
			y: ((i % d) + 0.5) * lado,
			resalta: probando && (divide ? i < d : i >= n - sobran)
		}))
	);
	const X = $derived(Math.ceil(n / d) * lado);
	const Y = $derived(d * lado);
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="0 0 {caja} {reserva + 34}"
		role="img"
		aria-label="{n} puntos repartidos en grupos de {d}"
	>
		{#each puntos as { x, y, resalta }, i (i)}
			<circle
				class={{ resalta }}
				style:transform="translate({x}px, {y}px) scale({lado * 0.31})"
				style:transition-delay="{aMano ? 0 : (i / n) * 220}ms"
				r="1"
			/>
		{/each}
		{#if d > 1}
			<g class="cota" style:transform="translate({X}px, 0)">
				<path d="M9 1h10M9 {Y - 1}h10M14 1V{Y - 1}" />
				<text x="25" y={Y / 2} dy="0.35em">d = {d}</text>
			</g>
		{/if}
		<text class="cuenta" style:transform="translateY({Y + 26}px)">
			{#if d === 1 && !aMano}
				{n} puntos
			{:else if probando}
				{n} = {grupos} × {d}{sobran ? ` + ${sobran}` : ''}
			{:else}
				grupos de {d}
			{/if}
		</text>
	</svg>

	<label>
		<span>Cambia el alto</span>
		<input
			type="range"
			min="1"
			max={n}
			value={d}
			oninput={(evento) => elegir(evento.currentTarget.valueAsNumber)}
			style:--lleno="{((d - 1) / Math.max(1, n - 1)) * 100}%"
		/>
	</label>
	<p>
		{#each parejas as { d, otro, repetida } (d)}
			<span class={['pareja', { repetida }]}>{d} × {otro}</span>
		{:else}
			Aquí saldrán las parejas de divisores.
		{/each}
	</p>
</div>

<style>
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	circle {
		fill: var(--tenue);
		transition:
			transform 0.6s var(--curva),
			fill 0.3s;
	}
	circle.resalta {
		fill: var(--acento);
	}
	.cota,
	.cuenta {
		transition: transform 0.6s var(--curva);
	}
	path {
		fill: none;
		stroke: var(--gris);
	}
	text {
		font: 500 13px var(--mono);
		fill: var(--texto);
	}
	label {
		display: flex;
		align-items: center;
		gap: 1rem;
		margin-top: 0.5rem;
	}
	label span {
		flex: none;
	}
	input {
		flex: 1;
	}
	p {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.25rem;
		min-height: 3.2rem;
		margin: 0;
		color: var(--gris);
	}
	.pareja {
		font: 500 0.9375rem/1.7 var(--mono);
		color: var(--texto);
	}
	/* La misma pareja, del revés. */
	.repetida {
		font-weight: 400;
		color: var(--gris);
	}
</style>
