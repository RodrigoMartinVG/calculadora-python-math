<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { sinComillas } from './numeros.ts';
	import { conexionesDe, escribirConexiones, nombresDe, unirOSeparar } from './red.ts';
	import Red from './Red.svelte';
	import { recordar } from './sitios.ts';

	/** componentes: los pueblos después de una nevada, con un número y un color por grupo. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const conexiones = $derived(conexionesDe(recorrido)!);
	const nombres = $derived(nombresDe(conexiones));
	/** Quien se ha quedado sin ninguna carretera: sigue en el papel, y la función no lo ve. */
	const sueltos = $derived(
		[...recordar('componentes', nombres, conexiones).keys()].filter(
			(nombre) => !nombres.includes(nombre)
		)
	);

	/** Los grupos hasta aquí. Cada recorrido que se pide empieza uno. */
	const grupos = $derived.by(() => {
		const salen: string[][] = [];
		for (const { linea, variables } of recorrido.pasos.slice(0, actual)) {
			if (linea === 18) salen.push([]);
			else if (linea === 9) salen.at(-1)?.push(sinComillas(variables.actual));
		}
		return salen;
	});
	const pisa = $derived(paso.linea === 9 ? sinComillas(paso.variables.actual) : null);
	const mira = $derived(
		paso.linea >= 17 && !fin && paso.variables.punto ? sinComillas(paso.variables.punto) : null
	);
	const grupoDe = (nombre: string) => grupos.findIndex((suyo) => suyo.includes(nombre));

	let elegido = $state<string | null>(null);
</script>

<Red
	cual="componentes"
	puntos={nombres.map((nombre) => {
		const grupo = grupoDe(nombre);
		return {
			nombre,
			clase: nombre === pisa ? 'ahora' : nombre === mira && grupo < 0 ? 'mira' : undefined,
			marca: grupo < 0 ? undefined : grupo + 1,
			grupo: grupo < 0 ? undefined : grupo
		};
	})}
	lineas={conexiones.map(([uno, otro]) => ({
		uno,
		otro,
		clase: grupoDe(uno) < 0 || grupoDe(otro) < 0 ? 'falta' : undefined
	}))}
	dice="Los pueblos. {grupos.map((suyo, i) => `Grupo ${i + 1}: ${suyo.join(', ')}`).join('; ') ||
		'Todavía no hay grupos'}"
	alTocar={alElegir}
	alUnir={alCambiar &&
		((uno, otro) => {
			const nuevas = unirOSeparar(conexiones, [uno, otro]);
			if (nuevas.length) alCambiar([escribirConexiones(nuevas)], fin);
		})}
	bind:elegido
/>
<p>
	{#if alElegir}
		Tócalo en el dibujo.
	{:else if elegido}
		Toca otro pueblo para abrir una carretera desde {elegido}, o para cortarla.
	{:else if sueltos.length}
		{new Intl.ListFormat('es').format(sueltos)}: sin ninguna carretera, no
		{sueltos.length === 1 ? 'sale' : 'salen'} en las parejas, y la función no sabe que existe{sueltos.length ===
		1
			? ''
			: 'n'}.
	{:else}
		Cada color y cada número es un grupo.
		{#if alCambiar}Toca dos pueblos para abrir o cortar una carretera.{/if}
	{/if}
</p>

<style>
	p {
		min-height: 3.9375rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
