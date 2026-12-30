<script lang="ts">
	import { page } from '$app/state';
	import type { Entrada } from '#lib/server/consulta.ts';
	import { buscarEn } from './buscar.ts';
	import { direccion } from './enlaces.ts';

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
	const hallado = $derived(buscarEn(indice, busca));
	const de = (que: Entrada['que']) => indice.filter((entrada) => entrada.que === que);
	const temas = $derived(de('Tema').filter(({ ruta }) => ruta !== 'python'));
	const python = $derived(indice.find(({ ruta }) => ruta === 'python'));
	const enCodigo = ({ que }: Entrada) => que !== 'Tema' && que !== 'Cómo se hace';

	let resultados = $state<HTMLElement>();
	/** Con Intro se abre lo primero. */
	function abrir(evento: SubmitEvent) {
		evento.preventDefault();
		resultados?.querySelector('a')?.click();
	}
</script>

{#if !enMesa}
	<h1>Consulta</h1>
	<p class="lectura">
		Qué hay y cómo se usa: tus algoritmos, las librerías de Python y cómo se hace lo de cada día.
		Todo lo que ves se puede probar.
	</p>
{/if}

<form role="search" onsubmit={abrir}>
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
			<ul class="hallado" aria-label="Resultados">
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
				No hay nada con «{busca}». Prueba con una palabra más corta.
			{:else if hallado.length > TOPE}
				Los {TOPE} que más se parecen, de {hallado.length}.
			{:else}
				{hallado.length === 1 ? '1 resultado' : `${hallado.length} resultados`}.
			{/if}
		</p>
	</div>
{:else}
	<ul class="temas" aria-label="Temas">
		{#each temas as { ruta, texto, de } (ruta)}
			<li>
				<a href={direccion(ruta)}><b>{texto}</b><span class="de">{de}</span></a>
			</li>
		{/each}
	</ul>
	{#if python}
		<ul class="temas aparte" aria-label="El lenguaje">
			<li>
				<a href={direccion(python.ruta)}>
					<b>{python.texto}</b><span class="de">{python.de}</span>
				</a>
			</li>
		</ul>
	{/if}

	<h2>Por su nombre</h2>
	<dl>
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
		<button type="button" onclick={alTraer}>Traer otra librería</button>
	{/if}
{/if}

<style>
	p.lectura {
		margin: 1rem 0 0;
	}
	form {
		margin-top: 1.75rem;
	}
	.lectura + form {
		max-width: 42rem;
	}
	input {
		width: 100%;
		font-family: var(--letra);
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	a {
		text-decoration: none;
	}
	.de {
		display: block;
		color: var(--gris);
	}
	.temas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 0 4rem;
		margin-top: 1.75rem;
	}
	.temas a {
		display: block;
		height: 100%;
		padding: 1rem 0;
		border-top: 1px solid var(--linea);
	}
	.temas b {
		font-size: 1.125rem;
		font-weight: 500;
		letter-spacing: -0.01em;
	}
	.temas a:hover b,
	.hallado a:hover :is(b, code) {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
	.aparte {
		margin-top: 1.75rem;
	}
	dl,
	dd {
		margin: 0;
	}
	dl div {
		display: grid;
		grid-template-columns: 7rem minmax(0, 1fr);
		padding: 0.75rem 0;
		border-top: 1px solid var(--linea);
	}
	dt {
		color: var(--gris);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 1.25rem;
		font: 0.9375rem/1.7 var(--mono);
	}
	dd a:hover {
		text-decoration: underline;
	}
	.hallado {
		margin-top: 1rem;
		max-width: 42rem;
		border-bottom: 1px solid var(--linea);
	}
	.hallado a {
		display: block;
		padding: 0.6rem 0;
		border-top: 1px solid var(--linea);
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
		font-size: 0.875rem;
		color: var(--gris);
	}
	@media (pointer: coarse) {
		dd a {
			padding: 0.35rem 0;
		}
	}
</style>
