<script lang="ts">
	import { calculadora } from './calculadora.svelte.ts';

	/** Qué letras se buscan en una ecuación. Las demás son números que no se saben. */
	let { nombre, letras }: { nombre: string; letras: string[] } = $props();

	const buscadas = $derived(calculadora.letra(nombre).split(' '));
	const una = $derived(calculadora.esUna(nombre));
</script>

{#if letras.length > 1}
	<div
		class="buscadas"
		role="group"
		aria-label="Qué se busca en la {nombre.replace('ecuacion_', 'ecuación ')}"
	>
		<span>Buscar</span>
		{#each letras as letra (letra)}
			<button
				type="button"
				aria-pressed={buscadas.includes(letra)}
				onclick={() => calculadora.buscar(nombre, letra, una)}
			>
				{letra.replace('_', '')}
			</button>
		{/each}
	</div>
{/if}

<style>
	.buscadas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		align-items: center;
		font-size: 0.875rem;
	}
	span {
		margin-right: 0.25rem;
		color: var(--gris);
	}
	button {
		min-width: 1.9rem;
		min-height: 1.75rem;
		padding: 0 0.5rem;
		font: 0.875rem var(--mono);
		color: var(--gris);
	}
	button[aria-pressed='true'] {
		color: var(--acento);
		background: var(--tinte);
		border-color: var(--acento);
	}
	@media (pointer: coarse) {
		button {
			min-width: 2.75rem;
			min-height: 2.75rem;
		}
	}
</style>
