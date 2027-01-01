<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowDownToLine from '@lucide/svelte/icons/arrow-down-to-line';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import Code from '@lucide/svelte/icons/code';
	import CopyPlus from '@lucide/svelte/icons/copy-plus';
	import Eraser from '@lucide/svelte/icons/eraser';
	import Footprints from '@lucide/svelte/icons/footprints';
	import FileInput from '@lucide/svelte/icons/file-input';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Plus from '@lucide/svelte/icons/plus';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import Trash from '@lucide/svelte/icons/trash-2';
	import { tick } from 'svelte';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import CrearAzar from '#lib/crear/CrearAzar.svelte';
	import CrearComparacion from '#lib/crear/CrearComparacion.svelte';
	import CrearFuncion from '#lib/crear/CrearFuncion.svelte';
	import CrearGrafica from '#lib/crear/CrearGrafica.svelte';
	import CrearLista from '#lib/crear/CrearLista.svelte';
	import CrearMatriz from '#lib/crear/CrearMatriz.svelte';
	import CrearPolinomio from '#lib/crear/CrearPolinomio.svelte';
	import CrearRed from '#lib/crear/CrearRed.svelte';
	import CrearSistema from '#lib/crear/CrearSistema.svelte';
	import CrearTabla from '#lib/crear/CrearTabla.svelte';
	import { hallar } from '#lib/crear/leer.ts';
	import { editar, insertar, mesa, trasElCursor } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { enMac } from '#lib/texto.ts';
	import Algoritmos from './Algoritmos.svelte';
	import BloqueCodigo from './BloqueCodigo.svelte';
	import Empezar from './Empezar.svelte';
	import Menu from './Menu.svelte';
	import MenuCrear from './MenuCrear.svelte';
	import Nota from './Nota.svelte';
	import PasoAPaso from './PasoAPaso.svelte';

	/** Los bloques del cuaderno abierto. */
	interface Props {
		paseo: Omit<Trozo, 'id'>[];
		/** Los algoritmos que ya vienen cargados. */
		etapas: { titulo: string; algoritmos: string[] }[];
		/** Los mismos, con la ficha de cada uno. */
		funciones: { nombre: string; id: string }[];
	}
	let { paseo, etapas, funciones }: Props = $props();

	const cuaderno = $derived(enCurso());
	const bloques = $derived(almacen.bloques);
	/** Los bloques que están pasando sus funciones a un archivo. */
	let pasando = $state<Record<number, boolean>>({});
	/** Donde cae lo que se añade: debajo del bloque en el que se está. */
	const aqui = $derived(trasElCursor());

	/** Solo hay algo que pasar a un archivo si el bloque define una función o una clase. */
	const define = ({ codigo, nota }: Trozo) => !nota && /^(async def|def|class|@)/m.test(codigo);

	function borrar(bloque: Trozo, lugar: number) {
		const { codigo, nota } = bloque;
		almacen.quitar(bloque.id);
		cuaderno.olvidar(bloque.id);
		mesa.aviso = {
			texto: nota ? 'Nota borrada.' : 'Bloque borrado.',
			devolver: () => insertar(codigo, lugar, nota)
		};
	}
	/** Lo cambia de sitio sin moverlo de la pantalla: así se puede pulsar otra vez. */
	async function mover(bloque: Trozo, lugar: number, pasos: number) {
		const seccion = document.getElementById(`bloque-${bloque.id}`);
		const alto = () => seccion?.getBoundingClientRect().top ?? 0;
		const antes = alto();
		almacen.mover(lugar, pasos);
		await tick();
		seccion?.closest('.corre')?.scrollBy(0, alto() - antes);
	}
	const duplicar = (bloque: Trozo, lugar: number) =>
		insertar(bloque.codigo, lugar + 1, bloque.nota);

	/** Todo lo que se puede hacer con un bloque. Cuatro están también a la vista, para el ratón. */
	const acciones = (bloque: Trozo, lugar: number) => [
		...(bloque.nota ? [] : hallar(bloque.codigo)).map((hallado) => ({
			texto: `Editar ${hallado.nombre} en su formulario`,
			Icono: Pencil,
			hacer: () => editar(bloque.id, hallado)
		})),
		{
			texto: 'Ejecutar hasta aquí',
			Icono: ArrowDownToLine,
			hacer: () => void cuaderno.ejecutarTodo($state.snapshot(bloques.slice(0, lugar + 1))),
			si: !bloque.nota
		},
		{
			texto: 'Limpiar su resultado',
			Icono: Eraser,
			hacer: () => cuaderno.limpiar([bloque]),
			si: cuaderno.terminado(bloque.id)
		},
		{
			texto: 'Pasar a un archivo',
			Icono: FileInput,
			hacer: () => (pasando[bloque.id] = true),
			si: define(bloque)
		},
		{
			texto: 'Añadir código debajo',
			Icono: Code,
			hacer: () => insertar('', lugar + 1),
			corte: !bloque.nota
		},
		{
			texto: 'Añadir una nota debajo',
			Icono: StickyNote,
			hacer: () => insertar('', lugar + 1, true)
		},
		{
			texto: 'Subir',
			Icono: ArrowUp,
			hacer: () => void mover(bloque, lugar, -1),
			si: lugar > 0,
			corte: true
		},
		{
			texto: 'Bajar',
			Icono: ArrowDown,
			hacer: () => void mover(bloque, lugar, 1),
			si: lugar < bloques.length - 1,
			corte: lugar === 0
		},
		{
			texto: 'Duplicar',
			Icono: CopyPlus,
			hacer: () => duplicar(bloque, lugar),
			corte: bloques.length === 1
		},
		{ texto: 'Borrar', Icono: Trash, hacer: () => borrar(bloque, lugar), corte: true }
	];

	/** Lo que se añade se ve, aunque quede fuera de la pantalla. */
	const alaVista = (id: number) => (seccion: HTMLElement) => {
		if (mesa.enfocar === id) seccion.scrollIntoView({ block: 'nearest' });
	};
	/** El bloque en el que se está es el último en el que se hizo algo, con el ratón o el teclado. */
	const estar = (id: number) => (seccion: HTMLElement) => {
		const apuntar = () => (mesa.aqui = id);
		seccion.addEventListener('focusin', apuntar);
		seccion.addEventListener('click', apuntar);
		return () => {
			seccion.removeEventListener('focusin', apuntar);
			seccion.removeEventListener('click', apuntar);
		};
	};
	const CREADORES = {
		matriz: CrearMatriz,
		funcion: CrearFuncion,
		lista: CrearLista,
		grafica: CrearGrafica,
		tabla: CrearTabla,
		red: CrearRed,
		azar: CrearAzar,
		polinomio: CrearPolinomio,
		sistema: CrearSistema,
		comparacion: CrearComparacion
	};
	/** Una función de la memoria se ve entre dos bloques. Un bloque, en su sitio. */
	const deMemoria = $derived(mesa.siguiendo?.que === 'memoria' ? mesa.siguiendo : null);
	const seSigue = (id: number) => mesa.siguiendo?.que === 'bloque' && mesa.siguiendo.bloque === id;
	/** Si ya hay pasos que ver. Hasta entonces, el bloque sigue debajo. */
	let grabado = $state(false);
	function cerrarPasos(bloque?: number) {
		mesa.siguiendo = null;
		if (bloque !== undefined) mesa.enfocar = bloque;
	}
	/** Dónde está abierto un formulario, o una función que se ve paso a paso. */
	const puesto = $derived(mesa.creando?.lugar ?? deMemoria?.lugar);
	const donde = (lugar: number) => {
		if (lugar === bloques.length) return 'al final';
		if (!lugar) return 'al principio';
		return `debajo ${bloques[lugar - 1]?.nota ? 'de la nota' : 'del bloque'} ${lugar}`;
	};
