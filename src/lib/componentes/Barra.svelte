<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { esCodigo } from '#lib/archivos.ts';
	import { mesa, type Panel } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Check from '@lucide/svelte/icons/check';
	import Eraser from '@lucide/svelte/icons/eraser';
	import Footprints from '@lucide/svelte/icons/footprints';
	import PanelLeftOpen from '@lucide/svelte/icons/panel-left-open';
	import Play from '@lucide/svelte/icons/play';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import Square from '@lucide/svelte/icons/square';
	import X from '@lucide/svelte/icons/x';
	import { iconoDe } from './iconos.ts';
	import Opciones from './Opciones.svelte';
	import Paneles from './Paneles.svelte';
	import Renombrar from './Renombrar.svelte';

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
	const documento = $derived(archivo ?? almacen.cuaderno.id);
	const nombre = $derived(archivo ?? almacen.cuaderno.nombre);
	const Icono = $derived(iconoDe(archivo));
	const hayCodigo = $derived(almacen.abierto && almacen.bloques.some(({ nota }) => !nota));
	const hayResultados = $derived(almacen.bloques.some(({ id }) => cuaderno.terminado(id)));

	let renombrando = $state(false);
	// Al abrir otra cosa, lo que se estaba escribiendo era de la anterior.
	$effect(() => {
		if (documento) renombrando = false;
	});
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
	<div class="abierto">
		<Icono />
		{#if renombrando}
			<Renombrar {documento} {nombre} alCerrar={() => (renombrando = false)} />
		{:else}
			<!-- Con el teclado o con el dedo, el nombre se cambia desde «•••». -->
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<h1
				class={{ archivo: archivo !== null }}
				title="Doble clic para cambiar el nombre"
				ondblclick={() => (renombrando = true)}
			>
				{nombre}
			</h1>
			<Opciones {documento} {nombre} {funciones} alRenombrar={() => (renombrando = true)} />
			{#if almacen.abierto}
				<span
					class={['guardado', { mal: !almacen.guardado }]}
					title={almacen.guardado
						? 'Se guarda solo, en este navegador'
						: 'El navegador no deja guardar. Baja una copia antes de cerrar'}
				>
					{#if almacen.guardado}<Check /><span>Guardado</span>{:else}<X />Sin guardar{/if}
				</span>
			{/if}
		{/if}
	</div>
	<div class={['mandos', { sobran: mesa.siguiendo }]}>
		{#if archivo === null}
			<button
				type="button"
				class={{ principal: !mesa.creando && !mesa.siguiendo }}
				title="Empieza de cero y ejecuta los bloques en orden"
				disabled={!hayCodigo || cuaderno.python.estado === 'fallo'}
				onclick={() => {
					mesa.siguiendo = null;
					cuaderno.ejecutarTodo($state.snapshot(almacen.bloques));
				}}
			>
				<Play class="lleno" />Ejecutar todo
			</button>
		{:else if esCodigo(archivo)}
			<button
				type="button"
				class={{ principal: !mesa.siguiendo }}
				disabled={cuaderno.ocupado}
				onclick={() => {
					mesa.siguiendo = null;
					cuaderno.ejecutarArchivo(archivo);
				}}
			>
				<Play class="lleno" />Ejecutar
			</button>
			<button
				type="button"
				class="corto"
				title="Avanza línea a línea y mira cómo cambia cada variable"
				disabled={!!mesa.siguiendo || !almacen.archivos[archivo]?.trim()}
				onclick={() => (mesa.siguiendo = { que: 'archivo', archivo })}
			>
				<Footprints /><span>Ver paso a paso</span>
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
		{#if archivo === null}
			<button
				type="button"
				class="corto"
				aria-label="Limpiar los resultados"
				title="Quita lo que hay debajo de los bloques. La memoria no se toca"
				disabled={!hayResultados}
				onclick={() => cuaderno.limpiar(almacen.bloques)}
			>
				<Eraser /><span>Limpiar</span>
			</button>
		{/if}
	</div>
	{#if !panel}<div class="lados"><Paneles {paneles} {panel} plegado /></div>{/if}
</div>

<style>
	@media print {
		.barra > :not(.abierto),
		.barra .guardado,
		.barra .abierto :global(button) {
			display: none;
		}
	}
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
	.guardado {
		display: flex;
		gap: 0.3rem;
		align-items: center;
		font-size: 0.8125rem;
		white-space: nowrap;
	}
	.guardado :global(.lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
		color: var(--bien);
	}
	.guardado.mal,
	.guardado.mal :global(.lucide-icon) {
		color: var(--mal);
	}
	/* Sin sitio, se quedan en su icono. Lo primero, para que el nombre del cuaderno se lea. */
	@container centro (max-width: 50rem) {
		.guardado span {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	@container centro (max-width: 41rem) {
		.barra .mandos .corto {
			width: 2.125rem;
			padding: 0;
		}
		.corto span {
			position: absolute;
			clip-path: inset(50%);
		}
		.guardado:not(.mal) {
			display: none;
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
		/* Paso a paso no se usan, y hace falta el sitio para ver a la vez el código y los valores. */
		.sobran {
			display: none;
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
