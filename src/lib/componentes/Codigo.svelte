<script lang="ts">
	import type { Parte } from '#lib/fichas.ts';

	interface Props {
		/** HTML de cada línea, ya coloreado. */
		lineas: string[];
		/** Qué código es: «El algoritmo», «Una solución»… Se escribe encima. */
		titulo?: string;
		activa?: number | null;
		/** Las líneas que son nuevas. */
		marcadas?: number[];
		alTocar?: (linea: number) => void;
		/** El nombre de cada trozo, que se escribe al lado. */
		partes?: Parte[];
	}
	let { lineas, titulo = '', activa = null, marcadas = [], alTocar, partes = [] }: Props = $props();

	/** Lo que ocupa la línea más larga, para que los nombres de las partes queden alineados. */
	const largo = $derived(
		Math.max(...lineas.map((html) => html.replace(/<[^>]+>/g, '').replace(/&\w+;/g, '.').length))
	);

	// Si no cabe a lo ancho, también hay que poder desplazarlo con el teclado.
	let caja = $state<HTMLDivElement>();
	let ancho = $state(0);
	const desborda = $derived(ancho > 0 && !!caja && caja.scrollWidth > ancho);
</script>

{#snippet linea(html: string, n: number)}
	{const parte = $derived(partes.find(({ desde, hasta }) => desde <= n && n <= hasta))}
	<span class="numero" aria-hidden="true">{n}</span><code>{@html html}</code>
	{#if parte}<span class="parte">{n === parte.desde ? parte.nombre : ''}</span>{/if}
{/snippet}

{#if titulo}<p class="titulo" aria-hidden="true">{titulo}</p>{/if}
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	class="codigo"
	role="group"
	style:--largo={largo}
	aria-label={titulo || 'Código'}
	tabindex={desborda && !alTocar ? 0 : undefined}
	bind:this={caja}
	bind:clientWidth={ancho}
>
	{#each lineas as html, i (i)}
		{#if alTocar}
			<button
				type="button"
				class={['linea', { activa: activa === i + 1 }]}
				aria-pressed={activa === i + 1}
				onclick={() => alTocar(i + 1)}
			>
				{@render linea(html, i + 1)}
			</button>
		{:else}
			<div class={['linea', { activa: activa === i + 1 || marcadas.includes(i + 1) }]}>
				{@render linea(html, i + 1)}
			</div>
		{/if}
	{/each}
</div>

<style>
	.codigo {
		margin: 1.25rem 0 0.5rem;
		overflow-x: auto;
	}
	.titulo {
		margin: 1.25rem 0 0;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	.titulo + .codigo {
		margin-top: 0.35rem;
	}
	.linea {
		display: flex;
		justify-content: flex-start;
		gap: 0;
		width: max-content;
		min-width: 100%;
		min-height: 0;
		padding: 0 0.75rem 0 0;
		line-height: 2.1;
		border-radius: 5px;
		transition: background 0.25s;
	}
	button.linea {
		border: 0;
		font-weight: 400;
	}
	button.linea:hover {
		background: var(--sutil);
	}
	button.linea:focus-visible {
		outline-offset: -2px;
	}
	.linea.activa,
	button.linea.activa {
		background: var(--tinte);
	}
	code {
		min-width: calc(var(--largo) * 1ch);
		text-align: left;
	}
	.parte {
		margin-left: 2rem;
		padding-left: 0.75rem;
		font: 0.9375rem/2.1 var(--letra);
		text-align: left;
		color: var(--gris);
		border-left: 2px solid var(--tenue);
	}
	@media (max-width: 34rem) {
		.linea {
			padding-right: 0;
		}
		.numero {
			width: 2rem;
			padding: 0 0.75rem 0 0.25rem;
		}
		.parte {
			margin-left: 0.5rem;
			font-size: 0.875rem;
		}
	}
	.activa .numero {
		color: var(--acento);
	}
</style>
