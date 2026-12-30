<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import type { Receta } from '#lib/server/ayuda.ts';
	import { encaja } from '#lib/texto.ts';
	import Dialogo from './Dialogo.svelte';

	/** Encuentra por su nombre cualquier cosa del laboratorio. */
	interface Props {
		funciones: { nombre: string; titulo: string }[];
		recetas: Receta[];
		librerias: Receta[];
		alCerrar: () => void;
	}
	let { funciones, recetas, librerias, alCerrar }: Props = $props();

	const id = $props.id();
	let busca = $state('');
	let elegida = $state(0);

	const cosas = $derived([
		...almacen.cuadernos.map(({ id, nombre }) => ({
			nombre,
			que: 'Cuaderno',
			mas: '',
			ir: () => mesa.abrirCuaderno(id)
		})),
		...Object.keys(almacen.archivos).map((nombre) => ({
			nombre,
			que: 'Archivo',
			mas: '',
			ir: () => mesa.abrirArchivo(nombre)
		})),
		...funciones.map(({ nombre, titulo }) => ({
			nombre,
			que: 'Algoritmo',
			mas: titulo,
			ir: () => mesa.buscar(nombre)
		})),
		...librerias.map(({ titulo }) => ({
			nombre: titulo,
			que: 'Librería',
			mas: '',
			ir: () => mesa.pedirLibreria(titulo)
		})),
		...recetas.map(({ titulo }) => ({
			nombre: titulo,
			que: 'Cómo se hace',
			mas: '',
			ir: () => mesa.buscar(titulo)
		}))
	]);
	const halladas = $derived(
		cosas.filter(({ nombre, que, mas }) => encaja(busca, nombre, que, mas)).slice(0, 12)
	);

	function abrir(cosa: (typeof cosas)[number] | undefined) {
		if (!cosa) return;
		alCerrar();
		cosa.ir();
	}
	function teclas(evento: KeyboardEvent) {
		const paso = { ArrowDown: 1, ArrowUp: -1 }[evento.key];
		if (evento.key === 'Enter') abrir(halladas[elegida]);
		else if (paso) elegida = (elegida + paso + halladas.length) % (halladas.length || 1);
		else return;
		evento.preventDefault();
	}
</script>

<Dialogo titulo="Buscar en el laboratorio" sinTitulo {alCerrar}>
	<!-- svelte-ignore a11y_autofocus -->
	<input
		type="text"
		role="combobox"
		aria-label="Buscar"
		aria-expanded="true"
		aria-controls="{id}-lista"
		aria-activedescendant={halladas.length ? `${id}-${elegida}` : undefined}
		autocomplete="off"
		spellcheck="false"
		autofocus
		placeholder="Un cuaderno, un archivo, mcd, numpy, ordenar…"
		bind:value={busca}
		oninput={() => (elegida = 0)}
		onkeydown={teclas}
	/>
	<div id="{id}-lista" role="listbox" aria-label="Resultados">
		{#each halladas as cosa, i (cosa.que + cosa.nombre)}
			<!-- Las teclas las recibe el cuadro de texto. -->
			<!-- svelte-ignore a11y_click_events_have_key_events -->
			<div
				id="{id}-{i}"
				role="option"
				tabindex="-1"
				aria-selected={i === elegida}
				onclick={() => abrir(cosa)}
			>
				<span>{cosa.nombre}</span><span class="que">{cosa.que}</span>
			</div>
		{/each}
	</div>
	{#if !halladas.length}
		<p class="nota" role="status">No hay nada con «{busca}». Prueba con una palabra más corta.</p>
	{/if}
</Dialogo>

<style>
	input {
		width: 100%;
		font-family: var(--letra);
	}
	[role='listbox'] {
		margin: 0.75rem -0.5rem 0;
	}
	[role='option'] {
		display: flex;
		gap: 1rem;
		align-items: baseline;
		justify-content: space-between;
		padding: 0.5rem;
		border-radius: 6px;
		cursor: pointer;
	}
	[aria-selected='true'] {
		background: var(--tinte);
	}
	[role='option']:hover {
		background: var(--sutil);
	}
	.que {
		flex: none;
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
