<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Check from '@lucide/svelte/icons/check';
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Codigo from '#lib/componentes/Codigo.svelte';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';
	import { acierta, claveDe, mirar, type Pagina, type Probado } from './tour.ts';
	import Vueltas from './Vueltas.svelte';

	/** Lo que hay que hacer en una página, y cómo va. */
	interface Props {
		pagina: Pagina;
		/** Cuál de sus tareas, contando desde 1. */
		numero: number;
		/** Lo último que se ejecutó. */
		resultado: Resultado | undefined;
		/** Cómo le ha ido con cada dato, si hay que escribirlo desde cero. */
		probados: Probado[];
		ocupado: boolean;
		/** Ejecuta el código del principio, sin tocar lo que haya escrito. */
		ejecutarInicio: () => Promise<void>;
	}
	let { pagina, numero, resultado, probados, ocupado, ejecutarInicio }: Props = $props();

	// Cada tarea crea la suya: esto no cambia.
	// svelte-ignore state_referenced_locally
	const tarea = pagina.tareas[numero - 1]!;
	// svelte-ignore state_referenced_locally
	const clave = claveDe(pagina.id, numero);
	const estaHecha = (n: number) => almacen.tour.hechas.includes(claveDe(pagina.id, n));
	const hecha = $derived(estaHecha(numero));
	const hacer = () => almacen.hacerTour(pagina.id, numero);
	let viendo = $state(false);

	/** La opción elegida, y si ya se ha visto lo que da. */
	let elegida = $state('');
	let visto = $state(false);
	async function elegir(opcion: string) {
		elegida = opcion;
		visto = false;
		await ejecutarInicio();
		visto = true;
		hacer();
	}

	const faltan = tarea.tipo === 'sigue' ? tarea.filas.flat().filter(({ falta }) => falta) : [];
	/** Lo escrito en la tabla y, al comprobarlo, cómo está cada casilla. */
	const puesto = $derived((almacen.codigo(`tour/${clave}/tabla`) ?? '').split('\n'));
	let bien = $state<(boolean | null)[]>([]);
	const vacias = $derived(faltan.filter((_, i) => !puesto[i]?.trim()).length);
	const errores = $derived(bien.filter((una) => una === false).length);
	function escribir(lugar: number, texto: string) {
		const nuevo = faltan.map((_, i) => (i === lugar ? texto : (puesto[i] ?? '')));
		almacen.guardarCodigo(`tour/${clave}/tabla`, nuevo.join('').trim() ? nuevo.join('\n') : null);
		if (bien.length) bien[lugar] = null;
	}
	function comprobar(evento: SubmitEvent) {
		evento.preventDefault();
		// Lo que está vacío no está mal: falta.
		bien = faltan.map((una, i) => (puesto[i]?.trim() ? acierta(puesto[i], una) : null));
		if (bien.every(Boolean)) hacer();
	}

	const casos = 'casos' in tarea ? tarea.casos : [];
	/** Solo se corrige lo que se ha cambiado, y cuando ha salido algo. */
	const va = $derived(
		(tarea.tipo === 'cambia' || tarea.tipo === 'ordena') &&
			!casos.length &&
			resultado?.estado === 'hecho' &&
			!resultado.error &&
			!resultado.fallo &&
			resultado.codigo !== tarea.codigo
			? mirar(tarea, resultado.codigo, resultado.salida ?? '')
			: null
	);
	const fallan = $derived(probados.filter(({ bien }) => !bien).length);
	/** De las líneas que se ordenan sobra una: ni más ni menos. */
	const usadas = $derived(resultado?.codigo ? resultado.codigo.split('\n').length : 0);
	const justas = $derived(tarea.tipo !== 'ordena' || usadas === tarea.lineas.length - 1);
	const sale = $derived(
		va === 'hecho' || (casos.length > 0 && probados.length === casos.length && !fallan)
	);
	$effect(() => {
		if (sale && justas) hacer();
	});
	/** Se contesta a lo último que se ejecutó. Al volver a una página hecha, a lo que ya se hizo. */
	const conseguido = $derived(
		tarea.tipo === 'sigue'
			? bien.length
				? bien.every(Boolean)
				: hecha
			: (sale && justas) || (hecha && (!resultado || ocupado))
	);
	/** Hay respuestas que no tienen que estar escritas, y maneras que no son la de la página. */
	const esRespuesta = tarea.tipo === 'cambia' && /^(-?[\d.]+|True)$/.test(tarea.sin);
	const lineas = 'da' in tarea ? tarea.da.split('\n') : [];
	const tipo = tarea.tipo;

	/** En un teléfono lo que se contesta queda debajo de lo que da el código. */
	let dicho: HTMLDivElement;
	$effect(() => {
		if (va || visto || probados.length || bien.length) dicho.scrollIntoView({ block: 'nearest' });
	});