</script>

{#snippet abierto()}
	{#key mesa.creando ?? deMemoria}
		{#if mesa.creando}
			{const Formulario = CREADORES[mesa.creando.que]}
			<div class="creador" {@attach (caja) => caja.scrollIntoView({ block: 'nearest' })}>
				<Formulario />
			</div>
		{:else if deMemoria}
			<div class="creador" {@attach (caja) => caja.scrollIntoView({ block: 'nearest' })}>
				<PasoAPaso
					que={deMemoria}
					titulo={deMemoria.nombre}
					{funciones}
					alCerrar={() => cerrarPasos()}
				/>
			</div>
		{/if}
	{/key}
{/snippet}

{#snippet entre(lugar: number)}
	<!-- Se ve donde se está y al final. En los demás huecos sale con el ratón, y el teclado los salta. -->
	{const fijo = $derived(lugar === aqui || lugar === bloques.length)}
	{const tabindex = $derived(fijo ? undefined : -1)}
	<div class={['entre', { fijo }]}>
		<button
			type="button"
			{tabindex}
			aria-label="Añadir código {donde(lugar)}"
			onclick={() => insertar('', lugar)}
		>
			<Plus />Código
		</button>
		<button
			type="button"
			{tabindex}
			aria-label="Añadir una nota {donde(lugar)}"
			onclick={() => insertar('', lugar, true)}
		>
			<Plus />Nota
		</button>
		<MenuCrear {lugar} {tabindex} etiqueta="Crear algo {donde(lugar)}" />
	</div>
{/snippet}

{#if cuaderno.borrado}
	<p class="borrado" role="status">
		La memoria se vació. Lo que ves debajo es de antes, y «Ejecutar todo» lo recupera.
	</p>
{/if}

{#if !bloques.length && puesto === undefined}
	<Empezar {paseo} />
{:else}
	<Algoritmos {etapas} />
	{#each bloques as bloque, i (bloque.id)}
		{#if puesto === i}{@render abierto()}{:else}{@render entre(i)}{/if}
		<section
			id="bloque-{bloque.id}"
			aria-label="{bloque.nota ? 'Nota' : 'Bloque'} {i + 1}"
			{@attach alaVista(bloque.id)}
			{@attach estar(bloque.id)}
		>
			{#if bloque.nota}
				<Nota {bloque} lugar={i + 1} />
			{:else}
				{#if seSigue(bloque.id)}
					<div class="seguido" {@attach (caja) => caja.scrollIntoView({ block: 'nearest' })}>
						<PasoAPaso
							que={mesa.siguiendo!}
							codigo={bloque.codigo}
							titulo="El bloque {i + 1}"
							{funciones}
							bind:grabado
							alCerrar={() => cerrarPasos(bloque.id)}
						/>
					</div>
				{/if}
				<!-- Montado también mientras se sigue: así no se pierde el deshacer. -->
				<div class="suyo" hidden={grabado && seSigue(bloque.id)}>
					<BloqueCodigo
						{bloque}
						lugar={i + 1}
						pasando={!!pasando[bloque.id]}
						alCerrar={() => (pasando[bloque.id] = false)}
					/>
				</div>
			{/if}
			<div class="mandos" hidden={seSigue(bloque.id)}>
				<!-- Un atajo para el ratón. Con el teclado o el dedo, lo mismo está en «•••». -->
				<div class="atajos" aria-hidden="true">
					<button
						type="button"
						class="icono"
						tabindex="-1"
						title="Subir"
						disabled={i === 0}
						onclick={() => mover(bloque, i, -1)}
					>
						<ArrowUp />
					</button>
					<button
						type="button"
						class="icono"
						tabindex="-1"
						title="Bajar"
						disabled={i === bloques.length - 1}
						onclick={() => mover(bloque, i, 1)}
					>
						<ArrowDown />
					</button>
					<button
						type="button"
						class="icono"
						tabindex="-1"
						title="Duplicar"
						onclick={() => duplicar(bloque, i)}
					>
						<CopyPlus />
					</button>
					<button
						type="button"
						class="icono"
						tabindex="-1"
						title="Borrar"
						onclick={() => borrar(bloque, i)}
					>
						<Trash />
					</button>
				</div>
				<Menu
					etiqueta="Más acciones {bloque.nota ? 'de la nota' : 'del bloque'} {i + 1}"
					acciones={acciones(bloque, i)}
				/>
			</div>
		</section>
	{/each}
	{#if puesto !== undefined && puesto >= bloques.length}
		{@render abierto()}
	{:else}
		{@render entre(bloques.length)}
	{/if}
	<p class="teclas">
		<kbd class="etiqueta">Mayús ↵</kbd> ejecuta y sigue
		<kbd class="etiqueta">{enMac() ? '⌘' : 'Ctrl'} ↵</kbd> ejecuta sin moverse
		<Footprints /> lo enseña paso a paso
	</p>
{/if}

<style>
	section {
		--lado-bloque: 4.5rem;
		position: relative;
		display: grid;
		grid-template-columns: var(--lado-bloque) minmax(0, 1fr);
		align-items: start;
		scroll-margin: 1.75rem;
	}
	.suyo:not([hidden]) {
		display: contents;
	}
	.seguido {
		grid-column: 1 / -1;
		min-width: 0;
		scroll-margin: 1.5rem;
	}
	.seguido:has(+ .suyo:not([hidden])) {
		margin-bottom: 0.75rem;
	}
	.mandos[hidden] {
		display: none;
	}
	.creador {
		margin: 1rem 0;
		scroll-margin: 1.5rem;
	}
	.borrado {
		margin: 0 0 1rem;
	}
	/* Encima del borde del bloque, para no tapar el código. */
	.mandos {
		position: absolute;
		z-index: 1;
		top: -1.2rem;
		right: 0.5rem;
		display: flex;
		padding: 0.1rem;
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 7px;
		opacity: 0;
	}
	section:is(:hover, :focus-within) > .mandos,
	.mandos:has(:global(:popover-open)) {
		opacity: 1;
	}
	.atajos {
		display: flex;
	}
	.mandos :global(button.icono) {
		width: 1.75rem;
		min-height: 1.5rem;
	}
	.mandos :global(button.icono .lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
	}
	/* El borde de abajo de un bloque. Mide siempre lo mismo: al aparecer no mueve nada. */
	.entre {
		display: flex;
		gap: 0.35rem;
		align-items: center;
		height: 2rem;
		padding-left: 4.5rem;
		opacity: 0;
	}
	.entre:hover,
	.entre.fijo,
	.entre:has(:global(:popover-open)),
	section:hover + .entre {
		opacity: 1;
	}
	.entre::after {
		flex: 1;
		height: 1px;
		background: var(--linea);
		content: '';
	}
	.entre > :global(button) {
		gap: 0.25rem;
		min-height: 1.5rem;
		padding: 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 400;
		color: var(--gris);
		background: var(--pieza);
	}
	.entre > :global(button:hover) {
		color: var(--texto);
	}
	.entre > :global(button > .lucide-icon) {
		width: 0.75rem;
		height: 0.75rem;
	}
	.teclas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 0.4rem;
		align-items: center;
		margin: 0.75rem 0 0 4.5rem;
		font-size: 0.75rem;
		color: var(--gris);
	}
	.teclas :is(kbd + kbd, :global(.lucide-icon)) {
		margin-left: 0.75rem;
	}
	.teclas :global(.lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
	}
	/* Con el dedo no hay nada que señalar: queda «•••», dentro del bloque. */
	@media (hover: none) {
		.atajos,
		.teclas {
			display: none;
		}
		.mandos {
			top: 0.3rem;
			right: 0.3rem;
			padding: 0;
			background: none;
			border: 0;
			opacity: 1;
		}
		.mandos :global(button.icono) {
			width: 2.25rem;
			min-height: 2.25rem;
		}
		section :global(:is(.cm-content, .cuerpo)) {
			padding-right: 2.75rem;
		}
		.entre {
			height: 2.5rem;
		}
		.entre:not(.fijo) {
			visibility: hidden;
		}
		.entre > :global(button) {
			min-height: 2rem;
			padding: 0 0.75rem;
			font-size: 0.875rem;
		}
	}
	/* En un teléfono el código necesita todo el ancho: lo de los lados va encima. */
	@media (max-width: 34rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.entre {
			padding-left: 0;
		}
		.teclas {
			margin-left: 0;
		}
	}
	@media (max-width: 34rem) and (hover: none) {
		.mandos {
			top: 0;
			right: 0;
		}
		.mandos :global(button.icono) {
			width: 2.75rem;
			min-height: 2.75rem;
		}
		section :global(:is(.cm-content, .cuerpo)) {
			padding-right: 0;
		}
	}
</style>
