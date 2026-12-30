<script lang="ts">
	import EsquemaVivo from './EsquemaVivo.svelte';

	interface Props {
		funcion: string;
		titulo: string;
		resumen: string;
		aprendes: string | null;
		/** Por dónde se va en ella. */
		estado: string;
		href: string;
	}
	let { funcion, titulo, resumen, aprendes, estado, href }: Props = $props();
</script>

<a {href}>
	<EsquemaVivo {funcion} />
	<div>
		<h2>{titulo}</h2>
		<p>{@html resumen}</p>
		{#if aprendes}<p>Aprendes {@html aprendes}</p>{/if}
		{#if estado}<p class="estado">{estado}</p>{/if}
	</div>
</a>

<style>
	a {
		display: grid;
		grid-template-columns: 9rem minmax(0, 1fr);
		gap: 2rem;
		align-items: center;
		padding: 1.25rem 1.5rem;
	}
	h2 {
		margin: 0;
		font-size: 1.0625rem;
		letter-spacing: -0.01em;
	}
	p {
		margin: 0.25rem 0 0;
		color: var(--gris);
	}
	.estado {
		font-size: 0.875rem;
		color: var(--acento);
	}
	@media (max-width: 34rem) {
		a {
			grid-template-columns: 5.5rem minmax(0, 1fr);
			gap: 1rem;
			padding: 1rem;
		}
	}
</style>
