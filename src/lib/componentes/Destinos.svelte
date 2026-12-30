<script lang="ts">
	import BadgeCheck from '@lucide/svelte/icons/badge-check';
	import BellRing from '@lucide/svelte/icons/bell-ring';
	import CircleAlert from '@lucide/svelte/icons/circle-alert';
	import CirclePlus from '@lucide/svelte/icons/circle-plus';
	import type { Destino } from '#lib/fichas.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import PorFilas from './PorFilas.svelte';

	/** Qué pasa con cada límite al usar la librería: se ejecuta, y se ve. */
	interface Props {
		/** Las líneas que traen las librerías. */
		importa: string;
		destinos: Destino[];
	}
	let { importa, destinos }: Props = $props();

	const TIPOS = {
		Desaparece: { icono: BadgeCheck, dice: 'Este límite desaparece' },
		Avisa: { icono: BellRing, dice: 'El límite sigue, pero ahora avisa' },
		Sigue: { icono: CircleAlert, dice: 'Este no lo quita' },
		Aparece: { icono: CirclePlus, dice: 'Este límite es nuevo' }
	};

	type Estado = 'ejecutando' | { da: string } | { error: string } | { fallo: string };
	let estados = $state<Record<string, Estado>>({});

	async function ejecutar(expresion: string) {
		estados[expresion] = 'ejecutando';
		try {
			await aparte.pedir('preparar', importa, {}, []);
			const { valor, error } = await aparte.pedir('mirar', importa, expresion);
			estados[expresion] = error
				? { error: `${error.tipo}: ${error.mensaje}` }
				: { da: valor ?? 'None' };
		} catch (error) {
			estados[expresion] = { fallo: mensajeDe(error) };
		}
	}
</script>

<ul class="pieza filas">
	{#each destinos as { antes, expresion, tipo, comentario } (expresion)}
		{const estado = $derived(estados[expresion])}
		{const { icono: Icono, dice } = $derived(TIPOS[tipo])}
		<li>
			<div class="fila">
				<div class="que">
					<code><PorFilas texto={expresion} /></code>
					{#if antes}
						<p class="nota">
							<code><PorFilas texto={antes.expresion} /></code>
							{#if antes.daba === 'LIMITE'}no llegaba al final{:else if antes.daba === 'MEMORIA'}no
								cabía en la memoria{:else}daba <code><PorFilas texto={antes.daba} /></code>{/if}
						</p>
					{/if}
				</div>
				<button
					type="button"
					aria-label="Ejecutar {expresion}"
					disabled={estado === 'ejecutando'}
					onclick={() => ejecutar(expresion)}
				>
					Ejecutar
				</button>
			</div>
			<div class={{ responde: estado }} aria-live="polite">
				{#if estado === 'ejecutando'}
					<p>{aparte.aviso || 'Ejecutando…'}</p>
				{:else if estado && 'fallo' in estado}
					<p class="aviso">{estado.fallo}</p>
				{:else if estado}
					<p class="resultado">
						<code><PorFilas texto={'da' in estado ? estado.da : estado.error} /></code>
					</p>
					<p class="tipo"><Icono />{dice}</p>
					<p>{@html comentario}</p>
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
	.que {
		flex: 1;
		min-width: 0;
		overflow-wrap: anywhere;
	}
	.nota {
		margin: 0.25rem 0 0;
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
		overflow-wrap: anywhere;
	}
	.tipo {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		font-weight: 500;
	}
</style>
