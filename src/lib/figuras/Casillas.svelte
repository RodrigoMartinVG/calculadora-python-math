<script lang="ts" module>
	export interface Casilla {
		texto: string;
		/** Lo que va a decir quien la elija. Sin él, no se puede elegir. */
		respuesta?: string;
		estado?: 'vacia' | 'tachada' | 'hallada' | 'resultado';
		ahora?: boolean;
		dicha?: boolean;
	}
</script>

<script lang="ts">
	interface Props {
		/** El nombre de la lista en el código. */
		nombre: string;
		casillas: Casilla[];
		/** Cuántas llegará a haber, para reservar su sitio desde el principio. */
		total?: number;
		/** Si está, las casillas se pueden elegir. */
		alElegir?: ((respuesta: string) => void) | undefined;
	}
	let { nombre, casillas, total = casillas.length, alElegir }: Props = $props();

	const POR_FILA = 10;
	const primera = $derived(casillas.findIndex((casilla) => casilla.respuesta !== undefined));
	let marcada = $state<number | null>(null);
	const foco = $derived(marcada ?? primera);
	let rejilla: HTMLDivElement;

	// Con el teclado se entra una sola vez, y dentro se mueve con las flechas.
	const SALTOS: Record<string, number> = {
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -POR_FILA,
		ArrowDown: POR_FILA
	};
	function mover(evento: KeyboardEvent) {
		const salto = SALTOS[evento.key];
		if (!salto || !alElegir) return;
		evento.preventDefault();
		const destino = foco + salto;
		if (casillas[destino]?.respuesta === undefined) return;
		marcada = destino;
		rejilla.querySelectorAll('button')[destino]?.focus();
	}
</script>

<div class="lista">
	<code>{nombre}</code>
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="rejilla"
		bind:this={rejilla}
		style:--por-fila={POR_FILA}
		style:--filas={Math.ceil(total / POR_FILA)}
		onkeydown={mover}
	>
		{#each casillas as { texto, respuesta, estado, ahora, dicha }, i (i)}
			<button
				type="button"
				class={['casilla', estado, { ahora, dicha }]}
				disabled={!alElegir || respuesta === undefined}
				tabindex={i === foco ? 0 : -1}
				onclick={() => respuesta !== undefined && alElegir?.(respuesta)}
			>
				{texto}
			</button>
		{/each}
	</div>
</div>

<style>
	.lista {
		--lado: min(2.75rem, 10cqw - 4px);
	}
	code {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.rejilla {
		display: grid;
		grid-template-columns: repeat(var(--por-fila), var(--lado));
		grid-auto-rows: var(--lado);
		align-content: start;
		gap: 4px;
		min-height: calc(var(--filas) * (var(--lado) + 4px));
	}
	.casilla {
		position: relative;
		min-height: 0;
		padding: 0;
		font: 500 0.875rem var(--mono);
		border-color: var(--tenue);
		border-radius: 4px;
		opacity: 1;
		transition:
			background 0.3s,
			border-color 0.3s,
			color 0.3s;
	}
	/* La raya que tacha. */
	.casilla::after {
		content: '';
		position: absolute;
		inset: 50% 12% auto;
		height: 1.5px;
		background: currentColor;
		transform: rotate(-45deg) scaleX(0);
		transition: transform 0.35s var(--curva);
	}
	.vacia {
		border-color: transparent;
		color: var(--gris);
		font-weight: 400;
	}
	.tachada {
		border-color: var(--linea);
		color: var(--gris);
		font-weight: 400;
	}
	.tachada::after {
		transform: rotate(-45deg);
	}
	.hallada {
		border-color: var(--texto);
	}
	.resultado {
		background: var(--acento);
		border-color: var(--acento);
		color: var(--sobre-acento);
	}
	.ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.dicha {
		border-style: dashed;
		border-color: var(--texto);
	}
	.casilla:hover:not(:disabled) {
		border-color: var(--acento);
	}
	@media (max-width: 34rem) {
		.casilla {
			font-size: 0.8125rem;
		}
	}
</style>
