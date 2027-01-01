<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { trozos } from './formula.ts';
	import { corto, leer } from './numeros.ts';
	import Trozos from './Trozos.svelte';

	/** calcular: la cuenta escrita, y los dos montones, el de los números y el de los signos. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const todos = $derived(trozos(`( ${leer(recorrido.pasos[0]!.variables.texto) as string} )`));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const cual = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 13).length - 1
	);
	const montones = (i: number) => {
		const { numeros, signos } = recorrido.pasos[i]!.variables;
		return {
			numeros: (leer(numeros ?? '[]') as string[]).map((n) => corto(Number(n))),
			signos: leer(signos ?? '[]') as string[]
		};
	};
	const ahora = $derived(
		fin ? { numeros: [corto(Number(paso.devuelve))], signos: [] as string[] } : montones(actual)
	);
	const alto = $derived(
		Math.max(
			2,
			...recorrido.pasos.map((_, i) => {
				const { numeros, signos } = montones(i);
				return Math.max(numeros.length, signos.length);
			})
		)
	);
	/** Los dos que se acaban de coger, y el signo que está encima. */
	const opera = $derived(
		paso.linea === 21 ? [corto(Number(v.a)), ahora.signos.at(-1)!, corto(Number(v.b))] : null
	);
	const SIGUIENTE: Record<string, string> = { '+': '-', '-': '*', '*': '/', '/': '+' };
</script>

<Trozos
	trozos={todos}
	{cual}
	siguiente={(signo) => SIGUIENTE[signo]!}
	alCambiar={alCambiar && !alElegir
		? (otros) => alCambiar([JSON.stringify(otros.join(' '))], fin)
		: undefined}
/>
<div class="montones" style:--alto={alto}>
	{#each [{ nombre: 'números', suyos: ahora.numeros }, { nombre: 'signos', suyos: ahora.signos }] as { nombre, suyos } (nombre)}
		<div class="monton" role="group" aria-label="{nombre}: {suyos.join(' ') || 'ninguno'}">
			{#each suyos as papel, i (i)}
				<span class={['papel', { arriba: i === suyos.length - 1 }]} style:--piso={i}>{papel}</span>
			{/each}
			<span class="suelo">{nombre}</span>
		</div>
	{/each}
	<div class="opera">
		{#if opera}{opera.join(' ')}{/if}
	</div>
</div>
<p>
	{#if fin}Queda un número, y es el resultado.{:else if opera}Salen dos números y un signo, y vuelve
		uno.{/if}
	{#if alCambiar}Toca un signo para cambiarlo.{/if}
</p>

<style>
	.montones {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 5.5rem)) minmax(0, 6rem);
		gap: 1rem;
		justify-content: center;
		margin-top: 1.25rem;
	}
	.monton {
		position: relative;
		height: calc(var(--alto) * 2rem + 1.75rem);
	}
	.papel {
		position: absolute;
		bottom: calc(1.5rem + var(--piso) * 2rem);
		left: 0.5rem;
		display: grid;
		place-items: center;
		width: 4.5rem;
		height: 1.75rem;
		font: 500 0.9375rem var(--mono);
		color: var(--gris);
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 4px;
		animation: caer 0.35s var(--curva);
		transition:
			color 0.3s,
			border-color 0.3s;
	}
	.arriba {
		color: var(--texto);
		border-color: var(--acento);
	}
	.suelo {
		position: absolute;
		bottom: 0;
		width: 100%;
		padding-top: 0.125rem;
		text-align: center;
		font-size: 0.75rem;
		color: var(--gris);
		border-top: 1px solid var(--gris);
	}
	.opera {
		align-self: center;
		font: 500 0.9375rem var(--mono);
		text-align: center;
		color: var(--acento);
	}
	p {
		min-height: 1.3125rem;
		margin: 1rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	@keyframes caer {
		from {
			opacity: 0;
			transform: translateY(-1rem);
		}
	}
</style>
