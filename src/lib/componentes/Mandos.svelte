<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';

	/** Para moverse por los pasos: uno a uno, solos o con la barra. */
	interface Props {
		actual: number;
		cuantos: number;
		/** Hay una pregunta por contestar: al llegar a ella se para. */
		espera?: boolean;
	}
	let { actual = $bindable(), cuantos, espera = false }: Props = $props();

	let andando = $state(false);
	let reproductor = $state<HTMLButtonElement>();
	const ultimo = $derived(cuantos - 1);

	export const enfocar = () => reproductor?.focus({ preventScroll: true });
	export const parar = () => (andando = false);

	// Los recorridos largos se reproducen más deprisa.
	$effect(() => {
		if (!andando) return;
		const reloj = setInterval(
			() => {
				if (actual < ultimo) actual++;
				if (actual === ultimo || espera) andando = false;
			},
			Math.max(80, Math.min(1400, 45_000 / cuantos))
		);
		return () => clearInterval(reloj);
	});

	function reproducir() {
		if (actual === ultimo) actual = 0;
		andando = !andando;
	}
	function mover(cuanto: number) {
		andando = false;
		actual += cuanto;
	}
</script>

<div class="mandos">
	<button
		type="button"
		class="icono"
		aria-label="Anterior"
		disabled={actual === 0}
		onclick={() => mover(-1)}
	>
		<ChevronLeft />
	</button>
	<button type="button" class="principal" bind:this={reproductor} onclick={reproducir}>
		{#if andando}<Pause class="lleno" />{:else}<Play class="lleno" />{/if}
		{andando ? 'Pausar' : 'Reproducir'}
	</button>
	<button
		type="button"
		class="icono"
		aria-label="Siguiente"
		disabled={actual === ultimo}
		onclick={() => mover(1)}
	>
		<ChevronRight />
	</button>
	<input
		type="range"
		min="0"
		max={ultimo}
		bind:value={actual}
		oninput={() => (andando = false)}
		aria-label="Paso"
		style:--lleno="{(actual / (ultimo || 1)) * 100}%"
	/>
	<span>{actual + 1} de {cuantos}</span>
</div>

<style>
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.icono {
		width: 2.75rem;
		min-height: 2.75rem;
	}
	.principal {
		min-width: 8.5rem;
	}
	span {
		color: var(--gris);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	input {
		flex: 1 1 11rem;
		margin: 0 1rem;
	}
	/* Si no cabe todo en una fila, la barra baja con su cuenta. */
	@container (max-width: 32rem) {
		input {
			flex-basis: 60%;
			margin-left: 0;
		}
	}
</style>
