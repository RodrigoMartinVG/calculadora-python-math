<script lang="ts">
	import Formula from '#lib/componentes/Formula.svelte';
	import { latex } from './escribir.ts';
	import { leer } from './papel.ts';

	/** Lo que se puede escribir, con cómo se ve. Se dibuja leyéndolo: no puede decir otra cosa. */
	let { conMatrices }: { conMatrices: boolean } = $props();

	const DE_TODO = [
		'x^2',
		'1/2',
		'sqrt 2',
		'sin 2x',
		'e^-x',
		'ln x',
		'pi',
		'|x|',
		'inf',
		'n!',
		'30°'
	];
	const DE_MATRICES = ['2A + 3B', 'A B', 'A^2', 'A^-1', 'A^T', 'det(A)', 'A - 2I'];
	const ver = (texto: string) => latex(leer(texto, { matrices: ['A', 'B'] }));
</script>

<details>
	<summary>Cómo se escribe</summary>
	<dl>
		{#each [...(conMatrices ? DE_MATRICES : []), ...DE_TODO] as texto (texto)}
			<div>
				<dt><code>{texto}</code></dt>
				<dd><Formula latex={ver(texto)} /></dd>
			</div>
		{/each}
	</dl>
	<p class="nota">
		Como en papel, o como en Python: <code>2*x**2</code> también vale. Los ángulos van en radianes
		si no llevan °.
		{#if conMatrices}En la cuenta con las dos, <code>I</code> es la identidad.{/if}
	</p>
</details>

<style>
	details {
		margin-top: 0.75rem;
		font-size: 0.9375rem;
	}
	summary {
		width: fit-content;
		padding: 0.35rem 0;
		color: var(--gris);
	}
	dl {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: 0 1.5rem;
		margin: 0.35rem 0 0;
	}
	dl div {
		display: flex;
		gap: 0.75rem;
		align-items: center;
		justify-content: space-between;
		min-height: 2.5rem;
		border-bottom: 1px solid var(--linea);
	}
	dd {
		margin: 0;
	}
	dd :global(.formula) {
		font-size: 1rem;
	}
</style>
