<script lang="ts">
	import CornerDownRight from '@lucide/svelte/icons/corner-down-right';
	import RedoDot from '@lucide/svelte/icons/redo-dot';
	import Shapes from '@lucide/svelte/icons/shapes';
	import Table from '@lucide/svelte/icons/table';
	import Variable from '@lucide/svelte/icons/variable';
	import type { Algoritmo } from '#lib/fichas.ts';
	import { figuras } from '#lib/figuras/figuras.ts';
	import FlujoEuclides from '#lib/figuras/FlujoEuclides.svelte';
	import { abreviar, resumir } from '#lib/figuras/numeros.ts';
	import type { Recorrido } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import Comparador from './Comparador.svelte';
	import ConCodigo from './ConCodigo.svelte';
	import Mandos from './Mandos.svelte';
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
	let rueda = $state<HTMLDivElement>();

	const extra = $derived(algoritmo.guion.invariante ?? algoritmo.guion.observar);
	/** Las columnas de la tabla, en el orden que dice la ficha. Las nuevas nacen dentro de la vuelta. */
	const columnas = $derived.by(() => {
		const todas = [
			...recorrido.columnas.map((nombre) => ({ nombre, nueva: false })),
			...recorrido.nuevas.map((nombre) => ({ nombre, nueva: true }))
		];
		return (
			algoritmo.columnas?.flatMap((suya) => todas.filter(({ nombre }) => nombre === suya)) ?? todas
		);
	});
	const paso = $derived(recorrido.pasos[actual]);
	const llamadas = $derived(recorrido.llamadas);
	/** Cada llamada tiene sus variables: se comparan con las del último paso de la misma. */
	const previas = $derived(
		recorrido.pasos
			.slice(0, actual)
			.findLast(({ llamada, dentro }) => llamada === paso?.llamada && dentro === paso?.dentro)
			?.variables
	);
	/** `mergesort([6, 3])` */
	const escrita = (cual: number) =>
		`${algoritmo.funcion}(${Object.values(llamadas?.[cual]?.datos ?? {})
			.map((dato) => resumir(dato, 30))
			.join(', ')})`;
	/** Cuántas llamadas hay a medias en un paso. */
	const hondura = (cual: number) => {
		const { llamada = 0, dentro } = recorrido.pasos[cual]!;
		return (llamadas?.[llamada]?.nivel ?? 0) * 2 + (dentro ? 1 : 0);
	};
	/** Si esta línea llama a una función, el paso en el que ya ha terminado. */
	const despues = $derived.by(() => {
		if (!llamadas || !recorrido.pasos[actual + 1]) return null;
		if (hondura(actual + 1) <= hondura(actual)) return null;
		const lugar = recorrido.pasos.findIndex((_, i) => i > actual && hondura(i) <= hondura(actual));
		return lugar < 0 ? null : lugar;
	});
	/** La fila del final solo cuenta algo si le queda algún valor que enseñar. */
	const visibles = $derived(
		recorrido.vueltas.filter(
			({ paso, numero, valores }) =>
				paso <= actual && (numero !== null || columnas.some(({ nombre }) => nombre in valores))
		)
	);
	const figura = $derived(figuras[algoritmo.funcion]);
	const cabe = $derived(
		!!figura?.cabe(recorrido) && (recorrido.resultado !== null || !!figura.aunqueFalle)
	);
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
	let mandos = $state<ReturnType<typeof Mandos>>();
	const frase = $derived.by(() => {
		if (!paso) return '';
		if (pregunta && abierta) return pregunta.frase;
		if (pregunta && dicha)
			return `${dicha.vista ? '' : 'Eso es. '}${pregunta.contesta[dicha.valor]}`;
		if (paso.devuelve === undefined)
			return paso.frase ?? `Está por ejecutar la línea ${paso.linea}.`;
		return paso.frase
			? abreviar(paso.frase, paso.devuelve)
			: `Devuelve ${resumir(paso.devuelve, 60)}.`;
	});

	function contestar(valor: string, vista = false) {
		dichas[actual] = { valor, vista };
		// Al acertar, el dibujo deja de admitir respuestas: el teclado sigue en el botón de avanzar.
		if (!abierta) mandos?.enfocar();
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
			conDentro
				? Number(dentro)
				: columnas.map(({ nombre, nueva }) => Number((nueva ? nuevas : valores)[nombre]))
		)
	);
	const maximo = $derived(Math.max(1, ...medidas.filter(Number.isFinite)));
	const parte = (valor: string) => Math.max(0, Number(valor) / maximo || 0);

	// La tabla se llena al avanzar: que siempre se vea la fila de ahora, sin mover la página.
	$effect(() => {
		void actual;
		const fila = rueda?.querySelector<HTMLElement>('.activa');
		if (!rueda || !fila) return;
		const arriba = fila.offsetTop - (rueda.querySelector('thead')?.offsetHeight ?? 0);
		const abajo = fila.offsetTop + fila.offsetHeight - rueda.clientHeight;
		rueda.scrollTop = Math.max(abajo, Math.min(arriba, rueda.scrollTop));
	});
