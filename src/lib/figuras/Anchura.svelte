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

	/** distancias: el rumor, día a día. Quien espera en la cola ya lo sabe y aún no lo ha contado. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const conexiones = $derived(conexionesDe(recorrido)!);
	const v = $derived(paso.variables);
	const inicio = $derived(sinComillas(recorrido.pasos[0]!.variables.inicio));
	const lejos = $derived((leer(v.lejos) ?? {}) as Record<string, number>);
	const cola = $derived.by(() => {
		const datos = (leer(v['pendientes.datos']) ?? []) as string[];
		const [primero, cuantos] = [Number(v['pendientes.primero']), Number(v['pendientes.cuantos'])];
		return Array.from({ length: cuantos || 0 }, (_, i) => datos[(primero + i) % datos.length]!);
	});
	/** Quien lo está contando, desde que sale de la cola hasta que sale el siguiente. */
	const cuenta = $derived(
		paso.linea >= 7 && paso.linea <= 10 && !fin ? sinComillas(v.actual) : null
	);
	const aQuien = $derived(cuenta && paso.linea >= 8 && v.vecino ? sinComillas(v.vecino) : null);
	/** Por quién le llegó a cada uno: lo dice el paso en el que se apuntó. */
	const porQuien = $derived(
		recorrido.pasos
			.slice(0, actual)
			.filter(({ linea }) => linea === 9)
			.map(({ variables }): [string, string] => [
				sinComillas(variables.actual),
				sinComillas(variables.vecino)
			])
	);
	const claseDe = (nombre: string) => {
		if (nombre === cuenta) return 'ahora';
		if (nombre === aQuien) return 'mira';
		if (!(nombre in lejos)) return undefined;
		return cola.includes(nombre) ? 'espera' : 'visto';
	};

	let elegido = $state<string | null>(null);
	const cambiar = (nuevas = conexiones, desde = inicio) => {
		const quedan = nombresDe(nuevas);
		const empieza = quedan.includes(desde) ? desde : quedan[0];
		if (empieza) alCambiar?.([escribirConexiones(nuevas), JSON.stringify(empieza)], fin);
	};
</script>

<Red
	cual="distancias"
	puntos={nombresDe(conexiones).map((nombre) => ({
		nombre,
		clase: claseDe(nombre),
		marca: lejos[nombre]
	}))}
	lineas={conexiones.map(([uno, otro]) => ({
		uno,
		otro,
		clase:
			cuenta && aQuien && sonLosMismos([uno, otro], cuenta, aQuien)
				? 'ahora'
				: porQuien.some((par) => sonLosMismos(par, uno, otro))
					? 'hecha'
					: undefined
	}))}
	dice="El rumor. Lo saben: {Object.entries(lejos)
		.map(([nombre, dia]) => `${nombre}, desde el día ${dia}`)
		.join('; ') || 'nadie'}"
	alTocar={alElegir}
	alUnir={alCambiar && ((uno, otro) => cambiar(unirOSeparar(conexiones, [uno, otro])))}
	bind:elegido
/>
<EnEspera
	titulo="La cola"
	cosas={cola.map((nombre) => ({
		clave: nombre,
		texto: nombre,
		nota: lejos[nombre] === undefined ? undefined : `día ${lejos[nombre]}`
	}))}
	sale={alElegir ? undefined : 'primero'}
/>
<p>
	{#if alElegir}
		Tócalo en el dibujo.
	{:else if elegido}
		Toca a otra persona para unirla con {elegido}, o para separarlas.
		{#if elegido !== inicio}
			<button type="button" onclick={() => cambiar(conexiones, elegido!)}>
				O que empiece {elegido}
			</button>
		{/if}
	{:else}
		El número es el día en que se entera. En la cola, quien ya lo sabe y aún no lo ha contado.
		{#if alCambiar}Toca a dos personas para unirlas o separarlas.{/if}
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
