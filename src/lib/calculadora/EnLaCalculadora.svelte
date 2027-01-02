<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Calculator from '@lucide/svelte/icons/calculator';
	import type { Area } from './calcular.ts';

	/** Las cuentas de la Calculadora en las que trabaja el algoritmo de una ficha. */
	let { cuentas }: { cuentas: { area: Area; operacion: string; texto: string }[] } = $props();

	async function ir(area: Area, operacion: string) {
		// La Calculadora pesa, y quien lee una ficha quizá no la abra.
		const { calculadora } = await import('./calculadora.svelte.ts');
		calculadora.señalar(area, operacion);
		// La página se coloca donde está el botón, y no arriba.
		goto(resolve('/calculadora'), { reset: false });
	}
</script>

<section>
	<h2>En la Calculadora</h2>
	<p class="lectura">Cuando solo necesitas el resultado, se pide allí sin escribir código:</p>
	<div>
		{#each cuentas as { area, operacion, texto } (`${area}/${operacion}`)}
			<button type="button" onclick={() => ir(area, operacion)}><Calculator />{texto}</button>
		{/each}
	</div>
</section>

<style>
	/* Como los demás apartados del paso. */
	h2 {
		margin: 3.5rem 0 0.75rem;
		font-size: 1.5rem;
	}
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 1rem;
	}
	button {
		text-align: left;
	}
</style>
