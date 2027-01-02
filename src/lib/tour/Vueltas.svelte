<script lang="ts">
	import type { Casilla } from './tour.ts';

	/** Una tabla con lo que vale cada cosa en cada vuelta. Las casillas vacías se escriben. */
	interface Props {
		columnas: string[];
		filas: Casilla[][];
		/** Lo escrito, casilla por casilla. */
		puesto?: string[];
		/** Cómo está cada una, si ya se ha comprobado. */
		bien?: (boolean | null)[];
		alEscribir?: (lugar: number, texto: string) => void;
	}
	let { columnas, filas, puesto = [], bien = [], alEscribir }: Props = $props();

	/** Qué número hace cada casilla vacía, contando por filas. */
	const lugares = $derived.by(() => {
		let n = 0;
		return filas.map((fila) => fila.map(({ falta }) => (falta ? n++ : -1)));
	});
</script>

<div class="caja">
	<table>
		<thead>
			<tr>
				{#each columnas as columna (columna)}<th scope="col"><code>{columna}</code></th>{/each}
			</tr>
		</thead>
		<tbody>
			{#each filas as fila, i (i)}
				<tr>
					{#each fila as { vale, falta }, j (j)}
						{const lugar = $derived(lugares[i]![j]!)}
						<td>
							{#if falta}
								<input
									class={{ bien: bien[lugar], mal: bien[lugar] === false }}
									aria-label="{columnas[j]}, con {columnas[0]} {fila[0]!.falta
										? i + 1
										: fila[0]!.vale}"
									aria-invalid={bien[lugar] === false}
									autocomplete="off"
									autocapitalize="off"
									spellcheck="false"
									value={puesto[lugar] ?? ''}
									oninput={({ currentTarget }) => alEscribir?.(lugar, currentTarget.value)}
								/>
							{:else}<code>{vale}</code>{/if}
						</td>
					{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.caja {
		margin-top: 0.75rem;
		overflow-x: auto;
	}
	table {
		border-collapse: collapse;
	}
	:is(th, td) {
		height: 2.125rem;
		padding: 0 0.75rem;
		text-align: left;
		vertical-align: middle;
		border-bottom: 1px solid var(--linea);
	}
	th {
		height: 1.75rem;
		font-weight: 400;
		color: var(--gris);
	}
	td:has(input) {
		padding: 0.15rem 0.25rem;
	}
	/* Con «td» pesa más que el estilo de las casillas grandes. */
	td input {
		width: 6.5rem;
		min-height: 1.75rem;
		padding: 0 0.5rem;
		font: 0.875rem var(--mono);
	}
	td .bien {
		border-color: var(--bien);
	}
	td .mal {
		border-color: var(--mal);
	}
	@media (pointer: coarse) {
		td input {
			min-height: 2.5rem;
			/* Con menos, un iPhone acerca la pantalla al escribir. */
			font-size: 1rem;
		}
	}
</style>
