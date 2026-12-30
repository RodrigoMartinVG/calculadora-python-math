<script lang="ts">
	import type { Arreglo } from '#lib/fichas.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import PythonNuevo from './PythonNuevo.svelte';
	import PorFilas from './PorFilas.svelte';

	/** Cómo se resuelve un caso límite: primero se puede pensar, y después verlo. */
	interface Props {
		arreglo: Arreglo;
		/** El caso que falla, y el código con el que falla. */
		expresion: string;
		fuente: string;
	}
	let { arreglo, expresion, fuente }: Props = $props();

	let ocupado = $state(false);
	let resultados = $state.raw<{ prueba: string; texto: string; esCodigo: boolean }[]>([]);

	async function probar() {
		ocupado = true;
		const nuevos: typeof resultados = [];
		for (const prueba of arreglo.pruebas)
			try {
				const r = await python.pedir('una', arreglo.fuente, prueba);
				nuevos.push({
					prueba,
					texto: r.resultado ?? explicar(r, prueba.split('(')[0] ?? ''),
					esCodigo: r.resultado !== null
				});
			} catch (error) {
				nuevos.push({ prueba, texto: mensajeDe(error), esCodigo: false });
			}
		resultados = nuevos;
		ocupado = false;
	}
</script>

<details>
	<summary>¿Cómo lo resolverías?</summary>
	<p>{@html arreglo.pista}</p>
	<button
		type="button"
		class="discreto"
		onclick={() => llevarAlLaboratorio(`${fuente}\n\n${expresion}`)}
	>
		Intentarlo en el laboratorio
	</button>
	<details>
		<summary>Ver cómo se resuelve</summary>
		<p>{@html arreglo.idea}</p>
		{#if arreglo.lineas.length}
			<div class="codigo">
				<Codigo titulo="Arreglo" lineas={arreglo.lineas} marcadas={arreglo.nuevas} suelto />
			</div>
		{/if}
		<button type="button" disabled={ocupado} onclick={probar}>Probarlo</button>
		<div aria-live="polite">
			{#if ocupado}<p>Ejecutando…</p>{/if}
			{#each resultados as { prueba, texto, esCodigo } (prueba)}
				<p class="resultado">
					<code><PorFilas texto={prueba} /></code> →
					{#if esCodigo}<code><PorFilas {texto} /></code>{:else}{texto}{/if}
				</p>
			{/each}
		</div>
		{#if arreglo.cuesta}<p><strong>A cambio.</strong> {@html arreglo.cuesta}</p>{/if}
		{#if arreglo.terminos.length}<PythonNuevo terminos={arreglo.terminos} />{/if}
	</details>
</details>

<style>
	details {
		margin-top: 0.75rem;
	}
	details details {
		margin-top: 0.5rem;
	}
	.codigo {
		margin: 0.75rem 0;
		background: var(--pieza);
		border-radius: 6px;
	}
	summary {
		color: var(--gris);
	}
	p {
		margin: 0.6rem 0;
	}
	.resultado {
		font-size: 1rem;
	}
	.discreto {
		padding-left: 0;
	}
</style>
