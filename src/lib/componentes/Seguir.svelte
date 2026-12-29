<script lang="ts">
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { PASOS, type FichaBreve } from '#lib/fichas.ts';

	let { fichas }: { fichas: FichaBreve[] } = $props();

	const ficha = $derived(almacen.siguiente(fichas));
	const empezada = $derived(ficha ? almacen.avance(ficha.id).paso : undefined);
	const paso = $derived(PASOS.find(({ id }) => id === empezada) ?? PASOS[0]);
</script>

{#if ficha}
	<a href={resolve('/fichas/[ficha]/[paso]', { ficha: ficha.id, paso: paso.id })}>
		{#if empezada}
			Seguir con <b>{ficha.titulo}</b>, en {paso.titulo} →
		{:else}
			{almacen.ultima ? 'Seguir con' : 'Empezar por'} <b>{ficha.titulo}</b> →
		{/if}
	</a>
{/if}

<style>
	a {
		text-decoration: none;
	}
	a:hover b {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
</style>
