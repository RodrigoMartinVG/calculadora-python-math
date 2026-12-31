<script lang="ts">
	import type { Limpieza } from './limpieza.svelte.ts';

	/** Los mandos para ir y volver por lo que hace `escalonar` en una sola línea. */
	let { limpieza }: { limpieza: Limpieza } = $props();
	const { k, ultimo, ahora } = $derived({
		k: limpieza.k,
		ultimo: limpieza.ultimo,
		ahora: limpieza.ahora
	});
</script>

<div class="pasitos" role="group" aria-label="Lo que hace escalonar por dentro">
	<button
		type="button"
		aria-label="Un cambio atrás"
		disabled={k === 0}
		onclick={() => limpieza.ir(k - 1)}
	>
		←
	</button>
	<span><code>escalonar</code> · {k} de {ultimo}<br /><b>{ahora.dicho}</b></span>
	<button
		type="button"
		aria-label="Un cambio adelante"
		disabled={k === ultimo}
		onclick={() => limpieza.ir(k + 1)}
	>
		→
	</button>
</div>

<style>
	.pasitos {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.75rem;
		margin-top: 1rem;
		font-size: 0.8125rem;
		text-align: center;
		color: var(--gris);
	}
	span {
		/* Siempre lo mismo, para que las flechas no se muevan, y menos si no cabe. */
		flex: 0 1 13rem;
		min-width: 0;
	}
	b {
		font: 500 0.8125rem var(--mono);
		color: var(--texto);
	}
	button {
		min-width: 2.25rem;
		padding: 0.25rem 0.5rem;
	}
</style>
