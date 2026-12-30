<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import Code from '@lucide/svelte/icons/code';
	import Copy from '@lucide/svelte/icons/copy';
	import FileInput from '@lucide/svelte/icons/file-input';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import Trash from '@lucide/svelte/icons/trash-2';
	import Zap from '@lucide/svelte/icons/zap';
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
			Icono: Pencil,
			hacer: () => editar(bloque.id, hallado)
		})),
		{ texto: 'Añadir código debajo', Icono: Code, hacer: () => insertar('', lugar + 1) },
		{
			texto: 'Añadir una nota debajo',
			Icono: StickyNote,
			hacer: () => insertar('', lugar + 1, true)
		},
		{ texto: 'Mover arriba', Icono: ArrowUp, hacer: () => almacen.mover(lugar, -1), si: lugar > 0 },
		{
			texto: 'Mover abajo',
			Icono: ArrowDown,
			hacer: () => almacen.mover(lugar, 1),
			si: lugar < bloques.length - 1
		},
		{
			texto: 'Duplicar',
			Icono: Copy,
			hacer: () => insertar(bloque.codigo, lugar + 1, bloque.nota)
		},
		{
			texto: 'Pasar a un archivo',
			Icono: FileInput,
			hacer: () => (pasando[bloque.id] = true),
			si: define(bloque)
		},
		{ texto: 'Borrar', Icono: Trash, hacer: () => borrar(bloque, lugar), corte: true }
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
	<!-- Un atajo para el ratón. Con el teclado o el dedo, lo mismo está en «•••». -->
	<div class="entre" aria-hidden="true">
		<button type="button" tabindex="-1" onclick={() => insertar('', lugar)}><Plus />Código</button>
		<button type="button" tabindex="-1" onclick={() => insertar('', lugar, true)}>
			<Plus />Nota
		</button>
		<button type="button" tabindex="-1" onclick={() => crear('matriz', lugar)}>
			<Plus />Matriz
		</button>
		<button type="button" tabindex="-1" onclick={() => crear('funcion', lugar)}>
			<Plus />Función
		</button>
		<button type="button" tabindex="-1" onclick={() => crear('lista', lugar)}><Plus />Lista</button>
		<button type="button" tabindex="-1" onclick={() => crear('grafica', lugar)}>
			<Plus />Gráfica
		</button>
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
	<p class="primera"><Zap /><code>from algoritmos import *</code></p>
	{#each bloques as bloque, i (bloque.id)}
		{#if mesa.creando?.lugar === i}{@render creador()}{:else}{@render entre(i)}{/if}
		<section
			id="bloque-{bloque.id}"
			aria-label="{bloque.nota ? 'Nota' : 'Bloque'} {i + 1}"
			{@attach alaVista(bloque.id)}
		>
			{#snippet menu()}
				<Menu
					etiqueta="Más acciones {bloque.nota ? 'de la nota' : 'del bloque'} {i + 1}"
					acciones={acciones(bloque, i)}
				/>
			{/snippet}
			{#if bloque.nota}
				<Nota {bloque} lugar={i + 1} {menu} />
			{:else}
				<BloqueCodigo
					{bloque}
					lugar={i + 1}
					{menu}
					pasando={!!pasando[bloque.id]}
					alCerrar={() => (pasando[bloque.id] = false)}
				/>
			{/if}
		</section>
	{/each}
	{#if mesa.creando && mesa.creando.lugar >= bloques.length}{@render creador()}{/if}
	<div class="fila pie">
		<button type="button" onclick={() => insertar()}><Plus />Añadir código</button>
		<button type="button" onclick={() => insertar('', undefined, true)}>
			<Plus />Añadir una nota
		</button>
	</div>
{/if}

<style>
	section {
		--lado-bloque: 3.5rem;
		display: grid;
		grid-template-columns: var(--lado-bloque) minmax(0, 1fr);
		align-items: start;
		scroll-margin: 1.5rem;
	}
	.creador {
		margin: 1rem 0;
		scroll-margin: 1.5rem;
	}
	.borrado {
		margin: 0 0 1rem;
	}
	/* Lo primero que se ejecuta, sin que haya que escribirlo. */
	.primera {
		display: flex;
		gap: 0.6rem;
		align-items: center;
		margin: 0;
		padding: 0.35rem 0.85rem;
		font-size: 0.8125rem;
		color: var(--gris);
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 8px;
	}
	/* El hueco entre dos bloques: al pasar el ratón, se puede añadir uno ahí. */
	.entre {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		height: 1.5rem;
		padding-left: 3.5rem;
		overflow: hidden;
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
		gap: 0.25rem;
		min-height: 1.35rem;
		padding: 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 400;
		color: var(--gris);
		background: var(--pieza);
	}
	.entre button:hover {
		color: var(--texto);
	}
	.entre :global(.lucide-icon) {
		width: 0.75rem;
		height: 0.75rem;
	}
	.pie {
		margin: 1rem 0 0 3.5rem;
	}
	.pie button {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
		background: var(--pieza);
	}
	@media (hover: none) {
		.entre {
			height: 1.25rem;
		}
		.entre button {
			display: none;
		}
		.pie button {
			min-height: 2.75rem;
		}
	}
	@media (max-width: 34rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.pie {
			margin-left: 0;
		}
	}
</style>
