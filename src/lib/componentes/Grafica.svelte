<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import { bajar, comoArchivo } from '#lib/archivos.ts';
	import type { Grafica } from '#lib/python/cuaderno.svelte.ts';
	import Copiar from './Copiar.svelte';

	/** Una gráfica de matplotlib, con lo que se puede hacer con ella. */
	interface Props extends Grafica {
		/** «Gráfica 1 del bloque 2». */
		nombre: string;
		/** Pide el SVG a Python. Sin esto, es que la gráfica ya no está en su memoria. */
		pedirSvg: ((clave: string) => Promise<string | null>) | null;
	}
	let { clave, png, nombre, pedirSvg }: Props = $props();

	const direccion = $derived(`data:image/png;base64,${png}`);
	const archivo = $derived(comoArchivo(nombre));
	/** «la gráfica 1 del bloque 2», «la gráfica de P(X ≤ 3)». */
	const suya = $derived(
		`la gráfica${nombre.startsWith('Gráfica') ? nombre.slice(7) : ` de ${nombre}`}`
	);
	const imagen = async () => (await fetch(direccion)).blob();
	/** Hay más gráficas de las que se guardan, y la de esta ya no está. */
	let perdida = $state(false);

	async function bajarSvg() {
		const svg = await pedirSvg?.(clave).catch(() => null);
		if (svg) bajar(`${archivo}.svg`, svg, 'image/svg+xml');
		else perdida = true;
	}
</script>

<figure>
	<img src={direccion} alt={nombre} />
	<figcaption>
		<Copiar
			que={suya}
			texto="Copiar"
			copiar={() => navigator.clipboard.write([new ClipboardItem({ 'image/png': imagen() })])}
		/>
		<button
			type="button"
			class="discreto"
			aria-label="Bajar {suya} como PNG"
			title="Una imagen, para un documento o un mensaje"
			onclick={async () => bajar(`${archivo}.png`, await imagen(), 'image/png')}
		>
			<Download />PNG
		</button>
		<button
			type="button"
			class="discreto"
			aria-label="Bajar {suya} como SVG"
			title={pedirSvg && !perdida
				? 'Un dibujo, que se puede ampliar sin que pierda'
				: 'Ya no está en la memoria. Vuelve a ejecutar el bloque'}
			disabled={!pedirSvg || perdida}
			onclick={bajarSvg}
		>
			<Download />SVG
		</button>
	</figcaption>
</figure>

<style>
	figure {
		width: fit-content;
		max-width: min(100%, 36rem);
		margin: 0;
	}
	img {
		display: block;
		max-width: 100%;
	}
	figcaption {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.9rem;
		justify-content: flex-end;
	}
	figcaption :global(button) {
		gap: 0.3em;
		min-height: 1.75rem;
		padding: 0;
		font-size: 0.8125rem;
	}
	@media (pointer: coarse) {
		figcaption :global(button) {
			min-height: 2.75rem;
		}
	}
</style>
