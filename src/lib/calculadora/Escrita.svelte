<script lang="ts">
	import type { Snippet } from 'svelte';
	import Formula from '#lib/componentes/Formula.svelte';

	/** Una cuenta que se escribe como en papel, con lo que se ha entendido debajo. */
	interface Props {
		etiqueta: string;
		texto: string;
		alEscribir: (texto: string) => void;
		/** Al pulsar Intro. */
		alAceptar: () => void;
		/** Lo que se ha entendido: su fórmula y su Python. O por qué no. */
		latex?: string;
		python?: string;
		fallo?: string;
		ejemplo: string;
		/** El botón que va al lado. */
		children: Snippet;
	}
	let { etiqueta, texto, alEscribir, alAceptar, latex, python, fallo, ejemplo, children }: Props =
		$props();
	const id = $props.id();
</script>

<div class="escrita">
	<input
		type="text"
		value={texto}
		oninput={({ currentTarget }) => alEscribir(currentTarget.value)}
		onkeydown={({ key }) => key === 'Enter' && alAceptar()}
		aria-label={etiqueta}
		aria-describedby="{id}-dicho"
		placeholder={ejemplo}
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
	/>
	{@render children()}
</div>
<div class="entendido" id="{id}-dicho">
	{#if fallo}
		<p class="nota">{fallo}</p>
	{:else if latex}
		<Formula {latex} />
		{#if python}<code title="Así queda en Python">{python}</code>{/if}
	{/if}
</div>

<style>
	.escrita {
		display: flex;
		gap: 0.5rem;
	}
	.escrita input {
		flex: 1;
		width: 100%;
	}
	/* Reserva su sitio: al escribir no se mueve lo de debajo. */
	.entendido {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1.25rem;
		align-items: center;
		justify-content: space-between;
		min-height: 3.25rem;
		padding-top: 0.5rem;
	}
	.nota {
		margin: 0;
		font-size: 0.9375rem;
	}
	code {
		min-width: 0;
		font-size: 0.8125rem;
		color: var(--gris);
		overflow-wrap: anywhere;
	}
</style>
