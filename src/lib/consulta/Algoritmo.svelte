<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { usar } from '#lib/laboratorio.svelte.ts';
	import type { AlgoritmoExplicado } from '#lib/server/consulta.ts';
	import { direccion, enlazar } from './enlaces.ts';
	import Ejemplo from './Ejemplo.svelte';
	import Titulo from './Titulo.svelte';

	let { algoritmo }: { algoritmo: AlgoritmoExplicado } = $props();
	const enMesa = $derived(page.route.id === '/laboratorio');
</script>

<Titulo><code>{algoritmo.firma}</code></Titulo>
<div class="lectura">
	<p class="hace">{algoritmo.hace}</p>
	<dl>
		<dt>Recibe</dt>
		<dd>{@html algoritmo.recibe}</dd>
		<dt>Da</dt>
		<dd>{@html algoritmo.da}</dd>
	</dl>
	<ul>
		{#each algoritmo.ejemplos as { pide, da } (pide)}
			<li>
				{#if enMesa}
					<button type="button" title="Añadir al cuaderno" onclick={() => usar(pide)}>
						<code>{pide}</code>
					</button>
				{:else}
					<code>{pide}</code>
				{/if}
				<code class="da"><span class="oculto">da </span>{da}</code>
			</li>
		{/each}
	</ul>

	<h2>El código</h2>
	<!-- prettier-ignore -->
	<pre>{#each algoritmo.lineas as linea, i (i)}{@html linea + '\n'}{/each}</pre>
	<p>
		<a
			href={resolve('/fichas/[ficha]/[paso]', { ficha: algoritmo.ficha, paso: 'a-mano' })}
			aria-label="Cómo funciona, en su ficha: {algoritmo.tituloFicha}"
		>
			Cómo funciona, en su ficha
		</a>
	</p>

	{#if algoritmo.variantes.length}
		<h2>Sus variantes</h2>
		<p>Otras formas de hacer lo mismo. Hay que importarlas aparte.</p>
		{#each algoritmo.variantes as variante (variante.nombre)}
			{const linea = $derived(`from algoritmos.variantes import ${variante.nombre}`)}
			<details id={variante.nombre}>
				<summary><code>{variante.nombre}</code> <span>{variante.clase}</span></summary>
				<p>{variante.hace}</p>
				<!-- prettier-ignore -->
				<pre>{#each variante.lineas as linea, i (i)}{@html linea + '\n'}{/each}</pre>
				<p>{variante.cuidado}</p>
				<p>
					{#if enMesa}
						<button type="button" title="Añadir al cuaderno" onclick={() => usar(linea)}>
							<code>{linea}</code>
						</button>
					{:else}
						<code>{linea}</code>
					{/if}
				</p>
				<p>
					<a
						href={resolve('/fichas/[ficha]/[paso]', { ficha: variante.ficha, paso: variante.paso })}
						aria-label="{variante.nombre}, en su ficha"
					>
						{variante.paso === 'variantes' ? 'Compararla con la oficial' : 'Qué arregla'}, en su
						ficha
					</a>
				</p>
			</details>
		{/each}
	{/if}

	<h2>Cuándo usarlo y de qué no fiarse</h2>
	<p>{algoritmo.cuidado}</p>

	<h2>Lo que trae Python</h2>
	{@html enlazar(algoritmo.python.texto)}
	<Ejemplo ejemplo={algoritmo.python} />

	<p class="tema">
		Más de este tema: <a href={direccion(algoritmo.tema.id)}>{algoritmo.tema.titulo}</a>
	</p>
</div>

<style>
	h2 {
		margin: 2.5rem 0 0.75rem;
	}
	p {
		margin: 0.75rem 0 0;
	}
	.hace {
		font-size: 1.125rem;
	}
	dl {
		display: grid;
		grid-template-columns: max-content minmax(0, 1fr);
		gap: 0.25rem 1rem;
		margin: 1.25rem 0;
	}
	dt {
		color: var(--gris);
	}
	dd {
		margin: 0;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.25rem;
		align-items: center;
		overflow-wrap: anywhere;
	}
	details {
		border-top: 1px solid var(--linea);
		scroll-margin-top: 1rem;
	}
	details:first-of-type {
		margin-top: 1rem;
	}
	details:last-of-type {
		border-bottom: 1px solid var(--linea);
	}
	details[open] {
		padding-bottom: 1.25rem;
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
	details pre {
		margin-top: 0.75rem;
	}
	details button {
		text-align: left;
		overflow-wrap: anywhere;
	}
	li button {
		min-height: 2.25rem;
		padding: 0.35rem 0.75rem;
		text-align: left;
	}
	li code {
		min-width: 0;
	}
	.da {
		color: var(--acento);
	}
	pre {
		margin: 0;
		font: 0.9375rem/1.7 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.lectura > :global(p) {
		margin: 0.75rem 0 0;
	}
	.lectura > .tema {
		margin-top: 2.5rem;
		color: var(--gris);
	}
</style>