</script>

{#snippet solucion()}
	{#if tarea.tipo === 'sigue'}
		<Vueltas
			columnas={tarea.columnas}
			filas={tarea.filas.map((fila) => fila.map(({ vale }) => ({ vale, falta: false })))}
		/>
	{:else if tarea.tipo !== 'adivina'}<Codigo lineas={tarea.solucion} />{/if}
{/snippet}

<section class="pieza" aria-label="Ahora tú" tabindex="-1">
	<div class="cabecera">
		<SquarePen />Ahora tú
		{#if pagina.cuantas > 1}
			<nav
				aria-label="Tareas de esta página"
				data-sveltekit-replacestate
				data-sveltekit-reset="false"
			>
				{#each pagina.tareas.keys() as i (i)}
					<a
						id={`${i + 1}`}
						href="#{i + 1}"
						class={{ hecha: estaHecha(i + 1) }}
						aria-label="Tarea {i + 1}{estaHecha(i + 1) ? ', hecha' : ''}"
						aria-current={numero === i + 1 ? 'step' : undefined}
					>
						{i + 1}
					</a>
				{/each}
			</nav>
		{/if}
		{#if hecha}
			<!-- Aquí arriba, para que una página hecha siga cabiendo en la pantalla. -->
			{#if tipo !== 'adivina'}
				<button type="button" aria-expanded={viendo} onclick={() => (viendo = !viendo)}>
					Ver una solución
				</button>
			{/if}
			<span class="hecho"><Check />Hecho</span>
		{/if}
	</div>
	<div class="pide">
		<p>{@html tarea.pide}</p>
		{#if tarea.tipo === 'adivina'}
			<div class="opciones">
				{#each tarea.opciones as opcion (opcion)}
					<button
						type="button"
						aria-pressed={opcion === elegida}
						disabled={!almacen.abierto}
						onclick={() => elegir(opcion)}
					>
						<code>{opcion}</code>
					</button>
				{/each}
			</div>
		{:else if tarea.tipo === 'sigue'}
			<form onsubmit={comprobar}>
				<Vueltas
					columnas={tarea.columnas}
					filas={tarea.filas}
					{puesto}
					{bien}
					alEscribir={escribir}
				/>
				{#if !conseguido}
					<button class={{ principal: !hecha }} disabled={!almacen.abierto}>Comprobar</button>
				{/if}
			</form>
		{/if}
	</div>
	<div bind:this={dicho} aria-live="polite">
		{#if tarea.tipo === 'adivina'}
			{#if visto || (hecha && !elegida)}
				<div class="responde">
					<p>
						<strong>
							{#if !elegida || elegida === tarea.es}{elegida ? 'Sí, sale' : 'Sale'}
								<code>{tarea.es}</code>.
							{:else}Sale <code>{tarea.es}</code>, y no <code>{elegida}</code>.{/if}
						</strong>
						{@html tarea.bien}
					</p>
				</div>
			{/if}
		{:else if conseguido}
			<div class="responde"><p><strong>Eso es.</strong> {@html tarea.bien}</p></div>
		{:else if bien.length}
			<div class="responde">
				<p>
					{#if errores}
						<strong>Todavía no.</strong>
						{errores === 1
							? 'Hay una casilla que no vale eso.'
							: `Hay ${errores} casillas que no valen eso.`} Míralo paso a paso, a partir de ahí.
					{:else if vacias}
						<strong>Va bien.</strong>
						{vacias === 1 ? 'Falta una casilla.' : `Faltan ${vacias} casillas.`}
					{:else}Pulsa Comprobar otra vez.{/if}
				</p>
			</div>
		{:else if sale && tarea.tipo === 'ordena'}
			<div class="responde">
				<p>
					<strong>Sale bien.</strong>
					{usadas < tarea.lineas.length
						? 'Pero solo sobra una línea: las demás hacen falta.'
						: 'Pero hay una línea que no hace falta: bájala del todo.'}
				</p>
			</div>
		{:else if fallan}
			<div class="responde">
				<p>
					<strong>Todavía no.</strong>
					{fallan === probados.length
						? 'No da lo que tiene que dar con ningún dato.'
						: `Con ${probados.length - fallan} va bien, y con ${fallan} no.`}
				</p>
			</div>
		{:else if tarea.tipo === 'cambia' && va === 'falta'}
			<div class="responde">
				<p><strong>Sale bien.</strong> Falta usar <code>{tarea.con}</code>.</p>
			</div>
		{:else if tarea.tipo === 'cambia' && va === 'sobra'}
			<div class="responde">
				<p>
					{#if esRespuesta}
						<strong>Sale bien,</strong> pero has escrito <code>{tarea.sin}</code>. Haz que lo
						calcule el programa.
					{:else}
						<strong>Sale bien.</strong> Ahora hazlo sin <code>{tarea.sin}</code>.
					{/if}
				</p>
			</div>
		{:else if va === 'otra'}
			<div class="responde">
				<p>
					<strong>Todavía no.</strong> Tiene que salir
					{#each lineas as linea, i (i)}{i === 0
							? ''
							: i === lineas.length - 1
								? ' y '
								: ', '}<code>{linea}</code>{/each}{lineas.length > 1
						? ', cada cosa en su línea'
						: ''}.
				</p>
			</div>
		{/if}
	</div>
	{#if hecha}
		{#if viendo}<div class="ayudas">{@render solucion()}</div>{/if}
		{#if numero < pagina.cuantas}
			<p class="otra" data-sveltekit-replacestate data-sveltekit-reset="false">
				<a href="#{numero + 1}">Otra, un poco más difícil<ArrowRight /></a>
			</p>
		{/if}
	{:else if tarea.tipo !== 'adivina'}
		<div class="ayudas">
			<details>
				<summary>Una pista</summary>
				<p>{@html tarea.pista}</p>
			</details>
			<details bind:open={viendo}>
				<summary>Ver una solución</summary>
				{@render solucion()}
			</details>
		</div>
	{/if}
</section>

<style>
	.cabecera {
		flex-wrap: wrap;
		color: var(--texto);
		white-space: nowrap;
	}
	section:focus {
		outline: none;
	}
	nav {
		display: flex;
		gap: 0.25rem;
		margin-left: 0.5rem;
	}
	nav a {
		display: grid;
		place-items: center;
		width: 1.375rem;
		height: 1.375rem;
		font: 0.8125rem var(--mono);
		color: var(--gris);
		text-decoration: none;
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	nav a:hover {
		color: var(--texto);
		background: var(--sutil);
	}
	nav .hecha {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	nav [aria-current] {
		outline: 1px solid var(--acento);
		outline-offset: 1px;
		border-color: var(--acento);
	}
	nav [aria-current]:not(.hecha) {
		color: var(--acento);
	}
	nav a:focus-visible {
		outline: 2px solid var(--acento);
		outline-offset: 2px;
	}
	.hecho {
		display: flex;
		gap: 0.3rem;
		align-items: center;
		margin-left: auto;
		color: var(--bien);
	}
	.cabecera button {
		min-height: 0;
		padding: 0;
		margin-left: auto;
		font-size: inherit;
		color: var(--gris);
		background: none;
		border: 0;
	}
	.cabecera button:hover {
		color: var(--texto);
	}
	.cabecera button + .hecho {
		margin-left: 0.75rem;
	}
	.pide {
		padding: 0.85rem 1rem;
	}
	p {
		margin: 0;
	}
	/* Cuando solo cambian los espacios, que se vea. */
	.responde code {
		white-space: pre-wrap;
	}
	.opciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
	.opciones button[aria-pressed='true'] {
		background: var(--tinte);
		border-color: var(--acento);
	}
	form button {
		min-height: 2.25rem;
		margin-top: 0.75rem;
	}
	.otra {
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	.otra a {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		padding: 0.4rem 1rem;
		text-decoration: none;
	}
	.otra a:hover {
		background: var(--sutil);
	}
	.ayudas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.5rem;
		padding: 0.6rem 1rem;
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	.ayudas details[open] {
		flex-basis: 100%;
	}
	.ayudas p {
		margin: 0.35rem 0;
	}
	summary {
		color: var(--gris);
	}
	summary:hover {
		color: var(--texto);
	}
	/* Si no cabe todo en una fila, lo que baja es la solución. */
	@media (max-width: 34rem) {
		.cabecera:has(nav) {
			padding-block: 0.35rem;
		}
		nav ~ button {
			order: 1;
			margin-left: 1.5rem;
		}
		nav ~ .hecho {
			margin-left: auto;
		}
	}
	@media (pointer: coarse) {
		summary {
			padding: 0.6rem 0;
		}
		nav {
			gap: 0.5rem;
		}
		nav a {
			width: 2.25rem;
			height: 2.25rem;
		}
		form button {
			min-height: 2.75rem;
		}
		.otra a {
			padding-block: 0.75rem;
		}
	}
</style>
