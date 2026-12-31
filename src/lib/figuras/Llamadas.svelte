<script lang="ts" module>
	/** Una llamada: la caja con lo que recibió, debajo de la que la hizo. */
	export interface Caja {
		desde: number;
		ancho: number;
		nivel: number;
		/** La de ahora, una que espera a otra o una que ya terminó. */
		estado: 'ahora' | 'espera' | 'acabada';
		/** Cómo se llama en el código lo que tiene dentro. */
		nombre?: string | undefined;
	}
	/** Un elemento, que baja y sube de una caja a otra. */
	export interface Carta {
		texto: string;
		lugar: number;
		nivel: number;
		estado?: 'hallada' | 'ahora' | 'resultado' | undefined;
	}
</script>

<script lang="ts">
	/** Una función que se llama a sí misma: cada llamada, un piso más abajo que la que la hizo. */
	interface Props {
		cajas: Caja[];
		/** Siempre en el mismo orden: así cada una es la misma y se la ve moverse. */
		cartas: Carta[];
		/** Cuántos llegará a haber, para reservar su sitio desde el principio. */
		pisos: number;
	}
	let { cajas, cartas, pisos }: Props = $props();
</script>

<div class="llamadas" style:--n={cartas.length} style:--pisos={pisos}>
	{#each cajas as { desde, ancho, nivel, estado, nombre }, i (i)}
		<div class={['caja', estado]} style:--lugar={desde} style:--ancho={ancho} style:--nivel={nivel}>
			{#if nombre}<code>{nombre}</code>{/if}
		</div>
	{/each}
	{#each cartas as { texto, lugar, nivel, estado }, i (i)}
		<span class={estado} style:--lugar={lugar} style:--nivel={nivel}>{texto}</span>
	{/each}
</div>

<style>
	.llamadas {
		--hueco: 6px;
		--rotulo: 1.3rem;
		--lado: min(2.75rem, calc((100cqw - 4px) / var(--n) - var(--hueco)));
		--paso: calc(var(--lado) + var(--hueco));
		--piso: calc(var(--lado) + var(--rotulo) + 0.6rem);
		position: relative;
		width: calc(var(--n) * var(--paso));
		height: calc(var(--pisos) * var(--piso));
		margin-inline: auto;
	}
	.caja,
	span {
		position: absolute;
		left: calc(var(--lugar) * var(--paso) + var(--hueco) / 2);
		top: calc(var(--nivel) * var(--piso) + var(--rotulo));
	}
	.caja {
		width: calc(var(--ancho) * var(--paso) - var(--hueco) + 4px);
		height: calc(var(--lado) + 4px);
		margin: -2px;
		border: 1px solid var(--tenue);
		border-radius: 6px;
		animation: aparecer 0.3s;
		transition:
			border-color 0.3s,
			background 0.3s;
	}
	.acabada {
		border-color: var(--linea);
	}
	.caja.ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	code {
		position: absolute;
		bottom: calc(100% + 1px);
		left: 1px;
		font-size: 0.75rem;
		line-height: 1.2;
		color: var(--gris);
	}
	.ahora code {
		color: var(--texto);
	}
	span {
		display: grid;
		place-items: center;
		width: var(--lado);
		height: var(--lado);
		font: 500 clamp(0.6875rem, calc(var(--lado) * 0.42), 0.875rem) var(--mono);
		border: 1px solid transparent;
		border-radius: 4px;
		transition:
			left 0.45s var(--curva),
			top 0.45s var(--curva),
			background 0.3s,
			border-color 0.3s;
	}
	.hallada {
		border-color: var(--texto);
	}
	span.ahora {
		background: var(--papel);
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	.resultado {
		background: var(--acento);
		border-color: var(--acento);
		color: var(--sobre-acento);
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
