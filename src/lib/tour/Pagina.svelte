<script lang="ts">
	import Play from '@lucide/svelte/icons/play';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Salida from '#lib/componentes/Salida.svelte';
	import Teclas from '#lib/componentes/Teclas.svelte';
	import { direccion } from '#lib/consulta/enlaces.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { aparte, probarPrograma } from '#lib/python/aparte.svelte.ts';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';
	import Ahora from './Ahora.svelte';
	import Archivos from './Archivos.svelte';
	import Casos from './Casos.svelte';
	import { conCaso, mirarCaso, type Caso, type Pagina, type Probado } from './tour.ts';

	/** Una página del tour: la idea, su código y lo que hay que hacer. */
	let { pagina }: { pagina: Pagina } = $props();

	// Al pasar de página se crea otra: esto no cambia.
	// svelte-ignore state_referenced_locally
	const clave = `tour/${pagina.id}`;
	// svelte-ignore state_referenced_locally
	let escrito = $state(pagina.codigo);
	let resultado = $state.raw<Resultado>();
	/** Cómo le ha ido al programa con cada dato, en las páginas en blanco. */
	let probados = $state<Probado[]>([]);
	let ocupado = $state(false);
	/** Lleva un rato: puede que no termine nunca. */
	let lento = $state(false);
	/** Lo que sale es del código del principio, y no de lo que hay escrito. */
	let delPrincipio = $state(false);

	const hecha = $derived(almacen.tour.hechas.includes(pagina.id));
	const alto = $derived(Math.max(...[escrito, pagina.codigo].map((c) => c.split('\n').length)));

	onMount(() => {
		almacen.abrir();
		escrito = almacen.codigo(clave) ?? escrito;
		aparte.encender();
		// Si se queda dando vueltas, la página siguiente no podría ejecutar nada.
		return () => {
			if (ocupado && aparte.estado === 'listo') aparte.reiniciar('Detenido.');
		};
	});

	function cambiar(nuevo: string) {
		escrito = nuevo;
		almacen.guardarCodigo(clave, nuevo === pagina.codigo ? null : nuevo);
	}
	async function ejecutar(codigo = escrito) {
		if (ocupado) return;
		ocupado = true;
		delPrincipio = codigo !== escrito;
		probados = [];
		resultado = { estado: 'ejecutando', codigo };
		const reloj = setTimeout(() => (lento = true), 600);
		resultado = await probarPrograma(codigo, pagina.archivos);
		if (pagina.tarea.tipo === 'escribe' && !resultado.error && !resultado.fallo)
			await probarCasos(resultado.codigo, pagina.tarea.casos);
		clearTimeout(reloj);
		lento = ocupado = false;
	}
	/** Uno detrás de otro, hasta que alguno no acabe. */
	async function probarCasos(codigo: string, casos: Caso[]) {
		if (codigo === pagina.codigo) return;
		for (const caso of casos) {
			const suyo = conCaso(codigo, caso);
			if (!suyo) {
				probados.push({ bien: false, dio: '', falta: caso.con.replace(/=.*/, '= …') });
				continue;
			}
			const { error, fallo, salida } = await probarPrograma(suyo, pagina.archivos);
			if (fallo || error)
				probados.push({ bien: false, dio: fallo ?? `${error!.tipo}: ${error!.mensaje}` });
			else probados.push(mirarCaso(caso, salida ?? ''));
			if (fallo) return;
		}
	}
	function volver() {
		cambiar(pagina.codigo);
		resultado = undefined;
		probados = [];
	}
	/** Escape sale del código, y con el cursor fuera las flechas pasan de página. */
	function salir(evento: KeyboardEvent) {
		if (evento.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur();
	}
</script>

<div class="pagina">
	<div class="idea">
		<h1>{pagina.titulo}</h1>
		<p class="lema">{@html pagina.idea}</p>
		{@html pagina.texto}
		{#if pagina.mas}
			<p class="mas">
				Más a fondo:
				{#if pagina.mas.ficha}
					<a href={resolve('/fichas/[ficha]/[paso]', { ficha: pagina.mas.ruta, paso: 'a-mano' })}>
						{pagina.mas.texto}
					</a>, en Aprender
				{:else}
					<a href={direccion(pagina.mas.ruta)}>{pagina.mas.texto}</a>, en Consulta
				{/if}
			</p>
		{/if}
	</div>

	<div class="codigo pieza">
		{#if Object.keys(pagina.archivos).length}<Archivos archivos={pagina.archivos} />{/if}
		<!-- El editor pesa bastante: se descarga solo aquí. -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="editor" style:min-height="{alto * 1.6 + 1}rem" onkeydown={salir}>
			{#await import('#lib/componentes/Editor.svelte') then { default: Editor }}
				<Editor
					codigo={escrito}
					etiqueta="Tu código"
					alCambiar={cambiar}
					alEjecutar={() => ejecutar()}
					alEntrar={(escribir) => (mesa.escribir = escribir)}
				/>
			{/await}
		</div>
		<div class="fila mandos">
			<button
				type="button"
				class={{ principal: pagina.tarea.tipo !== 'adivina' && !hecha }}
				title="Ejecutar. También con Mayúsculas + Intro"
				disabled={!almacen.abierto}
				onclick={() => ejecutar()}
			>
				<Play class="lleno" />Ejecutar
			</button>
			{#if lento && ocupado && aparte.estado === 'listo'}
				<button type="button" onclick={() => aparte.reiniciar('Detenido.')}>Detener</button>
			{/if}
			{#if escrito !== pagina.codigo}
				<button type="button" class="discreto" onclick={volver}>
					<RotateCcw />Volver al código del principio
				</button>
			{/if}
		</div>
		<div class="responde" style:min-height="{pagina.lineas * 1.5 + 1.75}rem">
			{#if resultado}
				<Salida
					{resultado}
					python={aparte}
					de="de tu código"
					nada="Ha terminado sin enseñar nada."
				/>
				{#if delPrincipio}<p class="nota">Es lo que da el código del principio.</p>{/if}
			{:else}
				<p class="nota">Aquí sale lo que enseñe el programa.</p>
			{/if}
		</div>
		{#if pagina.tarea.tipo === 'escribe'}<Casos casos={pagina.tarea.casos} {probados} />{/if}
	</div>

	<div class="ahora">
		<Ahora
			{pagina}
			{resultado}
			{probados}
			{ocupado}
			ejecutarInicio={() => ejecutar(pagina.codigo)}
		/>
	</div>
</div>
{#if mesa.escribir}<Teclas />{/if}

<style>
	/* A la izquierda se lee y a la derecha se hace. Con el teclado, en el orden en que se usa. */
	.pagina {
		display: grid;
		grid-template:
			'idea codigo' auto
			'ahora codigo' 1fr / minmax(0, 1fr) minmax(0, 1.1fr);
		gap: 1.5rem 2.5rem;
		align-items: start;
	}
	.idea {
		grid-area: idea;
	}
	.codigo {
		grid-area: codigo;
	}
	.ahora {
		grid-area: ahora;
	}
	h1 {
		font-size: 1.75rem;
	}
	.idea :global(p) {
		margin: 0.75rem 0 0;
	}
	.lema {
		font-size: 1.0625rem;
		font-weight: 500;
	}
	.mas {
		font-size: 0.9375rem;
		color: var(--gris);
	}
	.editor {
		padding: 0.15rem 0;
	}
	.mandos {
		padding: 0.6rem 1rem;
		border-top: 1px solid var(--linea);
	}
	.mandos button {
		min-height: 2.25rem;
	}
	.nota {
		margin: 0;
		font-size: 0.9375rem;
	}
	@media (pointer: coarse) {
		.mandos button {
			min-height: 2.75rem;
		}
	}
	@media (max-width: 56rem) {
		.pagina {
			grid-template: 'idea' 'codigo' 'ahora' / minmax(0, 1fr);
			gap: 1.25rem;
		}
	}
</style>
