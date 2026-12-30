<script lang="ts">
	import ArrowLeft from '@lucide/svelte/icons/arrow-left';
	import House from '@lucide/svelte/icons/house';
	import Pin from '@lucide/svelte/icons/pin';
	import { tick, untrack } from 'svelte';
	import { preloadData } from '$app/navigation';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import type {
		AlgoritmoExplicado,
		Entrada,
		LibreriaExplicada,
		Tema as UnTema
	} from '#lib/server/consulta.ts';
	import Algoritmo from './Algoritmo.svelte';
	import { paginaDe } from './buscar.ts';
	import { abrirAncla, direccion } from './enlaces.ts';
	import Inicio from './Inicio.svelte';
	import Libreria from './Libreria.svelte';
	import Tema from './Tema.svelte';
	import Traer from './Traer.svelte';

	/** Consulta, a la derecha del laboratorio: las mismas páginas, sin dejar el cuaderno. */
	let { indice }: { indice: Entrada[] } = $props();

	interface Pagina {
		ruta: string;
		tema?: UnTema;
		algoritmo?: AlgoritmoExplicado;
		libreria?: LibreriaExplicada;
	}
	let pagina = $state.raw<Pagina>({ ruta: '' });
	let fallo = $state('');
	let caja = $state<HTMLElement>();

	const [ruta = '', ancla = ''] = $derived(mesa.ruta.split('#'));

	/** Trae la página que se pide. Mientras llega, sigue la de antes. */
	async function traer(ruta: string, ancla: string) {
		fallo = '';
		if (ruta !== pagina.ruta) {
			let nueva: Pagina = { ruta };
			if (ruta && ruta !== 'traer') {
				const traida = await preloadData(direccion(ruta)).catch(() => null);
				if (ruta !== mesa.ruta.split('#')[0]) return; // ya se pidió otra
				if (traida?.type !== 'loaded') {
					fallo = 'Esta página no se pudo traer. Revisa la conexión y vuelve a intentarlo.';
					return;
				}
				nueva = { ruta, ...traida.data };
			}
			pagina = nueva;
			await tick();
			caja?.closest('.corre')?.scrollTo(0, 0);
		}
		if (caja && ancla) abrirAncla(caja, ancla);
	}
	$effect(() => {
		const [r, a] = [ruta, ancla];
		untrack(() => void traer(r, a));
	});

	/** La página de lo que hay debajo del cursor. */
	const debajo = $derived.by(() => {
		if (!mesa.palabra) return '';
		const codigo =
			mesa.archivo === null
				? almacen.bloques.map((b) => (b.nota ? '' : b.codigo)).join('\n')
				: (almacen.archivos[mesa.archivo] ?? '');
		return paginaDe(indice, mesa.palabra, codigo);
	});
	// Solo al cambiar lo que hay en el cursor, y no al volver a la portada con él en el mismo sitio.
	// Se espera un momento: al moverlo por una línea se pasa por encima de muchas cosas.
	$effect(() => {
		if (!debajo || untrack(() => mesa.fijado || debajo === mesa.ruta)) return;
		const reloj = setTimeout(() => mesa.consultar(debajo, false), 300);
		return () => clearTimeout(reloj);
	});

	/** Los enlaces a otra página de Consulta se abren aquí mismo. */
	function alPulsar(evento: MouseEvent) {
		if (evento.metaKey || evento.ctrlKey || evento.shiftKey) return;
		const enlace = (evento.target as Element).closest<HTMLAnchorElement>('a[href]');
		const raiz = new URL(direccion(''), location.href);
		if (!enlace || enlace.dataset.aparte || !enlace.href.startsWith(raiz.href)) return;
		evento.preventDefault();
		mesa.consultar(enlace.href.slice(raiz.href.length));
	}
</script>

<!-- Lo que se pulsa son los enlaces, que ya atienden al teclado. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<section aria-label="Consulta" bind:this={caja} onclick={alPulsar}>
	{#if mesa.ruta}
		<div class="mandos">
			<button type="button" class="discreto" onclick={() => mesa.volver()}>
				<ArrowLeft />Atrás
			</button>
			<button type="button" class="discreto" onclick={() => mesa.consultar('')}>
				<House />Inicio
			</button>
			<button
				type="button"
				class="discreto fijar"
				aria-pressed={mesa.fijado}
				title="Fijada, no cambia al mover el cursor por el código"
				onclick={() => (mesa.fijado = !mesa.fijado)}
			>
				<Pin class={mesa.fijado ? 'lleno' : ''} />{mesa.fijado ? 'Fijada' : 'Fijar'}
			</button>
		</div>
	{/if}
	{#if mesa.fijado && debajo && debajo.split('#')[0] !== ruta}
		<p class="nota">
			En el cursor: <a href={direccion(debajo)}><code>{mesa.palabra}</code></a>
		</p>
	{/if}
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}

	{#if pagina.tema}
		<Tema tema={pagina.tema} />
	{:else if pagina.algoritmo}
		{#key pagina.ruta}<Algoritmo algoritmo={pagina.algoritmo} />{/key}
	{:else if pagina.libreria}
		{#key pagina.ruta}<Libreria libreria={pagina.libreria} />{/key}
	{:else if pagina.ruta === 'traer'}
		<Traer {indice} />
	{:else}
		<Inicio {indice} bind:busca={mesa.busca} alTraer={() => mesa.pedirLibreria('')} />
	{/if}
	{#if pagina.ruta && pagina.ruta !== 'traer'}
		<p class="nota">
			<a href={direccion(mesa.ruta)} data-aparte="si">Abrir a pantalla completa</a>
		</p>
	{/if}
</section>

<style>
	.mandos {
		position: sticky;
		top: -1.25rem; /* lo que separa el panel de su borde */
		z-index: 1;
		display: flex;
		gap: 0.25rem;
		margin: -1.25rem 0 0.75rem -0.5rem;
		padding: 0.5rem 0;
		background: var(--lado);
	}
	.mandos button {
		gap: 0.35rem;
		min-height: 2.25rem;
		padding: 0 0.5rem;
		font-size: 0.875rem;
	}
	.fijar {
		margin-left: auto;
	}
	.fijar[aria-pressed='true'] {
		color: var(--acento);
	}
	.nota {
		margin: 0 0 1rem;
	}
	.nota:last-child {
		margin: 2rem 0 0;
	}
	section :global(h2) {
		font-size: 1rem;
	}
	section :global(h2:not(.titulo)) {
		margin: 1.75rem 0 0.5rem;
	}
	section :global(h2.titulo) {
		font-size: 1.25rem;
	}
	section :global(form[role='search']) {
		margin-top: 0;
	}
	section :global(dl div) {
		display: block;
	}
	@media (max-width: 62rem) {
		.mandos {
			top: -1rem;
			margin-top: -1rem;
		}
		.mandos button {
			min-height: 2.75rem;
		}
	}
</style>
