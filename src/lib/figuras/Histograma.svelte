<script lang="ts" module>
	export interface Columna {
		nombre: string;
		veces: number;
		/** La que se señala: dónde ha acabado la de arriba. */
		ahora?: boolean;
		/** Hasta dónde llegaría con muchísimas más veces. */
		meta?: number | undefined;
	}
</script>

<script lang="ts">
	/** Cuántas veces ha salido cada cosa: una columna por cada una, todas en la misma escala. */
	interface Props {
		columnas: Columna[];
		dice: string;
		alto?: number;
		/** La medida de la columna más alta. Hace falta al comparar dos dibujos. */
		mayor?: number;
		/** Una raya a la altura que les tocaría a todas. */
		raya?: number | undefined;
		/** Cada cuántas columnas se escribe el nombre, contando desde la del centro. Con 0, nunca. */
		cada?: number;
	}
	let {
		columnas,
		dice,
		alto = 64,
		mayor = Math.max(1, ...columnas.flatMap(({ veces, meta = 0 }) => [veces, meta])),
		raya,
		cada = 1
	}: Props = $props();
	const centro = $derived((columnas.length - 1) / 2);
	const conNombre = $derived((i: number) => cada > 0 && Math.round(i - centro) % cada === 0);
</script>

<div class="histograma" role="img" aria-label={dice} style:--alto="{alto}px">
	{#each columnas as { nombre, veces, ahora, meta }, i (nombre)}
		<div>
			<i class={{ ahora }} style:height="{(veces / mayor) * 100}%"></i>
			{#if meta !== undefined}<b style:bottom="{(meta / mayor) * 100}%"></b>{/if}
			{#if conNombre(i)}<span class={{ ahora }}>{nombre}</span>{/if}
		</div>
	{/each}
	{#if raya !== undefined}<hr style:bottom="{(raya / mayor) * 100}%" />{/if}
</div>

<style>
	.histograma {
		position: relative;
		display: flex;
		height: var(--alto);
		margin-bottom: 1.25rem;
		border-bottom: 1px solid var(--gris);
	}
	.histograma > div {
		position: relative;
		display: flex;
		flex: 1 1 0;
		align-items: end;
		justify-content: center;
		min-width: 0;
	}
	i {
		width: calc(100% - 2px);
		max-width: 2rem;
		min-height: 1px;
		background: var(--tenue);
		transition: height 0.3s var(--curva);
	}
	i.ahora {
		background: var(--acento);
	}
	b {
		position: absolute;
		left: 50%;
		width: min(100%, 2.25rem);
		border-top: 2px solid var(--texto);
		transform: translateX(-50%);
	}
	hr {
		position: absolute;
		inset-inline: 0;
		margin: 0;
		border: 0;
		border-top: 1px dashed var(--texto);
	}
	span {
		position: absolute;
		top: calc(100% + 0.125rem);
		font: 500 0.6875rem/1rem var(--mono);
		white-space: nowrap;
		color: var(--gris);
	}
	span.ahora {
		color: var(--acento);
	}
</style>
