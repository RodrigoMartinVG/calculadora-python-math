<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import Search from '@lucide/svelte/icons/search';
	import { page } from '$app/state';
	import type { Entrada } from '#lib/server/consulta.ts';
	import { buscarEn } from './buscar.ts';
	import { direccion } from './enlaces.ts';
	import { iconoDe } from './iconos.ts';

	/** La portada de Consulta: buscar, o entrar por un tema. */
	interface Props {
		indice: Entrada[];
		busca: string;
		/** En el laboratorio se pueden traer librerías. */
		alTraer?: () => void;
	}
	let { indice, busca = $bindable(), alTraer }: Props = $props();

	const enMesa = $derived(page.route.id === '/laboratorio');
	const TOPE = 20;
	const { hallado, justo } = $derived(buscarEn(indice, busca));
	const de = (que: Entrada['que']) => indice.filter((entrada) => entrada.que === que);
	const temas = $derived(de('Tema').filter(({ ruta }) => ruta !== 'python'));
	const python = $derived(indice.find(({ ruta }) => ruta === 'python'));
	const enCodigo = ({ que }: Entrada) => !['Tema', 'Cómo se hace', 'Tropiezo'].includes(que);

	let resultados = $state<HTMLElement>();
	/** Con Intro se abre lo primero. */
	function abrir(evento: SubmitEvent) {
		evento.preventDefault();
		resultados?.querySelector('a')?.click();
	}
</script>

{#snippet pieza({ ruta, texto, de }: Entrada)}
	{const Icono = $derived(iconoDe(ruta))}
	<a class="pieza" href={direccion(ruta)}>
		<Icono /><b>{texto}</b><span class="de">{de}</span>
	</a>
{/snippet}

{#if !enMesa}
	<h1>Consulta</h1>
	<p class="lectura">
		Qué hay y cómo se usa: tus algoritmos, las librerías de Python y cómo se hace lo de cada día.
		Todo lo que ves se puede probar.
	</p>
{/if}

<form role="search" onsubmit={abrir}>
	<Search />
	<input
		type="search"
		aria-label="Buscar en Consulta"
		placeholder="Buscar: ordenar, raíz, mcd…"
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
		bind:value={busca}
	/>
</form>

{#if busca.trim()}
	<div bind:this={resultados}>
		{#if hallado.length}
			<ul class="pieza filas hallado" aria-label="Resultados">
				{#each hallado.slice(0, TOPE) as entrada (entrada.ruta)}
					<li>
						<a href={direccion(entrada.ruta)}>
							<span class="que">{entrada.que}</span>
							{#if enCodigo(entrada)}<code>{entrada.texto}</code>{:else}<b>{entrada.texto}</b>{/if}
							<span class="de">{entrada.de}</span>
						</a>
					</li>
				{/each}
			</ul>
		{/if}
		<p class="nota" role="status">
			{#if !hallado.length}
				No hay nada con «{busca}». Prueba a decir qué quieres hacer, como «ordenar una lista», o
				entra por un tema: bórralo y los verás.
			{:else if !justo}
				Nada lleva todas esas palabras. Esto es lo que más se parece.
			{:else if hallado.length > TOPE}
				Los {TOPE} que más se parecen, de {hallado.length}.
			{:else}
				{hallado.length === 1 ? '1 resultado' : `${hallado.length} resultados`}.
			{/if}
		</p>
	</div>
{:else}
	<ul class="temas" aria-label="Temas">
		{#each temas as tema (tema.ruta)}<li>{@render pieza(tema)}</li>{/each}
	</ul>
	{#if python}
		<ul class="temas solo" aria-label="El lenguaje"><li>{@render pieza(python)}</li></ul>
	{/if}

	<h2>Por su nombre</h2>
	<dl class="pieza filas">
		<div>
			<dt>Algoritmos</dt>
			<dd>
				{#each de('Algoritmo') as { ruta, texto } (ruta)}
					<a href={direccion(ruta)}>{texto}</a>
				{/each}
			</dd>
		</div>
		<div>
			<dt>Librerías</dt>
			<dd>
				{#each de('Librería') as { ruta, texto } (ruta)}
					<a href={direccion(ruta)}>{texto}</a>
				{/each}
			</dd>
		</div>
	</dl>
	{#if alTraer}
		<button type="button" onclick={alTraer}><Download />Traer otra librería</button>
	{/if}
{/if}

<style>
	p.lectura {
		margin: 1rem 0 0;
	}
	form {
		position: relative;
		margin-top: 1.5rem;
	}
	.lectura + form {
		max-width: 42rem;
	}
	form > :global(.lucide-icon) {
		position: absolute;
		top: calc(50% - 0.5rem);
		left: 0.85rem;
		color: var(--gris);
		pointer-events: none;
	}
	form input {
		width: 100%;
		padding-left: 2.4rem;
		font-family: var(--letra);
	}
	a {
		text-decoration: none;
	}
	.de {
		color: var(--gris);
	}
	.temas {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 14.5rem), 1fr));
		gap: 0.75rem;
		margin: 1.5rem 0 0;
		padding: 0;
		list-style: none;
	}
	.temas.solo {
		grid-template-columns: minmax(0, 1fr);
		margin-top: 0.75rem;
	}
	.temas a {
		display: grid;
		grid-template-columns: 1.6rem minmax(0, 1fr);
		align-content: start;
		height: 100%;
		padding: 0.85rem 1rem;
		transition: border-color 0.15s;
	}
	.temas a:hover {
		border-color: var(--acento);
	}
	.temas :global(.lucide-icon) {
		margin-top: 0.3rem;
		color: var(--acento);
	}
	.temas b {
		font-weight: 600;
	}
	.temas .de {
		grid-column: 2;
		font-size: 0.875rem;
	}
	dl {
		margin-bottom: 1rem;
	}
	dl div {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		padding: 0.75rem 1rem;
	}
	dt {
		color: var(--gris);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.35rem;
		margin: 0;
		font: 0.875rem/1.7 var(--mono);
	}
	dd a {
		padding: 0 0.4rem;
		border-radius: 4px;
	}
	dd a:hover {
		background: var(--sutil);
	}
	@media (max-width: 34rem) {
		dl div {
			display: block;
		}
		dd {
			margin: 0.25rem -0.4rem 0;
		}
	}
	.hallado {
		margin-top: 1rem;
		max-width: 42rem;
	}
	.hallado a {
		display: block;
		padding: 0.6rem 1rem;
	}
	.hallado b {
		font-weight: 500;
	}
	.hallado code {
		font-weight: 600;
	}
	.hallado .de {
		display: -webkit-box;
		overflow: hidden;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}
	.que {
		float: right;
		margin-left: 1rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	@media (pointer: coarse) {
		dd a {
			padding: 0.35rem 0.4rem;
		}
	}
</style>
