<script lang="ts">
	/** Las teclas de un teléfono: cada una toca la nota de su fila y la de su columna, a la vez. */
	const FILAS = [697, 770, 852, 941];
	const COLUMNAS = [1209, 1336, 1477];
	const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'];
	let pulsada = $state(4);
	const notas = $derived([FILAS[Math.floor(pulsada / 3)]!, COLUMNAS[pulsada % 3]!] as const);

	let altavoz: AudioContext | undefined;
	function tocar(cual: number) {
		pulsada = cual;
		altavoz ??= new AudioContext();
		void altavoz.resume();
		const ya = altavoz.currentTime;
		const volumen = altavoz.createGain();
		// Flojito, y sin empezar ni acabar de golpe, que suena a chasquido.
		volumen.gain.setValueAtTime(0, ya);
		volumen.gain.linearRampToValueAtTime(0.08, ya + 0.02);
		volumen.gain.setValueAtTime(0.08, ya + 0.3);
		volumen.gain.linearRampToValueAtTime(0, ya + 0.35);
		volumen.connect(altavoz.destination);
		for (const veces of notas) {
			const nota = altavoz.createOscillator();
			nota.frequency.value = veces;
			nota.connect(volumen);
			nota.start(ya);
			nota.stop(ya + 0.35);
		}
	}
	$effect(() => () => void altavoz?.close());

	const ANCHO = 300;
	/** Ocho milésimas de segundo de una onda, o de varias sumadas. */
	const onda = (cuales: readonly number[], medio: number, alto: number) =>
		Array.from({ length: ANCHO / 2 + 1 }, (_, i) => {
			const t = (i * 2 * 0.008) / ANCHO;
			const suma = cuales.reduce((s, f) => s + Math.sin(2 * Math.PI * f * t), 0);
			return `${i ? 'L' : 'M'}${i * 2} ${(medio - suma * alto).toFixed(2)}`;
		}).join('');
</script>

<div class="telefono">
	<span></span>
	{#each COLUMNAS as veces (veces)}
		<span class={{ suena: veces === notas[1] }}>{veces}</span>
	{/each}
	{#each FILAS as veces, f (veces)}
		<span class={{ suena: veces === notas[0] }}>{veces}</span>
		{#each TECLAS.slice(f * 3, f * 3 + 3) as tecla, c (tecla)}
			<button type="button" aria-pressed={pulsada === f * 3 + c} onclick={() => tocar(f * 3 + c)}>
				{tecla}
			</button>
		{/each}
	{/each}
</div>
<svg
	viewBox="0 0 {ANCHO} 150"
	role="img"
	aria-label="Dos ondas, de {notas[0]} y {notas[1]} vueltas por segundo, y debajo su suma"
>
	<path d={onda([notas[0]], 20, 14)} />
	<path d={onda([notas[1]], 58, 14)} />
	<path class="suma" d={onda(notas, 115, 14)} />
</svg>
<p aria-live="polite">
	Tecla <b>{TECLAS[pulsada]}</b>: {notas[0]} y {notas[1]} vueltas por segundo. Abajo, lo que llega.
</p>

<style>
	.telefono {
		display: grid;
		grid-template-columns: 2.5rem repeat(3, 3.25rem);
		justify-content: center;
		align-items: center;
		gap: 0.25rem;
	}
	span {
		text-align: center;
		font-family: var(--mono);
		font-size: 0.75rem;
		color: var(--gris);
	}
	.suena {
		font-weight: 600;
		color: var(--acento);
	}
	button {
		padding: 0;
		font-family: var(--mono);
		font-size: 1rem;
	}
	button[aria-pressed='true'] {
		border-color: var(--acento);
		color: var(--acento);
	}
	svg {
		display: block;
		width: 100%;
		max-width: 22rem;
		margin: 0.75rem auto 0;
	}
	path {
		fill: none;
		stroke: var(--gris);
	}
	.suma {
		stroke: var(--acento);
		stroke-width: 1.75;
	}
	p {
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
</style>
