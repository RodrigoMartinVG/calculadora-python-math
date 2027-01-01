<script lang="ts">
	import { esSigno } from './formula.ts';

	/** Una cuenta escrita, trozo a trozo: lo leído, lo que se está mirando y lo que falta. */
	interface Props {
		trozos: string[];
		/** Cuál se mira. Si ya se ha leído todo, uno más que el último. */
		cual: number;
		/** Qué signo se pone al tocar uno. */
		siguiente?: ((signo: string) => string) | undefined;
		alCambiar?: ((trozos: string[]) => void) | undefined;
	}
	let { trozos, cual, siguiente, alCambiar }: Props = $props();
</script>

<div class="trozos" style:--n={trozos.length}>
	{#each trozos as trozo, i (i)}
		{const estado = $derived({
			ahora: i === cual,
			leido: i < cual,
			// El primero y el último los pone el programa.
			puesto: i === 0 || i === trozos.length - 1
		})}
		{#if alCambiar && siguiente && esSigno(trozo)}
			<button
				type="button"
				class={estado}
				aria-label="{trozo}: cambiarlo por {siguiente(trozo)}"
				onclick={() => alCambiar(trozos.with(i, siguiente(trozo)).slice(1, -1))}
			>
				{trozo}
			</button>
		{:else}
			<span class={estado}>{trozo}</span>
		{/if}
	{/each}
</div>

<style>
	.trozos {
		display: grid;
		grid-template-columns: repeat(var(--n), 1fr);
		width: min(100%, calc(var(--n) * 2.75rem));
		margin-inline: auto;
	}
	span,
	button {
		display: grid;
		place-items: center;
		height: 2.25rem;
		min-height: 0;
		padding: 0;
		font: 500 clamp(0.75rem, calc(100cqw / var(--n) * 0.5), 1.0625rem) var(--mono);
		color: var(--gris);
		background: none;
		border: 1px solid transparent;
		border-radius: 4px;
		transition:
			color 0.3s,
			background 0.3s,
			border-color 0.3s;
	}
	button {
		border-color: var(--linea);
	}
	button:hover {
		border-color: var(--acento);
	}
	.leido {
		color: var(--texto);
	}
	.puesto {
		color: var(--tenue);
	}
	.ahora {
		color: var(--texto);
		background: var(--tinte);
		border-color: var(--acento);
	}
</style>
