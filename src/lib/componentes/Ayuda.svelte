<script lang="ts">
	import { resolve } from '$app/paths';
	import { mesa, usar } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import type { Receta, Termino } from '#lib/server/ayuda.ts';
	import { encaja } from '#lib/texto.ts';
	import Codigo from './Codigo.svelte';

	interface Props {
		funciones: { nombre: string; id: string; titulo: string }[];
		recetas: Receta[];
		terminos: Termino[];
	}
	let { funciones, recetas, terminos }: Props = $props();

	const buscado = (...textos: string[]) => encaja(mesa.busca, ...textos);
	const sinMarcas = (html: string) => html.replace(/<[^>]+>/g, '');

	const algoritmos = $derived(
		funciones
			.map((f) => {
				// Lo que dice help(): qué hace, los ejemplos y de qué no fiarse.
				const [resumen = '', ...resto] = (enCurso().ayuda[f.nombre] ?? '').split('\n\n');
				const ejemplo = />>> (.+)/.exec(resto[0] ?? '')?.[1] ?? '';
				return { ...f, resumen, ejemplo, notas: resto.slice(1).join(' ').replace(/\s+/g, ' ') };
			})
			.filter((f) => buscado(f.nombre, f.titulo, f.resumen, f.notas))
	);
	const como = $derived(
		recetas.filter((r) => buscado(r.titulo, sinMarcas(r.texto), mesa.busca.trim() ? r.codigo : ''))
	);
	const explicado = $derived(
		terminos.filter((t) => buscado(sinMarcas(t.termino), sinMarcas(t.significado)))
	);
	const nada = $derived(!algoritmos.length && !como.length && !explicado.length);
</script>

<section aria-label="Ayuda">
	<input
		type="search"
		aria-label="Buscar en la ayuda"
		placeholder="Buscar: ordenar, copiar, mcd…"
		bind:value={mesa.busca}
	/>
	{#if nada}
		<p class="nota" role="status">
			No hay nada con «{mesa.busca}». Prueba con una palabra más corta.
		</p>
	{/if}

	{#if como.length}
		<h2>Cómo se hace</h2>
		{#each como as receta (receta.titulo)}
			<details>
				<summary>{receta.titulo}</summary>
				{@html receta.texto}
				{#each Object.keys(receta.archivos) as nombre (nombre)}
					<p class="nota">Usa el archivo <code>{nombre}</code>, que se crea también.</p>
				{/each}
				<Codigo lineas={receta.lineas} />
				<button type="button" onclick={() => usar(receta.codigo, receta.archivos)}>
					Añadir al cuaderno
				</button>
			</details>
		{/each}
	{/if}

	{#if algoritmos.length}
		<h2>Los algoritmos</h2>
		{#each algoritmos as { nombre, id, titulo, resumen, ejemplo, notas } (nombre)}
			<details>
				<summary><code>{nombre}</code></summary>
				<p>{resumen}</p>
				<p class="nota">{notas}</p>
				<div class="fila">
					{#if ejemplo}
						<button type="button" onclick={() => usar(ejemplo)}><code>{ejemplo}</code></button>
					{/if}
					<a
						href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}
						aria-label="Ver la ficha de {nombre}: {titulo}"
					>
						Ver su ficha
					</a>
				</div>
			</details>
		{/each}
	{/if}

	{#if explicado.length}
		<h2>Python, explicado en las fichas</h2>
		{#each explicado as { termino, significado, ficha, paso, tituloFicha } (ficha + termino)}
			<details>
				<summary>{@html termino}</summary>
				<p>{@html significado}</p>
				<p class="nota">
					Sale en <a href={resolve('/fichas/[ficha]/[paso]', { ficha, paso })}>
						{tituloFicha}
					</a>.
				</p>
			</details>
		{/each}
	{/if}
</section>

<style>
	input {
		width: 100%;
		font-family: var(--letra);
	}
	h2 {
		margin: 1.75rem 0 0.5rem;
		font-size: 0.9375rem;
	}
	details {
		border-top: 1px solid var(--linea);
	}
	details:last-of-type {
		border-bottom: 1px solid var(--linea);
	}
	details[open] {
		padding-bottom: 1rem;
	}
	summary {
		padding: 0.6rem 0;
		cursor: pointer;
	}
	details :global(p) {
		margin: 0 0 0.75rem;
	}
	a {
		padding: 0.5rem;
	}
	p a {
		padding: 0;
	}
</style>
