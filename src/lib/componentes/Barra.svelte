<script lang="ts">
	import type { Component } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import {
		bajar,
		comoArchivo,
		completarNombre,
		comoPython,
		conArchivos,
		esCodigo,
		losQueUsa,
		malNombre
	} from '#lib/archivos.ts';
	import {
		crear,
		insertar,
		mesa,
		trasElCursor,
		type Panel,
		type Que
	} from '#lib/laboratorio.svelte.ts';
	import { TROZOS } from '#lib/crear/hacer.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { apagar, enCurso } from '#lib/python/cuaderno.svelte.ts';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import Code from '@lucide/svelte/icons/code';
	import Copy from '@lucide/svelte/icons/copy';
	import Download from '@lucide/svelte/icons/download';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import List from '@lucide/svelte/icons/list';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Play from '@lucide/svelte/icons/play';
	import Plus from '@lucide/svelte/icons/plus';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import Square from '@lucide/svelte/icons/square';
	import SquareFunction from '@lucide/svelte/icons/square-function';
	import StickyNote from '@lucide/svelte/icons/sticky-note';
	import Trash from '@lucide/svelte/icons/trash-2';
	import X from '@lucide/svelte/icons/x';
	import { iconoDe } from './iconos.ts';
	import Menu from './Menu.svelte';
	import Paneles from './Paneles.svelte';

	/** La cabecera del centro: lo que está abierto y lo que se puede hacer con ello. */
	interface Props {
		funciones: { nombre: string; codigo: string }[];
		/** El archivo abierto, o null si es el cuaderno. */
		archivo: string | null;
		paneles: { id: Panel; texto: string }[];
		panel: Panel | null;
	}
	let { funciones, archivo, paneles, panel }: Props = $props();

	const cuaderno = $derived(enCurso());
	const nombre = $derived(archivo ?? almacen.cuaderno.nombre);
	const que = $derived(archivo === null ? 'el cuaderno' : 'el archivo');
	const Icono = $derived(iconoDe(archivo));
	const hayCodigo = $derived(almacen.abierto && almacen.bloques.some(({ nota }) => !nota));

	let renombrando = $state(false);
	let escrito = $state('');
	let fallo = $state('');
	// Al abrir otra cosa, lo que se estaba escribiendo era de la anterior.
	$effect(() => {
		if (nombre) ((renombrando = false), (fallo = ''));
	});

	function renombrar(evento: SubmitEvent) {
		evento.preventDefault();
		fallo = '';
		if (archivo === null) {
			const nuevo = escrito.trim();
			const usado = almacen.cuadernos.some((c) => c !== almacen.cuaderno && c.nombre === nuevo);
			if (!nuevo) fallo = 'Escribe un nombre.';
			else if (usado) fallo = `Ya hay un cuaderno que se llama ${nuevo}.`;
			else almacen.renombrarCuaderno(nuevo);
		} else {
			const nuevo = completarNombre(escrito);
			if (nuevo !== archivo) {
				fallo = malNombre(nuevo, almacen.archivos);
				if (fallo) return;
				cuaderno.olvidar(archivo);
				almacen.renombrarArchivo(archivo, nuevo);
				mesa.archivo = nuevo;
			}
		}
		if (!fallo) renombrando = false;
	}

	async function bajarEste() {
		if (archivo !== null) return bajar(archivo, almacen.archivos[archivo] ?? '');
		fallo = '';
		const { bloques } = almacen;
		const base = comoArchivo(nombre);
		const codigo = bloques.map(({ codigo, nota }) => (nota ? '' : codigo)).join('\n');
		const usados = losQueUsa(codigo, almacen.archivos);
		if (!Object.keys(usados).length)
			return bajar(`${base}.py`, comoPython(nombre, bloques, funciones), 'text/x-python');
		try {
			const texto = conArchivos(nombre, bloques);
			const zip = await cuaderno.python.pedir('empaquetar', texto, usados);
			bajar(
				`${base}.zip`,
				Uint8Array.from(atob(zip), (c) => c.charCodeAt(0)),
				'application/zip'
			);
		} catch (error) {
			fallo = mensajeDe(error);
		}
	}

	function borrar() {
		const texto = `Se borró ${nombre}.`;
		if (archivo === null) {
			apagar(almacen.cuaderno.id);
			const devolver = almacen.quitarCuaderno();
			mesa.borrado = { texto, devolver };
			return;
		}
		// Al borrarlo, `archivo` deja de ser su nombre.
		const suyo = archivo;
		const contenido = almacen.archivos[suyo] ?? '';
		almacen.guardarArchivo(suyo, null);
		cuaderno.olvidar(suyo);
		mesa.archivo = null;
		mesa.borrado = {
			texto,
			devolver() {
				almacen.guardarArchivo(suyo, contenido);
				mesa.abrirArchivo(suyo);
			}
		};
	}

	const opciones = $derived([
		{
			texto: 'Cambiar el nombre',
			Icono: Pencil,
			hacer: () => ((escrito = nombre), (fallo = ''), (renombrando = true))
		},
		{
			texto: 'Duplicar',
			Icono: Copy,
			hacer: () => almacen.duplicarCuaderno(),
			si: archivo === null
		},
		{ texto: 'Bajar', Icono: Download, hacer: bajarEste },
		{ texto: 'Borrar', Icono: Trash, hacer: borrar, corte: true }
	]);
	const CREAR = [
		{ texto: 'Código', Icono: Code, hacer: () => insertar('', trasElCursor()) },
		{ texto: 'Nota', Icono: StickyNote, hacer: () => insertar('', trasElCursor(), true) },
		...(
			[
				['Matriz', Grid, 'matriz', '[[2, 1], [1, 3]]'],
				['Función', SquareFunction, 'funcion', 'def f(x)'],
				['Lista', List, 'lista', '[3, 8, 1]'],
				['Gráfica', ChartSpline, 'grafica', 'plt.plot(…)']
			] satisfies [string, Component, Que, string][]
		).map(([texto, Icono, que, detalle], i) => ({
			texto,
			Icono,
			detalle,
			corte: i === 0,
			hacer: () => crear(que)
		})),
		...TROZOS.map(({ texto, detalle, codigo }, i) => ({
			texto,
			detalle,
			corte: i === 0,
			hacer: () => insertar(codigo, trasElCursor())
		}))
	];