</script>

{#snippet celda(valor: string | undefined, conBarra = !conDentro)}
	<td>
		{resumir(valor ?? '', 90)}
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
						<ConCodigo texto={frase} />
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
								<ConCodigo texto={(dicha && pregunta.contesta[dicha.valor]) ?? ''} />
							</p>
						</div>
					{/if}
				</div>
				<Mandos bind:this={mandos} bind:actual cuantos={recorrido.pasos.length} espera={abierta}>
					{#if llamadas}
						<button
							type="button"
							title="Ir a cuando la función a la que se llama ya ha terminado"
							disabled={despues === null}
							onclick={() => mandos?.mover(despues)}
						>
							<RedoDot />Pasar por alto
						</button>
					{/if}
				</Mandos>
				{#if recorrido.total_pasos > recorrido.pasos.length}
					<p class="nota">Aquí se ven solo los primeros {recorrido.pasos.length} pasos.</p>
				{/if}
			</div>
		</div>
		<div class="pieza">
			<p class="cabecera">
				<Variable />Variables
				{#if llamadas}
					<span class="duena">de <code>{paso.dentro ?? escrita(paso.llamada ?? 0)}</code></span>
				{/if}
			</p>
			<div class={['variables', { cambian: llamadas }]}>
				{#if conFlujo}
					<FlujoEuclides {recorrido} {actual} />
				{:else}
					<Variables variables={paso.variables} {previas} />
				{/if}
			</div>
		</div>
	</div>

	{#if llamadas || columnas.length}
		<div class="pieza tabla">
			<h2 id="vueltas" class="cabecera">
				<Table />{llamadas ? 'Llamada por llamada' : 'Vuelta por vuelta'}
			</h2>
			<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
			<div class="rueda" bind:this={rueda} tabindex="0" role="region" aria-labelledby="vueltas">
				{#if llamadas}
					<table class="llamadas">
						<thead><tr><th>Llamada</th><th>Devuelve</th></tr></thead>
						<tbody>
							{#each llamadas as { nivel, entra, sale, devuelve }, i (i)}
								{#if entra <= actual}
									<tr class={{ activa: i === paso.llamada }}>
										<td style:--nivel={nivel}>
											{#if nivel}<CornerDownRight />{/if}<code>{escrita(i)}</code>
										</td>
										<td>{sale !== null && sale <= actual ? resumir(devuelve ?? '') : ''}</td>
									</tr>
								{/if}
							{/each}
						</tbody>
					</table>
				{:else}
					<table>
						<thead>
							<tr>
								<th>Vuelta</th>
								{#each columnas as { nombre } (nombre)}
									<th><code>{nombre}</code></th>
								{/each}
								{#if extra}<th><code>{extra}</code></th>{/if}
								{#if conDentro}<th>Vueltas de dentro</th>{/if}
							</tr>
						</thead>
						<tbody>
							{#each visibles as vuelta, i (vuelta.paso)}
								<tr class={{ activa: i === visibles.length - 1 }}>
									<td>{vuelta.numero ?? 'fin'}</td>
									{#each columnas as { nombre, nueva } (nombre)}
										{const cerrada = $derived(vuelta.cierre !== null && vuelta.cierre <= actual)}
										{@render celda(
											nueva ? (cerrada ? vuelta.nuevas[nombre] : undefined) : vuelta.valores[nombre]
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
				{/if}
			</div>
		</div>
	{/if}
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
	/* En cada llamada hay unas: se guarda el sitio, para que los mandos no salten. */
	.cambian {
		min-height: 19rem;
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
	/* De qué llamada son. Si no cabe, se corta: entera está en la tabla de abajo. */
	.duena {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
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
	/* Cada llamada, un poco más adentro que la que la hizo. */
	.llamadas td:first-child {
		padding-left: calc(1rem + var(--nivel) * 1.25rem);
	}
	/* En el teléfono, una llamada larga baja de línea y se sigue viendo lo que devuelve. */
	.llamadas :is(td, code) {
		white-space: normal;
	}
	.llamadas :global(svg) {
		margin: -0.2em 0.35rem 0 -0.15rem;
		color: var(--gris);
	}
	.llamadas .activa code {
		font-weight: 600;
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
		.cambian {
			min-height: 0;
		}
		/* Primero el dibujo y sus botones; el código, justo debajo. */
		.escena {
			grid-area: auto;
			order: -1;
		}
		.conversa {
			min-height: 13rem;
		}
	}
	/* La frase reserva dos líneas. */
	@container (max-width: 32rem) {
		.frase {
			min-height: 3.2em;
		}
		.replica {
			flex-basis: 100%;
		}
	}
</style>
