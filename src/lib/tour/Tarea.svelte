<script lang="ts">
	import ArrowDown from '@lucide/svelte/icons/arrow-down';
	import ArrowUp from '@lucide/svelte/icons/arrow-up';
	import Footprints from '@lucide/svelte/icons/footprints';
	import Play from '@lucide/svelte/icons/play';
	import RotateCcw from '@lucide/svelte/icons/rotate-ccw';
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Salida from '#lib/componentes/Salida.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { aparte, probarPrograma } from '#lib/python/aparte.svelte.ts';
	import type { Resultado } from '#lib/python/cuaderno.svelte.ts';
	import Ahora from './Ahora.svelte';
	import Archivos from './Archivos.svelte';
	import Casos from './Casos.svelte';
	import Ordenar from './Ordenar.svelte';
	import {
		claveDe,
		conCaso,
		desmontar,
		mirarCaso,
		montar,
		type Caso,
		type Pagina,
		type Probado
	} from './tour.ts';

	/** Una de las cosas que pide una página: su código, lo que da y cómo va. */
	let { pagina, numero }: { pagina: Pagina; numero: number } = $props();

	// Al pasar a otra tarea se crea otra: esto no cambia.
	// svelte-ignore state_referenced_locally
	const tarea = pagina.tareas[numero - 1]!;
	// svelte-ignore state_referenced_locally
	const clave = claveDe(pagina.id, numero);
	const casos: Caso[] = 'casos' in tarea ? tarea.casos : [];
	let escrito = $state(tarea.codigo);
	let resultado = $state.raw<Resultado>();
	/** Cómo le ha ido al programa con cada dato, si se escribe desde cero. */
	let probados = $state<Probado[]>([]);
	let ocupado = $state(false);
	/** Lleva un rato: puede que no termine nunca. */
	let lento = $state(false);
	/** Lo que sale es del código del principio, y no de lo que hay escrito. */
	let delPrincipio = $state(false);
	let siguiendo = $state(false);

	const hecha = $derived(almacen.tour.hechas.includes(clave));
	const alto = $derived(Math.max(...[escrito, tarea.codigo].map((c) => c.split('\n').length)));
	const orden = $derived(tarea.tipo === 'ordena' ? desmontar(tarea.lineas, escrito) : []);
	let elegida = $state<number | null>(null);
	let ordenar = $state<ReturnType<typeof Ordenar>>();
	let pasos = $state<HTMLButtonElement>();

	onMount(() => {
		almacen.abrir();
		escrito = almacen.codigo(`tour/${clave}`) ?? escrito;
		// Si se queda dando vueltas, la página siguiente no podría ejecutar nada.
		return () => {
			if (ocupado && aparte.estado === 'listo') aparte.reiniciar('Detenido.');
		};
	});

	function cambiar(nuevo: string) {
		escrito = nuevo;
		almacen.guardarCodigo(`tour/${clave}`, nuevo === tarea.codigo ? null : nuevo);
	}
	async function ejecutar(codigo = escrito) {
		if (ocupado) return;
		ocupado = true;
		delPrincipio = codigo !== escrito;
		probados = [];
		resultado = { estado: 'ejecutando', codigo };
		const reloj = setTimeout(() => (lento = true), 600);
		resultado = await probarPrograma(codigo, tarea.archivos);
		if (casos.length && !resultado.error && !resultado.fallo) await probarCasos(resultado.codigo);
		clearTimeout(reloj);
		lento = ocupado = false;
	}
	/** Uno detrás de otro, hasta que alguno no acabe. */
	async function probarCasos(codigo: string) {
		if (codigo === tarea.codigo) return;
		for (const caso of casos) {
			const suyo = conCaso(codigo, caso);
			if (!suyo) {
				probados.push({ bien: false, dio: '', falta: caso.con.replace(/=.*/, '= …') });
				continue;
			}
			const { error, fallo, salida } = await probarPrograma(suyo, tarea.archivos);
			if (fallo || error)
				probados.push({ bien: false, dio: fallo ?? `${error!.tipo}: ${error!.mensaje}` });
			else probados.push(mirarCaso(caso, salida ?? ''));
			if (fallo) return;
		}
	}
	function volver() {
		cambiar(tarea.codigo);
		resultado = undefined;
		probados = [];
		elegida = null;
	}
	/** Escape sale del código, y con el cursor fuera las flechas pasan de página. */
	function salir(evento: KeyboardEvent) {
		if (evento.key === 'Escape') (document.activeElement as HTMLElement | null)?.blur();
	}
