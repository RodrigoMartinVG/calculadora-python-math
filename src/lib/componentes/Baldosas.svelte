<script lang="ts">
	import Grid2x2 from '@lucide/svelte/icons/grid-2x2';
	import { resolve } from '$app/paths';
	import Suelo from '#lib/figuras/Suelo.svelte';

	/** La forma torpe, para hacerla con la mano: probar baldosas hasta dar con la que sirve. */
	let lado = $state(18);

	const sobra = $derived(
		[
			{ cuanto: 48 % lado, donde: 'a lo largo' },
			{ cuanto: 18 % lado, donde: 'a lo alto' }
		].filter(({ cuanto }) => cuanto)
	);
	const frase = $derived.by(() => {
		if (sobra.length) {
			const partes = sobra.map(({ cuanto, donde }) => `${cuanto} ${donde}`).join(' y ');
			return `Con ${lado} no sirve: ${sobra[0]!.cuanto === 1 ? 'sobra' : 'sobran'} ${partes}.`;
		}
		if (lado < 6) return `Con ${lado} se cubre entero, pero hay una más grande que también sirve.`;
		return 'Con 6 se cubre entero, y es la más grande que lo consigue: 8 a lo largo y 3 a lo alto.';
	});
</script>

<div class="pieza">
	<p class="cabecera"><Grid2x2 />Un suelo de 48 por 18</p>
	<div class="suelo"><Suelo baldosa={lado} /></div>
	<div class="responde">
		<label class="fila">
			Lado de la baldosa
			<input
				type="range"
				min="1"
				max="18"
				bind:value={lado}
				style:--lleno="{((lado - 1) / 17) * 100}%"
			/>
			<output>{lado}</output>
		</label>
		<p aria-live="polite">
			{frase}
			{#if lado === 6}
				<a href={resolve('/fichas/[ficha]/[paso]', { ficha: 'euclides', paso: 'a-mano' })}>
					Ver el atajo
				</a>
			{/if}
		</p>
	</div>
</div>

<style>
	label {
		flex-wrap: nowrap;
		gap: 1rem;
	}
	input {
		flex: 1;
	}
	output {
		width: 1.5rem;
		font: 500 1.125rem var(--mono);
	}
	.suelo {
		padding: 1.25rem;
	}
	.responde p {
		/* Dos renglones siempre, para que nada salte al mover la barra. */
		min-height: 3.2rem;
		margin: 0.25rem 0 0;
	}
</style>
