<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { buscarEn } from '#lib/consulta/buscar.ts';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import type { Entrada } from '#lib/server/consulta.ts';
	import { encaja } from '#lib/texto.ts';
	import Dialogo from './Dialogo.svelte';

	/** Encuentra cualquier cosa por su nombre, desde cualquier página. */
	let { alCerrar }: { alCerrar: () => void } = $props();

	interface Contenido {
		indice: Entrada[];
		fichas: { id: string; titulo: string; de: string }[];
	}
	let contenido = $state.raw<Contenido>({ indice: [], fichas: [] });
	/** Mientras llega se busca en lo tuyo, que ya está aquí. */
	let estado = $state<'espera' | 'listo' | 'fallo'>('espera');
	fetch(resolve('/buscar.json'))
		.then((respuesta) => respuesta.json())
		.then(
			(traido) => ((contenido = traido), (estado = 'listo')),
			() => (estado = 'fallo')
		);

	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	/** Lo del laboratorio se abre en él, y desde otra página hay que ir. */
	function enLaMesa(abrir: () => void) {
		abrir();
		if (!enLaboratorio) goto(resolve('/laboratorio'));
	}

	const id = $props.id();
	let busca = $state('');
	let elegida = $state(0);

	const tuyas = $derived([
		...almacen.cuadernos.map(({ id, nombre }) => ({
			id: `${id}`,
			nombre,
			que: 'Cuaderno',
			ir: () => enLaMesa(() => mesa.abrirCuaderno(id))
		})),
		...Object.keys(almacen.archivos).map((nombre) => ({
			id: nombre,
			nombre,
			que: 'Archivo',
			ir: () => enLaMesa(() => mesa.abrirArchivo(nombre))
		}))
	]);
	/** Primero lo tuyo, después las fichas y después lo de Consulta que más se parece. */
	const halladas = $derived(
		[
			...tuyas.filter(({ nombre, que }) => encaja(busca, nombre, que)),
			...(busca.trim() ? contenido.fichas : [])
				.filter(({ titulo, de }) => encaja(busca, titulo, de))
				.map(({ id, titulo }) => ({
					id: `ficha/${id}`,
					nombre: titulo,
					que: 'Ficha',
					ir: () => goto(resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' }))
				})),
			...buscarEn(contenido.indice, busca).map(({ texto, que, ruta }) => ({
				id: ruta,
				nombre: texto,
				que,
				// En el laboratorio se abre al lado, sin dejar el cuaderno.
				ir: () => (enLaboratorio ? mesa.consultar(ruta) : goto(direccion(ruta)))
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

<Dialogo titulo="Buscar" sinTitulo {alCerrar}>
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
		placeholder="Una ficha, un cuaderno, mcd, numpy, ordenar…"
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
	{#if estado === 'fallo'}
		<p class="aviso" role="alert">
			Las fichas y Consulta no se pudieron traer. Revisa la conexión y vuelve a abrir la búsqueda.
		</p>
	{:else if estado === 'listo' && !halladas.length}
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
