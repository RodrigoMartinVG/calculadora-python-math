<script lang="ts">
	import ChevronLeft from '@lucide/svelte/icons/chevron-left';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import Pause from '@lucide/svelte/icons/pause';
	import Play from '@lucide/svelte/icons/play';
	import Shapes from '@lucide/svelte/icons/shapes';
	import Table from '@lucide/svelte/icons/table';
	import Variable from '@lucide/svelte/icons/variable';
	import type { Algoritmo } from '#lib/fichas.ts';
	import { figuras } from '#lib/figuras/figuras.ts';
	import FlujoEuclides from '#lib/figuras/FlujoEuclides.svelte';
	import { resumir } from '#lib/figuras/numeros.ts';
	import type { Recorrido } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import Comparador from './Comparador.svelte';
	import Variables from './Variables.svelte';

	interface Props {
		algoritmo: Algoritmo;
		recorrido: Recorrido;
		/** Si se empieza mirando el último paso. */
		alFinal: boolean;
		/** Un dibujo puede cambiar los datos y volver a ejecutar. */
		alCambiar: (entradas: string[], alFinal?: boolean) => void;
	}
	let { algoritmo, recorrido, alFinal, alCambiar }: Props = $props();

	// Con otro recorrido se vuelve a empezar, pero el dibujo es el mismo y no pierde el foco.
	let actual = $derived(alFinal ? recorrido.pasos.length - 1 : 0);
	let andando = $state(false);
	let rueda = $state<HTMLDivElement>();

	const extra = $derived(algoritmo.guion.invariante ?? algoritmo.guion.observar);
	const enTabla = (nombre: string) => algoritmo.columnas?.includes(nombre) ?? true;
	const columnas = $derived(recorrido.columnas.filter(enTabla));
	const nuevas = $derived(recorrido.nuevas.filter(enTabla));
	const ultimo = $derived(recorrido.pasos.length - 1);
	const paso = $derived(recorrido.pasos[actual]);
	const previas = $derived(recorrido.pasos[actual - 1]?.variables);
	/** La fila del final solo cuenta algo si le queda algún valor que enseñar. */
	const visibles = $derived(
		recorrido.vueltas.filter(
			({ paso, numero, valores }) =>
				paso <= actual && (numero !== null || columnas.some((columna) => columna in valores))
		)
	);
	const figura = $derived(figuras[algoritmo.funcion]);
	const cabe = $derived(recorrido.resultado !== null && !!figura?.cabe(recorrido));
	/** El esquema de Euclides solo admite valores que quepan en sus cajas. */
	const conFlujo = $derived(
		algoritmo.funcion === 'mcd' &&
			recorrido.pasos.every(({ variables }) => Object.values(variables).every((v) => v.length < 6))
	);

	/** Lo que se contestó en cada paso, y si hizo falta ver la respuesta. */
	let dichas = $derived.by(() => {
		const vacias: Record<number, { valor: string; vista: boolean }> = $state({});
		return recorrido && vacias;
	});
	const pregunta = $derived(cabe ? paso?.pregunta : null);
	const dicha = $derived(dichas[actual]);
	const abierta = $derived(!!pregunta && dicha?.valor !== pregunta.respuesta);
	/** Las respuestas que no se pueden señalar en el dibujo van en botones. */
	const botones = $derived(
		Object.keys(pregunta?.contesta ?? {}).filter((valor) => !figura?.senala || valor === 'None')
	);
	let reproductor = $state<HTMLButtonElement>();

	function contestar(valor: string, vista = false) {
		dichas[actual] = { valor, vista };
		// Al acertar, el dibujo deja de admitir respuestas: el teclado sigue en el botón de avanzar.
		if (!abierta) reproductor?.focus({ preventScroll: true });
	}

	const metodos = $derived(
		algoritmo.comparar?.nombres.map((nombre, i) => ({ nombre, valor: paso?.comparar[i] ?? null }))
	);
	const masTrabajo = $derived(
		recorrido.pasos.reduce((mas, { comparar }) => Math.max(mas, ...comparar.map(Number)), 0)
	);

	/**
	 * Las barras de la tabla, todas en la misma escala.
	 * Con un bucle dentro de otro miden sus vueltas: ahí está el trabajo.
	 */
	const conDentro = $derived(recorrido.total_dentro !== null);
	const medidas = $derived(
		recorrido.vueltas.flatMap(({ valores, nuevas, dentro }) =>
			conDentro ? Number(dentro) : [...Object.values(valores), ...Object.values(nuevas)].map(Number)
		)
	);
	const maximo = $derived(Math.max(1, ...medidas.filter(Number.isFinite)));
	const parte = (valor: string) => Math.max(0, Number(valor) / maximo || 0);

	// Los recorridos largos se reproducen más deprisa.
	$effect(() => {
		if (!andando) return;
		const reloj = setInterval(
			() => {
				if (actual < ultimo) actual++;
				if (actual === ultimo || abierta) andando = false;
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

{#snippet celda(valor: string | undefined, conBarra = !conDentro)}
	<td>
		{resumir(valor ?? '')}
		{#if conBarra && valor !== undefined}<i style:--parte={parte(valor)}></i>{/if}
	</td>
{/snippet}

{#if paso}
	<div class="mesa">
		<div class="codigo">
			<Codigo titulo="El algoritmo" lineas={algoritmo.lineas} activa={paso.linea} />
		</div>
		<div class="pieza escena">
			<p class="cabecera"><Shapes />{cabe ? 'El dibujo' : 'Paso a paso'}</p>
			<div class="lienzo">
				{#if figura && cabe}
					<div class="dibujo">
						<figura.componente
							{recorrido}
							{actual}
							dicha={dicha?.valor}
							alElegir={abierta ? contestar : undefined}
							{alCambiar}
						/>
					</div>
				{:else if figura}
					<p class="nota">{figura.aviso}</p>
				{/if}
				{#if algoritmo.comparar && metodos}
					<Comparador mide={algoritmo.comparar.mide} filas={metodos} maximo={masTrabajo} />
				{/if}
			</div>
			<div class="responde">
				<div class={{ conversa: cabe && algoritmo.guion.pregunta }}>
					<p class="frase" aria-live="polite">
						{#if pregunta && abierta}
							{pregunta.frase}
						{:else if pregunta && dicha}
							{dicha.vista ? '' : 'Eso es. '}{pregunta.contesta[dicha.valor]}
						{:else if paso.devuelve !== undefined}
							{paso.frase ?? `Devuelve ${resumir(paso.devuelve, 60)}.`}
						{:else}
							{paso.frase ?? `Está por ejecutar la línea ${paso.linea}.`}
						{/if}
					</p>
					{#if pregunta && abierta}
						<div class="fila">
							{#each botones as valor (valor)}
								<button
									type="button"
									class={{ elegido: dicha?.valor === valor }}
									onclick={() => contestar(valor)}
								>
									{valor === 'None' ? 'Ninguno' : valor}
								</button>
							{/each}
							<button
								type="button"
								class="discreto"
								onclick={() => contestar(pregunta.respuesta, true)}
							>
								No lo sé
							</button>
							<p class="replica" aria-live="polite">
								{dicha ? pregunta.contesta[dicha.valor] : ''}
							</p>
						</div>
					{/if}
				</div>
				<div class="mandos">
					<button
						type="button"
						class="icono"
						aria-label="Anterior"
						disabled={actual === 0}
						onclick={() => mover(-1)}
					>
						<ChevronLeft />
					</button>
					<button type="button" class="principal" bind:this={reproductor} onclick={reproducir}>
						{#if andando}<Pause class="lleno" />{:else}<Play class="lleno" />{/if}
						{andando ? 'Pausar' : 'Reproducir'}
					</button>
					<button
						type="button"
						class="icono"
						aria-label="Siguiente"
						disabled={actual === ultimo}
						onclick={() => mover(1)}
					>
						<ChevronRight />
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
		</div>
		<div class="pieza">
			<p class="cabecera"><Variable />Variables</p>
			<div class="variables">
				{#if conFlujo}
					<FlujoEuclides {recorrido} {actual} />
				{:else}
					<Variables variables={paso.variables} {previas} />
				{/if}
			</div>
		</div>
	</div>

	<div class="pieza tabla">
		<h2 id="vueltas" class="cabecera"><Table />Vuelta por vuelta</h2>
		<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
		<div class="rueda" bind:this={rueda} tabindex="0" role="region" aria-labelledby="vueltas">
			<table>
				<thead>
					<tr>
						<th>Vuelta</th>
						{#each [...columnas, ...nuevas] as columna (columna)}
							<th><code>{columna}</code></th>
						{/each}
						{#if extra}<th><code>{extra}</code></th>{/if}
						{#if conDentro}<th>Vueltas de dentro</th>{/if}
					</tr>
				</thead>
				<tbody>
					{#each visibles as vuelta, i (vuelta.paso)}
						<tr class={{ activa: i === visibles.length - 1 }}>
							<td>{vuelta.numero ?? 'fin'}</td>
							{#each columnas as columna (columna)}
								{@render celda(vuelta.valores[columna])}
							{/each}
							{#each nuevas as columna (columna)}
								{@render celda(
									vuelta.cierre !== null && vuelta.cierre <= actual
										? vuelta.nuevas[columna]
										: undefined
								)}
							{/each}
							{#if extra}<td>{vuelta.extra ?? ''}</td>{/if}
							{#if conDentro}
								{@render celda(
									vuelta.cierre !== null && vuelta.cierre <= actual
										? `${vuelta.dentro}`
										: undefined,
									true
								)}
							{/if}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	</div>
{/if}

<style>
	.mesa {
		display: grid;
		margin-top: 1rem;
		grid-template-columns: fit-content(min(42rem, 63%)) minmax(0, 1fr);
		grid-template-rows: auto 1fr;
		gap: 1rem;
	}
	.codigo {
		min-width: 23rem;
	}
	/* El ancho de la columna lo decide el código, no los valores, que cambian a cada paso. */
	.variables {
		padding: 1rem;
		contain: inline-size;
	}
	.escena {
		display: flex;
		flex-direction: column;
		grid-column: 2;
		grid-row: 1 / 3;
	}
	/* Los dibujos se ajustan al hueco que les queda, sin contar los márgenes. */
	.lienzo,
	.responde {
		container-type: inline-size;
	}
	/* El dibujo, en medio de lo que le queda. */
	.lienzo {
		display: flex;
		flex: 1;
		flex-direction: column;
		justify-content: center;
		padding: 1.25rem;
	}
	.frase {
		margin: 0 0 1rem;
		font-size: 1.125rem;
		min-height: 1.6em;
	}
	/* Sitio para la pregunta y sus botones, para que los mandos no salten. */
	.conversa {
		min-height: 8.5rem;
		padding-bottom: 1rem;
	}
	.elegido {
		border-style: dashed;
		border-color: var(--texto);
	}
	.replica {
		flex: 1 1 14rem;
		margin: 0;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.5rem;
	}
	.mandos .icono {
		width: 2.75rem;
		min-height: 2.75rem;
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
		flex: 1 1 11rem;
		margin: 0 1rem;
	}
	.tabla {
		margin-top: 1rem;
		overflow: clip;
	}
	.rueda {
		max-height: 26rem;
		margin: 0;
	}
	table {
		width: 100%;
		font: 0.9375rem/1.5 var(--mono);
	}
	th {
		position: sticky;
		top: 0;
		background: var(--pieza);
	}
	th code {
		font-size: inherit;
	}
	:is(th, td):first-child {
		padding-left: 1rem;
	}
	tr:last-child td {
		border: 0;
	}
	td {
		white-space: nowrap;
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
		.codigo {
			min-width: 0;
		}
		.escena {
			grid-area: auto;
		}
		.conversa {
			min-height: 13rem;
		}
	}
	/* La frase reserva dos líneas y, si no cabe todo en una fila, la barra baja con su cuenta. */
	@container (max-width: 32rem) {
		.frase {
			min-height: 3.2em;
		}
		input {
			flex-basis: 60%;
			margin-left: 0;
		}
		.replica {
			flex-basis: 100%;
		}
	}
</style>
