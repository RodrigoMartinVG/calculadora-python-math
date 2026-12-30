<script lang="ts">
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { esCodigo } from '#lib/archivos.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import AbrirArchivo from './AbrirArchivo.svelte';
	import Copia from './Copia.svelte';
	import Dialogo from './Dialogo.svelte';
	import NuevoArchivo from './NuevoArchivo.svelte';

	/** Lo que hay guardado en el laboratorio, y cómo añadir más. */
	let { alBuscar }: { alBuscar: () => void } = $props();

	let creando = $state<'.py' | '.csv' | null>(null);
	let copiando = $state(false);

	const nombres = $derived(Object.keys(almacen.archivos));
	const grupos = $derived([
		{ titulo: 'Funciones', suyos: nombres.filter(esCodigo), nuevo: '.py' as const },
		{ titulo: 'Datos', suyos: nombres.filter((n) => !esCodigo(n)), nuevo: '.csv' as const }
	]);
	let enMac = $state(false);
	onMount(() => (enMac = /Mac|iPhone|iPad/.test(navigator.userAgent)));
</script>

<button type="button" class="buscar" aria-keyshortcuts="Control+K Meta+K" onclick={alBuscar}>
	Buscar <kbd>{enMac ? '⌘ K' : 'Ctrl K'}</kbd>
</button>

<nav aria-label="Tus cosas">
	<div class="grupo">
		<h2>Cuadernos</h2>
		<button
			type="button"
			class="nuevo"
			aria-label="Cuaderno nuevo"
			onclick={() => {
				almacen.crearCuaderno();
				mesa.abrirCuaderno();
			}}
		>
			Nuevo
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
					{nombre}
				</button>
			</li>
		{/each}
	</ul>
	{#each grupos as { titulo, suyos, nuevo } (titulo)}
		<div class="grupo">
			<h2>{titulo}</h2>
			<button
				type="button"
				class="nuevo"
				aria-label="Archivo de {titulo.toLowerCase()} nuevo"
				aria-expanded={creando === nuevo}
				onclick={() => (creando = creando === nuevo ? null : nuevo)}
			>
				Nuevo
			</button>
		</div>
		{#if creando === nuevo}
			<NuevoArchivo extension={nuevo} alCerrar={() => (creando = null)} />
		{/if}
		<ul>
			{#each suyos as nombre (nombre)}
				<li>
					<button
						type="button"
						class="archivo"
						aria-current={mesa.archivo === nombre ? 'page' : undefined}
						onclick={() => mesa.abrirArchivo(nombre)}
					>
						{nombre}
					</button>
				</li>
			{:else}
				{#if creando !== nuevo}
					<li class="nada">
						{nuevo === '.py' ? 'Las tuyas, para usarlas con import.' : 'Tablas y textos para leer.'}
					</li>
				{/if}
			{/each}
		</ul>
	{/each}
</nav>

<div class="pie">
	<AbrirArchivo>Abrir uno de tu equipo</AbrirArchivo>
	<button type="button" onclick={() => (copiando = true)}>Copia de todo</button>
</div>
{#if copiando}
	<Dialogo titulo="Copia de todo" alCerrar={() => (copiando = false)}>
		<Copia sinTitulo />
	</Dialogo>
{/if}

<style>
	.buscar {
		justify-content: space-between;
		width: 100%;
		padding: 0 0.75rem;
		font-weight: 400;
		color: var(--gris);
	}
	kbd {
		font: 0.75rem var(--mono);
	}
	.grupo {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		margin: 1.5rem 0 0.25rem;
	}
	h2 {
		margin: 0;
		font-size: 0.875rem;
		font-weight: 400;
		letter-spacing: 0;
		color: var(--gris);
	}
	.nuevo {
		min-height: 1.75rem;
		padding: 0;
		font-size: 0.875rem;
		font-weight: 400;
		border: 0;
		text-decoration: underline;
		text-decoration-color: var(--tenue);
		text-underline-offset: 0.2em;
	}
	ul {
		margin: 0 -0.6rem;
		padding: 0;
		list-style: none;
	}
	li button {
		display: block;
		width: 100%;
		min-height: 2.25rem;
		padding: 0 0.6rem;
		overflow: hidden;
		font-weight: 400;
		text-align: left;
		text-overflow: ellipsis;
		white-space: nowrap;
		border: 0;
	}
	li button:hover {
		background: var(--sutil);
	}
	li button[aria-current] {
		font-weight: 500;
		background: var(--tinte);
	}
	.archivo {
		font-family: var(--mono);
		font-size: 0.8125rem;
	}
	.nada {
		padding: 0 0.6rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.pie {
		display: grid;
		gap: 0.25rem;
		justify-items: start;
		margin-top: 2rem;
		padding-top: 0.75rem;
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	.pie :global(label),
	.pie button {
		display: flex;
		align-items: center;
		min-height: 2.25rem;
		padding: 0;
		font-weight: 400;
		border: 0;
	}
	.pie :global(label:hover),
	.pie button:hover {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}
	@media (pointer: coarse) {
		kbd {
			display: none;
		}
		li button,
		.nuevo,
		.pie :global(label),
		.pie button {
			min-height: 2.75rem;
		}
	}
</style>
