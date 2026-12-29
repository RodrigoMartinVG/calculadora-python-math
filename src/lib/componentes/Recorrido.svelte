<script lang="ts">
	import type { Algoritmo } from '#lib/fichas.ts';
	import { figuras } from '#lib/figuras/figuras.ts';
	import FlujoEuclides from '#lib/figuras/FlujoEuclides.svelte';
	import { contar } from '#lib/figuras/frases.ts';
	import { explicar } from '#lib/python/errores.ts';
	import type { Recorrido } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import Variables from './Variables.svelte';

	let { algoritmo, recorrido }: { algoritmo: Algoritmo; recorrido: Recorrido } = $props();

	let actual = $state(0);
	let andando = $state(false);
	let rueda = $state<HTMLDivElement>();

	const extra = $derived(algoritmo.invariante ?? algoritmo.observar);
	const ultimo = $derived(recorrido.pasos.length - 1);
	const paso = $derived(recorrido.pasos[actual]);
	const previas = $derived(recorrido.pasos[actual - 1]?.variables);
	const visibles = $derived(recorrido.vueltas.filter((vuelta) => vuelta.paso <= actual));
	const vueltas = $derived(
		`${recorrido.total_vueltas.toLocaleString('es')} ${recorrido.total_vueltas === 1 ? 'vuelta' : 'vueltas'}`
	);

	const figura = $derived(figuras[algoritmo.funcion]);
	const cabe = $derived(recorrido.resultado !== null && !!figura?.cabe(recorrido));
	/** El esquema de Euclides solo admite valores que quepan en sus cajas. */
	const conFlujo = $derived(
		algoritmo.funcion === 'mcd' &&
			recorrido.pasos.every(({ variables }) => Object.values(variables).every((v) => v.length < 6))
	);

	/** El valor más grande de la tabla: todas las barras usan la misma escala. */
	const maximo = $derived(
		Math.max(
			1,
			...recorrido.vueltas
				.flatMap(({ valores, nuevas }) => [...Object.values(valores), ...Object.values(nuevas)])
				.map(Number)
				.filter(Number.isFinite)
		)
	);
	const parte = (valor: string) => {
		const n = Number(valor) / maximo;
		return n > 0 ? n : 0;
	};

	// Los recorridos largos se reproducen más deprisa.
	$effect(() => {
		if (!andando) return;
		const reloj = setInterval(
			() => {
				if (actual < ultimo) actual++;
				else andando = false;
			},
			Math.max(80, Math.min(1400, 45_000 / recorrido.pasos.length))
		);
		return () => clearInterval(reloj);
	});

	function reproducir() {
		if (actual === ultimo) actual = 0;
		andando = !andando;
	}
	function mover(cuanto: number) {
		andando = false;
		actual += cuanto;
	}

	// La tabla se llena al avanzar: que siempre se vea la última fila.
	$effect(() => {
		if (rueda && visibles.length) rueda.scrollTop = rueda.scrollHeight;
	});
</script>

