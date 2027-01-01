<script lang="ts">
	import Flag from '@lucide/svelte/icons/flag';
	import { resaltar } from '#lib/resaltar.ts';

	/** El código que se sigue: la línea que toca, la que se acaba de hacer y las marcas. */
	interface Props {
		codigo: string;
		/** El número de la primera línea. */
		desde: number;
		/** La línea que toca. */
		activa: number;
		/** La que se acaba de hacer, si es de este código. */
		hecha: number | null;
		marcas: number[];
		/** Va a la próxima vez que pasa por una línea. */
		alTocar: (linea: number) => void;
		alMarcar: (linea: number) => void;
	}
	let { codigo, desde, activa, hecha, marcas, alTocar, alMarcar }: Props = $props();

	const lineas = $derived(resaltar(codigo));
	let caja = $state<HTMLDivElement>();

	// Un código largo se desplaza solo para que la línea por la que va se vea siempre.
	$effect(() => {
		const linea = caja?.querySelectorAll<HTMLElement>('.linea')[activa - 1];
		if (!caja || !linea) return;
		const [suya, toda] = [linea.getBoundingClientRect(), caja.getBoundingClientRect()];
		if (suya.top < toda.top) caja.scrollTop -= toda.top - suya.top + suya.height;
		else if (suya.bottom > toda.bottom) caja.scrollTop += suya.bottom - toda.bottom + suya.height;
	});
</script>

<div class="codigo" role="group" aria-label="El código que se sigue" bind:this={caja}>
	{#each lineas as html, i (i)}
		{const n = $derived(i + 1)}
		{const marcada = $derived(marcas.includes(n))}
		<div class={['linea', { activa: activa === n, hecha: hecha === n }]}>
			<button
				type="button"
				class={['numero', { marcada }]}
				aria-label="Pararse en la línea {i + desde}"
				aria-pressed={marcada}
				title={marcada ? 'Quitar la marca' : 'Pararse aquí con «Hasta la marca»'}
				disabled={!html.trim()}
				onclick={() => alMarcar(n)}
			>
				<Flag class={marcada ? 'lleno' : ''} />{i + desde}
			</button>
			<button
				type="button"
				class="texto"
				aria-current={activa === n ? 'step' : undefined}
				title="Ir a la próxima vez que pasa por aquí"
				disabled={!html.trim()}
				onclick={() => alTocar(n)}
			>
				<code>{@html html}</code>
			</button>
		</div>
	{/each}
</div>

<style>
	.codigo {
		max-height: 27rem;
		padding: 0.4rem 0;
		overflow: auto;
	}
	.linea {
		display: flex;
		width: max-content;
		min-width: 100%;
		border-left: 2px solid transparent;
		transition: background 0.2s;
	}
	.linea button {
		justify-content: flex-start;
		min-height: 0;
		padding: 0;
		font-weight: 400;
		line-height: 1.8;
		border: 0;
		border-radius: 0;
	}
	.linea button:disabled {
		opacity: 1;
	}
	.linea button:focus-visible {
		outline-offset: -2px;
	}
	.linea .texto {
		flex: 1;
		padding: 0 1rem 0 0.25rem;
	}
	.linea:not(.activa) .texto:hover:not(:disabled) {
		background: var(--sutil);
	}
	.linea .numero {
		justify-content: flex-end;
		gap: 0.25rem;
		width: 3.25rem;
		padding-right: 0.75rem;
		font-size: 0.8125rem;
	}
	.numero :global(.lucide-icon) {
		width: 0.75rem;
		height: 0.75rem;
		opacity: 0;
	}
	.numero:hover:not(:disabled) :global(.lucide-icon),
	.numero:focus-visible :global(.lucide-icon) {
		opacity: 0.5;
	}
	.numero.marcada {
		color: var(--ojo);
	}
	.numero.marcada.marcada :global(.lucide-icon) {
		opacity: 1;
	}
	.hecha {
		border-left-color: var(--tenue);
	}
	.activa {
		background: var(--tinte);
		border-left-color: var(--acento);
	}
	.activa .numero:not(.marcada) {
		color: var(--acento);
	}
	@media (pointer: coarse) {
		.linea button {
			line-height: 2.1;
		}
	}
</style>
