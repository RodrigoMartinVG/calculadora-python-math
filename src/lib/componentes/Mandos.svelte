<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import type { Snippet } from 'svelte';

	/** Para moverse por los pasos: uno a uno, solos o con la barra. */
	interface Props {
		actual: number;
		cuantos: number;
		/** Hay una pregunta por contestar: al llegar a ella se para. */
		espera?: boolean;
		/** A qué paso se va desde uno, o null si no hay más. Si no se dice, al de al lado. */
		siguiente?: (desde: number) => number | null;
		anterior?: (desde: number) => number | null;
		/** Otras formas de avanzar, junto a «Siguiente». */
		children?: Snippet;
	}
	let {
		actual = $bindable(),
		cuantos,
		espera = false,
		siguiente = (desde) => (desde < cuantos - 1 ? desde + 1 : null),
		anterior = (desde) => (desde ? desde - 1 : null),
		children
	}: Props = $props();

	let andando = $state(false);
	let mandos: HTMLDivElement;
	let avanzar = $state<HTMLButtonElement>();
	const ultimo = $derived(cuantos - 1);
	const proximo = $derived(siguiente(actual));

	export const enfocar = () => avanzar?.focus({ preventScroll: true });
	export const parar = () => (andando = false);
	export function mover(a: number | null) {
		andando = false;
		if (a !== null) actual = a;
	}

	// Si el botón que se acaba de pulsar se apaga, el teclado se quedaría sin sitio.
	$effect(() => {
		void actual;
		const pulsado = document.activeElement;
		if (pulsado?.matches(':disabled') && mandos?.contains(pulsado)) enfocar();
	});

	// Los recorridos largos avanzan más deprisa.
	$effect(() => {
		if (!andando) return;
		const reloj = setInterval(
			() => {
				actual = siguiente(actual) ?? actual;
				if (siguiente(actual) === null || espera) andando = false;
			},
			Math.max(80, Math.min(1400, 45_000 / cuantos))
		);
		return () => clearInterval(reloj);
	});
</script>

<div class="mandos" bind:this={mandos}>
	<button
		type="button"
		class="icono"
		aria-label="Anterior"
		title="Anterior"
		disabled={actual === 0}
		onclick={() => mover(anterior(actual))}
	>
		<ChevronLeft />
	</button>
	<!-- Al final sirve para volver a empezar: así el teclado no se queda sin botón. -->
	<button type="button" class="principal" bind:this={avanzar} onclick={() => mover(proximo ?? 0)}>
		{#if proximo === null}<RotateCcw />Otra vez{:else}Siguiente<ChevronRight />{/if}
	</button>
	{@render children?.()}
	<div class="barra">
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
		<button
			type="button"
			class="icono"
			aria-label={andando ? 'Pausar' : 'Avanzar solo'}
			title={andando ? 'Pausar' : 'Avanzar solo'}
			disabled={!andando && proximo === null}
			onclick={() => (andando = !andando)}
		>
			{#if andando}<Pause class="lleno" />{:else}<Play />{/if}
		</button>
	</div>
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
		min-width: 8rem;
	}
	.barra {
		display: flex;
		flex: 1 1 14rem;
		gap: 0.5rem;
		align-items: center;
		margin-left: 0.5rem;
	}
	span {
		color: var(--gris);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	input {
		flex: 1;
	}
	/* Si no cabe todo en una fila, la barra baja con su cuenta. */
	@container (max-width: 32rem) {
		.barra {
			flex-basis: 100%;
			margin-left: 0;
		}
	}
</style>