{#snippet celda(valor: string | undefined)}
	<td>
		{valor ?? ''}
		{#if valor !== undefined}<i style:--parte={parte(valor)}></i>{/if}
	</td>
{/snippet}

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
		<div class="escena">
			{#if figura && cabe}
				<figura.componente {recorrido} {actual} />
			{:else if figura}
				<p class="nota">{figura.aviso}</p>
			{/if}
			<p class="frase" aria-live="polite">{contar(algoritmo.funcion, paso)}</p>
			<div class="mandos">
				<button
					type="button"
					class="icono"
					aria-label="Anterior"
					disabled={actual === 0}
					onclick={() => mover(-1)}
				>
					<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.5 3v10l-6-5z" /></svg>
				</button>
				<button type="button" class="principal" onclick={reproducir}>
					<svg viewBox="0 0 16 16" aria-hidden="true">
						<path d={andando ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M4.5 2.5v11l9-5.5z'} />
					</svg>
					{andando ? 'Pausar' : 'Reproducir'}
				</button>
				<button
					type="button"
					class="icono"
					aria-label="Siguiente"
					disabled={actual === ultimo}
					onclick={() => mover(1)}
				>
					<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3v10l6-5z" /></svg>
				</button>
				<input
					type="range"
					min="0"
					max={ultimo}
					bind:value={actual}
					oninput={() => (andando = false)}
					aria-label="Paso"
					style:--lleno="{(actual / (ultimo || 1)) * 100}%"
				/>
				<span>{actual + 1} de {recorrido.pasos.length}</span>
			</div>
			{#if recorrido.total_pasos > recorrido.pasos.length}
				<p class="nota">Aquí se ven solo los primeros {recorrido.pasos.length} pasos.</p>
			{/if}
		</div>
		<div>
			{#if conFlujo}
				<FlujoEuclides {recorrido} {actual} />
			{:else}
				<Variables variables={paso.variables} {previas} />
			{/if}
		</div>
	</div>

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
							{@render celda(vuelta.valores[columna])}
						{/each}
						{#each recorrido.nuevas as columna (columna)}
							{@render celda(
								vuelta.cierre !== null && vuelta.cierre <= actual
									? vuelta.nuevas[columna]
									: undefined
							)}
						{/each}
						{#if extra}<td>{vuelta.extra ?? ''}</td>{/if}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
{/if}

<style>
	.resultado {
		margin: 1.25rem 0 2.5rem;
	}
	.mesa {
		display: grid;
		grid-template-columns: 23rem minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		gap: 2rem 3.5rem;
		align-items: start;
	}
	.mesa > :global(.codigo) {
		margin: 0;
	}
	.escena {
		grid-column: 2;
		grid-row: 1 / 3;
	}
	.frase {
		margin: 1.5rem 0 1.25rem;
		font-size: 1.125rem;
		min-height: 1.6em;
	}
	.mandos {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.icono {
		width: 2.75rem;
		padding: 0;
	}
	.mandos .principal {
		min-width: 8.5rem;
	}
	.mandos span {
		color: var(--gris);
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	input {
		flex: 1 1 6rem;
		min-width: 4rem;
		height: 2.75rem;
		margin: 0 1rem;
		appearance: none;
		cursor: pointer;
		background:
			linear-gradient(var(--texto), var(--texto)) 0 50% / var(--lleno) 2px no-repeat,
			linear-gradient(var(--linea), var(--linea)) 0 50% / 100% 2px no-repeat;
	}
	input::-webkit-slider-thumb {
		appearance: none;
		width: 14px;
		height: 14px;
		border-radius: 50%;
		background: var(--texto);
	}
	input::-moz-range-thumb {
		width: 14px;
		height: 14px;
		border: 0;
		border-radius: 50%;
		background: var(--texto);
	}
	.rueda {
		max-height: 26rem;
	}
	table {
		width: 100%;
		font: 0.9375rem/1.5 var(--mono);
	}
	th code {
		font-size: inherit;
	}
	td i {
		display: block;
		width: calc(var(--parte) * clamp(2.5rem, 11vw, 9rem));
		height: 2px;
		margin-top: 0.35rem;
		background: var(--tenue);
		animation: crecer 0.5s var(--curva);
	}
	tr.activa i {
		background: var(--acento);
	}
	@keyframes crecer {
		from {
			width: 0;
		}
	}
	@media (max-width: 56rem) {
		.mesa {
			grid-template-columns: minmax(0, 1fr);
		}
		.escena {
			grid-area: auto;
		}
		/* Dos líneas siempre, para que los mandos no salten. */
		.frase {
			min-height: 3.2em;
		}
	}
	@media (max-width: 34rem) {
		.mandos {
			flex-wrap: wrap;
		}
		input {
			flex-basis: 60%;
			margin-left: 0;
		}
	}
</style>
