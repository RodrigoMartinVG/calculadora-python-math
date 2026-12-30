<script lang="ts">
	import Hacer from '#lib/crear/Hacer.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { resumir, tipoYMedida } from '#lib/figuras/numeros.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Valor from './Valor.svelte';

	const cuaderno = $derived(enCurso());
	const nombres = $derived(cuaderno.definido.nombres);
	const algoritmos = $derived(cuaderno.definido.algoritmos);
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
		<h2>Lo tuyo</h2>
		<ul>
			{#each nombres as uno (uno.nombre)}
				{const { nombre, tipo, texto, forma } = $derived(uno)}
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
							<Valor {nombre} {tipo} {texto} {forma} />
							<Hacer {uno} />
						</div>
					{/if}
				</li>
			{/each}
		</ul>
	{/if}
	{#if algoritmos.length}
		<h2>Ya cargados</h2>
		<ul class="algoritmos">
			{#each algoritmos as nombre (nombre)}
				<li>
					<button type="button" onclick={() => mesa.consultar(`algoritmo/${nombre}`)}>
						{nombre}
					</button>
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
	h2 {
		margin: 0 0 0.35rem;
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gris);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	* + h2 {
		margin-top: 1.75rem;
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
	.algoritmos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	.algoritmos li {
		border: 0;
	}
	.algoritmos button {
		min-height: 1.75rem;
		padding: 0 0.5rem;
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 5px;
	}
	.algoritmos button:hover {
		border-color: var(--acento);
	}
	@media (pointer: coarse) {
		li > button {
			min-height: 2.75rem;
		}
		.algoritmos button {
			min-height: 2.5rem;
		}
	}
</style>