</script>

<div class="codigo">
	{#if siguiendo}
		<!-- Pesa bastante, y no siempre hace falta: se descarga al pedirlo. -->
		{#await import('#lib/componentes/PasoAPaso.svelte')}
			<p class="nota">Siguiendo…</p>
		{:then { default: PasoAPaso }}
			<PasoAPaso
				que={{ que: 'programa', nombre: `tour/${clave}`, archivos: tarea.archivos }}
				codigo={escrito}
				titulo="Tu código"
				alCerrar={() => {
					siguiendo = false;
					setTimeout(() => pasos?.focus({ preventScroll: true }));
				}}
			/>
		{/await}
	{:else}
		<div class="pieza">
			{#if Object.keys(tarea.archivos).length}<Archivos archivos={tarea.archivos} />{/if}
			{#if tarea.tipo === 'ordena'}
				<Ordenar
					bind:this={ordenar}
					bind:elegida
					lineas={tarea.lineas}
					{orden}
					alOrdenar={(nuevo) => cambiar(montar(tarea.lineas, nuevo))}
					alEjecutar={() => ejecutar()}
				/>
			{:else}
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
			{/if}
			<div class="fila mandos">
				<button
					type="button"
					class={{ principal: !['adivina', 'sigue'].includes(tarea.tipo) && !hecha }}
					title="Ejecutar. También con Mayúsculas + Intro"
					disabled={!almacen.abierto}
					onclick={() => ejecutar()}
				>
					<Play class="lleno" />Ejecutar
				</button>
				{#if tarea.tipo === 'ordena'}
					{#each [[-1, 'Subir', ArrowUp], [1, 'Bajar', ArrowDown]] as const as [cuanto, nombre, Icono] (nombre)}
						<button
							type="button"
							class="mueve"
							aria-label="{nombre} la línea elegida"
							title="{nombre} la línea elegida"
							disabled={elegida === null ||
								!orden.length ||
								orden.at(cuanto === -1 ? 0 : -1) === elegida}
							onclick={() => ordenar?.mover(cuanto)}
						>
							<Icono />
						</button>
					{/each}
				{/if}
				{#if lento && ocupado && aparte.estado === 'listo'}
					<button type="button" onclick={() => aparte.reiniciar('Detenido.')}>Detener</button>
				{:else}
					<button
						type="button"
						class="discreto"
						bind:this={pasos}
						disabled={!almacen.abierto || ocupado || !escrito.trim()}
						onclick={() => (siguiendo = true)}
					>
						<Footprints />Ver paso a paso
					</button>
				{/if}
				{#if escrito !== tarea.codigo}
					<button
						type="button"
						class="discreto icono"
						aria-label="Volver al código del principio"
						title="Volver al código del principio"
						onclick={volver}
					>
						<RotateCcw />
					</button>
				{/if}
			</div>
			<div class="responde" style:min-height="{tarea.alto * 1.5 + 1.75}rem">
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
			{#if casos.length}<Casos {casos} {probados} />{/if}
		</div>
	{/if}
</div>

<div class="ahora">
	<Ahora
		{pagina}
		{numero}
		{resultado}
		{probados}
		{ocupado}
		ejecutarInicio={() => {
			siguiendo = false;
			return ejecutar(tarea.codigo);
		}}
	/>
</div>

<style>
	.codigo {
		grid-area: codigo;
		min-width: 0;
	}
	.ahora {
		grid-area: ahora;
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
	.mandos .mueve {
		width: 2.25rem;
		padding: 0;
	}
	.mandos .icono {
		margin-left: auto;
	}
	.nota {
		margin: 0;
		font-size: 0.9375rem;
	}
	@media (pointer: coarse) {
		.mandos button {
			min-height: 2.75rem;
		}
		.mandos :is(.mueve, .icono) {
			width: 2.75rem;
		}
	}
</style>
