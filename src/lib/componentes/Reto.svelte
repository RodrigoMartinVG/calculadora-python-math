<script lang="ts">
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { onMount, type Snippet } from 'svelte';
	import { almacen, type CasoPropio } from '#lib/almacen.svelte.ts';
	import { losQueUsa } from '#lib/archivos.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Caso } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import GuardarFuncion from './GuardarFuncion.svelte';
	import Pruebas from './Pruebas.svelte';
	import SeguirCaso from './SeguirCaso.svelte';
	import TuCaso from './TuCaso.svelte';

	/** Un código que hay que escribir, y los casos que tiene que pasar. */
	interface Props {
		/** Con qué nombre se guarda lo que se escribe. */
		clave: string;
		etiqueta: string;
		/** Lo que se lee en su cabecera. */
		titulo?: string;
		/** La función que se pide. */
		funcion: string;
		inicio: string;
		/** Cómo se llamaba antes la función. Lo guardado con ese nombre se conserva. */
		antes?: string;
		casos: string;
		pistas: string[];
		solucion: string[];
		/** La solución, sin colorear, y los datos que se proponen para el primer caso propio. */
		oficial: string;
		tuyo: string | null;
		resuelto: boolean;
		alResolver: () => void;
		/** Lo que se lee después de resolverlo. */
		children: Snippet;
		/** Si también se lee al mirar la solución. */
		conSolucion?: boolean;
	}
	let {
		clave,
		etiqueta,
		titulo = '',
		funcion,
		inicio,
		antes = '',
		casos,
		pistas,
		solucion,
		oficial,
		tuyo,
		resuelto,
		alResolver,
		children,
		conSolucion = false
	}: Props = $props();

	// svelte-ignore state_referenced_locally
	let codigo = $state(inicio);
	let ocupado = $state(false);
	let probados = $state.raw<Caso[]>([]);
	let fallo = $state('');
	/** Un código que no acaba en `return` puede dar None sin querer. */
	let sinReturn = $state(false);

	/** Lo que se está viendo paso a paso, con el código que se probó. */
	let seguido = $state.raw<{ llamada: string; codigo: string } | null>(null);
	let probado = '';
	/** Se añadió un caso mientras se comprobaban los demás. */
	let faltaUno = false;

	/** Los casos del reto. Detrás van los que añadió quien lo resuelve. */
	const deReto = $derived(casos.split('; ').length);
	const propios = $derived(almacen.casosDe(clave));
	const cortado = $derived(probados.find((caso) => caso.resultado === null));
	const pasaElReto = $derived(
		probados.length >= deReto && probados.slice(0, deReto).every((caso) => caso.bien)
	);

	onMount(() => {
		almacen.abrir();
		codigo = conNombre(almacen.codigo(clave) ?? codigo);
	});

	/** Pone a la función el nombre de ahora, si todavía tiene el de antes. */
	function conNombre(guardado: string) {
		if (!antes || new RegExp(`^def ${funcion}\\b`, 'm').test(guardado)) return guardado;
		return guardado.replace(new RegExp(`\\b${antes}(?=\\()`, 'g'), funcion);
	}

	function cambiar(nuevo: string) {
		codigo = nuevo;
		almacen.guardarCodigo(clave, nuevo === inicio ? null : nuevo);
	}

	function volver() {
		cambiar(inicio);
		probados = [];
		fallo = '';
		seguido = null;
	}

	async function comprobar() {
		if (ocupado) return;
		ocupado = true;
		fallo = '';
		seguido = null;
		try {
			const archivos = losQueUsa(codigo, $state.snapshot(almacen.archivos));
			probado = codigo;
			probados = await python.pedir(
				'casos',
				probado,
				casos,
				archivos,
				$state.snapshot(propios) as CasoPropio[]
			);
			sinReturn = !/^( {4}|\t)return\b/m.test(probado);
			if (pasaElReto) alResolver();
		} catch (error) {
			probados = [];
			fallo = mensajeDe(error);
		}
		ocupado = false;
		if (faltaUno) {
			faltaUno = false;
			comprobar();
		}
	}

	const seguir = ({ expresion }: Caso) => (seguido = { llamada: expresion, codigo: probado });
	function anadir(caso: CasoPropio) {
		almacen.ponerCaso(clave, caso);
		if (ocupado) faltaUno = true;
		else if (probados.length) comprobar();
	}
	function quitar({ expresion }: Caso) {
		almacen.quitarCaso(clave, expresion);
		probados = probados.filter((caso, i) => i < deReto || caso.expresion !== expresion);
	}
</script>

<div class="pieza">
	{#if titulo}<p class="cabecera"><SquarePen />{titulo}</p>{/if}
	<!-- El editor pesa bastante: se descarga solo aquí. -->
	<div class="editor" style:min-height="{inicio.split('\n').length * 1.7 + 1.5}rem">
		{#await import('./Editor.svelte') then { default: Editor }}
			<Editor {codigo} {etiqueta} alCambiar={cambiar} alEjecutar={comprobar} />
		{/await}
	</div>
	<div class="fila mandos">
		<button type="button" class="principal" disabled={ocupado} onclick={comprobar}>
			Comprobar
		</button>
		<button type="button" class="discreto" onclick={volver}>Volver al código inicial</button>
	</div>

	<div class={['salida', { responde: ocupado || fallo || probados.length }]} aria-live="polite">
		{#if ocupado}
			<p>Ejecutando…</p>
		{:else if fallo}
			<p class="aviso">{fallo}</p>
		{:else if probados.length}
			<p class="veredicto">
				{#if cortado}
					<!-- Si otras pruebas sí dieron algo, se dice en cuál falla. -->
					{probados.some((caso) => caso.resultado !== null)
						? `Con ${cortado.expresion} falla.`
						: ''}
					{explicar(cortado, funcion)}
				{:else if probados.every((caso) => caso.bien)}
					Funciona en todos los casos.
				{:else if pasaElReto}
					Pasa los casos del reto, pero no el tuyo: has encontrado un fallo que nadie miraba.
				{:else}
					Todavía no.
				{/if}
			</p>
			<Pruebas {probados} tuyos={deReto} {sinReturn} alSeguir={seguir} alQuitar={quitar} />
		{/if}
	</div>
	<TuCaso {funcion} {casos} {oficial} {propios} propuesto={tuyo} alAnadir={anadir} />
</div>

{#if seguido}
	{#key seguido}
		<SeguirCaso {funcion} {...seguido} titulo="Tu código" alCerrar={() => (seguido = null)} />
	{/key}
{/if}

{#each pistas as pista, i (i)}
	<details>
		<summary>{i ? 'Otra pista' : 'Una pista'}</summary>
		<p>{@html pista}</p>
	</details>
{/each}
<details>
	<summary>Ver una solución</summary>
	<Codigo lineas={solucion} />
	{#if conSolucion && !resuelto}{@render children()}{/if}
</details>

{#if resuelto}
	<div class="fila llevar">
		{#key codigo}<GuardarFuncion {codigo} />{/key}
		<button type="button" class="discreto" onclick={() => llevarAlLaboratorio(codigo)}>
			Llevar mi versión al laboratorio
		</button>
	</div>
	{@render children()}
{/if}

<style>
	.pieza {
		margin: 1rem 0;
	}
	.mandos {
		padding: 0.75rem 1rem;
		border-top: 1px solid var(--linea);
	}
	.llevar {
		margin-top: 1.5rem;
	}
	details {
		margin-top: 1rem;
	}
	summary {
		color: var(--gris);
	}
</style>
