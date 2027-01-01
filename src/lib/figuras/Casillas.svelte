<script lang="ts">
	import Rejilla, { type Casilla, type Elegir } from './Rejilla.svelte';

	interface Props {
		/** El nombre de la lista en el código. */
		nombre: string;
		casillas: Casilla[];
		/** Cuántas llegará a haber, para reservar su sitio desde el principio. */
		total?: number;
		alElegir?: Elegir;
	}
	let { nombre, casillas, total = casillas.length, alElegir }: Props = $props();

	const POR_FILA = 10;
</script>

<div>
	<code>{nombre}</code>
	<Rejilla {casillas} porFila={POR_FILA} filas={Math.ceil(total / POR_FILA)} {alElegir} />
</div>

<style>
	div {
		--lado: min(2.75rem, 10cqw - 4px);
	}
	code {
		display: block;
		margin-bottom: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
