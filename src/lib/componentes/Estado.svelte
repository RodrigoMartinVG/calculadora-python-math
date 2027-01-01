<script lang="ts">
	import { page } from '$app/state';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { calculadora } from '#lib/calculadora/calculadora.svelte.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { python as deFichas } from '#lib/python/python.svelte.ts';
	import Segundos from './Segundos.svelte';

	/** Cómo está el Python de la página en la que se está, y qué hace. */
	const enLaboratorio = $derived(page.route.id === '/laboratorio');
	const conEjemplos = $derived(/^\/(consulta|tour)/.test(page.route.id ?? ''));
	/** El de un cuaderno, que dice además qué está haciendo. */
	const sesion = $derived(
		enLaboratorio
			? enCurso()
			: page.route.id === '/calculadora' && almacen.abierto
				? calculadora.sesion
				: null
	);
	const python = $derived(sesion?.python ?? (conEjemplos ? aparte : deFichas));
	const enMarcha = $derived(python.estado === 'listo' ? (sesion?.ahora ?? null) : null);
	/** Lo que termina en un instante no se dice: sería un parpadeo. */
	let ahora = $state.raw<typeof enMarcha>(null);
	$effect(() => {
		const nuevo = enMarcha;
		const reloj = setTimeout(() => (ahora = nuevo), nuevo ? 300 : 0);
		return () => clearTimeout(reloj);
	});
	const que = $derived.by(() => {
		if (!ahora) return '';
		const { clave } = ahora;
		if (!enLaboratorio) return '';
		if (typeof clave === 'string') return clave;
		const lugar = almacen.bloques.findIndex(({ id }) => id === clave) + 1;
		return lugar ? `el bloque ${lugar}` : '';
	});
</script>

<span
	role="status"
	class={['python', python.estado, { trabajando: ahora }]}
	title={python.version && `Python ${python.version}`}
>
	{#if python.estado === 'cargando'}
		Preparando Python…
	{:else if ahora}
		{python.aviso || (enLaboratorio ? `Ejecutando ${que}` : 'Calculando')}
		<Segundos desde={ahora.desde} />
	{:else if python.estado === 'listo'}
		Python listo
	{:else if python.estado === 'fallo'}
		Python no se pudo cargar
	{/if}
</span>

<style>
	.python:not(.apagado) {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		padding: 0.1rem 0.7rem;
		font-size: 0.875rem;
		white-space: nowrap;
		color: var(--gris);
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	/* Gris mientras se prepara, verde si espera y azul si trabaja. */
	.python:not(.apagado)::before {
		width: 0.5rem;
		height: 0.5rem;
		background: var(--tenue);
		border-radius: 50%;
		content: '';
	}
	.python.listo::before {
		background: var(--bien);
	}
	.python.trabajando {
		color: var(--acento);
		border-color: color-mix(in srgb, var(--acento), transparent 65%);
	}
	.python.trabajando::before {
		background: var(--acento);
	}
	.python.fallo::before {
		background: var(--mal);
	}
	/* En un teléfono no cabe. Lo que se ejecuta ya dice cómo va. */
	@media (max-width: 34rem) {
		.python.python {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
