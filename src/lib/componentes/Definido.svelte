<script lang="ts">
	import { resolve } from '$app/paths';
	import { resumir } from '#lib/figuras/numeros.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import Valor from './Valor.svelte';

	interface Props {
		/** Los algoritmos de la librería y la ficha de cada uno. */
		funciones: { nombre: string; id: string; titulo: string }[];
	}
	let { funciones }: Props = $props();

	let abierto = $state<string | null>(null);
	const nombres = $derived(cuaderno.definido.nombres);
	const intactos = $derived(
		funciones.filter(({ nombre }) => cuaderno.definido.algoritmos.includes(nombre))
	);
</script>

<section aria-labelledby="definido">
	<h2 id="definido">Lo que hay definido</h2>
	{#if nombres.length === 0}
		<p class="nota">Nada tuyo todavía. Con <code>x = 5</code> aparece aquí.</p>
	{:else}
		<ul>
			{#each nombres as { nombre, tipo, texto, forma } (nombre)}
				<li>
					<button
						type="button"
						aria-expanded={abierto === nombre}
						onclick={() => (abierto = abierto === nombre ? null : nombre)}
					>
						<code>{nombre}</code>
						<span class="tipo">{tipo}</span>
						<span class="resumen">{resumir(texto, 30)}</span>
					</button>
					{#if abierto === nombre}<div class="dentro">
							<Valor {nombre} {tipo} {texto} {forma} />
						</div>{/if}
				</li>
			{/each}
		</ul>
	{/if}

	<details>
		<summary>Los algoritmos{intactos.length ? `: ${intactos.length}` : ''}</summary>
		<ul>
			{#each intactos as { nombre, id, titulo } (nombre)}
				<li class="algoritmo">
					<code>{nombre}</code>
					<a
						href={resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' })}
						aria-label="Ver la ficha de {nombre}: {titulo}"
					>
						Ver su ficha
					</a>
				</li>
			{/each}
		</ul>
	</details>
</section>

<style>
	h2 {
		margin: 0 0 0.75rem;
		font-size: 1rem;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	li {
		border-top: 1px solid var(--linea);
	}
	li button {
		display: flex;
		align-items: baseline;
		justify-content: flex-start;
		width: 100%;
		padding: 0.6rem 0;
		font: 0.875rem var(--mono);
		border: 0;
		border-radius: 0;
	}
	li code {
		font-weight: 600;
	}
	.tipo {
		color: var(--gris);
	}
	.resumen {
		flex: 1;
		overflow: hidden;
		text-align: right;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.dentro {
		padding: 0.25rem 0 1rem;
	}
	details {
		margin-top: 1.5rem;
	}
	summary {
		margin-bottom: 0.75rem;
		cursor: pointer;
		color: var(--gris);
	}
	.algoritmo {
		display: flex;
		justify-content: space-between;
		padding: 0.45rem 0;
		font-size: 0.875rem;
	}
</style>
