<script lang="ts">
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python } from '#lib/python/python.svelte.ts';
	import type { Algoritmo, Bloque } from '#lib/fichas.ts';
	import Arreglo from './Arreglo.svelte';
	import PorFilas from './PorFilas.svelte';

	interface Props {
		algoritmo: Algoritmo;
		casos: Extract<Bloque, { tipo: 'limite' }>['casos'];
	}
	let { algoritmo, casos }: Props = $props();

	type Estado = 'ejecutando' | { texto: string; esCodigo: boolean };
	let estados = $state<Record<string, Estado>>({});
	/** Los que ya han contestado alguna vez: hasta entonces no se ofrece cómo resolverlo. */
	let vistos = $state<Record<string, boolean>>({});

	async function ejecutar({ expresion, fuente }: (typeof casos)[number]) {
		estados[expresion] = 'ejecutando';
		try {
			const r = await python.pedir('una', fuente, expresion);
			estados[expresion] = {
				texto: r.resultado ?? explicar(r, algoritmo.funcion),
				esCodigo: r.resultado !== null
			};
		} catch (error) {
			estados[expresion] = { texto: mensajeDe(error), esCodigo: false };
		}
		vistos[expresion] = true;
	}
</script>

{#snippet salida(estado: Estado | undefined, comentario: string)}
	{#if estado === 'ejecutando'}
		<p>Ejecutando…</p>
	{:else if estado}
		<p class="resultado">
			{#if estado.esCodigo}<code><PorFilas texto={estado.texto} /></code>{:else}{estado.texto}{/if}
		</p>
		<p>{@html comentario}</p>
	{/if}
{/snippet}

<ul class="pieza filas">
	{#each casos as caso (caso.expresion)}
		{@const { expresion, comentario, fuente, arreglo } = caso}
		<li>
			<div class="fila">
				<code><PorFilas texto={expresion} /></code>
				<button
					type="button"
					aria-label="Ejecutar {expresion}"
					disabled={estados[expresion] === 'ejecutando'}
					onclick={() => ejecutar(caso)}
				>
					Ejecutar
				</button>
			</div>
			<div class={{ responde: estados[expresion] }}>
				<div aria-live="polite">{@render salida(estados[expresion], comentario)}</div>
				{#if arreglo && vistos[expresion]}
					<Arreglo {arreglo} {expresion} {fuente} />
				{/if}
			</div>
		</li>
	{/each}
</ul>

<style>
	ul {
		margin: 1.5rem 0;
	}
	.fila {
		padding: 0.75rem 1rem;
	}
	.fila code {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.responde {
		border-radius: 0;
	}
	p {
		margin: 0.4rem 0 0;
	}
	.resultado {
		margin: 0;
		font-size: 1rem;
	}
</style>
