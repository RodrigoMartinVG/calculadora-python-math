<script lang="ts">
	import EnEspera from './EnEspera.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { leer, sinComillas } from './numeros.ts';
	import {
		conexionesDe,
		escribirConexiones,
		nombresDe,
		sonLosMismos,
		unirOSeparar
	} from './red.ts';
	import Red from './Red.svelte';

	/** recorrer: una cueva a oscuras. Cada nota dice adónde ir y desde dónde se vio. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const conexiones = $derived(conexionesDe(recorrido)!);
	const inicio = $derived(sinComillas(recorrido.pasos[0]!.variables.inicio));
	/** El orden en que se pisan: el mismo en que se entregan. */
	const pisados = $derived((paso.entregado ?? []).map(sinComillas));

	/** Las notas de ahora y el camino hecho, siguiendo lo que ha pasado hasta aquí. */
	const hasta = $derived.by(() => {
		const notas: { a: string; desde: string | null; clave: string }[] = [];
		const camino: [string, string][] = [];
		let cogida: (typeof notas)[number] | undefined;
		for (const [i, { linea, variables }] of recorrido.pasos.slice(0, actual).entries()) {
			if (linea === 4) notas.push({ a: inicio, desde: null, clave: `${i}` });
			else if (linea === 6) cogida = notas.pop();
			else if (linea === 8 && cogida?.desde) camino.push([cogida.desde, cogida.a]);
			else if (linea === 11)
				notas.push({
					a: sinComillas(variables.vecino),
					desde: sinComillas(variables.actual),
					clave: `${i}`
				});
		}
		return { notas, camino, cogida };
	});
	const aqui = $derived(
		!fin && paso.linea >= 7 && paso.linea <= 11 ? sinComillas(paso.variables.actual) : null
	);
	const apunta = $derived(paso.linea === 11 ? sinComillas(paso.variables.vecino) : null);
	const claseDe = (nombre: string) => {
		if (nombre === aqui) return 'ahora';
		if (nombre === apunta) return 'mira';
		if (pisados.includes(nombre)) return 'visto';
		return hasta.notas.some(({ a }) => a === nombre) ? 'espera' : undefined;
	};

	let elegido = $state<string | null>(null);
	const cambiar = (nuevas = conexiones, desde = inicio) => {
		const quedan = nombresDe(nuevas);
		const empieza = quedan.includes(desde) ? desde : quedan[0];
		if (empieza) alCambiar?.([escribirConexiones(nuevas), JSON.stringify(empieza)], fin);
	};
</script>

<Red
	cual="recorrer"
	puntos={nombresDe(conexiones).map((nombre) => ({
		nombre,
		clase: claseDe(nombre),
		marca: pisados.includes(nombre) ? pisados.indexOf(nombre) + 1 : undefined
	}))}
	lineas={conexiones.map(([uno, otro]) => ({
		uno,
		otro,
		clase:
			aqui && apunta && sonLosMismos([uno, otro], aqui, apunta)
				? 'ahora'
				: hasta.camino.some((par) => sonLosMismos(par, uno, otro))
					? 'hecha'
					: [uno, otro].some((nombre) => nombre === aqui || pisados.includes(nombre))
						? undefined
						: 'falta'
	}))}
	dice="La cueva. Ha pisado {pisados.join(', ') || 'nada todavía'}"
	alTocar={alElegir}
	alUnir={alCambiar && ((uno, otro) => cambiar(unirOSeparar(conexiones, [uno, otro])))}
	bind:elegido
/>
<EnEspera
	titulo="Las notas"
	cosas={hasta.notas.map(({ a, clave }) => ({ clave, texto: a }))}
	sale={alElegir ? undefined : 'ultimo'}
	vacia="ninguna"
	muchas
/>
<p>
	{#if alElegir}
		Tócalo en el dibujo.
	{:else if elegido}
		Toca otro sitio para abrir un pasillo desde {elegido}, o para cerrarlo.
		{#if elegido !== inicio}
			<button type="button" onclick={() => cambiar(conexiones, elegido!)}>
				O que empiece en {elegido}
			</button>
		{/if}
	{:else}
		El número es el orden en que se pisa cada sitio. De las notas, la de arriba es la última.
		{#if alCambiar}Toca dos sitios para abrir o cerrar un pasillo.{/if}
	{/if}
</p>

<style>
	p {
		min-height: 3.9375rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	button {
		min-height: 2rem;
		padding: 0 0.625rem;
		font-size: 0.8125rem;
	}
</style>
