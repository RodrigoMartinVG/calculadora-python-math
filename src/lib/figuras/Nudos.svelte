<script lang="ts" module>
	/** Un cruce del árbol, con lo que cuelga a cada lado. */
	export interface Nudo {
		/** Quién es: si cambia de sitio, se le ve ir. */
		id: number;
		texto: string;
		/** De 0 a 1, y en qué piso. */
		x: number;
		piso: number;
		estado?: 'ahora' | 'camino' | 'fuera' | 'resultado' | 'dicha' | 'hueco' | undefined;
		/** Si no se puede tocar aunque los demás sí. */
		fijo?: boolean;
	}
	export interface Union {
		de: Nudo;
		a: Nudo;
		estado?: 'camino' | 'fuera' | undefined;
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Un árbol que crece hacia abajo. Dónde va cada uno lo dice quien lo usa. */
	interface Props {
		nudos: Nudo[];
		uniones: Union[];
		pisos: number;
		/** Cuántos caben a lo ancho: de ahí sale lo que miden. */
		sitios: number;
		dice: string;
		alTocar?: ((texto: string, id: number) => void) | undefined;
		children?: Snippet;
	}
	let { nudos, uniones, pisos, sitios, dice, alTocar, children }: Props = $props();
</script>

<div
	class="arbol"
	role="group"
	aria-label={dice}
	style:--sitios={sitios}
	style:--pisos={pisos}
	style:--piso={pisos > 5 ? '2.5rem' : '3.25rem'}
>
	<svg viewBox="0 0 100 {pisos * 10}" preserveAspectRatio="none" aria-hidden="true">
		{#each uniones as { de, a, estado } (`${a.piso}-${a.id}`)}
			<path class={estado} d="M{de.x * 100} {de.piso * 10 + 5}L{a.x * 100} {a.piso * 10 + 5}" />
		{/each}
	</svg>
	{#each nudos as { id, texto, x, piso, estado, fijo } (id)}
		{const tocable = $derived(!!alTocar && !fijo)}
		<svelte:element
			this={tocable ? 'button' : 'span'}
			type={tocable ? 'button' : undefined}
			role={tocable ? 'button' : undefined}
			tabindex={tocable ? 0 : undefined}
			aria-label={tocable && !texto ? 'Un hueco' : undefined}
			class={['nudo', estado]}
			style:left="{x * 100}%"
			style:top="calc({piso + 0.5} * var(--piso))"
			onclick={tocable ? () => alTocar?.(texto, id) : undefined}
		>
			{texto}
		</svelte:element>
	{/each}
	{@render children?.()}
</div>

<style>
	.arbol {
		--lado: min(2.25rem, calc(100cqw / var(--sitios) * 1.45), calc(var(--piso) * 0.75));
		position: relative;
		width: min(100%, calc(var(--sitios) * 2.75rem));
		height: calc(var(--pisos) * var(--piso));
		margin-inline: auto;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	path {
		fill: none;
		stroke: var(--tenue);
		stroke-width: 1.25;
		vector-effect: non-scaling-stroke;
		animation: aparecer 0.4s;
		transition:
			d 0.4s var(--curva),
			stroke 0.3s;
	}
	path.camino {
		stroke: var(--acento);
	}
	path.fuera {
		stroke: var(--linea);
	}
	.nudo {
		position: absolute;
		display: grid;
		place-items: center;
		width: var(--lado);
		height: var(--lado);
		min-height: 0;
		padding: 0;
		font: 500 clamp(0.6875rem, calc(var(--lado) * 0.4), 0.875rem) var(--mono);
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--gris);
		border-radius: 50%;
		transform: translate(-50%, -50%);
		animation: aparecer 0.4s;
		transition:
			left 0.4s var(--curva),
			top 0.4s var(--curva),
			color 0.3s,
			background 0.3s,
			border-color 0.3s;
	}
	button.nudo:hover {
		border-color: var(--acento);
	}
	.camino {
		border-color: var(--acento);
	}
	.ahora {
		background: var(--tinte);
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	.nudo.fuera {
		color: var(--tenue);
		border-color: var(--linea);
	}
	.hueco {
		border: 1px dashed var(--tenue);
	}
	.dicha {
		border: 1.5px dashed var(--acento);
	}
	.resultado {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
