<script lang="ts">
	import SquarePen from '@lucide/svelte/icons/square-pen';
	import { onMount, type Snippet } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { losQueUsa } from '#lib/archivos.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Caso } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import GuardarFuncion from './GuardarFuncion.svelte';
	import PorFilas from './PorFilas.svelte';

	/** Un código que hay que escribir, y los casos que tiene que pasar. */
	interface Props {
		/** Con qué nombre se guarda lo que se escribe. */
		clave: string;
		etiqueta: string;
		/** Lo que se lee en su cabecera. */
		titulo?: string;
		inicio: string;
		/** Cómo se llamaba antes la función. Lo guardado con ese nombre se conserva. */
		antes?: string;
		casos: string;
		pistas: string[];
		solucion: string[];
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
		inicio,
		antes = '',
		casos,
		pistas,
		solucion,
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

	const cortado = $derived(probados.find((caso) => caso.resultado === null));

	onMount(() => {
		almacen.abrir();
		codigo = conNombre(almacen.codigo(clave) ?? codigo);
	});

	/** Pone a la función el nombre de ahora, si todavía tiene el de antes. */
	function conNombre(guardado: string) {
		const ahora = casos.split('(')[0] ?? '';
		if (!antes || new RegExp(`^def ${ahora}\\b`, 'm').test(guardado)) return guardado;
		return guardado.replace(new RegExp(`\\b${antes}(?=\\()`, 'g'), ahora);
	}

	function cambiar(nuevo: string) {
		codigo = nuevo;
		almacen.guardarCodigo(clave, nuevo === inicio ? null : nuevo);
	}

	function volver() {
		cambiar(inicio);
		probados = [];
		fallo = '';
	}

	async function comprobar() {
		if (ocupado) return;
		ocupado = true;
		fallo = '';
		try {
			const archivos = losQueUsa(codigo, $state.snapshot(almacen.archivos));
			const probado = codigo;
			probados = await python.pedir('casos', probado, casos, archivos);
			sinReturn = !/^( {4}|\t)return\b/m.test(probado);
			if (probados.every((caso) => caso.bien)) alResolver();
		} catch (error) {
			probados = [];
			fallo = mensajeDe(error);
		}
		ocupado = false;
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
					{explicar(cortado, cortado.expresion.split('(')[0] ?? '')}
				{:else if probados.every((caso) => caso.bien)}
					Funciona en todos los casos.
				{:else}
					Todavía no.
				{/if}
			</p>
			<div class="rueda">
				<table>
					<thead>
						<tr><th>Prueba</th><th>Debe dar</th><th>Da</th><th></th></tr>
					</thead>
					<tbody>
						{#each probados as caso (caso.expresion)}
							<tr>
								<td class="datos"><code><PorFilas texto={caso.expresion} /></code></td>
								<td class={['datos', { corto: caso.esperado.length < 15 }]}>
									<code><PorFilas texto={caso.esperado} /></code>
								</td>
								<td class={['datos', { corto: (caso.resultado ?? '').length < 15 }]}>
									{#if caso.resultado === null}—
									{:else}
										<code><PorFilas texto={caso.resultado} /></code>
										{#if sinReturn && caso.resultado === 'None' && !caso.bien}¿Falta el return?{/if}
									{/if}
								</td>
								<td class={{ aviso: !caso.bien }}>{caso.bien ? 'bien' : 'mal'}</td>
							</tr>
						{/each}
					</tbody>
				</table>
			</div>
		{/if}
	</div>
</div>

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
	.rueda {
		container-type: inline-size;
		margin: 0.75rem 0 0;
	}
	tr:last-child td {
		border: 0;
	}
	/* Lo largo se parte, para que quepa todo. Lo corto se lee mejor en un renglón. */
	.datos:not(.corto) :global(span:only-child) {
		overflow-wrap: break-word;
		white-space: normal;
	}
	/* Si no cabe en una fila, la llamada va encima, y debajo lo que debe dar y lo que da. */
	@container (max-width: 34rem) {
		table,
		thead,
		tbody {
			display: block;
		}
		tr {
			display: grid;
			grid-template-columns: 1fr 1fr 2.5rem;
			padding: 0.5rem 0;
			border-bottom: 1px solid var(--linea);
		}
		tbody tr:last-child {
			border: 0;
		}
		tr > * {
			padding-block: 0.15rem;
			border: 0;
		}
		td:first-child {
			grid-column: 1 / -1;
		}
		th:first-child {
			display: none;
		}
		.datos :global(span) {
			overflow-wrap: anywhere;
			white-space: normal;
		}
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
