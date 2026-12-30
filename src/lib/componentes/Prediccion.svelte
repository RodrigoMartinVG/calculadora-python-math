<script lang="ts">
	import { tick } from 'svelte';
	import type { Bloque } from '#lib/fichas.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { python } from '#lib/python/python.svelte.ts';

	interface Props {
		bloque: Extract<Bloque, { tipo: 'predecir' }>;
		fuente: string;
		alContestar?: () => void;
	}
	let { bloque, fuente, alContestar }: Props = $props();
	const id = $props.id();

	let respuesta = $state('');
	let ocupado = $state(false);
	let veredicto = $state('');
	let fallo = $state('');
	/** Lo que se dice al fallar la primera vez, antes de dar la respuesta. */
	let pista = $state('');
	let intentos = 0;
	let campo: HTMLInputElement;

	async function revelar(dicho: string) {
		ocupado = true;
		veredicto = fallo = pista = '';
		try {
			const real = await python.pedir('medir', fuente, bloque.comprobar);
			const ayuda = bloque.errores[dicho] ?? bloque.pista;
			if (dicho && dicho !== real && ayuda && intentos++ === 0) {
				veredicto = `No es ${dicho}. Prueba otra vez.`;
				pista = ayuda;
				ocupado = false;
				await tick();
				campo.select();
				return;
			}
			alContestar?.();
			if (!dicho) veredicto = `Es ${real}.`;
			else veredicto = dicho === real ? `Sí, es ${real}.` : `Es ${real}. Tú dijiste ${dicho}.`;
		} catch (error) {
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}

	function comprobar(evento: SubmitEvent) {
		evento.preventDefault();
		const dicho = respuesta.trim();
		if (dicho) revelar(dicho);
		else campo.focus();
	}
</script>

<section>
	<label for={id}>{@html bloque.pregunta}</label>
	<form class="fila" onsubmit={comprobar}>
		<input
			{id}
			bind:this={campo}
			bind:value={respuesta}
			inputmode="numeric"
			autocomplete="off"
			size="6"
		/>
		<button class="principal" disabled={ocupado}>Comprobar</button>
		<button type="button" class="discreto" disabled={ocupado} onclick={() => revelar('')}>
			No lo sé
		</button>
	</form>
	<div class="salida" aria-live="polite">
		{#if ocupado}
			<p>Ejecutando…</p>
		{:else if fallo}
			<p class="aviso">{fallo}</p>
		{:else if veredicto}
			<p class="veredicto">{veredicto}</p>
			<p>{@html pista || bloque.explicacion}</p>
		{/if}
	</div>
</section>

<style>
	section {
		margin-top: 2.5rem;
		padding-top: 1.75rem;
		border-top: 1px solid var(--linea);
	}
	label {
		display: block;
		margin-bottom: 1rem;
		font-size: 1.125rem;
		font-weight: 500;
	}
</style>
