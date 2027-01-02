<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { AREAS, deArea, type Area } from '#lib/calculadora/calcular.ts';
	import { calculadora } from '#lib/calculadora/calculadora.svelte.ts';
	import { OPERACIONES } from '#lib/crear/operaciones.ts';
	import { llevarA, mesa } from '#lib/laboratorio.svelte.ts';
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
		tour: { id: string; titulo: string; idea: string }[];
	}
	let contenido = $state.raw<Contenido>({ indice: [], fichas: [], tour: [] });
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
	let cuadro: HTMLInputElement;
	function probar(idea: string) {
		busca = idea;
		elegida = 0;
		cuadro.focus();
	}

	const tuyas = $derived([
		...almacen.cuadernos.map(({ id, nombre }) => ({
			id: `${id}`,
			texto: nombre,
			que: 'Cuaderno',
			de: '',
			ir: () => enLaMesa(() => mesa.abrirCuaderno(id))
		})),
		...Object.keys(almacen.archivos).map((nombre) => ({
			id: nombre,
			texto: nombre,
			que: 'Archivo',
			de: '',
			ir: () => enLaMesa(() => mesa.abrirArchivo(nombre))
		}))
	]);
	const deLaboratorio = OPERACIONES.map((una) => ({
		id: `hacer/${una.texto}`,
		texto: una.texto,
		que: 'Laboratorio',
		de: una.accion
			? 'Con lo que tengas en la memoria, o con algo nuevo'
			: 'Se rellena un formulario y sale el código',
		claves: una.claves ?? '',
		nombres: [] as string[],
		ir: () => enLaMesa(() => llevarA(una))
	}));
	const deCalculadora = (Object.keys(AREAS) as Area[]).flatMap((area) =>
		deArea(area).flatMap(({ id, busca }) =>
			busca
				? [
						{
							id: `calcular/${area}/${id}`,
							texto: busca[0],
							que: 'Calculadora',
							de: `En ${AREAS[area].texto}. Se escribe como en papel`,
							claves: busca[1] ?? '',
							nombres: [] as string[],
							ir() {
								calculadora.señalar(area, id);
								// La página se coloca donde está el botón, y no arriba.
								goto(resolve('/calculadora'), { reset: false });
							}
						}
					]
				: []
		)
	);
	/** Las pantallas, y lo que se hace en ellas y nadie busca por su nombre. */
	const PANTALLAS = (
		[
			[
				'Aprender',
				'Las fichas, en orden',
				'temario, recorrido, etapas, fichas, estudiar',
				'/aprender'
			],
			[
				'Calculadora',
				'Cuentas escritas como en papel, con sus pasos',
				'calcular, cuentas, operaciones',
				'/calculadora'
			],
			[
				'Laboratorio',
				'Python, en cuadernos',
				'cuadernos, bloques, programar, ejecutar código, editor',
				'/laboratorio'
			],
			[
				'Consulta',
				'Cómo se hace cada cosa, y qué hace cada librería',
				'ayuda, documentación, recetas, librerías',
				'/consulta'
			],
			[
				'Copia de seguridad',
				'Bajar todo lo tuyo, o recuperarlo. En el laboratorio, debajo de tus archivos',
				'exportar, importar, guardar mis cuadernos, respaldo, backup, avance',
				'/laboratorio'
			],
			[
				'Bajar un cuaderno',
				'En el laboratorio, en el «•••» que hay junto a su nombre',
				'exportar, descargar, guardar el cuaderno, jupyter, ipynb, colab',
				'/laboratorio'
			],
			[
				'Ver un código paso a paso',
				'En el laboratorio, con el botón de los pies que tiene cada bloque',
				'depurar, depurador, debug, debugger, línea a línea',
				'/laboratorio'
			]
		] as const
	).map(([texto, de, claves, ruta]) => ({
		id: `pantalla/${texto}`,
		texto,
		que: 'Pantalla',
		de,
		claves,
		nombres: [] as string[],
		ir: () => goto(resolve(ruta))
	}));
	/** Lo que se hace en los dos sitios sale una vez: en el laboratorio, con lo que ya hay en él. */
	const cuentas = $derived(
		(enLaboratorio
			? [...deLaboratorio, ...deCalculadora]
			: [...deCalculadora, ...deLaboratorio]
		).filter((una, i, todas) => todas.findIndex(({ texto }) => texto === una.texto) === i)
	);
	/** Todo lo que se puede encontrar, y a dónde lleva. */
	const todo = $derived([
		...cuentas,
		...contenido.fichas.map(({ id, titulo, de }) => ({
			id: `ficha/${id}`,
			texto: titulo,
			que: 'Ficha',
			de,
			claves: '',
			nombres: [] as string[],
			ir: () => goto(resolve('/fichas/[ficha]/[paso]', { ficha: id, paso: 'a-mano' }))
		})),
		...contenido.indice.map(({ ruta, texto, que, de, claves, nombres = [] }) => ({
			id: ruta,
			texto,
			que,
			de,
			claves,
			nombres,
			// En el laboratorio se abre al lado, sin dejar el cuaderno.
			ir: () => (enLaboratorio ? mesa.consultar(ruta) : goto(direccion(ruta)))
		})),
		{
			id: 'tour',
			texto: 'El tour de Python',
			que: 'Tour',
			de: 'Lo mínimo para empezar, en páginas cortas',
			claves: 'aprender python desde cero, curso, tutorial, introducción, principiante, empezar',
			nombres: [] as string[],
			ir: () => goto(resolve('/tour'))
		},
		...PANTALLAS,
		...contenido.tour.map(({ id, titulo, idea }) => ({
			id: `tour/${id}`,
			texto: titulo,
			que: 'Tour',
			de: idea,
			claves: 'tour de python',
			nombres: [] as string[],
			ir: () => goto(resolve('/tour/[pagina]', { pagina: id }))
		}))
	]);
	const TOPE = 12;
	const hallado = $derived(buscarEn(todo, busca));
	/** Primero lo tuyo, y después lo que más se parece. */
	const mias = $derived(tuyas.filter(({ texto, que }) => encaja(busca, texto, que)));
	const halladas = $derived([...mias, ...hallado.hallado].slice(0, TOPE));
	const parecidas = $derived(!hallado.justo && !mias.length && halladas.length > 0);
	/** Para quien no sabe qué se puede pedir. Cada una da algo. */
	const IDEAS = ['invertir una matriz', 'raíces de un polinomio', 'camino más corto'];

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
		placeholder="¿Qué quieres hacer?"
		bind:this={cuadro}
		bind:value={busca}
		oninput={() => (elegida = 0)}
		onkeydown={teclas}
	/>
	{#if parecidas}
		<p class="nota" role="status">Nada lleva todas esas palabras. Esto es lo que más se parece.</p>
	{/if}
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
				<span class="nombre">{cosa.texto}</span><span class="que">{cosa.que}</span>
				{#if cosa.de}<span class="de">{cosa.de}</span>{/if}
			</div>
		{/each}
	</div>
	{#if estado === 'fallo'}
		<p class="aviso" role="alert">
			Las fichas y Consulta no se pudieron traer. Revisa la conexión y vuelve a abrir la búsqueda.
		</p>
	{:else if !busca.trim() || (estado === 'listo' && !halladas.length)}
		<div class="ideas">
			<p class="nota" role="status">
				{#if busca.trim()}No hay nada con «{busca}».{/if}
				Prueba a decir qué quieres hacer, o
				<a
					href={resolve('/consulta')}
					onclick={(evento) => {
						if (enLaboratorio) {
							evento.preventDefault();
							mesa.consultar('');
						}
						alCerrar();
					}}
				>
					mira los temas
				</a>.
			</p>
			{#each IDEAS as idea (idea)}
				<button type="button" onclick={() => probar(idea)}>{idea}</button>
			{/each}
		</div>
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
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		gap: 0 1rem;
		align-items: baseline;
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
	.nombre {
		overflow-wrap: anywhere;
	}
	.de {
		grid-column: 1 / -1;
		overflow: hidden;
		font-size: 0.875rem;
		color: var(--gris);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.ideas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
	.ideas p {
		flex-basis: 100%;
		margin: 0 0 0.25rem;
	}
	.que {
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
