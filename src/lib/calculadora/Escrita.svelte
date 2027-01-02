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
		/** Lo que se pega con varias líneas, para que quepa en una. Null, si ya está puesto. */
		alPegar: (texto: string) => string | null;
		/** Lo que se ha entendido: su fórmula y su Python. O por qué no. */
		latex?: string;
		python?: string;
		/** Lo que se ha entendido, con palabras, si dice más que su Python. */
		dice?: string;
		fallo?: string;
		ejemplo: string;
		/** El botón que va al lado. */
		children: Snippet;
	}
	let {
		etiqueta,
		texto,
		alEscribir,
		alAceptar,
		alPegar,
		latex,
		python,
		dice,
		fallo,
		ejemplo,
		children
	}: Props = $props();
	const id = $props.id();

	function pegar(evento: ClipboardEvent & { currentTarget: HTMLInputElement }) {
		const pegado = evento.clipboardData?.getData('text').trim() ?? '';
		if (!/[\t\n]/.test(pegado)) return;
		evento.preventDefault();
		const enUna = alPegar(pegado);
		if (enUna === null) return;
		const casilla = evento.currentTarget;
		casilla.setRangeText(enUna, casilla.selectionStart ?? 0, casilla.selectionEnd ?? 0, 'end');
		alEscribir(casilla.value);
	}
</script>

<div class="escrita">
	<input
		type="text"
		value={texto}
		oninput={({ currentTarget }) => alEscribir(currentTarget.value)}
		onkeydown={({ key }) => key === 'Enter' && alAceptar()}
		onpaste={pegar}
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
		{#if dice}<span class="nota">{dice}</span>{/if}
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
		min-width: 0;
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
