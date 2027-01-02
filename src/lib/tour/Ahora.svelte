<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Codigo from '#lib/componentes/Codigo.svelte';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';
	import { mirar, type Pagina, type Probado } from './tour.ts';

	/** Lo que hay que hacer en una página, y cómo va. */
	interface Props {
		pagina: Pagina;
		/** Lo último que se ejecutó. */
		resultado: Resultado | undefined;
		/** Cómo le ha ido con cada dato, si hay que escribirlo desde cero. */
		probados: Probado[];
		ocupado: boolean;
		/** Ejecuta el código del principio, sin tocar lo que haya escrito. */
		ejecutarInicio: () => Promise<void>;
	}
	let { pagina, resultado, probados, ocupado, ejecutarInicio }: Props = $props();

	// Cada página crea la suya: la tarea no cambia.
	// svelte-ignore state_referenced_locally
	const { id, tarea } = pagina;
	const hecha = $derived(almacen.tour.hechas.includes(id));
	let viendo = $state(false);

	/** La opción elegida, y si ya se ha visto lo que da. */
	let elegida = $state('');
	let visto = $state(false);
	async function elegir(opcion: string) {
		elegida = opcion;
		visto = false;
		await ejecutarInicio();
		visto = true;
		almacen.hacerTour(id);
	}

	/** Solo se corrige lo que se ha cambiado, y cuando ha salido algo. */
	const va = $derived(
		tarea.tipo === 'cambia' &&
			resultado?.estado === 'hecho' &&
			!resultado.error &&
			!resultado.fallo &&
			resultado.codigo !== pagina.codigo
			? mirar(tarea, resultado.codigo, resultado.salida ?? '')
			: null
	);
	const fallan = $derived(probados.filter(({ bien }) => !bien).length);
	const pasan = $derived(
		tarea.tipo === 'escribe' && probados.length === tarea.casos.length && !fallan
	);
	$effect(() => {
		if (va === 'hecho' || pasan) almacen.hacerTour(id);
	});
	/** Se contesta a lo último que se ejecutó. Al volver a una página hecha, a lo que ya se hizo. */
	const conseguido = $derived(va === 'hecho' || pasan || (hecha && (!resultado || ocupado)));
	/** Hay respuestas que no tienen que estar escritas, y maneras que no son la de la página. */
	const esRespuesta = tarea.tipo === 'cambia' && /^(-?[\d.]+|True)$/.test(tarea.sin);
	const lineas = tarea.tipo === 'cambia' ? tarea.da.split('\n') : [];

	/** En un teléfono lo que se contesta queda debajo de lo que da el código. */
	let dicho: HTMLDivElement;
	$effect(() => {
		if (va || visto || probados.length) dicho.scrollIntoView({ block: 'nearest' });
	});
</script>

<section class="pieza" aria-label="Ahora tú">
	<p class="cabecera">
		<SquarePen />Ahora tú
		{#if hecha}
			<!-- Aquí arriba, para que una página hecha siga cabiendo en la pantalla. -->
			{#if tarea.tipo !== 'adivina'}
				<button type="button" aria-expanded={viendo} onclick={() => (viendo = !viendo)}>
					Ver una solución
				</button>
			{/if}
			<span class="hecha"><Check />Hecho</span>
		{/if}
	</p>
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
	{#if tarea.tipo !== 'adivina' && hecha}
		{#if viendo}<div class="ayudas"><Codigo lineas={tarea.solucion} /></div>{/if}
	{:else if tarea.tipo !== 'adivina'}
		<div class="ayudas">
			<details>
				<summary>Una pista</summary>
				<p>{@html tarea.pista}</p>
			</details>
			<details bind:open={viendo}>
				<summary>Ver una solución</summary>
				<Codigo lineas={tarea.solucion} />
			</details>
		</div>
	{/if}
</section>

<style>
	.cabecera {
		color: var(--texto);
	}
	.hecha {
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
	.cabecera button + .hecha {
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
	@media (pointer: coarse) {
		summary {
			padding: 0.6rem 0;
		}
	}
</style>
