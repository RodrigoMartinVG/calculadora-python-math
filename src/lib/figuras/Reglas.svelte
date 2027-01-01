<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import {
		altura,
		cambiarSigno,
		colocar,
		escribirFormula,
		hojas,
		leerFormula,
		type Parte
	} from './formula.ts';
	import { sinComillas } from './numeros.ts';
	import Nudos from './Nudos.svelte';

	/** derivar: por dónde va en el árbol, y lo que ha salido de cada parte ya terminada. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const primero = $derived(recorrido.pasos[0]!.variables);
	const entera = $derived(leerFormula(sinComillas(primero.e))!);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && paso.llamada === 0 && !recorrido.error);

	/** De qué parte se encarga cada llamada: la primera que hace una es su lado izquierdo. */
	const suyas = $derived.by(() => {
		const hechas = llamadas.map(() => 0);
		const partes: Parte[] = [];
		for (const { madre } of llamadas)
			partes.push(madre === null ? entera : partes[madre]!.lados[hechas[madre]!++]!);
		return partes;
	});
	const estados = $derived(
		new Map(
			llamadas.map(({ entra, sale }, i) => {
				const acabada = sale !== null && sale <= actual;
				const estado =
					i === paso.llamada && !fin
						? ('ahora' as const)
						: acabada || fin
							? ('resultado' as const)
							: entra <= actual
								? ('camino' as const)
								: undefined;
				return [suyas[i]!.id, estado];
			})
		)
	);
	const arbol = $derived(colocar(entera, ({ id }) => estados.get(id)));
	/** Lo que ha salido de las que ya terminaron, y todavía espera quien las llamó. */
	const sale = $derived(
		llamadas.flatMap(({ sale, devuelve, madre }, i) => {
			const lista = sale !== null && sale <= actual && devuelve !== null;
			const espera = madre !== null && (llamadas[madre]!.sale ?? Infinity) > actual;
			return lista && espera
				? [{ de: escribirFormula(suyas[i]!), da: bonita(devuelve), id: suyas[i]!.id }]
				: [];
		})
	);
	const bonita = (texto: string) => {
		const parte = leerFormula(sinComillas(texto));
		return parte ? escribirFormula(parte) : texto;
	};
	const aqui = $derived(suyas[paso.llamada ?? 0]!);
</script>

<Nudos
	nudos={arbol.nudos}
	uniones={arbol.uniones}
	pisos={altura(entera)}
	sitios={hojas(entera) * 1.3}
	dice="El árbol de {escribirFormula(entera)}"
	alTocar={alCambiar && !alElegir
		? (texto, id) => {
				if (texto === '+' || texto === '*')
					alCambiar([JSON.stringify(escribirFormula(cambiarSigno(entera, id))), primero.x!], fin);
			}
		: undefined}
/>
<dl>
	{#if fin}
		<div class="todo">
			<dt>{escribirFormula(entera)}</dt>
			<dd>{bonita(paso.devuelve!)}</dd>
		</div>
	{:else}
		<div>
			<dt>Está en</dt>
			<dd>{escribirFormula(aqui)}</dd>
		</div>
		{#each sale as { de, da, id } (id)}
			<div>
				<dt>De <code>{de}</code> sale</dt>
				<dd>{da}</dd>
			</div>
		{/each}
	{/if}
</dl>
{#if alCambiar}<p>Toca un signo para cambiarlo.</p>{/if}

<style>
	dl {
		display: grid;
		gap: 0.375rem;
		width: fit-content;
		max-width: 100%;
		min-height: 5.5rem;
		margin: 1rem auto 0;
		align-content: start;
		font-size: 0.8125rem;
	}
	div {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.5rem;
		animation: aparecer 0.3s;
	}
	dt {
		color: var(--gris);
	}
	dd {
		margin: 0;
		font: 500 0.8125rem/1.5 var(--mono);
	}
	.todo dt {
		font-family: var(--mono);
	}
	.todo dd {
		color: var(--acento);
	}
	code {
		font-size: inherit;
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
