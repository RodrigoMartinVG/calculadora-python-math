<script lang="ts">
	import Minus from '@lucide/svelte/icons/minus';
	import Plus from '@lucide/svelte/icons/plus';
	import Dices from '@lucide/svelte/icons/dices';
	import Eraser from '@lucide/svelte/icons/eraser';
	import Square from '@lucide/svelte/icons/square';
	import Formula from '#lib/componentes/Formula.svelte';
	import Menu from '#lib/componentes/Menu.svelte';
	import { enfocar, pasar } from '#lib/crear/cuadricula.ts';
	import { repartir } from '#lib/crear/python.ts';
	import { calculadora, type Leido } from './calculadora.svelte.ts';
	import { MAX_LADO } from './guardado.ts';
	import { enLatex, type Matriz } from './operacion.ts';

	/** Una matriz, casilla a casilla. En cada una vale lo mismo que en una fórmula. */
	let { nombre, leida }: { nombre: string; leida: Leido<Matriz> } = $props();

	const filas = $derived(calculadora.matriz(nombre));
	const [alto, ancho] = $derived([filas.length, filas[0]!.length]);
	let tabla = $state<HTMLTableElement>();

	/** Cada columna, tan ancha como lo más largo que tiene. */
	const anchos = $derived(
		filas[0]!.map((_, j) => Math.min(16, Math.max(3, ...filas.map((fila) => fila[j]!.length))))
	);
	/** Si todo son números, o si no cabe, lo que se ha entendido es lo que ya se ve. */
	const entendida = $derived(
		leida.bien && filas.flat().some((casilla) => !/^\s*[-−]?\d*\s*$/.test(casilla))
			? enLatex(leida.bien)
			: nombre
	);

	function mover(evento: KeyboardEvent, i: number, j: number) {
		const paso = pasar(evento, [i, j], [alto, ancho]);
		if (!paso) return;
		evento.preventDefault();
		enfocar(tabla, paso);
	}
	function pegar(evento: ClipboardEvent, i: number, j: number) {
		const datos = repartir(evento.clipboardData?.getData('text') ?? '');
		if (!datos) return;
		evento.preventDefault();
		calculadora.pegar(nombre, datos, i, j);
	}
	const llenar = (casilla: (i: number, j: number) => string) =>
		calculadora.ponerMatriz(
			nombre,
			filas.map((fila, i) => fila.map((_, j) => casilla(i, j)))
		);
	const MEDIDAS = $derived([
		{
			que: 'filas',
			una: 'fila',
			n: alto,
			poner: (n: number) => calculadora.medir(nombre, n, ancho)
		},
		{
			que: 'columnas',
			una: 'columna',
			n: ancho,
			poner: (n: number) => calculadora.medir(nombre, alto, n)
		}
	]);
</script>

<div class="cabecera">
	<h2>{nombre}</h2>
	{#each MEDIDAS as { que, una, n, poner } (que)}
		<span class="medida">
			<button
				type="button"
				class="icono"
				aria-label="Quitar una {una} a {nombre}"
				disabled={n === 1}
				onclick={() => poner(n - 1)}
			>
				<Minus />
			</button>
			<span>{n} <span class="que">{n === 1 ? una : que}</span></span>
			<button
				type="button"
				class="icono"
				aria-label="Añadir una {una} a {nombre}"
				disabled={n === MAX_LADO}
				onclick={() => poner(n + 1)}
			>
				<Plus />
			</button>
		</span>
	{/each}
	<span class="menu">
		<Menu
			etiqueta="Llenar {nombre}"
			acciones={[
				{ texto: 'Vaciar', Icono: Eraser, hacer: () => llenar(() => '') },
				{
					texto: 'Poner la identidad',
					Icono: Square,
					hacer: () => llenar((i, j) => (i === j ? '1' : '0'))
				},
				{
					texto: 'Números al azar',
					Icono: Dices,
					hacer: () => llenar(() => `${Math.floor(Math.random() * 19) - 9}`)
				}
			]}
		/>
	</span>
</div>
<div class="contenido">
	<div class="rueda">
		<table bind:this={tabla} aria-label="Casillas de {nombre}">
			<tbody>
				{#each filas as fila, i (i)}
					<tr>
						{#each fila as casilla, j (j)}
							<td>
								<input
									value={casilla}
									oninput={({ currentTarget }) =>
										calculadora.ponerCasilla(nombre, i, j, currentTarget.value)}
									style:width="calc({anchos[j]}ch + 1.1rem)"
									aria-label="{nombre}, fila {i + 1}, columna {j + 1}"
									placeholder="0"
									autocomplete="off"
									autocapitalize="off"
									spellcheck="false"
									onfocus={({ currentTarget }) => currentTarget.select()}
									onkeydown={(evento) => mover(evento, i, j)}
									onpaste={(evento) => pegar(evento, i, j)}
								/>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if leida.fallo}
		<p class="entendido nota">{leida.fallo}</p>
	{:else if entendida !== nombre}
		<div class="entendido"><Formula latex="{nombre} = {entendida}" /></div>
	{/if}
</div>

<style>
	h2 {
		margin: 0;
		font: 600 1rem var(--mono);
		color: var(--texto);
	}
	.cabecera {
		gap: 0 0.75rem;
		padding-right: 0.35rem;
	}
	.medida {
		display: inline-flex;
		align-items: center;
		white-space: nowrap;
	}
	.medida button {
		width: 1.75rem;
	}
	.menu {
		margin-left: auto;
	}
	.contenido {
		padding: 1rem;
	}
	.rueda {
		margin: -3px;
		padding: 3px; /* sitio para el borde de la casilla elegida */
	}
	/* Los corchetes de una matriz son los bordes de los lados, con sus puntas. */
	table {
		--trazo: linear-gradient(var(--gris), var(--gris));
		margin: 0 auto;
		border: solid var(--gris);
		border-width: 0 1.5px;
		background:
			var(--trazo) 0 0 / 8px 1.5px no-repeat,
			var(--trazo) 100% 0 / 8px 1.5px no-repeat,
			var(--trazo) 0 100% / 8px 1.5px no-repeat,
			var(--trazo) 100% 100% / 8px 1.5px no-repeat;
	}
	td {
		padding: 3px;
		border: 0;
	}
	tr:first-child td {
		padding-top: 8px;
	}
	tr:last-child td {
		padding-bottom: 8px;
	}
	td:first-child {
		padding-left: 9px;
	}
	td:last-child {
		padding-right: 9px;
	}
	td input {
		min-height: 2.25rem;
		padding: 0 0.5rem;
		text-align: center;
		border-color: var(--linea);
	}
	td input::placeholder {
		color: var(--tenue);
	}
	td input:hover {
		border-color: var(--tenue);
	}
	.entendido {
		margin: 0.75rem 0 0;
		font-size: 0.9375rem;
		text-align: center;
	}
	.entendido :global(.formula) {
		font-size: 1rem;
	}
	.entendido :global(math) {
		margin: 0 auto;
	}
	/* Donde no caben las palabras: − 2 + × − 2 +. */
	@media (width < 30rem) {
		.cabecera {
			gap: 0;
		}
		h2 {
			margin-right: 0.5rem;
		}
		.que {
			position: absolute;
			width: 1px;
			height: 1px;
			overflow: hidden;
			clip-path: inset(50%);
		}
		.medida + .medida::before {
			padding: 0 0.15rem;
			content: '×';
		}
	}
	@media (pointer: coarse) {
		td input,
		.medida button {
			min-height: 2.75rem;
		}
		.medida button {
			width: 2.25rem;
		}
	}
</style>
