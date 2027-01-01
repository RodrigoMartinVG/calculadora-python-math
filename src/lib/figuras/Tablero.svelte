<script lang="ts" module>
	export interface Reina {
		f: number;
		c: number;
		estado?: 'fija' | 'ahora' | 'quitada' | 'mal';
	}
	/** Si dos reinas se atacan: la misma fila, la misma columna o la misma diagonal. */
	export const seAtacan = (una: Reina, otra: Reina) =>
		una.f === otra.f || una.c === otra.c || Math.abs(una.f - otra.f) === Math.abs(una.c - otra.c);
</script>

<script lang="ts">
	import Crown from '@lucide/svelte/icons/crown';

	/** Un tablero con sus reinas, lo que atacan y las líneas entre las que se atacan. */
	interface Props {
		n: number;
		reinas: Reina[];
		/** Las casillas que ya no valen, como `fila,columna`. */
		grises?: Set<string>;
		rayas?: [Reina, Reina][];
		mira?: { f: number; c: number } | undefined;
		dice: string;
		/** Las filas que se pueden tocar. */
		tocable?: (fila: number) => boolean;
		alTocar?: ((fila: number, columna: number) => void) | undefined;
	}
	let { n, reinas, grises, rayas = [], mira, dice, tocable, alTocar }: Props = $props();
	const numeros = $derived(Array.from({ length: n }, (_, i) => i));
	const reinaEn = (f: number, c: number) => reinas.find((r) => r.f === f && r.c === c);
</script>

<div class="tablero" style:--n={n} role="group" aria-label={dice}>
	<div class="columnas" aria-hidden="true">
		{#each numeros as c (c)}<span>{c}</span>{/each}
	</div>
	<div class="filas-numeros" aria-hidden="true">
		{#each numeros as f (f)}<span>{f}</span>{/each}
	</div>
	<div class="casillas">
		{#each numeros as f (f)}
			{#each numeros as c (c)}
				{const reina = $derived(reinaEn(f, c))}
				{const toca = $derived(!!alTocar && (tocable?.(f) ?? true))}
				<svelte:element
					this={toca ? 'button' : 'span'}
					type={toca ? 'button' : undefined}
					role={toca ? 'button' : undefined}
					tabindex={toca ? 0 : undefined}
					aria-label={toca ? `Fila ${f}, columna ${c}${reina ? ', con una reina' : ''}` : undefined}
					class={[
						'casilla',
						reina?.estado,
						{
							oscura: (f + c) % 2,
							gris: !reina && grises?.has(`${f},${c}`),
							mira: mira?.f === f && mira.c === c
						}
					]}
					onclick={toca ? () => alTocar?.(f, c) : undefined}
				>
					{#if reina}<Crown />{/if}
				</svelte:element>
			{/each}
		{/each}
		<svg viewBox="0 0 {n} {n}" aria-hidden="true">
			{#each rayas as [una, otra] (`${una.f},${una.c},${otra.f},${otra.c}`)}
				{const corta = $derived(0.34 / Math.hypot(otra.c - una.c, otra.f - una.f))}
				<line
					x1={una.c + 0.5 + (otra.c - una.c) * corta}
					y1={una.f + 0.5 + (otra.f - una.f) * corta}
					x2={otra.c + 0.5 - (otra.c - una.c) * corta}
					y2={otra.f + 0.5 - (otra.f - una.f) * corta}
				/>
			{/each}
		</svg>
	</div>
</div>

<style>
	.tablero {
		--lado: min(2.75rem, calc((100cqw - 2rem) / var(--n)));
		display: grid;
		grid-template: 1.25rem auto / 1.25rem auto;
		justify-content: center;
		margin-right: 1.25rem;
		font: 500 0.75rem var(--mono);
		color: var(--gris);
	}
	.columnas {
		grid-column: 2;
		display: grid;
		grid-template-columns: repeat(var(--n), var(--lado));
		place-items: center;
	}
	.filas-numeros {
		display: grid;
		grid-auto-rows: var(--lado);
		align-items: center;
	}
	.casillas {
		position: relative;
		display: grid;
		grid-template-columns: repeat(var(--n), var(--lado));
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	.casilla {
		display: grid;
		place-items: center;
		gap: 0;
		width: var(--lado);
		height: var(--lado);
		min-height: 0;
		padding: 0;
		color: var(--texto);
		background: none;
		border: 0;
		border-radius: 0;
		transition: background 0.3s;
	}
	.casilla.oscura {
		background: var(--sutil);
	}
	.casilla.gris::before {
		content: '';
		width: calc(var(--lado) * 0.36);
		height: calc(var(--lado) * 0.36);
		background: linear-gradient(45deg, transparent 42%, var(--tenue) 42% 58%, transparent 58%);
	}
	.casillas .casilla :global(svg.lucide-icon) {
		width: calc(var(--lado) * 0.62);
		height: calc(var(--lado) * 0.62);
		animation: llega 0.3s var(--curva);
	}
	.casilla.fija {
		color: var(--gris);
	}
	.casilla.ahora {
		color: var(--acento);
	}
	.casilla.quitada {
		color: var(--tenue);
	}
	.casilla.quitada :global(svg) {
		stroke-dasharray: 2 2;
	}
	.casilla.mal {
		color: var(--mal);
	}
	.casilla.mira {
		background: var(--tinte);
		box-shadow: inset 0 0 0 2px var(--acento);
	}
	button.casilla:hover {
		box-shadow: inset 0 0 0 2px var(--acento);
	}
	.casillas > svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	line {
		stroke: var(--mal);
		stroke-width: 2;
		stroke-dasharray: 5 3;
		vector-effect: non-scaling-stroke;
		animation: llega 0.3s;
	}
	@keyframes llega {
		from {
			opacity: 0;
		}
	}
</style>
