<script lang="ts">
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Baldosas from '#lib/componentes/Baldosas.svelte';
	import EsquemaVivo from '#lib/componentes/EsquemaVivo.svelte';
	import Matriz from '#lib/componentes/Matriz.svelte';
	import Seguir from '#lib/componentes/Seguir.svelte';

	let { data } = $props();

	const ficha = $derived(almacen.siguiente(data.fichas) ?? data.fichas[0]);
</script>

<svelte:head>
	<title>Algoritmos</title>
	<meta
		name="description"
		content="Aprende a programar con los algoritmos de las matemáticas, y úsalos para calcular."
	/>
</svelte:head>

<h1>Algoritmos</h1>
<p class="lema">
	Aprende a programar con los algoritmos de las matemáticas, y úsalos para calcular.
</p>

<section class="idea">
	<div>
		<p>
			Un suelo mide 48 por 18 y quieres cubrirlo con baldosas cuadradas, todas iguales y sin cortar
			ninguna. <strong>¿Cuál es la más grande que sirve?</strong>
		</p>
		<p>
			Puedes probarlas una por una, de la de 18 hacia abajo: aciertas en el intento 13. O usar un
			atajo que Euclides describió hace más de dos mil años y que llega en 3 pasos. Las dos formas
			son <strong>algoritmos</strong>: instrucciones tan claras que las puede seguir un ordenador.
		</p>
		<p>
			Aquí cada algoritmo lo haces primero en papel, después lo ves funcionar y al final lo cambias.
			No hace falta saber programar: basta con sumar, multiplicar y dividir. Los programas se
			escriben en Python, un lenguaje de programación, y no hay que instalar nada.
		</p>
	</div>
	<Baldosas />
</section>

<div class="puertas">
	<section>
		<a class="puerta" href={resolve('/aprender')}>
			<div class="muestra">
				{#if ficha}{#key ficha.id}<EsquemaVivo funcion={ficha.funcion} />{/key}{/if}
			</div>
			<h2>Aprender</h2>
			<p>
				{data.fichas.length} algoritmos en orden, desde cero, y más en camino. Cada uno se puede dejar
				a medias y seguir otro día.
			</p>
		</a>
		<p class="seguir"><Seguir fichas={data.fichas} /></p>
	</section>
	<section>
		<a class="puerta" href={resolve('/laboratorio')}>
			<div class="muestra">
				<div class="cuaderno" aria-hidden="true">
					<span>[1]</span><code>A = [[2, 1], [1, 3]]</code>
					<span>[2]</span><code>producto(A, A)</code>
					<Matriz texto="[[5, 5], [5, 10]]" />
				</div>
			</div>
			<h2>Laboratorio</h2>
			<p>Un lugar para escribir tus propios cálculos en Python, con los algoritmos ya cargados.</p>
		</a>
	</section>
</div>

<style>
	h1 {
		margin-top: clamp(1rem, 6vh, 4rem);
		font-size: clamp(2.5rem, 7vw, 4rem);
		letter-spacing: -0.035em;
	}
	.lema {
		max-width: 34rem;
		margin: 1rem 0 0;
		font-size: 1.25rem;
		line-height: 1.5;
		text-wrap: balance;
	}
	.idea {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 2rem 4rem;
		align-items: center;
		margin-top: clamp(2rem, 6vh, 4rem);
	}
	.idea p {
		margin: 0 0 1rem;
	}
	.puertas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 3rem 4rem;
		margin-top: clamp(2.5rem, 8vh, 5rem);
	}
	.puerta {
		display: block;
		text-decoration: none;
	}
	.muestra {
		display: grid;
		align-items: center;
		justify-items: center;
		grid-template-columns: minmax(0, 24rem);
		justify-content: center;
		height: 15rem;
		padding: 0 1.5rem;
		border: 1px solid var(--linea);
		border-radius: 8px;
		transition: border-color 0.2s;
	}
	.cuaderno {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0.75rem 1rem;
		font-family: var(--mono);
	}
	.cuaderno span {
		color: var(--gris);
	}
	.cuaderno > :global(.rueda) {
		grid-column: 2;
		color: var(--acento);
	}
	.puerta:hover .muestra {
		border-color: var(--gris);
	}
	h2 {
		margin: 1.5rem 0 0.35rem;
		font-size: 1.5rem;
	}
	.puerta p {
		margin: 0;
		color: var(--gris);
	}
	.seguir {
		margin: 1rem 0 0;
	}
</style>
