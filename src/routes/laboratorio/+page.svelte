<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { bajar, comoPython, conArchivos, losQueUsa } from '#lib/archivos.ts';
	import Archivo from '#lib/componentes/Archivo.svelte';
	import Ayuda from '#lib/componentes/Ayuda.svelte';
	import BloqueCodigo from '#lib/componentes/BloqueCodigo.svelte';
	import Copia from '#lib/componentes/Copia.svelte';
	import CrearMatriz from '#lib/componentes/CrearMatriz.svelte';
	import Definido from '#lib/componentes/Definido.svelte';
	import Librerias from '#lib/componentes/Librerias.svelte';
	import NuevoArchivo from '#lib/componentes/NuevoArchivo.svelte';
	import Pestanas from '#lib/componentes/Pestanas.svelte';
	import Problema from '#lib/componentes/Problema.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';

	let { data } = $props();

	const vistas: Record<number, BloqueCodigo | undefined> = $state({});
	let creando = $state(false);
	let nuevo = $state(false);
	let quitado = $state<{ nombre: string; contenido: string } | null>(null);
	let falloAlBajar = $state('');
	/** Si el archivo abierto ya no está, se vuelve al cuaderno. */
	const archivo = $derived(
		mesa.archivo !== null && mesa.archivo in almacen.archivos ? mesa.archivo : null
	);
	const pestanas = $derived([
		{ id: null, texto: 'Cuaderno' },
		...Object.keys(almacen.archivos).map((id) => ({ id, texto: id, codigo: true }))
	]);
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
	/** Pone código en el cuaderno y lo enseña. Los archivos que necesite se crean si no están. */
	function usar(codigo: string, archivos: Record<string, string> = {}) {
		for (const [nombre, contenido] of Object.entries(archivos))
			if (!(nombre in almacen.archivos)) almacen.guardarArchivo(nombre, contenido);
		mesa.archivo = null;
		nuevo = false;
		borrado = null;
		enfocar(almacen.llevar(codigo));
	}
	function borrarArchivo(nombre: string) {
		quitado = { nombre, contenido: almacen.archivos[nombre] ?? '' };
		almacen.guardarArchivo(nombre, null);
		cuaderno.olvidar(nombre);
		mesa.archivo = null;
	}
	function devolverArchivo() {
		if (!quitado) return;
		almacen.guardarArchivo(quitado.nombre, quitado.contenido);
		mesa.archivo = quitado.nombre;
		quitado = null;
	}
	async function bajarCuaderno() {
		falloAlBajar = '';
		const bloques = almacen.cuaderno;
		const usados = losQueUsa(bloques.map(({ codigo }) => codigo).join('\n'), almacen.archivos);
		if (!Object.keys(usados).length) {
			bajar('cuaderno.py', comoPython(bloques, data.funciones), 'text/x-python');
			return;
		}
		try {
			const zip = await cuaderno.python.pedir('empaquetar', conArchivos(bloques), usados);
			bajar(
				'cuaderno.zip',
				Uint8Array.from(atob(zip), (c) => c.charCodeAt(0)),
				'application/zip'
			);
		} catch (error) {
			falloAlBajar = mensajeDe(error);
		}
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

{#if almacen.lleno}
	<p class="aviso" role="alert">
		No queda sitio en el navegador, y lo último que escribiste no está guardado. Baja una copia y
		borra algún archivo grande.
	</p>
{/if}

<div class="mesa">
	<div>
		<Pestanas
			etiqueta="Tu trabajo"
			opciones={pestanas}
			elegida={archivo}
			alElegir={(id) => ((mesa.archivo = id), (nuevo = false))}
		>
			<button type="button" aria-expanded={nuevo} onclick={() => (nuevo = !nuevo)}>
				Archivo nuevo
			</button>
		</Pestanas>
		{#if nuevo}
			<NuevoArchivo
				alCrear={(nombre) => ((mesa.archivo = nombre), (nuevo = false), (quitado = null))}
				alCerrar={() => (nuevo = false)}
			/>
		{/if}
		{#if quitado}
			<p class="fila quitado" role="status">
				<span>Se borró {quitado.nombre}.</span>
				<button type="button" class="discreto" onclick={devolverArchivo}>Deshacer</button>
			</p>
		{/if}

		{#if archivo !== null}
			{#key archivo}
				<Archivo
					nombre={archivo}
					alRenombrar={(nombre) => (mesa.archivo = nombre)}
					alBorrar={() => borrarArchivo(archivo)}
					alUsar={usar}
				/>
			{/key}
		{/if}
		<!-- El cuaderno se queda montado: así no se pierden ni el cursor ni el deshacer. -->
		<div hidden={archivo !== null}>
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
						disabled={cuaderno.ocupado}
						onclick={bajarCuaderno}
					>
						Bajar el cuaderno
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
				{#if falloAlBajar}<p class="aviso" role="alert">{falloAlBajar}</p>{/if}
			{/if}
		</div>
	</div>
	<aside>
		<Pestanas
			etiqueta="Consultar"
			opciones={[
				{ id: 'definido', texto: 'Definido' },
				{ id: 'ayuda', texto: 'Ayuda' },
				{ id: 'librerias', texto: 'Librerías' }
			]}
			elegida={mesa.consulta}
			alElegir={(id) => (mesa.consulta = id)}
		/>
		{#if mesa.consulta === 'definido'}
			<Definido />
		{:else if mesa.consulta === 'ayuda'}
			<Ayuda
				funciones={data.funciones}
				recetas={data.recetas}
				terminos={data.terminos}
				alUsar={usar}
			/>
		{:else}
			<Librerias librerias={data.librerias} alUsar={usar} />
		{/if}
	</aside>
</div>

<Copia />

<style>
	.lectura {
		margin: 1rem 0 0;
	}
	.mesa {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 22rem;
		gap: 3rem;
		align-items: start;
		margin-top: 2.5rem;
	}
	.mandos {
		margin-bottom: 1.5rem;
	}
	.quitado {
		margin: 0 0 1rem;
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
	/* En el panel el código es para leer de un vistazo: sin números, y sin salirse. */
	aside :global(.codigo .numero) {
		display: none;
	}
	aside :global(.codigo .linea) {
		width: auto;
		padding: 0;
		line-height: 1.7;
	}
	aside :global(.codigo code) {
		min-width: 0;
		font-size: 0.8125rem;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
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
