<script lang="ts">
	import { onMount } from 'svelte';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import { llenar, type Algoritmo } from '#lib/fichas.ts';
	import { cifras, MUY_LARGO, resumir } from '#lib/figuras/numeros.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { avisarDeMiles, explicar, explicarEntrada, mensajeDe } from '#lib/python/errores.ts';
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

	const vueltas = $derived.by(() => {
		if (!recorrido) return '';
		const { total_vueltas: fuera, total_dentro: dentro, total_llamadas: todas } = recorrido;
		if (recorrido.llamadas) return ` en ${cifras(todas)} ${todas === 1 ? 'llamada' : 'llamadas'}`;
		if (!recorrido.columnas.length) return ''; // no tiene ningún bucle
		const cuenta = ` en ${cifras(fuera)} ${fuera === 1 ? 'vuelta' : 'vueltas'}`;
		return dentro === null ? cuenta : `${cuenta}, más ${cifras(dentro)} del bucle de dentro`;
	});

	/** Con datos largos, los nombres de las entradas dicen más que sus valores. */
	const cuenta = $derived.by(() => {
		if (!recorrido) return '';
		const { expresion, resultado } = recorrido;
		if (expresion.length <= 60) return `${expresion} = ${resumir(resultado ?? '', MUY_LARGO)}`;
		const nombres = algoritmo.entradas.map(({ nombre }) => nombre);
		return `${llenar(algoritmo.llamada, nombres)} = ${resumir(resultado ?? '')}`;
	});

	/** Con una tecla mantenida, o al arrastrar, solo hace falta lo último: lo de en medio se salta. */
	let espera: boolean | null = null;
	function cambiar(entradas: string[], final = false) {
		valores = entradas;
		if (ocupado) espera = final;
		else correr(false, final);
	}

	async function correr(otraTanda = true, final = false) {
		ocupado = true;
		miles = avisarDeMiles(valores);
		try {
			const { fuente, llamada, entradas, guion } = algoritmo;
			const ejemplos = entradas.map((entrada) => entrada.valor);
			const r = await python.pedir(
				'pasos',
				fuente,
				llamada,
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
		if (espera === null) return;
		const ultimo = espera;
		espera = null;
		correr(false, ultimo);
	}

	onMount(() => void correr());
</script>

<div class="pieza">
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
		<!-- Con el dibujo delante, lo principal es avanzar. -->
		<button class={{ principal: fallo }} disabled={ocupado}>Ejecutar</button>
		<button
			type="button"
			class="discreto"
			onclick={() => llevarAlLaboratorio(llenar(algoritmo.llamada, valores))}
		>
			<FlaskConical />Abrir en el laboratorio
		</button>
	</form>
	<div class="responde">
		{#if fallo}
			<p class="aviso" role="alert">{fallo}</p>
		{:else if recorrido?.resultado === null}
			<p class="resultado">{explicar(recorrido, algoritmo.funcion)}</p>
		{:else if recorrido}
			<p class="resultado"><code>{cuenta}</code>{vueltas}</p>
		{:else}
			<p>Ejecutando…</p>
		{/if}
		{#if miles}<p class="nota" role="status">{miles}</p>{/if}
	</div>
</div>

{#if recorrido}
	{#key tanda}
		<Recorrido {algoritmo} {recorrido} {alFinal} alCambiar={cambiar} />
	{/key}
{/if}

<style>
	.pieza {
		margin-top: 1.5rem;
	}
	form {
		padding: 0.75rem 1rem;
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
	.discreto {
		margin-left: auto;
		padding: 0;
	}
	p {
		margin: 0;
	}
	.resultado {
		font-size: 1rem;
	}
</style>
