<script lang="ts">
	import Archive from '@lucide/svelte/icons/archive';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import PanelLeftClose from '@lucide/svelte/icons/panel-left-close';
	import Plus from '@lucide/svelte/icons/plus';
	import Search from '@lucide/svelte/icons/search';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { esCodigo } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import AbrirArchivo from './AbrirArchivo.svelte';
	import Copia from './Copia.svelte';
	import Dialogo from './Dialogo.svelte';
	import { iconoDe } from './iconos.ts';
	import NuevoArchivo from './NuevoArchivo.svelte';

	/** Lo que hay guardado en el laboratorio, y cómo añadir más. */
	let { alBuscar }: { alBuscar: () => void } = $props();

	let creando = $state<'.py' | '.csv' | null>(null);
	let copiando = $state(false);
	const Cuaderno = iconoDe(null);

	const nombres = $derived(Object.keys(almacen.archivos));
	const grupos = $derived([
		{ titulo: 'Funciones', suyos: nombres.filter(esCodigo), nuevo: '.py' as const },
		{ titulo: 'Datos', suyos: nombres.filter((n) => !esCodigo(n)), nuevo: '.csv' as const }
	]);
	let enMac = $state(false);
	onMount(() => (enMac = /Mac|iPhone|iPad/.test(navigator.userAgent)));
</script>

<div class="cabeza">
	<h2>Explorador</h2>
	<button
		type="button"
		class="icono"
		aria-label="Plegar el explorador"
		title="Plegar el explorador"
		onclick={() => mesa.plegarCosas()}
	>
		<PanelLeftClose />
	</button>
</div>
<div class="corre">
	<button type="button" class="buscar" aria-keyshortcuts="Control+K Meta+K" onclick={alBuscar}>
		<Search />Buscar <kbd class="etiqueta">{enMac ? '⌘ K' : 'Ctrl K'}</kbd>
	</button>

	<nav aria-label="Explorador">
		<div class="grupo">
			<h3>Cuadernos</h3>
			<button
				type="button"
				class="icono"
				aria-label="Cuaderno nuevo"
				title="Cuaderno nuevo"
				onclick={() => {
					almacen.crearCuaderno();
					mesa.abrirCuaderno();
				}}
			>
				<Plus />
			</button>
		</div>
		<ul>
			{#each almacen.cuadernos as { id, nombre } (id)}
				{const abierto = $derived(mesa.archivo === null && id === almacen.cuaderno.id)}
				<li>
					<button
						type="button"
						aria-current={abierto ? 'page' : undefined}
						onclick={() => mesa.abrirCuaderno(id)}
					>
						<Cuaderno /><span>{nombre}</span>
					</button>
				</li>
			{/each}
		</ul>
		{#each grupos as { titulo, suyos, nuevo } (titulo)}
			<div class="grupo">
				<h3>{titulo}</h3>
				<button
					type="button"
					class="icono"
					aria-label="Archivo de {titulo.toLowerCase()} nuevo"
					title="Archivo de {titulo.toLowerCase()} nuevo"
					aria-expanded={creando === nuevo}
					onclick={() => (creando = creando === nuevo ? null : nuevo)}
				>
					<Plus />
				</button>
			</div>
			{#if creando === nuevo}
				<NuevoArchivo extension={nuevo} alCerrar={() => (creando = null)} />
			{/if}
			<ul>
				{#each suyos as nombre (nombre)}
					{const Icono = iconoDe(nombre)}
					<li>
						<button
							type="button"
							class="archivo"
							aria-current={mesa.archivo === nombre ? 'page' : undefined}
							onclick={() => mesa.abrirArchivo(nombre)}
						>
							<Icono /><span>{nombre}</span>
						</button>
					</li>
				{:else}
					{#if creando !== nuevo}
						<li class="nada">
							{nuevo === '.py'
								? 'Las tuyas, para usarlas con import.'
								: 'Tablas y textos para leer.'}
						</li>
					{/if}
				{/each}
			</ul>
		{/each}
	</nav>
</div>

<div class="pie">
	<AbrirArchivo><FolderOpen />Abrir uno de tu equipo</AbrirArchivo>
	<button type="button" onclick={() => (copiando = true)}><Archive />Copia de todo</button>
</div>
{#if copiando}
	<Dialogo titulo="Copia de todo" alCerrar={() => (copiando = false)}>
		<Copia sinTitulo />
	</Dialogo>
{/if}

<style>
	.cabeza {
		display: flex;
		flex: none;
		align-items: center;
		justify-content: space-between;
		min-height: 3.25rem;
		padding: 0 0.75rem 0 1rem;
		border-bottom: 1px solid var(--linea);
	}
	h2 {
		margin: 0;
		font-size: 0.9375rem;
		letter-spacing: 0;
	}
	.corre {
		position: relative;
		flex: 1;
		min-height: 0;
		padding: 0.85rem 0.6rem 1.5rem;
		overflow: auto;
		overscroll-behavior: contain;
	}
	.buscar {
		justify-content: flex-start;
		width: 100%;
		min-height: 2.25rem;
		padding: 0 0.4rem 0 0.6rem;
		font-size: 0.875rem;
		font-weight: 400;
		color: var(--gris);
		background: var(--pieza);
	}
	kbd {
		margin-left: auto;
	}
	.grupo {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: 1rem 0 0.15rem;
		padding-left: 0.6rem;
	}
	h3 {
		margin: 0;
		font-size: 0.75rem;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--gris);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li button,
	.pie :global(label),
	.pie button {
		display: flex;
		gap: 0.6rem;
		align-items: center;
		justify-content: flex-start;
		width: 100%;
		min-height: 2.125rem;
		padding: 0 0.6rem;
		font-size: 0.875rem;
		font-weight: 400;
		border: 1px solid transparent;
		border-radius: 6px;
	}
	li span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.corre :global(li .lucide-icon),
	.pie :global(.lucide-icon) {
		color: var(--gris);
	}
	li button:hover,
	.pie :global(label:hover),
	.pie button:hover {
		background: var(--sutil);
		border-color: transparent;
	}
	li button[aria-current] {
		font-weight: 500;
		background: var(--tinte);
		border-color: color-mix(in srgb, var(--acento), transparent 65%);
	}
	.corre :global(li button[aria-current] .lucide-icon) {
		color: var(--acento);
	}
	.archivo {
		font-family: var(--mono);
		font-size: 0.8125rem;
	}
	.nada {
		padding: 0.2rem 0.6rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.corre :global(form) {
		padding: 0 0.6rem;
	}
	.pie {
		flex: none;
		padding: 0.6rem;
		border-top: 1px solid var(--linea);
	}
	@media (max-width: 62rem) {
		.cabeza {
			display: none;
		}
	}
	@media (pointer: coarse) {
		kbd {
			display: none;
		}
		.buscar,
		.grupo button,
		li button,
		.pie :global(label),
		.pie button {
			min-height: 2.75rem;
		}
		.grupo button {
			width: 2.75rem;
		}
	}
</style>
