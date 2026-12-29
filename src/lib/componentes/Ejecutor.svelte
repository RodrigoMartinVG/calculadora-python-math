<script lang="ts">
	import { onMount } from 'svelte';
	import type { Algoritmo } from '#lib/fichas.ts';
	import { mensajeDe, explicarEntrada } from '#lib/python/errores.ts';
	import { python, type Recorrido as Datos } from '#lib/python/python.svelte.ts';
	import Recorrido from './Recorrido.svelte';

	let { algoritmo }: { algoritmo: Algoritmo } = $props();

	// svelte-ignore state_referenced_locally
	let valores = $state(algoritmo.entradas.map((entrada) => entrada.valor));
	let ocupado = $state(false);
	let recorrido = $state.raw<Datos | null>(null);
	let fallo = $state('');

	async function correr() {
		ocupado = true;
		try {
			const { fuente, funcion, entradas, guion } = algoritmo;
			const ejemplos = entradas.map((entrada) => entrada.valor);
			const r = await python.pedir(
				'pasos',
				fuente,
				funcion,
				$state.snapshot(valores),
				ejemplos,
				guion
			);
			if ('entrada_mala' in r) {
				recorrido = null;
				fallo = explicarEntrada(r.entrada_mala, r.forma);
			} else {
				recorrido = r;
				fallo = '';
			}
		} catch (error) {
			recorrido = null;
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}

	onMount(correr);
</script>

<form
	class="fila"
	onsubmit={(evento) => {
		evento.preventDefault();
		correr();
	}}
>
	{#each algoritmo.entradas as { nombre, valor }, i (nombre)}
		<label>
			<code>{nombre}</code>
			<input
				bind:value={valores[i]}
				style:width="{Math.max(8, valor.length * 0.75)}rem"
				autocomplete="off"
				spellcheck="false"
			/>
		</label>
	{/each}
	<button class="principal" disabled={ocupado}>Ejecutar</button>
</form>

{#if fallo}
	<p class="aviso" role="alert">{fallo}</p>
{:else if recorrido}
	{#key recorrido}
		<Recorrido {algoritmo} {recorrido} />
	{/key}
{:else}
	<p class="nota">Ejecutando…</p>
{/if}

<style>
	form {
		margin-top: 1.25rem;
		gap: 0.75rem 1rem;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	input {
		max-width: 100%;
	}
</style>
