<script lang="ts">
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
	import Menu from './Menu.svelte';

	/** Lo que está abierto y lo que se puede hacer con ello. No se mueve al desplazar el cuaderno. */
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
			hacer: () => ((escrito = nombre), (fallo = ''), (renombrando = true))
		},
		{ texto: 'Duplicar', hacer: () => almacen.duplicarCuaderno(), si: archivo === null },
		{ texto: 'Bajar', hacer: bajarEste },
		{ texto: 'Borrar', hacer: borrar }
	]);
	const CREAR = [
		{ texto: 'Código', hacer: () => insertar('', trasElCursor()) },
		{ texto: 'Nota', hacer: () => insertar('', trasElCursor(), true) },
		...(
			[
				['Matriz', 'matriz', '[[2, 1], [1, 3]]'],
				['Función', 'funcion', 'def f(x)'],
				['Lista', 'lista', '[3, 8, 1]'],
				['Gráfica', 'grafica', 'plt.plot(…)']
			] satisfies [string, Que, string][]
		).map(([texto, que, detalle], i) => ({
			texto,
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
	<button
		type="button"
		class="discreto plegar"
		aria-expanded={mesa.cosas}
		onclick={() => mesa.plegarCosas()}
	>
		Tus cosas
	</button>
	<div class="abierto">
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
				<button type="submit" class="principal">Cambiar</button>
				<button type="button" class="discreto" onclick={() => (renombrando = false)}>
					Cancelar
				</button>
			</form>
		{:else}
			<h1 class={{ archivo: archivo !== null }}>{nombre}</h1>
			<Menu texto="Opciones" etiqueta="Opciones para {que} {nombre}" acciones={opciones} />
		{/if}
	</div>
	<div class="mandos">
		{#if archivo === null}
			<Menu texto="Crear" acciones={CREAR} clase="principal" />
			<button
				type="button"
				title="Empieza de cero y ejecuta los bloques en orden"
				disabled={!almacen.abierto || cuaderno.python.estado === 'fallo'}
				onclick={() => cuaderno.ejecutarTodo($state.snapshot(almacen.bloques))}
			>
				Ejecutar todo
			</button>
		{:else if esCodigo(archivo)}
			<button
				type="button"
				class="principal"
				disabled={cuaderno.ocupado}
				onclick={() => cuaderno.ejecutarArchivo(archivo)}
			>
				Ejecutar
			</button>
		{/if}
		<button
			type="button"
			class="detener"
			disabled={!cuaderno.ocupado}
			onclick={() => cuaderno.reiniciar()}
		>
			Detener
		</button>
		<button
			type="button"
			class="reiniciar"
			title="Vacía la memoria. Los bloques no se pierden"
			disabled={cuaderno.ocupado}
			onclick={() => cuaderno.reiniciar()}
		>
			Reiniciar
		</button>
	</div>
	<nav aria-label="Consultar">
		{#each paneles as { id, texto } (id)}
			<button
				type="button"
				class="discreto"
				aria-pressed={panel === id}
				onclick={() => mesa.ver(panel === id ? null : id)}
			>
				{texto}
			</button>
		{/each}
		{#if panel}
			<button type="button" class="discreto ocultar" onclick={() => mesa.ver(null)}>Ocultar</button>
		{/if}
	</nav>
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
	.barra :global(button:not([role='menuitem'])) {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	.barra :global(button.discreto) {
		padding: 0 0.4rem;
	}
	.plegar {
		margin-left: -0.4rem;
	}
	.plegar[aria-expanded='true'],
	nav button[aria-pressed='true'] {
		color: var(--texto);
		text-decoration: underline;
		text-decoration-thickness: 2px;
		text-underline-offset: 0.45em;
	}
	.abierto,
	form,
	.mandos,
	nav {
		display: flex;
		gap: 0.35rem;
		align-items: center;
	}
	.abierto {
		flex: 1;
		min-width: 8rem;
	}
	h1 {
		overflow: hidden;
		font-size: 1rem;
		letter-spacing: 0;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	h1.archivo {
		font-family: var(--mono);
		font-size: 0.9375rem;
	}
	form input {
		width: 13rem;
		min-height: 2.25rem;
		font-family: var(--letra);
	}
	nav {
		margin-left: 0.5rem;
	}
	.aviso {
		width: 100%;
		margin: 0 0 0.35rem;
	}
	@media (max-width: 62rem) {
		.barra {
			padding: 0.25rem 1rem;
		}
		/* Las zonas se cambian con los botones de abajo. */
		.plegar,
		nav {
			display: none;
		}
		.barra :global(button:not([role='menuitem'])) {
			min-height: 2.75rem;
		}
	}
	/* Solo cabe uno: el que sirve en ese momento. */
	@media (max-width: 34rem) {
		.abierto {
			flex-basis: 100%;
		}
		.mandos {
			width: 100%;
		}
		.mandos button:is(.detener, .reiniciar):disabled {
			display: none;
		}
	}
</style>
