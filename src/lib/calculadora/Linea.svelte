<script lang="ts">
	import Formula from '#lib/componentes/Formula.svelte';
	import { calculadora } from './calculadora.svelte.ts';

	/** Una casilla para todo: dice qué ha entendido, y ofrece lo que se puede hacer. */
	const EJEMPLOS = [
		'x^2 - 5x = -6',
		'360',
		'derivar x^2 sin x',
		'2 1; 5 3',
		'media de 4, 8 y 6',
		'P(X <= 3) con Poisson(2)',
		'{1, 2} ∪ {2, 3}'
	];
	const id = $props.id();
	let casilla: HTMLInputElement;

	const leida = $derived(calculadora.leida);
	const ideas = $derived(leida?.bien?.ideas ?? []);
	const idea = $derived(calculadora.idea);
	const ofertas = $derived(calculadora.ofertas);

	/** Una tabla copiada de una hoja de cálculo no cabe en una línea: se escribe como una matriz. */
	function pegar(evento: ClipboardEvent) {
		const texto = evento.clipboardData?.getData('text').trim() ?? '';
		if (!/[\t\n]/.test(texto)) return;
		evento.preventDefault();
		const conPuntos = texto
			.split(/\r?\n/)
			.map((fila) => fila.split('\t').join(' '))
			.join('; ');
		const { selectionStart, selectionEnd, value } = casilla;
		calculadora.linea =
			value.slice(0, selectionStart ?? 0) + conPuntos + value.slice(selectionEnd ?? 0);
	}
	function aceptar({ key }: KeyboardEvent) {
		// Lo que se pidió no se puede: Intro no hace otra cosa en su lugar.
		if (key === 'Enter' && ofertas[0] && !calculadora.noSePuede)
			calculadora.hacerOferta(ofertas[0]);
	}
	function probar(ejemplo: string) {
		calculadora.linea = ejemplo;
		casilla.focus();
	}
</script>

<div class="linea">
	<input
		bind:this={casilla}
		type="text"
		bind:value={calculadora.linea}
		onpaste={pegar}
		onkeydown={aceptar}
		aria-label="Lo que quieres calcular"
		aria-describedby="{id}-dicho"
		placeholder="Escribe lo que quieras calcular"
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
	/>
	<div class="debajo">
		{#if !leida}
			<p class="nota" id="{id}-dicho">Por ejemplo:</p>
			{#each EJEMPLOS as ejemplo (ejemplo)}
				<button type="button" class="ejemplo" onclick={() => probar(ejemplo)}>{ejemplo}</button>
			{/each}
		{:else if leida.fallo}
			<p class="nota" id="{id}-dicho">{leida.fallo}</p>
		{:else}
			<div class="entendido" id="{id}-dicho">
				{#if ideas.length > 1}
					<div class="ideas" role="group" aria-label="Qué es">
						{#if leida.bien!.duda}<span>¿Qué es?</span>{/if}
						{#each ideas as { que }, i (i)}
							<button
								type="button"
								aria-pressed={idea === ideas[i]}
								onclick={() => (calculadora.elegida = i)}
							>
								{que}
							</button>
						{/each}
					</div>
				{:else}
					<span>{ideas[0]!.que}</span>
				{/if}
				{#if idea}<Formula latex={calculadora.formulaDe(idea)} />{/if}
			</div>
			{#if calculadora.noSePuede}<p class="nota">{calculadora.noSePuede}</p>{/if}
			{#if ofertas.length}
				<div class="ofertas" role="group" aria-label="Qué se puede hacer">
					{#each ofertas as oferta, i (oferta.operacion?.id ?? 'libre')}
						<button
							type="button"
							class={{ principal: i === 0 && !calculadora.noSePuede }}
							onclick={() => calculadora.hacerOferta(oferta)}
						>
							{oferta.texto}
						</button>
					{/each}
				</div>
			{/if}
		{/if}
	</div>
</div>

<style>
	.linea {
		margin-bottom: 1.25rem;
	}
	input {
		width: 100%;
		min-height: 3rem;
		padding: 0 1rem;
		font-size: 1.0625rem;
	}
	/* Reserva su sitio: al escribir no se mueve lo de debajo. */
	.debajo {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 0.5rem;
		align-items: center;
		min-height: 3.25rem;
		padding-top: 0.6rem;
	}
	.nota {
		margin: 0;
		font-size: 0.9375rem;
	}
	button {
		min-height: 2.25rem;
		padding: 0 0.7rem;
		font-size: 0.875rem;
		font-weight: 400;
	}
	.ejemplo {
		min-height: 1.9rem;
		padding: 0 0.55rem;
		font-family: var(--mono);
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.entendido {
		display: flex;
		flex: 1 1 auto;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: center;
		min-width: 0;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	.entendido :global(.formula) {
		max-width: 100%;
		color: var(--texto);
	}
	.ideas,
	.ofertas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem;
		align-items: center;
	}
	.ideas button[aria-pressed='true'] {
		color: var(--acento);
		background: var(--tinte);
		border-color: var(--acento);
	}
	@media (pointer: coarse) {
		button,
		.ejemplo {
			min-height: 2.75rem;
		}
	}
</style>
