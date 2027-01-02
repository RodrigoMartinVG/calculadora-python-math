<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { hechasDe } from './tour.ts';

	/** Una marca por página. Se llena con sus tareas, y lleva borde azul la que se está viendo. */
	interface Props {
		paginas: { id: string; cuantas: number }[];
		/** La que se está viendo, contando desde 0. */
		ahora: number;
	}
	let { paginas, ahora }: Props = $props();

	/** Qué parte está hecha de cada una: de 0 a 1. */
	const hechas = $derived(
		paginas.map((pagina) => hechasDe(pagina, almacen.tour.hechas) / pagina.cuantas)
	);
</script>

<span class="lugar">
	{ahora + 1} de {paginas.length}<span class="oculto">
		, {hechas.filter(Boolean).length} hechas
	</span>
	<span class="marcas" aria-hidden="true">
		{#each hechas as parte, i (i)}
			<i class={{ hecha: parte, ahora: i === ahora }} style:--parte={parte}></i>
		{/each}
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
		background: linear-gradient(var(--acento) 0 0) 0 / calc(var(--parte) * 100%) no-repeat;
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
