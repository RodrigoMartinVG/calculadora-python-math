<script lang="ts">
	import { onMount } from 'svelte';
	import type { Algoritmo } from '#lib/fichas.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { avisarDeMiles, explicarEntrada, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Recorrido as Datos } from '#lib/python/python.svelte.ts';
	import Recorrido from './Recorrido.svelte';

	let { algoritmo }: { algoritmo: Algoritmo } = $props();

	// svelte-ignore state_referenced_locally
	let valores = $state(algoritmo.entradas.map((entrada) => entrada.valor));
	let ocupado = $state(false);
	let recorrido = $state.raw<Datos | null>(null);
	let fallo = $state('');
	let miles = $state('');
	/** Cambia al ejecutar desde aquí. Si los datos los cambia el dibujo, sigue siendo el mismo. */
	let tanda = $state(0);
	let alFinal = $state(false);

	function cambiar(entradas: string[], final = false) {
		valores = entradas;
		correr(false, final);
	}

	async function correr(otraTanda = true, final = false) {
		ocupado = true;
		miles = avisarDeMiles(valores);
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
				alFinal = final;
				if (otraTanda) tanda++;
				fallo = '';
			}
		} catch (error) {
			recorrido = null;
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}

	onMount(() => void correr());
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
	<button
		type="button"
		class="discreto"
		onclick={() => llevarAlLaboratorio(`${algoritmo.funcion}(${valores.join(', ')})`)}
	>
		Abrir en el laboratorio
	</button>
</form>

{#if miles}<p class="nota" role="status">{miles}</p>{/if}
{#if fallo}
	<p class="aviso" role="alert">{fallo}</p>
{:else if recorrido}
	{#key tanda}
		<Recorrido {algoritmo} {recorrido} {alFinal} alCambiar={cambiar} />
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
		max-width: 100%;
	}
	input {
		max-width: 100%;
	}
</style>
