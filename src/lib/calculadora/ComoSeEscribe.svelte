<script lang="ts">
	import Formula from '#lib/componentes/Formula.svelte';
	import type { Area } from './calcular.ts';
	import { latex, latexDe } from './escribir.ts';
	import { esATrozos, leer, leerRelaciones } from './papel.ts';

	/** Lo que se puede escribir, con cómo se ve. Se dibuja leyéndolo: no puede decir otra cosa. */
	let { area }: { area: Area } = $props();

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
	const DE_CADA_UNA: Record<Area, string[]> = {
		formulas: ['x^2 si x < 0; x + 1 si no'],
		ecuaciones: [
			'x^2 = 4',
			'x <= 3',
			'1 < x < 3',
			'2x + y = 3; x - y = 1',
			"y'' + y = 0; y(0) = 1"
		],
		matrices: ['2A + 3B', 'A B', 'A^2', 'A^-1', 'A^T', 'det(A)', 'A - 2I'],
		numeros: ['17 mod 5', 'mcd(48, 18)', 'mcm(4, 6)', '20% de 150', '3 + 4i', '0b1011']
	};
	/** Lo que no lleva letras, que es lo que entiende un número. */
	const sirven = $derived(
		area === 'numeros' ? DE_TODO.filter((uno) => !/x|ln|n!/.test(uno)).concat('10!') : DE_TODO
	);
	const ver = (texto: string) =>
		/[=<]/.test(texto) && !esATrozos(texto)
			? latexDe(leerRelaciones(texto))
			: latex(leer(texto, { matrices: area === 'matrices' ? ['A', 'B'] : [] }));
</script>

<details>
	<summary>Cómo se escribe</summary>
	<dl>
		{#each [...DE_CADA_UNA[area], ...sirven] as texto (texto)}
			<div>
				<dt><code>{texto}</code></dt>
				<dd><Formula latex={ver(texto)} /></dd>
			</div>
		{/each}
	</dl>
	<p class="nota">
		Como en papel, o como en Python: <code>2*x**2</code> también vale. Los ángulos van en radianes
		si no llevan °.
		{#if area === 'matrices'}Las cuentas con las dos se escriben en la línea de arriba. <code>
				I
			</code> es la identidad.{/if}
		{#if area === 'ecuaciones'}Varias que se cumplen a la vez se separan con <code>;</code>. Con
			derivadas, detrás va de dónde sale: <code>y(0) = 1</code>.{/if}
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
