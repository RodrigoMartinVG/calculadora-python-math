<script lang="ts">
	import { resumir } from '#lib/figuras/numeros.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import Valor from './Valor.svelte';

	let abierto = $state<string | null>(null);
	const nombres = $derived(cuaderno.definido.nombres);
	/** Los algoritmos que se han vuelto a definir. */
	const tapados = $derived(
		nombres.map(({ nombre }) => nombre).filter((nombre) => nombre in cuaderno.ayuda)
	);
</script>

<section aria-label="Lo que hay definido">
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
	{#if tapados.length}
		<p class="nota">
			Ahora son tuyos, y no los de la librería: <code>{tapados.join(', ')}</code>.
		</p>
	{/if}
</section>

<style>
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
</style>
