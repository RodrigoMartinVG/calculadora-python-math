<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import BookOpen from '@lucide/svelte/icons/book-open';
	import Calculator from '@lucide/svelte/icons/calculator';
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import GraduationCap from '@lucide/svelte/icons/graduation-cap';
	import Search from '@lucide/svelte/icons/search';
	import { resolve } from '$app/paths';
	import Baldosas from '#lib/componentes/Baldosas.svelte';
	import EsquemaVivo from '#lib/componentes/EsquemaVivo.svelte';
	import Matriz from '#lib/componentes/Matriz.svelte';
	import Seguir from '#lib/componentes/Seguir.svelte';
	import { REPOSITORIO } from '#lib/repositorio.ts';

	let { data } = $props();
</script>

<svelte:head>
	<title>Algoritmos</title>
	<meta
		name="description"
		content="Aprende a programar con los algoritmos de las matemáticas, desde cero y en español, y úsalos para calcular."
	/>
</svelte:head>

<div class="inicio">
	<div>
		<h1>Aprende a programar con los algoritmos de las matemáticas</h1>
		<p class="lema">
			Una calculadora te da el resultado. Aquí ves <strong>cómo lo consigue</strong>: haces cada
			algoritmo a mano, lo ves funcionar paso a paso y lo cambias. Después, lo usas para calcular.
		</p>
		<Seguir fichas={data.fichas} cierres={data.cierres}>
			<a class="boton" href={resolve('/calculadora')}>Hacer una cuenta</a>
		</Seguir>
		<p class="nota">
			¿No has programado nunca? <a href={resolve('/tour')}>El tour de Python</a> te enseña lo mínimo
			en {data.paginasDelTour} páginas cortas.
		</p>
		<p class="nota">Desde cero y en español. Sin instalar nada ni crear una cuenta.</p>
	</div>
	<Baldosas />
</div>

