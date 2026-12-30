<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import DibujoRed from './DibujoRed.svelte';
	import { MAX_PUNTOS } from './leerDatos.ts';
	import { libre } from './python.ts';
	import {
		enCirculo,
		enPython,
		escribirRed,
		escribirVecinos,
		FORMAS,
		nombreNuevo,
		unirEn,
		type Dibujo,
		type Forma
	} from './redes.ts';
	import { comoNumero } from './tablas.ts';

	/** Una red de puntos unidos. En el código, un diccionario con los vecinos de cada uno. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'red' ? hallada : null;

	let nombre = $state(inicial?.nombre ?? libre(['red', 'mapa', 'grafo'], conocidos()));
	let dibujo = $state<Dibujo>(
		inicial
			? {
					puntos: enCirculo(inicial.puntos),
					lineas: inicial.lineas.map((linea) => ({ ...linea })),
					dirigida: inicial.dirigida,
					pesada: inicial.pesada
				}
			: {
					puntos: enCirculo(['A', 'B', 'C']),
					lineas: [
						{ de: 'A', a: 'B', peso: '1' },
						{ de: 'A', a: 'C', peso: '1' }
					],
					dirigida: false,
					pesada: false
				}
	);
	let elegido = $state<string | null>(null);
	const suyo = $derived(dibujo.puntos.find((punto) => punto.nombre === elegido));

	const fallo = $derived.by(() => {
		if (!dibujo.puntos.length) return 'Falta poner algún punto.';
		const mal = dibujo.pesada && dibujo.lineas.find(({ peso }) => comoNumero(peso) === null);
		return mal ? `El número de ${mal.de} a ${mal.a} no está bien escrito.` : '';
	});
	const obra = $derived(
		fallo ? null : { importa: [], codigo: `${nombre} = ${escribirRed(dibujo)}` }
	);

	/** Lo que se está escribiendo. Un nombre vacío o repetido no cambia el punto. */
	let escrito = $state<string | null>(null);
	const malPuesto = $derived.by(() => {
		if (escrito === null) return '';
		const limpio = escrito.trim();
		if (!limpio) return 'Falta el nombre.';
		return limpio !== elegido && dibujo.puntos.some((punto) => punto.nombre === limpio)
			? `Ya hay un punto que se llama ${limpio}.`
			: '';
	});
	function renombrar(nuevo: string) {
		escrito = nuevo;
		const limpio = nuevo.trim();
		if (!suyo || malPuesto || limpio === suyo.nombre) return;
		const antes = suyo.nombre;
		for (const linea of dibujo.lineas) {
			if (linea.de === antes) linea.de = limpio;
			if (linea.a === antes) linea.a = limpio;
		}
		suyo.nombre = elegido = limpio;
	}
	function quitar(nombre: string) {
		dibujo.puntos = dibujo.puntos.filter((punto) => punto.nombre !== nombre);
		dibujo.lineas = dibujo.lineas.filter(({ de, a }) => de !== nombre && a !== nombre);
		elegido = null;
	}
	function poner() {
		const { puntos } = dibujo;
		const angulo = puntos.length * 2.4; // cada uno, lejos del anterior
		puntos.push({
			nombre: nombreNuevo(puntos),
			x: 0.5 + 0.35 * Math.cos(angulo),
			y: 0.5 + 0.35 * Math.sin(angulo)
		});
	}
	function formar(forma: Forma) {
		while (dibujo.puntos.length < 5) poner();
		elegido = null;
		Object.assign(
			dibujo,
			unirEn(
				forma,
				dibujo.puntos.map((punto) => punto.nombre)
			)
		);
	}
	/** Sin sentido, ir de A a B y de B a A es la misma línea. */
	function sinSentido() {
		dibujo.dirigida = false;
		dibujo.lineas = dibujo.lineas.filter(
			({ de, a }, i) => !dibujo.lineas.slice(0, i).some((otra) => otra.de === a && otra.a === de)
		);
	}
</script>

<Creador
	titulo={inicial ? `Editar la red ${inicial.nombre}` : 'Crear una red'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.red}
>
	<div class="atajos">
		<button
			type="button"
			disabled={dibujo.puntos.length >= MAX_PUNTOS}
			data-primero
			onclick={poner}
		>
			<Plus />Punto
		</button>
		<span>Unirlos</span>
		{#each Object.entries(FORMAS) as [forma, texto] (forma)}
			<button type="button" onclick={() => formar(forma as Forma)}>{texto}</button>
		{/each}
	</div>
	<p class="nota" role="status">
		{#if elegido}
			Toca otro punto para unirlo con <code>{elegido}</code>, o para separarlo si ya lo estaba.
		{:else}
			Toca un hueco para poner un punto, y un punto para unirlo con otro. Se mueven arrastrando.
		{/if}
	</p>
	<DibujoRed bind:dibujo bind:elegido />
	<div class="elegido">
		{#if suyo}
			<div class="fila">
				<label>
					Punto
					<input
						class="nombre"
						value={escrito ?? suyo.nombre}
						oninput={({ currentTarget }) => renombrar(currentTarget.value)}
						onblur={() => (escrito = null)}
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
					/>
				</label>
				<button type="button" class="discreto" onclick={() => quitar(suyo.nombre)}>
					<X />Quitar el punto
				</button>
			</div>
			<p class="nota">
				{#if malPuesto}
					{malPuesto}
				{:else}
					<code>{nombre}[{enPython(suyo.nombre)}]</code> vale
					<code>{escribirVecinos(dibujo, suyo.nombre)}</code>
				{/if}
			</p>
		{:else}
			<p class="nota">
				En el diccionario, cada punto guarda sus vecinos. Al tocar uno se ve qué guarda y se le
				puede cambiar el nombre.
			</p>
		{/if}
	</div>
	<div class="fila">
		<label>
			<input
				type="checkbox"
				bind:checked={() => dibujo.dirigida, (si) => (si ? (dibujo.dirigida = true) : sinSentido())}
			/> En un solo sentido
		</label>
		<label>
			<input type="checkbox" bind:checked={dibujo.pesada} /> Con un número en cada línea
		</label>
	</div>
	{#if dibujo.pesada && dibujo.lineas.length}
		<div class="pesos" role="group" aria-label="El número de cada línea">
			{#each dibujo.lineas as linea (`${linea.de}→${linea.a}`)}
				<label>
					<code>{linea.de} {dibujo.dirigida ? '→' : '–'} {linea.a}</code>
					<input
						bind:value={linea.peso}
						inputmode="decimal"
						aria-label="De {linea.de} a {linea.a}"
						autocomplete="off"
					/>
				</label>
			{/each}
		</div>
		<p class="nota">Lo que cuesta ir por ella: minutos, kilómetros o dinero.</p>
	{/if}
</Creador>

<style>
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.nombre {
		width: 9rem;
	}
	/* Guarda el sitio: al elegir un punto, lo de debajo no salta. */
	.elegido {
		min-height: 5.4rem;
		padding-top: 0.6rem;
	}
	.pesos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.25rem;
		margin-top: 0.75rem;
	}
	.pesos input {
		width: 4.25rem;
		text-align: right;
	}
</style>
