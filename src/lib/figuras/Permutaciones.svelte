<script lang="ts">
	import Arbol, { type Rama } from './Arbol.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** permutaciones: cada llamada, con lo que ya se decidió por el camino y lo que falta. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const suyos = $derived(lista(recorrido.pasos[0]!.variables.lista));
	const fin = $derived(actual === recorrido.pasos.length - 1);

	/** La hija número i de una llamada es la que aparta su elemento i. */
	const nodos = $derived.by(() => {
		const todos: { puestos: string[]; faltan: string[]; hijas: number }[] = [];
		for (const { madre, datos } of llamadas) {
			const suya = madre === null ? null : todas(madre);
			const puestos = suya ? [...suya.puestos, suya.faltan[suya.hijas++]!] : [];
			todos.push({ puestos, faltan: lista(datos.lista), hijas: 0 });
		}
		function todas(i: number) {
			return todos[i]!;
		}
		return todos;
	});
	const ramas = $derived(
		llamadas.map(({ madre, nivel, entra, sale }, i): Rama => {
			const acabada = sale !== null && sale <= actual;
			const estado = acabada ? 'acabada' : i === paso.llamada ? 'ahora' : 'espera';
			return { madre, nivel, visible: entra <= actual, estado };
		})
	);
	const niveles = $derived(Math.max(...llamadas.map(({ nivel }) => nivel)) + 1);
	const entre = $derived(ancho < 420 ? 14 : 36);
	const celda = $derived(
		Math.min(
			24,
			Math.floor((ancho - 2 - (niveles - 1) * entre) / (niveles * Math.max(1, suyos.length)))
		)
	);
	const completos = $derived(
		llamadas.filter(({ sale }, i) => nodos[i]!.faltan.length < 2 && sale !== null && sale <= actual)
			.length
	);

	function cambiar(cuantos: number) {
		const nuevos = suyos.slice(0, cuantos);
		for (let k = 1; nuevos.length < cuantos; k++) if (!nuevos.includes(`${k}`)) nuevos.push(`${k}`);
		alCambiar?.([`[${nuevos.join(', ')}]`], fin);
	}
</script>

<div
	bind:clientWidth={ancho}
	role="img"
	aria-label="Árbol de llamadas. La de ahora recibe {paso.variables
		.lista}. Órdenes completos: {completos}."
>
	{#if celda > 0}
		<Arbol
			{ramas}
			anchos={Array(niveles).fill(Math.max(1, suyos.length) * celda + 2)}
			entre={Array(niveles - 1).fill(entre)}
			renglon={26}
		>
			{#snippet caja(i)}
				{const { puestos, faltan } = $derived(nodos[i]!)}
				{const completo = $derived(faltan.length < 2)}
				<div class={['lista', ramas[i]!.estado, { completo, fin }]} style:--celda="{celda}px">
					{#each puestos as x, k (k)}<b>{x}</b>{/each}{#each faltan as x, k (k)}<span>
							{x}
						</span>{:else}
						{#if !puestos.length}<span>·</span>{/if}
					{/each}
				</div>
			{/snippet}
		</Arbol>
	{/if}
</div>
<p>Órdenes completos: <b>{completos}</b></p>
{#if alCambiar}
	<Tamano que="Recados" tamanos={[1, 2, 3, 4]} elegido={suyos.length} alElegir={cambiar} />
{/if}

<style>
	.lista {
		display: flex;
		width: max-content;
		font: 500 clamp(0.6875rem, calc(var(--celda) * 0.55), 0.8125rem) / 1.25rem var(--mono);
		text-align: center;
		border: 1px solid var(--tenue);
		border-radius: 4px;
		overflow: hidden;
		transition: border-color 0.3s;
	}
	.lista > * {
		width: var(--celda);
		font-weight: 500;
		background: var(--papel);
		transition:
			background 0.3s,
			color 0.3s;
	}
	.lista > b {
		background: var(--tinte);
		color: var(--acento);
	}
	.ahora {
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	.espera {
		border-color: var(--acento);
	}
	.completo.acabada {
		border-color: var(--acento);
	}
	.completo.acabada > * {
		background: var(--tinte);
		color: var(--acento);
	}
	.completo.acabada.fin > * {
		background: var(--acento);
		color: var(--sobre-acento);
	}
	p {
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	p b {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
</style>
