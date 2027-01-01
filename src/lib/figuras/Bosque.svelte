<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { altura, escribirFormula, leerFormula, type Parte, trozos } from './formula.ts';
	import { leer } from './numeros.ts';
	import Nudos, { type Nudo, type Union } from './Nudos.svelte';
	import Trozos from './Trozos.svelte';

	/** leer_formula: cada trozo debajo de donde está escrito. Al juntarse dos, el signo queda encima. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const todos = $derived(trozos(`( ${leer(recorrido.pasos[0]!.variables.texto) as string} )`));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const cual = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 18).length - 1
	);

	/** Las partes y los signos que hay en este momento, hechos otra vez con lo que pasó. */
	const bosque = $derived.by(() => {
		const partes: Parte[] = [];
		const signos: number[] = [];
		let i = -1;
		for (const { linea } of recorrido.pasos.slice(0, actual)) {
			if (linea === 18) i++;
			else if (linea === 20) partes.push({ id: i, texto: todos[i]!, lados: [] });
			else if (linea === 22 || linea === 30) signos.push(i);
			else if (linea === 28) signos.pop();
			else if (linea === 26) {
				const [b, a] = [partes.pop()!, partes.pop()!];
				const id = signos.pop()!;
				partes.push({ id, texto: todos[id]!, lados: [a, b] });
			}
		}
		return { partes, signos };
	});
	const x = $derived((i: number) => (i + 0.5) / todos.length);
	const dibujo = $derived.by(() => {
		const nudos: Nudo[] = bosque.signos
			.filter((id) => todos[id] !== '(')
			.map((id) => ({ id, texto: todos[id]!, x: x(id), piso: 0, estado: 'hueco' }));
		const uniones: Union[] = [];
		const poner = ({ id, texto, lados }: Parte, piso: number): Nudo => {
			const nudo: Nudo = { id, texto, x: x(id), piso, estado: undefined };
			nudos.push(nudo);
			for (const lado of lados) uniones.push({ de: nudo, a: poner(lado, piso + 1) });
			return nudo;
		};
		for (const [i, parte] of bosque.partes.entries()) {
			const juntando = paso.linea === 26 && i >= bosque.partes.length - 2;
			poner(parte, 1).estado = fin ? 'resultado' : juntando ? 'ahora' : 'camino';
		}
		return { nudos: nudos.sort((a, b) => a.id - b.id), uniones };
	});
	const pisos = $derived.by(() => {
		const entera = leerFormula(todos.join(' '));
		return 1 + (entera ? altura(entera) : 1);
	});
	const cuantos = $derived(bosque.partes.length);
	const esperan = $derived(dibujo.nudos.filter(({ estado }) => estado === 'hueco').length);
</script>

<Trozos
	trozos={todos}
	{cual}
	siguiente={(signo) => (signo === '+' ? '*' : '+')}
	alCambiar={alCambiar && !alElegir
		? (otros) => alCambiar([JSON.stringify(otros.join(' '))], fin)
		: undefined}
/>
<div class="hueco">
	<Nudos
		nudos={dibujo.nudos}
		uniones={dibujo.uniones}
		{pisos}
		sitios={todos.length}
		dice={bosque.partes.length
			? `Partes hechas: ${bosque.partes.map((parte) => escribirFormula(parte)).join('; ')}`
			: 'Todavía no hay ninguna parte'}
	/>
</div>
<p>
	{#if fin}
		Arriba está lo último que se hace.
	{:else if cuantos}
		{cuantos === 1 ? 'Hay una parte' : `Hay ${cuantos} partes`}{esperan === 0
			? '.'
			: esperan === 1
				? ', y un signo que espera.'
				: `, y ${esperan} signos que esperan.`}
	{/if}
	{#if alCambiar}Toca un signo para cambiarlo.{/if}
</p>

<style>
	.hueco {
		margin-top: 0.75rem;
	}
	p {
		min-height: 1.3125rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
