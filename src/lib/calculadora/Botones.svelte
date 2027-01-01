<script lang="ts">
	import { tick } from 'svelte';
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { calculadora } from './calculadora.svelte.ts';
	import type { Operacion } from './operacion.ts';

	/** Lo que se hace con un dato, o con los dos. Lo que no se puede se ve apagado, y dice por qué. */
	interface Props {
		operaciones: Operacion[];
		/** Los datos que usa: `['A']` o `['A', 'B']`. */
		nombres: string[];
	}
	let { operaciones, nombres }: Props = $props();

	const lado = $derived(nombres.length > 1 ? 'dos' : nombres[0]!);
	const delante = $derived(operaciones.filter(({ mas }) => !mas));
	const demas = $derived(operaciones.filter(({ mas }) => mas));
	/** La apagada que se acaba de pulsar. Se dice por qué, hasta que se pueda. */
	let pulsada = $state.raw<Operacion | null>(null);
	const dicho = $derived(pulsada ? calculadora.porQueNo(pulsada, nombres) : '');
	const esPedida = ({ id }: Operacion) =>
		calculadora.pedida?.operacion === id && nombres.includes(calculadora.pedida.nombre);
	let abierto = $state(false);
	$effect(() => {
		if (demas.some(esPedida)) abierto = true;
	});

	function pulsar(operacion: Operacion) {
		pulsada = calculadora.porQueNo(operacion, nombres) ? operacion : null;
		if (!pulsada) calculadora.hacer(operacion, nombres);
	}
	/** «Integrar de 0 a 1»: así no suena igual que «Integrar». */
	const entero = ({ id: operacion, texto, campos }: Operacion) =>
		campos &&
		[
			texto,
			...campos.flatMap(({ id, antes, de }) => [antes, calculadora.campo(lado, operacion, id, de)])
		]
			.filter(Boolean)
			.join(' ');
	/** Lleva la vista al botón que se buscó. */
	async function enseñar(boton: HTMLElement) {
		await tick(); // la ventana de buscar, al cerrarse, devuelve el cursor a donde estaba
		boton.scrollIntoView({ block: 'center' });
		boton.focus({ preventScroll: true });
	}
</script>

{#snippet boton(operacion: Operacion)}
	{const no = $derived(calculadora.porQueNo(operacion, nombres))}
	{const pedida = $derived(esPedida(operacion))}
	<div class={['operacion', { compuesta: operacion.campos, pedida, apagada: no }]}>
		<button
			type="button"
			aria-disabled={no ? 'true' : undefined}
			aria-label={entero(operacion)}
			title={no || undefined}
			onclick={() => pulsar(operacion)}
			{@attach (elemento) => void (esPedida(operacion) && enseñar(elemento))}
		>
			{operacion.texto}
		</button>
		{#each operacion.campos ?? [] as { id, antes, de } (id)}
			<label>
				{antes}
				<input
					value={calculadora.campo(lado, operacion.id, id, de)}
					oninput={({ currentTarget }) =>
						calculadora.ponerCampo(lado, operacion.id, id, currentTarget.value)}
					onkeydown={({ key }) => key === 'Enter' && pulsar(operacion)}
					style:width="calc({Math.max(1, calculadora.campo(lado, operacion.id, id, de).length)}ch +
					1rem)"
					aria-label="{operacion.texto} {antes}"
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
				/>
			</label>
		{/each}
	</div>
{/snippet}

<div class="botones">
	{#each delante as operacion (operacion.id)}{@render boton(operacion)}{/each}
	{#if demas.length}
		<button
			type="button"
			class="discreto mas"
			aria-expanded={abierto}
			onclick={() => (abierto = !abierto)}
		>
			<ChevronRight />Más
		</button>
		{#if abierto}
			{#each demas as operacion (operacion.id)}{@render boton(operacion)}{/each}
		{/if}
	{/if}
</div>
<p class="nota" role="status">{dicho}</p>

<style>
	.botones {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
	}
	button,
	.compuesta {
		min-height: 2.25rem;
		font-size: 0.875rem;
		font-weight: 400;
	}
	button {
		padding: 0 0.7rem;
		background: var(--pieza);
	}
	.mas {
		gap: 0.25rem;
		background: none;
	}
	.mas :global(.lucide-icon) {
		transition: rotate 0.15s;
	}
	.mas[aria-expanded='true'] :global(.lucide-icon) {
		rotate: 90deg;
	}
	/* El botón y sus números, en una sola caja. */
	.compuesta {
		display: flex;
		align-items: center;
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.compuesta:hover {
		border-color: var(--tenue);
	}
	.compuesta button {
		min-height: 2.125rem;
		padding-right: 0.35rem;
		border: 0;
	}
	.compuesta label {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		padding-right: 0.35rem;
		color: var(--gris);
	}
	label input {
		max-width: 8rem;
		min-height: 1.625rem;
		padding: 0 0.35rem;
		font-size: 0.875rem;
		text-align: center;
		background: var(--resultado);
		border-color: var(--linea);
		border-radius: 4px;
	}
	.apagada > button {
		color: var(--gris);
		cursor: default;
		opacity: 0.55;
	}
	.apagada > button:hover {
		border-color: var(--linea);
	}
	.pedida > button {
		background: var(--tinte);
	}
	.pedida:not(.compuesta) > button,
	.pedida.compuesta {
		border-color: var(--acento);
	}
	.nota {
		margin: 0;
		font-size: 0.875rem;
	}
	.nota:not(:empty) {
		margin-top: 0.6rem;
	}
	@media (pointer: coarse) {
		button,
		.compuesta,
		.compuesta button {
			min-height: 2.75rem;
		}
		label input {
			min-height: 2.25rem;
			margin: 0.2rem 0;
		}
	}
</style>
