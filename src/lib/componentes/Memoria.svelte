<script lang="ts">
	import Hacer from '#lib/crear/Hacer.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { resumir, tipoYMedida } from '#lib/figuras/numeros.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Valor from './Valor.svelte';

	const cuaderno = $derived(enCurso());
	const nombres = $derived(cuaderno.definido.nombres.filter(({ traido }) => !traido));
	/** Las librerías de las que se trajo todo, con `import *`. */
	const enteras = $derived([
		...new Set(cuaderno.definido.nombres.flatMap(({ traido }) => traido ?? []))
	]);
	/** Los algoritmos que se han vuelto a definir. */
	const tapados = $derived(
		nombres.map(({ nombre }) => nombre).filter((nombre) => nombre in cuaderno.ayuda)
	);
</script>

<section aria-label="Memoria">
	{#if nombres.length === 0}
		<p class="nota">
			Nada tuyo todavía. Lo que definas al ejecutar un bloque, como <code>x = 5</code>, aparece aquí
			y dura hasta que reinicies.
		</p>
	{:else}
		<ul>
			{#each nombres as uno (uno.nombre)}
				{const { nombre, tipo, texto, forma, guarda } = $derived(uno)}
				<li>
					<button
						type="button"
						aria-expanded={mesa.mirado === nombre}
						onclick={() => (mesa.mirado = mesa.mirado === nombre ? null : nombre)}
					>
						<code>{nombre}</code>
						<span class="etiqueta">{tipoYMedida(tipo, forma, texto)}</span>
						<span class="resumen">{resumir(texto, 30)}</span>
					</button>
					{#if mesa.mirado === nombre}
						<div class="dentro" {@attach (caja) => caja.scrollIntoView({ block: 'nearest' })}>
							<Valor {nombre} {tipo} {texto} {forma} {guarda} />
							<Hacer {uno} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
	{#if enteras.length}
		<p class="nota">
			Y todo lo de <code>{enteras.join(', ')}</code>, que trajo <code>import *</code>.
		</p>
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
	}
	li {
		border-bottom: 1px solid var(--linea);
	}
	li > button {
		display: flex;
		gap: 0.6rem;
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		min-height: 2.25rem;
		padding: 0.3rem 0;
		font: 0.8125rem var(--mono);
		border: 0;
		border-radius: 0;
	}
	li > button:hover code {
		color: var(--acento);
	}
	li code {
		font-size: 0.875rem;
		font-weight: 600;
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
	@media (pointer: coarse) {
		li > button {
			min-height: 2.75rem;
		}
	}
</style>
