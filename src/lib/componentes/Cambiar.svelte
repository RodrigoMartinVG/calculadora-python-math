<script lang="ts">
	import { onMount } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Algoritmo, Bloque } from '#lib/fichas.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Caso } from '#lib/python/python.svelte.ts';
	import Bloques from './Bloques.svelte';
	import Codigo from './Codigo.svelte';
	import GuardarFuncion from './GuardarFuncion.svelte';

	interface Props {
		id: string;
		algoritmo: Algoritmo;
		bloque: Extract<Bloque, { tipo: 'cambiar' }>;
	}
	let { id, algoritmo, bloque }: Props = $props();

	// svelte-ignore state_referenced_locally
	let codigo = $state(bloque.inicio);
	let ocupado = $state(false);
	let casos = $state.raw<Caso[]>([]);
	let fallo = $state('');

	const resuelto = $derived(!!almacen.avance(id).resuelta);
	const cortado = $derived(casos.find((caso) => caso.resultado === null));

	onMount(() => {
		almacen.abrir();
		codigo = almacen.codigo(id) ?? codigo;
	});

	function cambiar(nuevo: string) {
		codigo = nuevo;
		almacen.guardarCodigo(id, nuevo === bloque.inicio ? null : nuevo);
	}

	function volver() {
		cambiar(bloque.inicio);
		casos = [];
		fallo = '';
	}

	async function comprobar() {
		ocupado = true;
		fallo = '';
		try {
			casos = await python.pedir('casos', codigo, bloque.casos);
			if (casos.every((caso) => caso.bien)) almacen.resolver(id);
		} catch (error) {
			casos = [];
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}
</script>

<!-- El editor pesa bastante: se descarga solo aquí. -->
<div class="editor" style:min-height="{bloque.inicio.split('\n').length * 1.7 + 1.5}rem">
	{#await import('./Editor.svelte') then { default: Editor }}
		<Editor {codigo} etiqueta="Tu código" alCambiar={cambiar} />
	{/await}
</div>
<div class="fila">
	<button type="button" class="principal" disabled={ocupado} onclick={comprobar}>Comprobar</button>
	<button type="button" class="discreto" onclick={volver}>Volver al código inicial</button>
</div>

<div class="salida" aria-live="polite">
	{#if ocupado}
		<p>Ejecutando…</p>
	{:else if fallo}
		<p class="aviso">{fallo}</p>
	{:else if casos.length}
		<p class="veredicto">
			{#if cortado}
				<!-- Si otras pruebas sí dieron algo, se dice en cuál falla. -->
				{casos.some((caso) => caso.resultado !== null) ? `Con ${cortado.expresion} falla.` : ''}
				{explicar(cortado, cortado.expresion.split('(')[0] ?? '')}
			{:else if casos.every((caso) => caso.bien)}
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
					{#each casos as caso (caso.expresion)}
						<tr>
							<td><code>{caso.expresion}</code></td>
							<td>{caso.esperado}</td>
							<td>
								{caso.resultado === 'None' && caso.esperado !== 'None'
									? 'nada: falta el return'
									: (caso.resultado ?? '—')}
							</td>
							<td class={{ aviso: !caso.bien }}>{caso.bien ? 'bien' : 'no coincide'}</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
</div>

<details>
	<summary>Una pista</summary>
	<p>{@html bloque.pista}</p>
</details>
<details>
	<summary>Ver una solución</summary>
	<Codigo lineas={bloque.solucion} />
</details>

{#if resuelto}
	<div class="fila llevar">
		{#key codigo}<GuardarFuncion {codigo} />{/key}
		<button type="button" class="discreto" onclick={() => llevarAlLaboratorio(codigo)}>
			Llevar mi versión al laboratorio
		</button>
	</div>
	<Bloques {id} {algoritmo} bloques={bloque.despues} />
{/if}

<style>
	.editor {
		margin: 1rem 0 0.8rem;
	}
	.llevar {
		margin-top: 1.5rem;
	}
	details {
		margin-top: 1rem;
	}
	summary {
		cursor: pointer;
		color: var(--gris);
	}
</style>
