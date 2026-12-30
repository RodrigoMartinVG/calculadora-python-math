<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { FichaBreve } from '#lib/fichas.ts';

	let { fichas, total }: { fichas: FichaBreve[]; total: number } = $props();

	// Un cuadrado por ficha: lleno si el reto está resuelto, a medias si se empezó.
	const marcas = $derived(
		fichas.map(({ id }) => {
			const { paso, resuelta } = almacen.avance(id);
			return resuelta ? 'resuelta' : paso ? 'empezada' : '';
		})
	);
	const resueltas = $derived(marcas.filter((marca) => marca === 'resuelta').length);
</script>

<span role="img" aria-label="{resueltas} de {total} fichas resueltas">
	{#each marcas as marca, i (i)}<i class={marca}></i>{/each}
	{#each { length: total - fichas.length }}<i class="falta"></i>{/each}
</span>

<style>
	span {
		display: flex;
		gap: 4px;
	}
	i {
		width: 13px;
		height: 13px;
		border: 1px solid var(--tenue);
		border-radius: 3px;
	}
	.empezada {
		background: linear-gradient(135deg, var(--acento) 50%, transparent 50%);
		border-color: var(--acento);
	}
	.resuelta {
		background: var(--acento);
		border-color: var(--acento);
	}
	.falta {
		border-color: var(--linea);
	}
</style>
