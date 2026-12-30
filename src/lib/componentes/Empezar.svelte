<script lang="ts">
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { crear, insertar, mesa } from '#lib/laboratorio.svelte.ts';
	import AbrirArchivo from './AbrirArchivo.svelte';

	/** Lo que ofrece un cuaderno vacío. */
	let { paseo }: { paseo: Omit<Trozo, 'id'>[] } = $props();

	const GRAFICA = `import matplotlib.pyplot as plt

def f(x):
    return x**2 - 3

xs = [n / 10 for n in range(-30, 31)]
plt.plot(xs, [f(x) for x in xs])
plt.grid()
plt.show()`;

	function probar() {
		insertar('mcd(48, 18)');
		mesa.panel = 'ayuda';
		mesa.busca = 'mcd';
	}
	const OPCIONES = [
		{
			titulo: 'Hacer una cuenta',
			texto: 'Escribirla y ver el resultado debajo.',
			hacer: () => insertar('(17 + 5) * 3 / 2')
		},
		{
			titulo: 'Escribir una matriz',
			texto: 'En una cuadrícula. El código se escribe solo.',
			hacer: () => crear('matriz')
		},
		{
			titulo: 'Dibujar una función',
			texto: 'Su gráfica. La primera vez descarga 13 MB.',
			hacer: () => insertar(GRAFICA)
		},
		{ titulo: 'Probar un algoritmo', texto: 'Los de las fichas ya están cargados.', hacer: probar },
		{
			titulo: 'Dar un paseo',
			texto: 'Un cuaderno que explica el laboratorio usándolo.',
			hacer: () => almacen.llenarCuaderno('Un paseo por el laboratorio', paseo)
		}
	];
</script>

<section aria-labelledby="empezar">
	<h2 id="empezar">¿Qué quieres hacer?</h2>
	<p class="nota">
		Es Python tal como viene. Escribes en bloques, y cada uno enseña debajo lo que da.
	</p>
	<ul>
		{#each OPCIONES as { titulo, texto, hacer } (titulo)}
			<li>
				<button type="button" onclick={hacer}><b>{titulo}</b><span>{texto}</span></button>
			</li>
		{/each}
		<li>
			<AbrirArchivo>
				<b>Abrir unos datos</b><span>Un archivo .csv, .txt, .json o .py de tu equipo.</span>
			</AbrirArchivo>
		</li>
	</ul>
	<button type="button" onclick={() => insertar()}>Empezar con un bloque vacío</button>
</section>

<style>
	section {
		max-width: 42rem;
	}
	h2 {
		margin: 0.5rem 0;
		font-size: 1.5rem;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: 0 2rem;
		margin: 1.5rem 0;
		padding: 0;
		list-style: none;
	}
	li {
		border-top: 1px solid var(--linea);
	}
	li button,
	li :global(label) {
		display: grid;
		gap: 0.1rem;
		justify-content: start;
		justify-items: start;
		min-height: 0;
		line-height: 1.5;
		width: 100%;
		padding: 0.85rem 0;
		text-align: left;
		font-size: 1rem;
		font-weight: 400;
		border: 0;
		border-radius: 0;
		cursor: pointer;
	}
	li b {
		font-weight: 500;
	}
	li span {
		font-size: 0.9375rem;
		color: var(--gris);
	}
	li button:hover b,
	li :global(label:hover b) {
		text-decoration: underline;
		text-decoration-thickness: 1px;
		text-underline-offset: 0.2em;
	}
</style>
