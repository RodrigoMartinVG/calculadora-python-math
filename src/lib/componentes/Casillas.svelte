<script lang="ts">
	import type { Dicho } from '#lib/pasos.ts';

	/** Una lista o una matriz en casillas, con el nombre de quien apunta a cada posición. */
	interface Props {
		nombre: string;
		valor: Dicho;
		antes: Dicho | undefined;
		/** Dónde está cada nombre que el código usa como posición: en la fila y en la columna. */
		marcas: [fila: Record<string, number>, columna: Record<string, number>];
	}
	let { nombre, valor, antes, marcas }: Props = $props();

	const filas = $derived(valor.filas ?? [valor.casillas ?? []]);
	const previas = $derived(antes?.filas ?? [antes?.casillas ?? []]);
	const deFilas = $derived(!!valor.filas);
	const ancho = $derived(Math.max(...filas.map((fila) => fila.length)));
	const [arriba, lado] = $derived(deFilas ? [marcas[1], marcas[0]] : [marcas[0], {}]);
	/** Los nombres que están en una posición. En Python, −1 es la última. */
	const en = (cuales: Record<string, number>, lugar: number, cuantos: number) =>
		Object.entries(cuales)
			.filter(([, n]) => (n < 0 ? n + cuantos : n) === lugar)
			.map(([suyo]) => suyo)
			.join(', ');
	const cambio = (i: number, j: number) => antes !== undefined && previas[i]?.[j] !== filas[i]?.[j];
	/** La casilla a la que se apunta: con las dos posiciones, si es una matriz. */
	const apuntada = (i: number, j: number) =>
		!!en(arriba, j, filas[i]!.length) && (!deFilas || !!en(lado, i, filas.length));
</script>

<!-- Se desplaza por dentro, y con el teclado hay que poder entrar. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="rueda" role="region" aria-label="{nombre}, en casillas" tabindex="0">
	<table>
		<thead>
			<tr class="marcas">
				{#if deFilas}<td></td><td></td>{/if}
				{#each { length: ancho } as _, j (j)}<td>{en(arriba, j, ancho)}</td>{/each}
			</tr>
			<tr>
				{#if deFilas}<td></td><td></td>{/if}
				{#each { length: ancho } as _, j (j)}<th scope="col">{j}</th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each filas as fila, i (i)}
				<tr>
					{#if deFilas}
						<td class="marca">{en(lado, i, filas.length)}</td>
						<th scope="row">{i}</th>
					{/if}
					{#each fila as casilla, j (j)}
						<td class={['casilla', { cambio: cambio(i, j), apuntada: apuntada(i, j) }]}>
							{casilla}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.rueda {
		margin: 0;
	}
	table {
		font: 0.875rem/1.2 var(--mono);
		border-collapse: separate;
		border-spacing: 3px;
	}
	th,
	td {
		padding: 0;
		font-weight: 400;
		text-align: center;
		vertical-align: middle;
		border: 0;
	}
	th {
		padding: 0 0.3rem;
		font-size: 0.75rem;
		color: var(--gris);
	}
	/* Con su sitio aunque esté vacío, para que nada salte al moverse. */
	.marcas td {
		height: 1.1rem;
	}
	.marcas td,
	.marca {
		font-size: 0.8125rem;
		font-weight: 600;
		color: var(--acento);
		white-space: nowrap;
	}
	.marca {
		min-width: 1.1rem;
	}
	.casilla {
		min-width: 2.25rem;
		max-width: 10rem;
		height: 2.1rem;
		padding: 0 0.45rem;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		border: 1px solid var(--tenue);
		border-radius: 4px;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	.apuntada {
		border-color: var(--acento);
	}
	.cambio {
		background: var(--tinte);
		border-color: var(--acento);
	}
</style>
