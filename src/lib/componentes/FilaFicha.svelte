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
		grid-template-columns: 10rem minmax(0, 1fr);
		gap: 2.5rem;
		align-items: center;
		padding: 1.75rem 0;
		text-decoration: none;
	}
	h2 {
		font-size: 1.125rem;
		letter-spacing: -0.01em;
		margin: 0;
	}
	a:hover h2 {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
	p {
		margin: 0.25rem 0 0;
		color: var(--gris);
	}
	.estado {
		color: var(--texto);
	}
	@media (max-width: 34rem) {
		a {
			grid-template-columns: 7rem minmax(0, 1fr);
			gap: 1.5rem;
		}
	}
</style>