</script>

<div class="barra">
	{#if !mesa.cosas}
		<button
			type="button"
			class="icono abrir"
			aria-label="Abrir el explorador"
			title="Abrir el explorador"
			onclick={() => mesa.plegarCosas()}
		>
			<PanelLeftOpen />
		</button>
	{/if}
	<div class={{ abierto: true, renombrando }}>
		{#if renombrando}
			<form onsubmit={renombrar}>
				<input
					aria-label="Nombre nuevo"
					bind:value={escrito}
					spellcheck="false"
					autocapitalize="off"
					autocomplete="off"
					onkeydown={({ key }) => key === 'Escape' && (renombrando = false)}
					{@attach (caja) => caja.select()}
				/>
				<button type="submit">Cambiar</button>
				<button
					type="button"
					class="icono"
					aria-label="Cancelar"
					title="Cancelar"
					onclick={() => (renombrando = false)}
				>
					<X />
				</button>
			</form>
		{:else}
			<Icono />
			<h1 class={{ archivo: archivo !== null }}>{nombre}</h1>
			<Menu etiqueta="Opciones para {que} {nombre}" acciones={opciones} />
		{/if}
	</div>
	<div class="mandos">
		{#if archivo === null}
			<button
				type="button"
				class={{ principal: !mesa.creando }}
				title="Empieza de cero y ejecuta los bloques en orden"
				disabled={!hayCodigo || cuaderno.python.estado === 'fallo'}
				onclick={() => cuaderno.ejecutarTodo($state.snapshot(almacen.bloques))}
			>
				<Play class="lleno" />Ejecutar todo
			</button>
		{:else if esCodigo(archivo)}
			<button
				type="button"
				class="principal"
				disabled={cuaderno.ocupado}
				onclick={() => cuaderno.ejecutarArchivo(archivo)}
			>
				<Play class="lleno" />Ejecutar
			</button>
		{/if}
		<button
			type="button"
			class="corto"
			title="Para lo que se está ejecutando, y vacía la memoria"
			disabled={!cuaderno.ocupado}
			onclick={() => cuaderno.reiniciar()}
		>
			<Square class="lleno" /><span>Detener</span>
		</button>
		<button
			type="button"
			class="corto"
			title="Vacía la memoria. Los bloques no se pierden"
			disabled={cuaderno.ocupado}
			onclick={() => cuaderno.reiniciar()}
		>
			<RotateCw /><span>Reiniciar</span>
		</button>
		{#if archivo === null}<Menu texto="Crear" Icono={Plus} acciones={CREAR} clase="" />{/if}
	</div>
	{#if !panel}<div class="lados"><Paneles {paneles} {panel} plegado /></div>{/if}
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}
</div>

<style>
	.barra {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: center;
		min-height: 3.25rem;
		padding: 0.35rem 1.25rem;
		border-bottom: 1px solid var(--linea);
	}
	.barra :global(button:not([role='menuitem'], .icono)) {
		gap: 0.45rem;
		min-height: 2.125rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	.mandos > :global(button:not(.principal)) {
		background: var(--pieza);
	}
	.abrir {
		margin: 0 -0.5rem 0 -0.5rem;
	}
	.abierto,
	form,
	.mandos {
		display: flex;
		gap: 0.4rem;
		align-items: center;
	}
	.abierto {
		flex: 1;
		min-width: 8rem;
		color: var(--gris);
	}
	/* Lo que necesita el formulario: si no cabe, los botones bajan de línea. */
	.renombrando {
		flex-basis: 17rem;
	}
	form {
		flex: 1;
		min-width: 0;
	}
	h1 {
		overflow: hidden;
		font-size: 1rem;
		letter-spacing: 0;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: var(--texto);
	}
	h1.archivo {
		font-family: var(--mono);
		font-size: 0.9375rem;
	}
	form input {
		flex: 1;
		min-width: 0;
		max-width: 16rem;
		min-height: 2.125rem;
		font-family: var(--letra);
	}
	.aviso {
		width: 100%;
		margin: 0 0 0.35rem;
	}
	/* Sin sitio, se quedan en su icono. */
	@container centro (max-width: 41rem) {
		.barra .mandos .corto {
			width: 2.125rem;
			padding: 0;
		}
		.corto span {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	@media (max-width: 62rem) {
		.barra {
			padding: 0.35rem 1rem;
		}
		/* Las zonas se cambian con los botones de abajo. */
		.abrir,
		.lados {
			display: none;
		}
		.barra :global(button:not([role='menuitem'])) {
			min-width: 2.75rem;
			min-height: 2.75rem;
		}
	}
	@media (max-width: 34rem) {
		.abierto {
			flex-basis: 100%;
		}
		.mandos {
			width: 100%;
			white-space: nowrap;
		}
	}
	@media (max-width: 24rem) {
		.mandos {
			flex-wrap: wrap;
			gap: 0.25rem;
		}
		.mandos > :global(button:not(.corto)) {
			padding: 0 0.6rem;
		}
	}
</style>
