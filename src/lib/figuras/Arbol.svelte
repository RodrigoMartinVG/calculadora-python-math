<script lang="ts" module>
	/** Una llamada del árbol, a la derecha de la que la hizo. */
	export interface Rama {
		madre: number | null;
		nivel: number;
		visible: boolean;
		/** La de ahora, una que espera a otra, una que ya terminó o una que no se ha hecho. */
		estado: 'ahora' | 'espera' | 'acabada' | 'pendiente';
	}
</script>

<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Un árbol de llamadas, de izquierda a derecha. Las que no llaman a nadie, una por renglón. */
	interface Props {
		ramas: Rama[];
		/** El ancho de las cajas de cada columna, y lo que hay entre cada una y la siguiente. */
		anchos: number[];
		entre: number[];
		/** Lo que ocupa a lo alto una llamada que no llama a nadie. */
		renglon: number;
		/** Lo menos que mide, si con una sola rama no cabe la primera caja. */
		alto?: number;
		caja: Snippet<[number]>;
		/** Lo que se escribe encima de la línea que lleva a cada una. */
		rotulo?: Snippet<[number]>;
	}
	let { ramas, anchos, entre, renglon, alto = 0, caja, rotulo }: Props = $props();

	const izquierda = $derived(
		anchos.map((_, nivel) =>
			anchos.slice(0, nivel).reduce((suma, uno, i) => suma + uno + entre[i]!, 0)
		)
	);
	const ancho = $derived(izquierda.at(-1)! + anchos.at(-1)!);
	/** A qué altura va el centro de cada una: en medio de las que llama. */
	const arbol = $derived.by(() => {
		const hijas = ramas.map((): number[] => []);
		ramas.forEach(({ madre }, i) => madre !== null && hijas[madre]!.push(i));
		const alturas: number[] = [];
		let hojas = 0;
		const colocar = (i: number): number => {
			const suyas = hijas[i]!.map(colocar);
			return (alturas[i] = suyas.length
				? (suyas[0]! + suyas.at(-1)!) / 2
				: (hojas++ + 0.5) * renglon);
		};
		if (ramas.length) colocar(0);
		const total = Math.max(hojas * renglon, alto);
		const baja = (total - hojas * renglon) / 2;
		return { total, alturas: alturas.map((y) => y + baja) };
	});
	/** Dónde se dobla la línea que lleva a esa columna. Desde ahí hay sitio para lo que se escribe. */
	const codo = (nivel: number) => izquierda[nivel]! - entre[nivel - 1]! + 6;
	const linea = (i: number) => {
		const { madre, nivel } = ramas[i]!;
		const fin = izquierda[nivel]!;
		const [x, medio] = [fin - entre[nivel - 1]!, codo(nivel)];
		return `M${x} ${arbol.alturas[madre!]}H${medio}V${arbol.alturas[i]}H${fin}`;
	};
</script>

<div class="arbol" style:width="{ancho}px" style:height="{arbol.total}px">
	<svg width={ancho} height={arbol.total}>
		{#each ramas as { madre, visible, estado }, i (i)}
			{#if madre !== null && visible}<path class={estado} d={linea(i)} />{/if}
		{/each}
	</svg>
	{#each ramas as { nivel, visible, estado, madre }, i (i)}
		{#if visible}
			<div
				class={['caja', estado]}
				style:left="{izquierda[nivel]}px"
				style:top="{arbol.alturas[i]}px"
			>
				{@render caja(i)}
			</div>
			{#if madre !== null && rotulo}
				<span class={estado} style:left="{codo(nivel)}px" style:top="{arbol.alturas[i]}px">
					{@render rotulo(i)}
				</span>
			{/if}
		{/if}
	{/each}
</div>

<style>
	.arbol {
		position: relative;
		margin-inline: auto;
	}
	svg {
		position: absolute;
		inset: 0;
		overflow: visible;
	}
	path {
		fill: none;
		stroke: var(--tenue);
		animation: aparecer 0.3s;
		transition: stroke 0.3s;
	}
	/* Las que están a medias forman el camino hasta la de ahora. */
	path.ahora,
	path.espera {
		stroke: var(--acento);
	}
	path.pendiente {
		stroke: var(--linea);
	}
	.caja {
		position: absolute;
		transform: translateY(-50%);
		animation: aparecer 0.3s;
	}
	span {
		position: absolute;
		padding-left: 0.2em;
		font: 500 0.6875rem/1 var(--mono);
		white-space: nowrap;
		color: var(--gris);
		transform: translateY(calc(-100% - 2px));
	}
	span.acabada {
		color: var(--texto);
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
