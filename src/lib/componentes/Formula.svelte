<script lang="ts">
	/** Una fórmula escrita en LaTeX, como en un libro. */
	let { latex }: { latex: string } = $props();
</script>

<!-- Lo que tarda en llegar la librería, se ve solo el texto de Python. -->
{#await import('#lib/formulas.ts') then { comoMathML }}
	<div class="formula">{@html comoMathML(latex)}</div>
{:catch}
	<!-- Sin conexión no hay fórmula, y el texto ya está encima. -->
{/await}

<style>
	.formula {
		overflow: auto hidden;
		font-size: 1.1875rem;
	}
	/* Las líneas que van detrás de una llave. */
	.formula :global(.tml-left) {
		text-align: left;
		text-align: -webkit-left;
	}
	.formula :global(math) {
		width: max-content;
		padding: 0.2rem 0;
	}
</style>
