<script lang="ts">
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Target from '@lucide/svelte/icons/target';
	import Variable from '@lucide/svelte/icons/variable';
	import { mesa, type Panel } from '#lib/laboratorio.svelte.ts';

	/** Los paneles que se pueden ver a la derecha. */
	interface Props {
		paneles: { id: Panel; texto: string }[];
		panel: Panel | null;
		/** Con el lado plegado, solo sus iconos. */
		plegado?: boolean;
	}
	let { paneles, panel, plegado = false }: Props = $props();

	const ICONOS = { problema: Target, memoria: Variable, consulta: BookOpen };
</script>

<nav aria-label="Consultar" class={{ plegado }}>
	{#each paneles as { id, texto } (id)}
		{const Icono = $derived(ICONOS[id])}
		<button
			type="button"
			class={{ icono: plegado }}
			aria-pressed={panel === id}
			aria-label={texto}
			title={plegado ? texto : undefined}
			onclick={() => mesa.ver(id)}
		>
			<!-- Con tres no cabe todo, y mandan los nombres. -->
			{#if plegado || paneles.length < 3}<Icono />{/if}
			{#if !plegado}{texto}{/if}
		</button>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		align-self: stretch;
	}
	nav:not(.plegado) button {
		gap: 0.4rem;
		padding: 0 0.7rem;
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--gris);
		border: 0;
		border-bottom: 2px solid transparent;
		border-radius: 0;
	}
	nav:not(.plegado) button:hover {
		color: var(--texto);
	}
	nav:not(.plegado) button[aria-pressed='true'] {
		font-weight: 500;
		color: var(--acento);
		border-color: var(--acento);
	}
	nav button:focus-visible {
		outline-offset: -2px;
	}
	.plegado {
		align-items: center;
	}
</style>
