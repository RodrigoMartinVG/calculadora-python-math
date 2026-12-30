<script lang="ts">
	import ChevronDown from '@lucide/svelte/icons/chevron-down';
	import Workflow from '@lucide/svelte/icons/workflow';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import Codigo from './Codigo.svelte';

	/** El algoritmo de la ficha, siempre a la vista: cómo se llama, qué hace y su código. */
	interface Props {
		oficial: { nombre: string; firma: string; hace: string };
		/** Las otras funciones que vienen con él. */
		acompanan: string[];
		lineas: string[];
	}
	let { oficial, acompanan, lineas }: Props = $props();
</script>

<section class="pieza" aria-label="El algoritmo de esta ficha">
	<details>
		<summary>
			<Workflow />
			<span class="nombre">El algoritmo: <code>{oficial.firma}</code></span>
			<span class="hace">{oficial.hace}</span>
			<span class="ver">Ver el código<ChevronDown /></span>
		</summary>
		<Codigo {lineas} suelto />
		<div class="responde">
			<p>
				Es el que trae <code>from algoritmos import *</code>.
				<a href={direccion(`algoritmo/${oficial.nombre}`)}>Qué recibe y qué da, en Consulta</a>
			</p>
		</div>
	</details>
	{#if acompanan.length}
		<p class="responde">
			Con él {acompanan.length === 1 ? 'viene' : 'vienen'}
			{#each acompanan as nombre, i (nombre)}
				{i === 0 ? '' : i === acompanan.length - 1 ? ' y ' : ', '}<a
					href={direccion(`algoritmo/${nombre}`)}
				>
					<code>{nombre}</code>
				</a>{/each}.
		</p>
	{/if}
</section>

<style>
	section {
		margin: 1rem 0 0;
	}
	summary {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.75rem;
		align-items: center;
		padding: 0.6rem 1rem;
		border-radius: 7px;
	}
	summary:hover {
		background: var(--sutil);
	}
	summary > :global(.lucide-icon) {
		color: var(--acento);
	}
	details[open] summary {
		border-bottom: 1px solid var(--linea);
		border-radius: 7px 7px 0 0;
	}
	.nombre code {
		font-weight: 600;
	}
	.hace,
	.ver {
		color: var(--gris);
	}
	.hace {
		flex: 1 1 18rem;
	}
	.ver {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		font-size: 0.875rem;
	}
	.ver :global(.lucide-icon) {
		transition: rotate 0.2s;
	}
	details[open] .ver :global(.lucide-icon) {
		rotate: 180deg;
	}
	p {
		margin: 0;
	}
	p.responde {
		padding-block: 0.5rem;
		color: var(--gris);
	}
</style>
