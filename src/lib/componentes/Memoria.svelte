<script lang="ts">
	import Hacer from '#lib/crear/Hacer.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { resumir } from '#lib/figuras/numeros.ts';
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
						<span class="tipo">{tipo}</span>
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
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
		border-bottom: 1px solid var(--linea);
	}
	li {
		border-top: 1px solid var(--linea);
	}
	h2 {
		margin: 2rem 0 0.5rem;
		font-size: 0.9375rem;
	}
	.algoritmos {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		border: 0;
	}
	.algoritmos li {
		border: 0;
	}
	.algoritmos button {
		min-height: 2rem;
		padding: 0;
		color: var(--gris);
		text-decoration: underline;
		text-decoration-color: var(--linea);
		text-underline-offset: 0.2em;
	}
	.algoritmos button:hover {
		color: var(--texto);
	}
	li > button {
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
