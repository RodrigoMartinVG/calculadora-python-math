<script lang="ts" module>
	/** La carretera que se está cambiando: se recuerda, porque el dibujo se hace de nuevo cada vez. */
	let ultima: number | null = null;
</script>

<script lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import EnEspera from './EnEspera.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { leer, sinComillas } from './numeros.ts';
	import { conexionesDe, escribirConexiones, nombresDe, sonLosMismos } from './red.ts';
	import Red from './Red.svelte';

	/** dijkstra: el mapa con sus minutos, lo ya decidido y lo que espera en el montículo. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const carreteras = $derived(conexionesDe(recorrido)!);
	const v = $derived(paso.variables);
	const inicio = $derived(sinComillas(recorrido.pasos[0]!.variables.inicio));
	const lejos = $derived((leer(v.lejos) ?? {}) as Record<string, number>);
	const monton = $derived((leer(v['pendientes.datos']) ?? []) as [number, string][]);
	/** El pueblo que acaba de salir del montículo. */
	const sale = $derived(!fin && paso.linea >= 7 && paso.linea <= 10 ? sinComillas(v.actual) : null);
	const mira = $derived(sale && paso.linea === 10 ? sinComillas(v.vecino) : null);

	/** Lo menos que se ha apuntado para un pueblo que todavía no está decidido. */
	const apuntado = (nombre: string) => {
		const suyos = monton.flatMap(([total, otro]) => (otro === nombre ? [total] : []));
		return suyos.length ? Math.min(...suyos) : null;
	};
	const marca = (nombre: string) => {
		if (nombre in lejos) return lejos[nombre];
		if (nombre === sale) return `${v.total}?`;
		const total = apuntado(nombre);
		return total === null ? undefined : `${total}?`;
	};
	const claseDe = (nombre: string) => {
		if (nombre === sale) return 'ahora';
		if (nombre === mira) return 'mira';
		if (nombre in lejos) return 'visto';
		return apuntado(nombre) === null ? undefined : 'espera';
	};
	/** Por qué carretera se ha llegado a cada uno: la que explica sus minutos. */
	const camino = $derived.by(() => {
		const puestos = Object.keys(lejos);
		return puestos.flatMap((nombre, i) => {
			const desde = carreteras.find(([uno, otro, minutos = 0]) => {
				const vecino = uno === nombre ? otro : otro === nombre ? uno : null;
				return (
					vecino !== null &&
					puestos.slice(0, i).includes(vecino) &&
					lejos[vecino]! + minutos === lejos[nombre]
				);
			});
			return desde ? [desde] : [];
		});
	});

	let elegida = $state(ultima);
	const suya = $derived(elegida === null ? undefined : carreteras[elegida]);
	const tocarLinea = (i: number) => {
		elegida = ultima = elegida === i ? null : i;
	};
	const cambiar = (nuevas = carreteras, desde = inicio) =>
		alCambiar?.([escribirConexiones(nuevas), JSON.stringify(desde)], fin);
	const poner = (minutos: number) =>
		cambiar(
			carreteras.map(([uno, otro, suyos], i) => [uno, otro, i === elegida ? minutos : suyos])
		);
</script>

<Red
	cual="dijkstra"
	puntos={nombresDe(carreteras).map((nombre) => ({
		nombre,
		clase: claseDe(nombre),
		marca: marca(nombre)
	}))}
	lineas={carreteras.map(([uno, otro, minutos]) => ({
		uno,
		otro,
		texto: `${minutos}`,
		clase:
			sale && mira && sonLosMismos([uno, otro], sale, mira)
				? 'ahora'
				: camino.some((par) => sonLosMismos(par, uno, otro))
					? 'hecha'
					: undefined
	}))}
	largos={carreteras.map(([, , minutos = 1]) => minutos)}
	dice="El mapa. Decididos: {Object.entries(lejos)
		.map(([nombre, total]) => `${nombre}, a ${total} minutos`)
		.join('; ') || 'ninguno'}"
	alTocar={alElegir ?? (alCambiar && ((nombre) => cambiar(carreteras, nombre)))}
	alTocarLinea={alCambiar && !alElegir ? tocarLinea : undefined}
	lineaElegida={alElegir ? null : elegida}
/>
<EnEspera
	titulo="El montículo"
	cosas={(alElegir ? [...monton].sort((a, b) => (a[1] < b[1] ? -1 : 1)) : monton).map(
		([total, nombre], i) => ({
			clave: `${i}`,
			texto: nombre,
			nota: total
		})
	)}
	sale={alElegir ? undefined : 'primero'}
	vacia="vacío"
	muchas
/>
{#if suya && alCambiar && !alElegir}
	<div class="mandos" role="group" aria-label="Minutos de {suya[0]} a {suya[1]}">
		<span>De {suya[0]} a {suya[1]}</span>
		<button
			type="button"
			aria-label="Un minuto menos"
			disabled={suya[2]! <= 1}
			onclick={() => poner(suya[2]! - 1)}
		>
			<Minus />
		</button>
		<b>{suya[2]} min</b>
		<button
			type="button"
			aria-label="Un minuto más"
			disabled={suya[2]! >= 99}
			onclick={() => poner(suya[2]! + 1)}
		>
			<Plus />
		</button>
	</div>
{:else}
	<p>
		{#if alElegir}
			Tócalo en el dibujo.
		{:else}
			Con «?», lo mejor que se sabe hasta ahora. Sin él, ya está decidido.
			{#if alCambiar}
				Toca los minutos de una carretera para cambiarlos, o un pueblo para salir de él.
			{/if}
		{/if}
	</p>
{/if}

<style>
	p,
	.mandos {
		min-height: 3.9375rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: 0.5rem;
	}
	b {
		min-width: 3.5rem;
		text-align: center;
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	button {
		width: 2.75rem;
		padding: 0;
		justify-content: center;
	}
</style>
