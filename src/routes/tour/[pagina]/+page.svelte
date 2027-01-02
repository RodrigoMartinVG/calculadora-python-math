<script lang="ts">
	import { untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enlaceNoEntendi } from '#lib/repositorio.ts';
	import Marcas from '#lib/tour/Marcas.svelte';
	import Pagina from '#lib/tour/Pagina.svelte';

	let { data } = $props();

	const enlace = (pagina: string) => resolve('/tour/[pagina]', { pagina });
	const atras = $derived(data.anterior ? enlace(data.anterior.id) : resolve('/tour'));
	const adelante = $derived(
		data.siguiente
			? enlace(data.siguiente.id)
			: resolve('/tour/hasta-aqui/[bloque]', { bloque: data.bloque.numero })
	);
	const hecha = $derived(almacen.tour.hechas.includes(data.pagina.id));

	$effect(() => {
		const { id } = data.pagina;
		untrack(() => almacen.visitarTour(id));
	});

	/** Con las flechas se pasa de página, salvo mientras se escribe. */
	function teclas(evento: KeyboardEvent) {
		const { key, target, altKey, ctrlKey, metaKey, shiftKey } = evento;
		const destino = { ArrowLeft: atras, ArrowRight: adelante }[key];
		// Las usa antes quien las necesite, como el paso a paso.
		if (!destino || evento.defaultPrevented || mesa.buscando) return;
		if (altKey || ctrlKey || metaKey || shiftKey) return;
		if ((target as HTMLElement).closest?.('input, textarea, [contenteditable]')) return;
		evento.preventDefault();
		goto(destino);
	}
</script>

<svelte:head><title>{data.pagina.titulo} · El tour de Python</title></svelte:head>
<svelte:window onkeydown={teclas} />

<div class="arriba">
	<p class="etapa">
		<a href={resolve('/tour')}>El tour de Python</a> · {data.bloque.titulo}
	</p>
	<Marcas paginas={data.paginas} ahora={data.numero} />
</div>

{#if data.numero === 0}
	<p class="abre">
		<strong>{data.bloque.pregunta}</strong>
		{#if data.bloque.programa}
			En este bloque vas a hacer un programa que {data.bloque.programa}.
		{:else}
			Estas páginas van cada una por su cuenta: mira la que te haga falta.
		{/if}
	</p>
{/if}
{#key data.pagina.id}<Pagina pagina={data.pagina} />{/key}

<nav aria-label="Páginas del tour">
	<a class="boton" href={atras}>← {data.anterior?.titulo ?? 'Todas las páginas'}</a>
	<p class="nota">
		<span class="atajo">Con el teclado, <kbd>←</kbd> y <kbd>→</kbd>.</span>
		<a
			href={enlaceNoEntendi('El tour de Python', data.pagina.titulo)}
			target="_blank"
			rel="noopener"
		>
			Avisar de que no se entiende
		</a>
	</p>
	<a class={['boton', { principal: hecha }]} href={adelante}>
		{data.siguiente?.titulo ?? 'Terminar'} →
	</a>
</nav>

<style>
	.arriba {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem 1rem;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 1rem;
		padding-bottom: 0.6rem;
		border-bottom: 1px solid var(--linea);
	}
	.etapa {
		margin: 0;
	}
	.abre {
		margin: 0 0 1rem;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		align-items: center;
		justify-content: space-between;
		margin-top: 1.25rem;
	}
	.nota {
		margin: 0;
		font-size: 0.875rem;
	}
	kbd {
		padding: 0 0.35rem;
		font: 0.8125rem var(--mono);
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	.atajo {
		margin-right: 1rem;
	}
	@media (pointer: coarse) {
		.atajo {
			display: none;
		}
	}
	/* En un teléfono, atrás y adelante en la misma fila. */
	@media (max-width: 40rem) {
		.nota {
			order: 1;
			flex-basis: 100%;
			text-align: center;
		}
		.boton {
			max-width: calc(50% - 0.25rem);
			line-height: 1.25;
		}
		.boton:last-child {
			text-align: right;
		}
	}
</style>
