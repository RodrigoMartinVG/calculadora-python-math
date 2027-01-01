<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import Tablero, { seAtacan, type Reina } from './Tablero.svelte';

	/** Cuatro reinas en un tablero de cuatro por cuatro, antes de ver el código. */
	const N = 4;
	let puestas = $state<Reina[]>([]);
	const rayas = $derived(
		puestas.flatMap((una, i) =>
			puestas
				.slice(i + 1)
				.filter((otra) => seAtacan(una, otra))
				.map((otra): [Reina, Reina] => [una, otra])
		)
	);
	const reinas = $derived(
		puestas.map((reina): Reina =>
			rayas.some((raya) => raya.includes(reina)) ? { ...reina, estado: 'mal' } : reina
		)
	);

	function tocar(f: number, c: number) {
		const hay = puestas.some((reina) => reina.f === f && reina.c === c);
		if (hay) puestas = puestas.filter((reina) => reina.f !== f || reina.c !== c);
		else if (puestas.length < N) puestas = [...puestas, { f, c }];
	}
</script>

<p aria-live="polite">
	{#if rayas.length}
		{rayas.length === 1 ? 'Hay dos que se atacan' : `Hay ${rayas.length} ataques`}. Toca una reina
		para quitarla.
	{:else if puestas.length === N}
		Eso es: cuatro reinas, y ninguna ataca a otra.
	{:else if puestas.length}
		{puestas.length === 1 ? 'Hay una puesta' : `Hay ${puestas.length} puestas`}, y ninguna ataca a
		otra. {puestas.length === N - 1 ? 'Falta una.' : `Faltan ${N - puestas.length}.`}
	{:else}
		Toca una casilla para poner una reina.
	{/if}
</p>
<Tablero
	n={N}
	{reinas}
	{rayas}
	dice="Tablero de 4 por 4, con {puestas.length} reinas"
	alTocar={tocar}
/>
<div class="mandos">
	<button type="button" disabled={!puestas.length} onclick={() => (puestas = [])}>
		<Undo />Empezar de nuevo
	</button>
</div>

<style>
	p {
		min-height: 2.75rem;
		margin: 0 0 0.75rem;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		justify-content: center;
		margin-top: 0.75rem;
	}
</style>
