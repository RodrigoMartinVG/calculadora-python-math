<script lang="ts" module>
	export interface Casilla {
		texto: string;
		/** Lo que va a decir quien la elija. Sin él, no se puede elegir. */
		respuesta?: string;
		/** Cómo la lee un lector de pantalla, si el texto no alcanza. */
		nombre?: string;
		estado?:
			'nada' | 'pendiente' | 'vacia' | 'tachada' | 'hallada' | 'viva' | 'resultado' | undefined;
		/** De donde sale lo que se está calculando. */
		usada?: boolean;
		ahora?: boolean;
		dicha?: boolean;
	}
	export type Elegir = ((respuesta: string) => void) | undefined;
</script>

<script lang="ts">
	interface Props {
		casillas: Casilla[];
		porFila: number;
		/** Cuántas filas llegará a haber, para reservar su sitio desde el principio. */
		filas: number;
		/** Si está, las casillas se pueden elegir. */
		alElegir?: Elegir;
	}
	let { casillas, porFila, filas, alElegir }: Props = $props();

	const elegible = (i: number) => casillas[i]?.respuesta !== undefined;
	const primera = $derived(casillas.findIndex((_, i) => elegible(i)));
	let marcada = $state<number | null>(null);
	const foco = $derived(marcada !== null && elegible(marcada) ? marcada : primera);
	let rejilla: HTMLDivElement;

	// Con el teclado se entra una sola vez, y dentro se mueve con las flechas.
	const SALTOS = $derived<Record<string, number>>({
		ArrowLeft: -1,
		ArrowRight: 1,
		ArrowUp: -porFila,
		ArrowDown: porFila
	});
	function mover(evento: KeyboardEvent) {
		const salto = SALTOS[evento.key];
		if (!salto || !alElegir) return;
		evento.preventDefault();
		if (!elegible(foco + salto)) return;
		marcada = foco + salto;
		rejilla.querySelectorAll('button')[marcada]?.focus();
	}
	function elegir(i: number, respuesta: string | undefined) {
		if (respuesta === undefined) return;
		marcada = i;
		alElegir?.(respuesta);
	}
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
	class="rejilla"
	bind:this={rejilla}
	style:--por-fila={porFila}
	style:--filas={filas}
	onkeydown={mover}
>
	{#each casillas as { texto, respuesta, nombre, estado, usada, ahora, dicha }, i (i)}
		<button
			type="button"
			class={['casilla', estado, { usada, ahora, dicha }]}
			disabled={!alElegir || respuesta === undefined}
			tabindex={i === foco ? 0 : -1}
			aria-label={nombre ?? (texto ? undefined : 'Vacía')}
			onclick={() => elegir(i, respuesta)}
		>
			{texto}
		</button>
	{/each}
</div>

<style>
	.rejilla {
		display: grid;
		grid-template-columns: repeat(var(--por-fila), var(--lado));
		grid-auto-rows: var(--lado);
		align-content: start;
		gap: 4px;
		min-height: calc(var(--filas) * (var(--lado) + 4px) - 4px);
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
	.nada {
		visibility: hidden;
	}
	.pendiente {
		border-color: var(--linea);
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
	.usada {
		border-color: var(--acento);
	}
	.viva {
		background: var(--texto);
		border-color: var(--texto);
		color: var(--papel);
	}
	.resultado {
		background: var(--acento);
		border-color: var(--acento);
		color: var(--sobre-acento);
	}
	.ahora {
		border-color: var(--acento);
	}
	.ahora:not(.viva, .resultado) {
		background: var(--tinte);
	}
	.viva:is(.usada, .ahora) {
		box-shadow: 0 0 0 1.5px var(--acento);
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
