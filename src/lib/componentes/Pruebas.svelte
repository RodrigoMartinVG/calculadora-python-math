<script lang="ts">
	import Footprints from '@lucide/svelte/icons/footprints';
	import X from '@lucide/svelte/icons/x';
	import type { Caso } from '#lib/python/python.svelte.ts';
	import PorFilas from './PorFilas.svelte';

	/** Lo que da una función con cada caso. Los que fallan se pueden ver paso a paso. */
	interface Props {
		probados: Caso[];
		/** Desde qué fila son casos de quien la escribe. Esos se pueden quitar. */
		tuyos?: number;
		sinReturn?: boolean;
		alSeguir: (caso: Caso) => void;
		alQuitar?: (caso: Caso) => void;
	}
	let { probados, tuyos = Infinity, sinReturn = false, alSeguir, alQuitar }: Props = $props();

	/** Si está mal escrito, o no está la función, no llega a haber ningún paso. */
	const seSigue = ({ bien, error }: Caso) =>
		!bien &&
		(!error || (error.linea !== null && !/^(Syntax|Indentation|Tab)Error/.test(error.tipo)));
</script>

<div class="rueda">
	<table>
		<thead>
			<tr><th>Prueba</th><th>Debe dar</th><th>Da</th><th class="como">Está</th></tr>
		</thead>
		<tbody>
			{#each probados as caso, i (i)}
				<tr>
					<td class="datos">
						<code><PorFilas texto={caso.expresion} /></code>
						{#if i >= tuyos}
							<span class="tuyo">
								tuyo
								<button
									type="button"
									class="icono"
									aria-label="Quitar tu caso {caso.expresion}"
									title="Quitar"
									onclick={() => alQuitar?.(caso)}
								>
									<X />
								</button>
							</span>
						{/if}
					</td>
					<td class={['datos', { corto: caso.esperado.length < 15 }]}>
						<code><PorFilas texto={caso.esperado} /></code>
					</td>
					<td class={['datos', { corto: (caso.resultado ?? '').length < 15 }]}>
						{#if caso.resultado === null}—
						{:else}
							<code><PorFilas texto={caso.resultado} /></code>
							{#if sinReturn && caso.resultado === 'None' && !caso.bien}¿Falta el return?{/if}
						{/if}
					</td>
					<td class="como">
						<span class={{ aviso: !caso.bien }}>{caso.bien ? 'bien' : 'mal'}</span>
						{#if seSigue(caso)}
							<button
								type="button"
								class="discreto"
								aria-label="Ver paso a paso {caso.expresion}"
								title="Ver paso a paso"
								onclick={() => alSeguir(caso)}
							>
								<Footprints /><span class="nombre">Paso a paso</span>
							</button>
						{/if}
					</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

<style>
	.rueda {
		container-type: inline-size;
		margin: 0.75rem 0 0;
	}
	table {
		width: 100%;
	}
	tr:last-child td {
		border: 0;
	}
	/* Lo largo se parte, para que quepa todo. Lo corto se lee mejor en un renglón. */
	.datos:not(.corto) :global(code span:only-child) {
		overflow-wrap: break-word;
		white-space: normal;
	}
	.tuyo {
		display: inline-flex;
		align-items: center;
		margin-left: 0.4rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.tuyo button {
		width: 1.75rem;
		min-height: 1.5rem;
	}
	.como {
		padding-right: 0;
		text-align: right;
		white-space: nowrap;
	}
	.como button {
		gap: 0.35rem;
		min-height: 1.75rem;
		margin: -0.5rem 0 -0.5rem 0.25rem;
		vertical-align: middle;
		padding: 0 0.35rem;
		font-size: 0.875rem;
	}
	/* Si no cabe en una fila, la llamada va encima, con «bien» o «mal» a su lado, y debajo lo que
	   debe dar y lo que da. */
	@container (max-width: 34rem) {
		table,
		thead,
		tbody {
			display: block;
		}
		tr {
			display: grid;
			grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
			padding: 0.5rem 0;
			border-bottom: 1px solid var(--linea);
		}
		tbody tr:last-child {
			border: 0;
		}
		tr > * {
			padding-block: 0.15rem;
			border: 0;
		}
		td:first-child,
		td.como {
			grid-area: 1 / 1 / 2 / 3;
		}
		td:first-child {
			padding-right: 5.25rem;
		}
		td.como {
			justify-self: end;
		}
		th:first-child,
		th.como {
			display: none;
		}
		.datos :global(code span) {
			overflow-wrap: anywhere;
			white-space: normal;
		}
		.nombre {
			display: none;
		}
		.como button {
			min-width: 2.25rem;
		}
	}
</style>
