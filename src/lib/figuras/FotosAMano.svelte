<script lang="ts">
	import Pendulo from './Pendulo.svelte';

	/** Dos fotos iguales de dos columpios que no están haciendo lo mismo. */
	const INICIO = 0.7;
	const empiezo = () => [
		{ angulo: INICIO, velocidad: 1.8 },
		{ angulo: INICIO, velocidad: -1.8 }
	];
	let columpios = $state(empiezo());
	let veces = $state(0);
	let flechas = $state(false);

	function seguir() {
		// Una décima de segundo, a pasitos.
		columpios = columpios.map(({ angulo, velocidad }) => {
			for (let i = 0; i < 100; i++) {
				velocidad -= 0.0098 * Math.sin(angulo);
				angulo += 0.001 * velocidad;
			}
			return { angulo, velocidad };
		});
		veces++;
	}
	function otraVez() {
		[columpios, veces, flechas] = [empiezo(), 0, false];
	}
</script>

<div class="fotos">
	{#each columpios as { angulo, velocidad }, i (i)}
		{const nombre = $derived('AB'[i])}
		<figure>
			<svg
				viewBox="0 0 160 130"
				role="img"
				aria-label="Columpio {nombre}, a {Math.round((angulo * 180) / Math.PI)} grados{flechas
					? velocidad > 0
						? ', subiendo'
						: ', bajando'
					: ''}"
			>
				<Pendulo
					x={80}
					y={14}
					largo={84}
					{angulo}
					velocidad={flechas ? velocidad : 0}
					antes={veces ? INICIO : undefined}
				/>
			</svg>
			<figcaption>{nombre}</figcaption>
		</figure>
	{/each}
</div>
<p aria-live="polite">
	{#if veces}
		{veces === 1 ? 'Una décima' : `${veces} décimas`} de segundo después. El A iba hacia arriba, y el
		B, hacia abajo.
	{:else if flechas}
		El mismo ángulo, y velocidades contrarias. Eso la foto no lo dice.
	{:else}
		Dos fotos idénticas. ¿Estarán en el mismo sitio dentro de una décima de segundo?
	{/if}
</p>
<div class="mandos">
	<button type="button" onclick={seguir} disabled={veces >= 9}>Una décima después</button>
	{#if veces}
		<button type="button" onclick={otraVez}>Otra vez</button>
	{:else if !flechas}
		<button type="button" onclick={() => (flechas = true)}>Ver lo que falta</button>
	{/if}
</div>

<style>
	.fotos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
		max-width: 26rem;
		margin: 0 auto;
	}
	figure {
		margin: 0;
		border: 1px solid var(--linea);
		border-radius: 0.375rem;
		text-align: center;
	}
	svg {
		display: block;
		width: 100%;
	}
	figcaption {
		padding-bottom: 0.25rem;
		font: 0.8125rem var(--mono);
		color: var(--gris);
	}
	p {
		min-height: 3rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
	}
</style>
