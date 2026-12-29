<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { bajar, comoPython } from '#lib/archivos.ts';
	import BloqueCodigo from '#lib/componentes/BloqueCodigo.svelte';
	import Copia from '#lib/componentes/Copia.svelte';
	import CrearMatriz from '#lib/componentes/CrearMatriz.svelte';
	import Definido from '#lib/componentes/Definido.svelte';
	import Problema from '#lib/componentes/Problema.svelte';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';

	let { data } = $props();

	const vistas: Record<number, BloqueCodigo | undefined> = $state({});
	let creando = $state(false);
	let borrado = $state<{ bloque: Trozo; lugar: number } | null>(null);
	const problema = $derived(data.cierres.find(({ etapa }) => etapa === almacen.problema));

	onMount(() => {
		almacen.abrir();
		cuaderno.encender();
	});

	async function enfocar(id: number) {
		await tick();
		vistas[id]?.enfocar();
	}
	function insertar(lugar?: number, codigo = '') {
		borrado = null;
		enfocar(almacen.insertar(codigo, lugar));
	}
	function seguir(lugar: number) {
		const siguiente = almacen.cuaderno[lugar + 1];
		if (siguiente) enfocar(siguiente.id);
		else insertar();
	}
	function borrar(bloque: Trozo, lugar: number) {
		borrado = { bloque: $state.snapshot(bloque), lugar };
		almacen.quitar(bloque.id);
		cuaderno.olvidar(bloque.id);
	}
	function crear(codigo: string) {
		creando = false;
		borrado = null;
		cuaderno.ejecutar({ id: almacen.llevar(codigo), codigo });
		if (almacen.cuaderno.at(-1)?.codigo.trim()) insertar();
		else enfocar(almacen.cuaderno.at(-1)!.id);
	}
</script>

<svelte:head><title>Laboratorio · Algoritmos</title></svelte:head>

<h1>Laboratorio</h1>
<p class="lectura">
	Es Python tal como viene, con los algoritmos ya cargados. Cada bloque enseña debajo lo que imprime
	y el valor de su última línea. Mayúsculas + Intro lo ejecuta y pasa al siguiente.
</p>

{#if problema}{#key problema.etapa}<Problema cierre={problema} />{/key}{/if}

<div class="mesa">
	<div>
		<div class="fila mandos">
			<button
				type="button"
				disabled={!almacen.abierto || cuaderno.python.estado === 'fallo'}
				onclick={() => cuaderno.ejecutarTodo($state.snapshot(almacen.cuaderno))}
			>
				Reiniciar y ejecutar todo
			</button>
			<button type="button" disabled={!cuaderno.ocupado} onclick={() => cuaderno.detener()}>
				Detener
			</button>
			<button type="button" aria-expanded={creando} onclick={() => (creando = !creando)}>
				Escribir una matriz
			</button>
		</div>
		{#if cuaderno.borrado}
			<p class="aviso-borrado" role="status">
				Python se detuvo, y con él se borró lo que había definido. «Reiniciar y ejecutar todo» lo
				recupera.
			</p>
		{/if}
		{#if creando}<CrearMatriz
				usados={almacen.cuaderno.flatMap(({ codigo }) => codigo.match(/^\w+(?=\s*=)/gm) ?? [])}
				alCrear={crear}
				alCerrar={() => (creando = false)}
			/>{/if}

		<div class="primera"><code>from algoritmos import *</code></div>
		{#if almacen.abierto}
			<div class="bloques">
				{#each almacen.cuaderno as bloque, lugar (bloque.id)}
					<BloqueCodigo
						bind:this={vistas[bloque.id]}
						{bloque}
						lugar={lugar + 1}
						alSeguir={() => seguir(lugar)}
						alInsertar={() => insertar(lugar + 1)}
						alBorrar={() => borrar(bloque, lugar)}
					/>
				{/each}
			</div>
			<div class="fila pie">
				<button type="button" onclick={() => insertar()}>Añadir un bloque</button>
				<button
					type="button"
					class="discreto"
					onclick={() =>
						bajar('cuaderno.py', comoPython(almacen.cuaderno, data.funciones), 'text/x-python')}
				>
					Bajar como .py
				</button>
				{#if borrado}
					<span role="status">Bloque borrado.</span>
					<button
						type="button"
						class="discreto"
						onclick={() => borrado && insertar(borrado.lugar, borrado.bloque.codigo)}
					>
						Deshacer
					</button>
				{/if}
			</div>
		{/if}
	</div>
	<aside><Definido funciones={data.funciones} /></aside>
</div>

<Copia />

<style>
	.lectura {
		margin: 1rem 0 0;
	}
	.mesa {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 19rem;
		gap: 3.5rem;
		align-items: start;
		margin-top: 2.5rem;
	}
	.mandos {
		margin-bottom: 1.5rem;
	}
	.aviso-borrado {
		margin: 0 0 1.5rem;
	}
	.primera {
		padding: 0 0 1.25rem 4.2rem;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	.bloques {
		display: grid;
		gap: 1.5rem;
	}
	.pie {
		margin: 1.5rem 0 0 3.25rem;
	}
	aside {
		position: sticky;
		top: 1.5rem;
		max-height: calc(100vh - 3rem);
		overflow: auto;
	}
	@media (max-width: 62rem) {
		.mesa {
			grid-template-columns: minmax(0, 1fr);
		}
		aside {
			position: static;
			max-height: none;
		}
	}
	@media (max-width: 34rem) {
		.primera {
			padding-left: 0;
		}
		.pie {
			margin-left: 0;
		}
	}
</style>
