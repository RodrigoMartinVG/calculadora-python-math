<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { buscarEn } from '#lib/consulta/buscar.ts';
	import type { Entrada } from '#lib/server/consulta.ts';
	import { encaja } from '#lib/texto.ts';
	import Dialogo from './Dialogo.svelte';

	/** Encuentra por su nombre cualquier cosa del laboratorio. */
	interface Props {
		indice: Entrada[];
		alCerrar: () => void;
	}
	let { indice, alCerrar }: Props = $props();

	const id = $props.id();
	let busca = $state('');
	let elegida = $state(0);

	const tuyas = $derived([
		...almacen.cuadernos.map(({ id, nombre }) => ({
			id: `${id}`,
			nombre,
			que: 'Cuaderno',
			ir: () => mesa.abrirCuaderno(id)
		})),
		...Object.keys(almacen.archivos).map((nombre) => ({
			id: nombre,
			nombre,
			que: 'Archivo',
			ir: () => mesa.abrirArchivo(nombre)
		}))
	]);
	/** Primero lo tuyo, y después lo de Consulta que más se parece. */
	const halladas = $derived(
		[
			...tuyas.filter(({ nombre, que }) => encaja(busca, nombre, que)),
			...buscarEn(indice, busca).map(({ texto, que, ruta }) => ({
				id: ruta,
				nombre: texto,
				que,
				ir: () => mesa.consultar(ruta)
			}))
		].slice(0, 12)
	);

	function abrir(cosa: (typeof halladas)[number] | undefined) {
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
		{#each halladas as cosa, i (cosa.id)}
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
