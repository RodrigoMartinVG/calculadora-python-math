<script lang="ts">
	import type { Algoritmo, Bloque } from '#lib/fichas.ts';
	import Cambiar from './Cambiar.svelte';
	import CodigoExplicado from './CodigoExplicado.svelte';
	import CodigoTocable from './CodigoTocable.svelte';
	import Ejecutor from './Ejecutor.svelte';
	import Limites from './Limites.svelte';
	import Prediccion from './Prediccion.svelte';
	import PythonNuevo from './PythonNuevo.svelte';

	interface Props {
		id: string;
		algoritmo: Algoritmo;
		bloques: Bloque[];
	}
	let { id, algoritmo, bloques }: Props = $props();
</script>

{#each bloques as bloque, i (i)}
	{#if bloque.tipo === 'texto'}
		{@html bloque.html}
	{:else if bloque.tipo === 'predecir'}
		<CodigoTocable {algoritmo} />
		<Prediccion {bloque} fuente={algoritmo.fuente} />
	{:else if bloque.tipo === 'ejecutar'}
		<Ejecutor {algoritmo} />
	{:else if bloque.tipo === 'lineas'}
		<CodigoExplicado {algoritmo} />
	{:else if bloque.tipo === 'python-nuevo'}
		<PythonNuevo terminos={bloque.terminos} />
	{:else if bloque.tipo === 'cambiar'}
		<Cambiar {id} {algoritmo} {bloque} />
	{:else if bloque.tipo === 'limite'}
		<Limites {algoritmo} casos={bloque.casos} />
	{/if}
{/each}
