<script lang="ts">
	import { resolve } from '$app/paths';
	import type { Tema } from '#lib/server/consulta.ts';
	import { direccion, enlazar } from './enlaces.ts';
	import Plegado from './Plegado.svelte';
	import Titulo from './Titulo.svelte';

	let { tema }: { tema: Tema } = $props();
</script>

<Titulo>{tema.titulo}</Titulo>
<div class="lectura">{@html enlazar(tema.texto)}</div>

<div class={['partes', { dos: tema.algoritmos.length + tema.librerias.length }]}>
	<div>
		{#each tema.grupos as { titulo, recetas } (titulo)}
			<section>
				<h2>{titulo || 'Cómo se hace'}</h2>
				{#each recetas as receta (receta.id)}<Plegado ejemplo={receta} />{/each}
			</section>
		{/each}
		{#if tema.terminos.length}
			<section>
				<h2>Cada palabra, donde se explica</h2>
				{#each tema.terminos as { etapa, terminos } (etapa)}
					<details class="palabras">
						<summary>
							Etapa {etapa}
							<span>{terminos.length} palabras y signos</span>
						</summary>
						<dl>
							{#each terminos as { id, termino, significado, ficha, paso, tituloFicha } (id)}
								<dt {id}>{@html termino}</dt>
								<dd>
									{@html significado}
									<a href={resolve('/fichas/[ficha]/[paso]', { ficha, paso })}>{tituloFicha}</a>
								</dd>
							{/each}
						</dl>
					</details>
				{/each}
			</section>
		{/if}
	</div>
	<div>
		{#if tema.algoritmos.length}
			<h2>Tus algoritmos</h2>
			<ul>
				{#each tema.algoritmos as { nombre, firma, hace } (nombre)}
					<li>
						<a href={direccion(`algoritmo/${nombre}`)}><code>{firma}</code><span>{hace}</span></a>
					</li>
				{/each}
			</ul>
		{/if}
		{#if tema.librerias.length}
			<h2>Librerías</h2>
			<ul>
				{#each tema.librerias as { nombre, resumen } (nombre)}
					<li>
						<a href={direccion(`libreria/${nombre}`)}>
							<code>{nombre}</code><span>{resumen}</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
	</div>
</div>

<style>
	.lectura :global(p) {
		margin: 1rem 0 0;
	}
	h2 {
		margin: 2.5rem 0 0.75rem;
	}
	/* Al lado, si caben: dentro del panel del laboratorio, una columna. */
	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 0 4rem;
		align-items: start;
	}
	/* Un tema largo se reparte en columnas, sin partir ningún grupo. */
	.partes:not(.dos) > div {
		columns: 24rem 2;
		column-gap: 4rem;
	}
	.partes:not(.dos) section {
		overflow: hidden;
		break-inside: avoid;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	li a {
		display: block;
		padding: 0.6rem 0;
		text-decoration: none;
		border-top: 1px solid var(--linea);
	}
	li code {
		font-weight: 600;
	}
	li a:hover code {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	li span {
		display: block;
		color: var(--gris);
	}
	details {
		border-top: 1px solid var(--linea);
	}
	details:last-of-type {
		border-bottom: 1px solid var(--linea);
	}
	summary {
		margin-left: 1.1rem;
		padding: 0.6rem 0;
		list-style-position: outside;
		cursor: pointer;
	}
	summary::marker {
		color: var(--tenue);
	}
	summary span {
		margin-left: 0.75rem;
		color: var(--gris);
	}
	dl {
		margin: 0 0 1rem;
	}
	dt {
		font-weight: 500;
		scroll-margin-top: 1rem;
	}
	dd {
		margin: 0 0 0.85rem;
	}
	dd a {
		color: var(--gris);
	}
</style>
