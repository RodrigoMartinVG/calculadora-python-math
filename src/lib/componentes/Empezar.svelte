<script lang="ts">
	import Calculator from '@lucide/svelte/icons/calculator';
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import FolderOpen from '@lucide/svelte/icons/folder-open';
	import Footprints from '@lucide/svelte/icons/footprints';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import Plus from '@lucide/svelte/icons/plus';
	import Workflow from '@lucide/svelte/icons/workflow';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { crear, insertar, mesa } from '#lib/laboratorio.svelte.ts';
	import AbrirArchivo from './AbrirArchivo.svelte';
	import MenuCrear from './MenuCrear.svelte';

	/** Lo que ofrece un cuaderno vacío. */
	let { paseo }: { paseo: Omit<Trozo, 'id'>[] } = $props();

	function probar() {
		insertar('mcd(48, 18)');
		mesa.consultar('algoritmo/mcd');
		mesa.zona = 'centro';
	}
	const OPCIONES = [
		{
			titulo: 'Hacer una cuenta',
			Icono: Calculator,
			texto: 'Escribirla y ver el resultado debajo.',
			hacer: () => insertar('(17 + 5) * 3 / 2')
		},
		{
			titulo: 'Escribir una matriz',
			Icono: Grid,
			texto: 'En una cuadrícula. El código se escribe solo.',
			hacer: () => crear('matriz')
		},
		{
			titulo: 'Dibujar una función',
			Icono: ChartSpline,
			texto: 'Escribes la fórmula y la curva sale mientras.',
			hacer: () => crear('funcion')
		},
		{
			titulo: 'Probar un algoritmo',
			Icono: Workflow,
			texto: 'Los de las fichas ya están cargados.',
			hacer: probar
		},
		{
			titulo: 'Dar un paseo',
			Icono: Footprints,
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
		{#each OPCIONES as { titulo, Icono, texto, hacer } (titulo)}
			<li>
				<button type="button" onclick={hacer}><Icono /><b>{titulo}</b><span>{texto}</span></button>
			</li>
		{/each}
		<li>
			<AbrirArchivo>
				<FolderOpen /><b>Abrir unos datos</b><span>
					Un archivo .csv, .txt, .json o .py de tu equipo.
				</span>
			</AbrirArchivo>
		</li>
	</ul>
	<div class="fila">
		<button type="button" onclick={() => insertar()}><Plus />Empezar con un bloque vacío</button>
		<MenuCrear lugar={0} texto="Crear otra cosa" />
	</div>
</section>

<style>
	section {
		max-width: 44rem;
	}
	h2 {
		margin: 0.5rem 0;
		font-size: 1.375rem;
	}
	ul {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
		gap: 0.75rem;
		margin: 1.25rem 0;
		padding: 0;
		list-style: none;
	}
	li button,
	li :global(label) {
		display: grid;
		grid-template-columns: 1.6rem minmax(0, 1fr);
		align-content: start;
		gap: 0 0.25rem;
		align-items: center;
		height: 100%;
		width: 100%;
		min-height: 0;
		padding: 0.8rem 1rem;
		font-size: 0.9375rem;
		font-weight: 400;
		line-height: 1.5;
		text-align: left;
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 8px;
		cursor: pointer;
	}
	li button:hover,
	li :global(label:hover) {
		border-color: var(--acento);
	}
	li :global(.lucide-icon) {
		color: var(--acento);
	}
	li b {
		font-weight: 500;
	}
	li span {
		grid-column: 2;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.fila > :global(button) {
		background: var(--pieza);
	}
</style>
