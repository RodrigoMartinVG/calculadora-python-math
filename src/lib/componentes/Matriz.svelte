<script lang="ts">
	import { matriz } from '#lib/figuras/numeros.ts';

	/** Una matriz, dibujada con sus corchetes: por filas, o como la escribe Python. */
	let { texto, filas = matriz(texto) }: { texto?: string; filas?: string[][] } = $props();

	const ancho = $derived(Math.max(...filas.map((fila) => fila.length)));
</script>

<div class="rueda">
	<table aria-label="Matriz de {filas.length} por {ancho}">
		<tbody>
			{#each filas as fila, i (i)}
				<tr>
					{#each fila as valor, j (j)}<td>{valor}</td>{/each}
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.rueda {
		margin: 0;
	}
	/* Los corchetes son los bordes de los lados, con sus puntas. */
	table {
		--trazo: linear-gradient(var(--gris), var(--gris));
		margin: 2px;
		font: 0.9375rem/1 var(--mono);
		border: solid var(--gris);
		border-width: 0 1.25px;
		background:
			var(--trazo) 0 0 / 7px 1.25px no-repeat,
			var(--trazo) 100% 0 / 7px 1.25px no-repeat,
			var(--trazo) 0 100% / 7px 1.25px no-repeat,
			var(--trazo) 100% 100% / 7px 1.25px no-repeat;
	}
	td {
		padding: 0.45rem 0.75rem;
		border: 0;
		text-align: right;
		white-space: nowrap;
	}
</style>
