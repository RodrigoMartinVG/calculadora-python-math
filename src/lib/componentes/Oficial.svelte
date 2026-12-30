<script lang="ts">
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

<section aria-label="El algoritmo de esta ficha">
	<p class="nombre">El algoritmo: <code>{oficial.firma}</code> <span>{oficial.hace}</span></p>
	<details>
		<summary>Ver el código</summary>
		<Codigo {lineas} />
		<p>
			Es el que trae <code>from algoritmos import *</code>.
			<a href={direccion(`algoritmo/${oficial.nombre}`)}>Qué recibe y qué da, en Consulta</a>
		</p>
	</details>
	{#if acompanan.length}
		<p class="nota">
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
		margin: 0.75rem 0 0;
	}
	p {
		margin: 0;
	}
	.nombre code {
		font-weight: 600;
	}
	span,
	summary {
		color: var(--gris);
	}
	summary {
		width: max-content;
		padding: 0.35rem 0;
		cursor: pointer;
	}
	details[open] {
		margin-bottom: 0.75rem;
	}
	details p {
		margin-top: 0.75rem;
	}
</style>
