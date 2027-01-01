<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';

	/** Una marca por página: llena si está hecha, y con borde azul la que se está viendo. */
	interface Props {
		paginas: string[];
		/** La que se está viendo, contando desde 0. */
		ahora: number;
	}
	let { paginas, ahora }: Props = $props();

	const hechas = $derived(paginas.map((id) => almacen.tour.hechas.includes(id)));
</script>

<span class="lugar">
	{ahora + 1} de {paginas.length}<span class="oculto">
		, {hechas.filter(Boolean).length} hechas
	</span>
	<span class="marcas" aria-hidden="true">
		{#each hechas as hecha, i (i)}<i class={{ hecha, ahora: i === ahora }}></i>{/each}
	</span>
</span>

<style>
	.lugar {
		display: flex;
		gap: 0.75rem;
		align-items: center;
		font-size: 0.875rem;
		white-space: nowrap;
		color: var(--gris);
	}
	.marcas {
		display: flex;
		gap: 3px;
	}
	i {
		width: 12px;
		height: 8px;
		border: 1px solid var(--tenue);
		border-radius: 2px;
	}
	.hecha {
		background: var(--acento);
		border-color: var(--acento);
	}
	.ahora {
		outline: 1px solid var(--acento);
		outline-offset: 1px;
		border-color: var(--acento);
	}
	@media (max-width: 34rem) {
		i {
			width: 8px;
		}
	}
</style>
