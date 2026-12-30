<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { resolve } from '$app/paths';
	import type { Tema } from '#lib/server/consulta.ts';
	import { direccion, enlazar } from './enlaces.ts';
	import { iconoDe } from './iconos.ts';
	import Plegado from './Plegado.svelte';
	import Titulo from './Titulo.svelte';

	let { tema }: { tema: Tema } = $props();
	const Icono = $derived(iconoDe(tema.id));
</script>

<Titulo><Icono />{tema.titulo}</Titulo>
<div class="lectura">{@html enlazar(tema.texto)}</div>

<div class={['partes', { dos: tema.algoritmos.length + tema.librerias.length }]}>
	<div>
		{#each tema.grupos as { titulo, recetas } (titulo)}
			<section>
				<h2>{titulo || 'Cómo se hace'}</h2>
				<div class="pieza filas">
					{#each recetas as receta (receta.id)}<Plegado ejemplo={receta} />{/each}
				</div>
			</section>
		{/each}
		{#if tema.terminos.length}
			<section>
				<h2>Cada palabra, donde se explica</h2>
				<div class="pieza filas">
					{#each tema.terminos as { etapa, terminos } (etapa)}
						<details>
							<summary>
								<ChevronRight />
								<span>
									Etapa {etapa} <span class="cuantas">{terminos.length} palabras y signos</span>
								</span>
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
				</div>
			</section>
		{/if}
	</div>
	<div>
		{#if tema.algoritmos.length}
			<h2>Tus algoritmos</h2>
			<ul class="pieza filas">
				{#each tema.algoritmos as { nombre, firma, hace } (nombre)}
					<li>
						<a href={direccion(`algoritmo/${nombre}`)}><code>{firma}</code><span>{hace}</span></a>
					</li>
				{/each}
			</ul>
		{/if}
		{#if tema.librerias.length}
			<h2>Librerías</h2>
			<ul class="pieza filas">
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
		margin: 2rem 0 0.75rem;
	}
	/* Al lado, si caben: dentro del panel del laboratorio, una columna. */
	.dos {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 0 2rem;
		align-items: start;
	}
	.partes > div {
		min-width: 0;
	}
	/* Un tema largo se reparte en columnas, sin partir ningún grupo. */
	.partes:not(.dos) > div {
		columns: 24rem 2;
		column-gap: 2rem;
	}
	.partes:not(.dos) section {
		overflow: hidden;
		break-inside: avoid;
	}
	li a {
		display: block;
		padding: 0.65rem 1rem;
	}
	li code {
		font-weight: 600;
	}
	li span,
	.cuantas {
		color: var(--gris);
	}
	li span {
		display: block;
	}
	.cuantas {
		margin-left: 0.5rem;
	}
	dl {
		margin: 0;
		padding: 0.25rem 1rem 0.25rem 2.6rem;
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
