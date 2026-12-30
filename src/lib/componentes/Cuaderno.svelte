<script lang="ts">
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import CrearFuncion from '#lib/crear/CrearFuncion.svelte';
	import CrearGrafica from '#lib/crear/CrearGrafica.svelte';
	import CrearLista from '#lib/crear/CrearLista.svelte';
	import CrearMatriz from '#lib/crear/CrearMatriz.svelte';
	import { hallar } from '#lib/crear/leer.ts';
	import { crear, editar, insertar, mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import BloqueCodigo from './BloqueCodigo.svelte';
	import Empezar from './Empezar.svelte';
	import Menu from './Menu.svelte';
	import Nota from './Nota.svelte';

	/** Los bloques del cuaderno abierto. */
	let { paseo }: { paseo: Omit<Trozo, 'id'>[] } = $props();

	const cuaderno = $derived(enCurso());
	const bloques = $derived(almacen.bloques);
	/** Los bloques que están pasando sus funciones a un archivo. */
	let pasando = $state<Record<number, boolean>>({});

	/** Solo hay algo que pasar a un archivo si el bloque define una función o una clase. */
	const define = ({ codigo, nota }: Trozo) => !nota && /^(async def|def|class|@)/m.test(codigo);

	function borrar(bloque: Trozo, lugar: number) {
		const { codigo, nota } = bloque;
		almacen.quitar(bloque.id);
		cuaderno.olvidar(bloque.id);
		mesa.borrado = {
			texto: nota ? 'Nota borrada.' : 'Bloque borrado.',
			devolver: () => insertar(codigo, lugar, nota)
		};
	}
	const acciones = (bloque: Trozo, lugar: number) => [
		...(bloque.nota ? [] : hallar(bloque.codigo)).map((hallado) => ({
			texto: `Editar ${hallado.nombre} en su formulario`,
			hacer: () => editar(bloque.id, hallado)
		})),
		{ texto: 'Añadir código debajo', hacer: () => insertar('', lugar + 1) },
		{ texto: 'Añadir una nota debajo', hacer: () => insertar('', lugar + 1, true) },
		{ texto: 'Mover arriba', hacer: () => almacen.mover(lugar, -1), si: lugar > 0 },
		{ texto: 'Mover abajo', hacer: () => almacen.mover(lugar, 1), si: lugar < bloques.length - 1 },
		{
			texto: 'Duplicar',
			hacer: () => insertar(bloque.codigo, lugar + 1, bloque.nota)
		},
		{
			texto: 'Pasar a un archivo',
			hacer: () => (pasando[bloque.id] = true),
			si: define(bloque)
		},
		{ texto: 'Borrar', hacer: () => borrar(bloque, lugar) }
	];

	/** Lo que se añade se ve, aunque quede fuera de la pantalla. */
	const alaVista = (id: number) => (seccion: HTMLElement) => {
		if (mesa.enfocar === id) seccion.scrollIntoView({ block: 'nearest' });
	};
	const CREADORES = {
		matriz: CrearMatriz,
		funcion: CrearFuncion,
		lista: CrearLista,
		grafica: CrearGrafica
	};
</script>

{#snippet creador()}
	{#key mesa.creando}
		{#if mesa.creando}
			{const Formulario = CREADORES[mesa.creando.que]}
			<div class="creador" {@attach (caja) => caja.scrollIntoView({ block: 'nearest' })}>
				<Formulario />
			</div>
		{/if}
	{/key}
{/snippet}

{#snippet entre(lugar: number)}
	<!-- Un atajo para el ratón. Con el teclado o el dedo, lo mismo está en «Más». -->
	<div class="entre" aria-hidden="true">
		<button type="button" tabindex="-1" onclick={() => insertar('', lugar)}>Código</button>
		<button type="button" tabindex="-1" onclick={() => insertar('', lugar, true)}>Nota</button>
		<button type="button" tabindex="-1" onclick={() => crear('matriz', lugar)}>Matriz</button>
		<button type="button" tabindex="-1" onclick={() => crear('funcion', lugar)}>Función</button>
		<button type="button" tabindex="-1" onclick={() => crear('lista', lugar)}>Lista</button>
		<button type="button" tabindex="-1" onclick={() => crear('grafica', lugar)}>Gráfica</button>
	</div>
{/snippet}

{#if cuaderno.borrado}
	<p class="borrado" role="status">
		La memoria se vació. Lo que ves debajo es de antes, y «Ejecutar todo» lo recupera.
	</p>
{/if}

{#if !bloques.length && !mesa.creando}
	<Empezar {paseo} />
{:else}
	<div class="primera"><code>from algoritmos import *</code></div>
	{#each bloques as bloque, i (bloque.id)}
		{#if mesa.creando?.lugar === i}{@render creador()}{:else}{@render entre(i)}{/if}
		<section
			id="bloque-{bloque.id}"
			aria-label="{bloque.nota ? 'Nota' : 'Bloque'} {i + 1}"
			{@attach alaVista(bloque.id)}
		>
			{#if bloque.nota}
				<Nota {bloque} lugar={i + 1} />
			{:else}
				<BloqueCodigo
					{bloque}
					lugar={i + 1}
					pasando={!!pasando[bloque.id]}
					alCerrar={() => (pasando[bloque.id] = false)}
				/>
			{/if}
			<div class="mas">
				<Menu
					texto="Más"
					etiqueta="Más acciones {bloque.nota ? 'de la nota' : 'del bloque'} {i + 1}"
					acciones={acciones(bloque, i)}
				/>
			</div>
		</section>
	{/each}
	{#if mesa.creando && mesa.creando.lugar >= bloques.length}{@render creador()}{/if}
	<div class="fila pie">
		<button type="button" onclick={() => insertar()}>Añadir código</button>
		<button type="button" class="discreto" onclick={() => insertar('', undefined, true)}>
			Añadir una nota
		</button>
	</div>
{/if}

<style>
	section {
		--lado: 3.25rem;
		display: grid;
		grid-template-columns: var(--lado) minmax(0, 1fr) auto;
		align-items: start;
		scroll-margin: 1.5rem;
	}
	.mas {
		margin-left: 0.25rem;
	}
	.mas :global(button[popovertarget]) {
		min-height: 2.75rem;
		padding: 0 0.5rem;
		font-size: 0.875rem;
	}
	.creador {
		margin: 1rem 0;
		scroll-margin: 1.5rem;
	}
	.borrado {
		margin: 0 0 1.25rem;
	}
	.primera {
		padding: 0 0 0.25rem 4rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	/* El hueco entre dos bloques: al pasar el ratón, se puede añadir uno ahí. */
	.entre {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		height: 1.75rem;
		padding-left: 3.25rem;
		opacity: 0;
	}
	.entre:hover {
		opacity: 1;
	}
	.entre::after {
		flex: 1;
		height: 1px;
		background: var(--linea);
		content: '';
	}
	.entre button {
		min-height: 1.5rem;
		padding: 0 0.6rem;
		font-size: 0.8125rem;
		font-weight: 400;
	}
	.pie {
		margin: 1.5rem 0 0 3.25rem;
	}
	@media (hover: none) {
		.entre {
			height: 1.25rem;
			visibility: hidden;
		}
	}
	@media (max-width: 34rem) {
		section {
			position: relative;
			grid-template-columns: minmax(0, 1fr);
		}
		.mas {
			position: absolute;
			top: 0;
			right: 0;
		}
		.primera {
			padding-left: 0;
		}
		.pie {
			margin-left: 0;
		}
	}
</style>