<h2>¿Qué quieres hacer?</h2>
<div class="puertas">
	<a class="pieza puerta" href={resolve('/aprender')}>
		<div class="muestra" aria-hidden="true"><EsquemaVivo funcion="mcd" /></div>
		<span class="zona"><GraduationCap />Aprender</span>
		<h3>Aprender a programar</h3>
		<p>
			{data.fichas.length} algoritmos en orden, desde el primero. Cada uno se puede dejar a medias y seguir
			otro día.
		</p>
	</a>
	<a class="pieza puerta" href={resolve('/calculadora')}>
		<div class="muestra" aria-hidden="true">
			<div class="cuenta">
				<Matriz texto="[[2, 1], [5, 3]]" /><sup>−1</sup> =
				<Matriz texto="[[3, -1], [-5, 2]]" />
				<code>A.inv()</code>
			</div>
		</div>
		<span class="zona"><Calculator />Calculadora</span>
		<h3>Hacer una cuenta</h3>
		<p>
			Matrices y fórmulas, escritas como en papel. Pulsas lo que quieres y sale el resultado, con el
			código que lo calcula.
		</p>
	</a>
	<a class="pieza puerta" href={resolve('/laboratorio')}>
		<div class="muestra" aria-hidden="true">
			<div class="cuaderno">
				<span>[1]</span><code>notas = [7, 4, 9, 8]</code>
				<span>[2]</span><code>sum(notas) / len(notas)</code>
				<code class="da">7.0</code>
			</div>
		</div>
		<span class="zona"><FlaskConical />Laboratorio</span>
		<h3>Escribir tus programas</h3>
		<p>
			Cuadernos de Python para probar ideas y guardarlas, con datos, gráficas y funciones tuyas. Si
			no sabes cómo empezar, un formulario escribe el código.
		</p>
	</a>
	<a class="pieza puerta" href={resolve('/consulta')}>
		<div class="muestra" aria-hidden="true">
			<div class="busqueda">
				<p><Search />¿Cómo se hace?</p>
				{#each data.preguntas as pregunta (pregunta)}<p>{pregunta}</p>{/each}
			</div>
		</div>
		<span class="zona"><BookOpen />Consulta</span>
		<h3>Saber cómo se hace algo</h3>
		<p>Se busca por lo que quieres hacer. Cada respuesta es un ejemplo corto que se ejecuta ahí.</p>
	</a>
</div>

<h2>Cómo se aprende aquí</h2>
<p class="lectura">
	Un <strong>algoritmo</strong> son instrucciones tan claras que las puede seguir un ordenador. Cada uno
	tiene su ficha, y todas siguen el mismo camino.
</p>
<ol class="camino">
	<li>
		<h3>Lo entiendes</h3>
		<p>
			Empieza con un problema corriente, como el del suelo. Lo haces en papel, adivinas qué va a
			pasar y ves moverse el dibujo con cada línea del programa.
		</p>
	</li>
	<li>
		<h3>Lo pones a prueba</h3>
		<p>
			Cambias el código, buscas con qué datos falla y lo comparas con otras maneras de hacer lo
			mismo.
		</p>
	</li>
	<li>
		<h3>Lo usas</h3>
		<p>
			Ves cómo se hace en un programa de verdad, con las librerías que usa todo el mundo, y
			resuelves con él problemas nuevos.
		</p>
	</li>
</ol>
<p class="lectura">
	No hace falta saber programar. Para empezar basta con sumar, multiplicar y dividir. Los programas
	se escriben en Python, y cada pieza del lenguaje se explica la primera vez que hace falta.
</p>

<h2>Hasta dónde llega</h2>
<p class="lectura">
	Son cuatro bloques de cuatro etapas. Esto es lo que podrás hacer al terminar cada uno.
</p>
<ol class="pieza filas bloques">
	{#each data.bloques as { titulo, podras, desde, hasta } (titulo)}
		<li>
			<a href={resolve('/aprender/[etapa]', { etapa: `${desde}` })}>
				<span>
					<strong>{titulo}</strong>
					<span class="podras">{@html podras}</span>
				</span>
				<span class="etapas">Etapas {desde} a {hasta}</span>
				<ArrowRight />
			</a>
		</li>
	{/each}
</ol>

<p class="nota final">
	Todo ocurre en tu navegador. Lo que escribes y por dónde vas se quedan ahí, y puedes guardar una
	copia. El código de esta web se puede leer <a href={REPOSITORIO}>en GitHub</a>.
</p>

<style>
	.inicio {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
		gap: 2rem 3rem;
		align-items: center;
		margin-top: clamp(0rem, 3vh, 2rem);
	}
	h1 {
		font-size: clamp(2rem, 4.5vw, 2.75rem);
		line-height: 1.12;
		letter-spacing: -0.03em;
		text-wrap: balance;
	}
	.lema {
		max-width: 34rem;
		margin: 1.25rem 0 0;
		font-size: 1.125rem;
		line-height: 1.55;
	}
	h2 {
		margin: clamp(3rem, 8vh, 4.5rem) 0 1rem;
		font-size: 1.5rem;
	}
	h2 + .lectura {
		margin-top: 0;
	}
	h3 {
		margin: 0;
		font-size: 1.125rem;
	}
	.puertas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 22rem), 1fr));
		gap: 1rem;
	}
	.puerta {
		text-decoration: none;
		transition: border-color 0.2s;
	}
	.puerta:hover {
		border-color: var(--acento);
	}
	.puerta > :not(.muestra) {
		margin-inline: 1.25rem;
	}
	.puerta > p {
		margin-block: 0.35rem 1.25rem;
		color: var(--gris);
	}
	.muestra {
		display: grid;
		align-items: center;
		grid-template-columns: minmax(0, 18rem);
		justify-content: center;
		height: 11rem;
		padding: 0 1.25rem;
		background: var(--resultado);
		border-bottom: 1px solid var(--linea);
		border-radius: 7px 7px 0 0;
	}
	.zona {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		margin-top: 1.1rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.zona > :global(.lucide-icon) {
		color: var(--acento);
	}
	.cuaderno {
		display: grid;
		grid-template-columns: auto auto;
		gap: 0.6rem 0.75rem;
		justify-content: center;
		font-family: var(--mono);
		font-size: 0.875rem;
	}
	.cuaderno span {
		color: var(--gris);
	}
	.da {
		grid-column: 2;
		color: var(--acento);
	}
	.cuenta {
		display: grid;
		grid-template-columns: repeat(4, auto);
		gap: 0.75rem 0.5rem;
		align-items: center;
		justify-content: center;
		font-family: var(--mono);
	}
	.cuenta sup {
		align-self: start;
		margin-left: -0.35rem;
		font-size: 0.8125rem;
	}
	.cuenta > :global(.rueda:nth-last-child(2)) {
		color: var(--acento);
	}
	.cuenta code {
		grid-column: 1 / -1;
		color: var(--gris);
		text-align: center;
	}
	.busqueda {
		overflow: hidden;
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 6px;
	}
	.busqueda p {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin: 0;
		padding: 0.4rem 0.75rem;
		font-size: 0.875rem;
	}
	.busqueda p:first-child {
		color: var(--gris);
		border-bottom: 1px solid var(--linea);
	}
	.camino {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(100%, 16rem), 1fr));
		gap: 1.5rem 2rem;
		margin: 1.75rem 0;
		padding: 0;
		list-style: none;
		counter-reset: paso;
	}
	.camino li {
		padding-top: 0.9rem;
		border-top: 1px solid var(--tenue);
	}
	.camino h3::before {
		margin-right: 0.6rem;
		font: 500 0.9375rem var(--mono);
		color: var(--gris);
		content: counter(paso);
		counter-increment: paso;
	}
	.camino p {
		margin: 0.35rem 0 0;
	}
	.podras::first-letter {
		text-transform: uppercase;
	}
	.bloques {
		margin-top: 1.25rem;
	}
	.bloques a {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto auto;
		gap: 0.25rem 1rem;
		align-items: center;
		padding: 0.9rem 1.25rem;
	}
	.podras {
		display: block;
		/* La frase viene del recorrido, donde sigue a «Al terminar podrás». */
		color: var(--gris);
	}
	.etapas {
		font-size: 0.875rem;
		color: var(--gris);
	}
	.nota {
		margin: 1rem 0 0;
	}
	.final {
		max-width: 42rem;
		margin-top: 2rem;
	}
	@media (width < 30rem) {
		.etapas {
			display: none;
		}
	}
</style>
