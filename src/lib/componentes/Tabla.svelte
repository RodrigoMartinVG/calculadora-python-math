<script lang="ts">
	import type { Tabla } from '#lib/python/cuaderno.svelte.ts';

	/** Datos por columnas, con la cabecera siempre a la vista. */
	interface Props extends Tabla {
		/** De qué es, para quien no la ve. */
		nombre: string;
		/** Llena la página en vez de quedarse en un trozo. */
		entera?: boolean;
	}
	let { columnas, filas, indice, medida, nombre, entera = false }: Props = $props();

	const cifra = (n: number) => n.toLocaleString('es');
	const [cuantas, ancho] = $derived(medida);
	const faltan = $derived(
		[
			filas.length < cuantas && `${cifra(filas.length)} de ${cifra(cuantas)} filas`,
			columnas.length < ancho && `${columnas.length} de ${cifra(ancho)} columnas`
		].filter(Boolean)
	);
</script>

<!-- Se desplaza por dentro, y con el teclado hay que poder entrar. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class={['caja', { entera }]} role="region" aria-label="Tabla {nombre}" tabindex="0">
	<table>
		<thead>
			<tr>
				{#if indice}<td></td>{/if}
				{#each columnas as { nombre, numero }, j (j)}
					<th scope="col" class={{ cifras: numero }}>{nombre}</th>
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each filas as fila, i (i)}
				<tr>
					{#if indice}<th scope="row">{indice[i]}</th>{/if}
					{#each fila as casilla, j (j)}
						<td class={{ cifras: columnas[j]?.numero }}>{casilla}</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>
{#if faltan.length}<p class="nota">Se ven {faltan.join(' y ')}.</p>{/if}

<style>
	.caja {
		width: fit-content;
		max-width: 100%;
		max-height: 20rem;
		overflow: auto;
		background: var(--pieza);
		border: 1px solid var(--linea);
		border-radius: 7px;
	}
	.caja.entera {
		max-height: 60dvh;
	}
	table {
		font-size: 0.875rem;
		border-collapse: separate;
		border-spacing: 0;
	}
	th,
	td {
		max-width: 24rem;
		padding: 0.35rem 0.85rem;
		overflow: hidden;
		text-overflow: ellipsis;
		vertical-align: baseline;
		white-space: nowrap;
	}
	thead > tr > * {
		position: sticky;
		z-index: 1;
		top: 0;
		font-weight: 500;
		color: var(--texto);
		background: var(--sutil);
	}
	tbody th {
		color: var(--gris);
		text-align: right;
	}
	tbody tr:last-child > * {
		border-bottom: 0;
	}
	.cifras {
		text-align: right;
	}
	td.cifras,
	tbody th {
		font-family: var(--mono);
		font-size: 0.8125rem;
	}
</style>
