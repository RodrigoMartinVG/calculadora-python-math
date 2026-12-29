<script lang="ts">
	import type { Algoritmo } from '#lib/fichas.ts';
	import { explicar } from '#lib/python/errores.ts';
	import type { Recorrido } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';

	let { algoritmo, recorrido }: { algoritmo: Algoritmo; recorrido: Recorrido } = $props();

	let actual = $state(0);
	let rueda = $state<HTMLDivElement>();

	const extra = $derived(algoritmo.invariante ?? algoritmo.observar);
	const ultimo = $derived(recorrido.pasos.length - 1);
	const paso = $derived(recorrido.pasos[actual]);
	const previas = $derived(recorrido.pasos[actual - 1]?.variables);
	const visibles = $derived(recorrido.vueltas.filter((vuelta) => vuelta.paso <= actual));
	const vueltas = $derived(
		`${recorrido.total_vueltas.toLocaleString('es')} ${recorrido.total_vueltas === 1 ? 'vuelta' : 'vueltas'}`
	);

	// La tabla se llena al avanzar: que siempre se vea la última fila.
	$effect(() => {
		if (rueda && visibles.length) rueda.scrollTop = rueda.scrollHeight;
	});
</script>

<p class="resultado">
	{#if recorrido.resultado === null}
		{explicar(recorrido, algoritmo.funcion)}
	{:else}
		<code>{recorrido.expresion} = {recorrido.resultado}</code> en {vueltas}
	{/if}
</p>

{#if paso}
	<div class="mesa">
		<Codigo lineas={algoritmo.lineas} activa={paso.linea} />
		<div>
			<h2>Variables</h2>
			<dl>
				{#each Object.entries(paso.variables) as [nombre, valor] (nombre)}
					<dt><code>{nombre}</code></dt>
					<dd>
						<code class={{ cambio: previas !== undefined && previas[nombre] !== valor }}>
							{valor}
						</code>
					</dd>
				{/each}
			</dl>
		</div>
	</div>

	<div class="fila mandos">
		<button type="button" disabled={actual === 0} onclick={() => actual--}>Anterior</button>
		<button type="button" disabled={actual === ultimo} onclick={() => actual++}>Siguiente</button>
		<input type="range" min="0" max={ultimo} bind:value={actual} aria-label="Paso" />
		<button type="button" class="suave" onclick={() => (actual = ultimo)}>Ir al final</button>
	</div>
	<p class="nota cuenta" aria-live="polite">
		Paso {actual + 1} de {recorrido.pasos.length}.
		{#if paso.devuelve !== undefined}
			Devuelve {paso.devuelve}.
		{:else}
			Está por ejecutar la línea {paso.linea}.
		{/if}
	</p>
	{#if recorrido.total_pasos > recorrido.pasos.length}
		<p class="nota">Aquí se ven solo los primeros {recorrido.pasos.length} pasos.</p>
	{/if}

	<h2 id="vueltas">Vuelta por vuelta</h2>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div class="rueda" bind:this={rueda} tabindex="0" role="region" aria-labelledby="vueltas">
		<table>
			<thead>
				<tr>
					<th>Vuelta</th>
					{#each [...recorrido.columnas, ...recorrido.nuevas] as columna (columna)}
						<th><code>{columna}</code></th>
					{/each}
					{#if extra}<th><code>{extra}</code></th>{/if}
				</tr>
			</thead>
			<tbody>
				{#each visibles as vuelta, i (vuelta.paso)}
					<tr class={{ activa: i === visibles.length - 1 }}>
						<td>{vuelta.numero ?? 'fin'}</td>
						{#each recorrido.columnas as columna (columna)}
							<td>{vuelta.valores[columna]}</td>
						{/each}
						{#each recorrido.nuevas as columna (columna)}
							<td>
								{#if vuelta.cierre !== null && vuelta.cierre <= actual}{vuelta.nuevas[columna]}{/if}
							</td>
						{/each}
						{#if extra}<td>{vuelta.extra ?? ''}</td>{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<style>
	.mesa {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 13rem;
		gap: 1.25rem;
		align-items: start;
	}
	.mesa h2 {
		margin: 1rem 0 0.3rem;
	}
	dl {
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 0.25rem 0.9rem;
		margin: 0;
	}
	dt {
		color: var(--suave);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	.cambio {
		background: var(--marca);
		padding: 0.05rem 0.3rem;
		border-radius: 4px;
	}
	.mandos {
		margin: 0.8rem 0 0.3rem;
	}
	.cuenta {
		font-variant-numeric: tabular-nums;
	}
	.rueda {
		max-height: 24rem;
	}
	tr.activa td {
		background: var(--marca);
	}
	@media (max-width: 40rem) {
		.mesa {
			grid-template-columns: minmax(0, 1fr);
		}
	}
</style>
