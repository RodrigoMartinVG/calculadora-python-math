<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Tamano from './Tamano.svelte';

	/** factorial: una fila por llamada, con su cuenta a medias, y los órdenes como puntos. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));

	const SITIO = 6;
	/** Entre dos copias, más sitio cuanto más grandes son: así se ve qué se repite. */
	const AIRE = [0, 0, 1, 5, 7, 7];
	interface Dibujo {
		ancho: number;
		alto: number;
		/** Cada copia de los de la fila de abajo. */
		copias: { x: number; y: number }[][];
	}
	/** Los de k son k copias de los de k − 1, puestas al lado o debajo, por turnos. */
	function repetir(k: number): Dibujo {
		if (k < 2) return { ancho: SITIO, alto: SITIO, copias: [[{ x: SITIO / 2, y: SITIO / 2 }]] };
		const uno = repetir(k - 1);
		const aire = AIRE[k]!;
		const [dx, dy] = k % 2 ? [0, uno.alto + aire] : [uno.ancho + aire, 0];
		return {
			ancho: uno.ancho + (k - 1) * dx,
			alto: uno.alto + (k - 1) * dy,
			copias: Array.from({ length: k }, (_, i) =>
				uno.copias.flat().map(({ x, y }) => ({ x: x + i * dx, y: y + i * dy }))
			)
		};
	}

	const filas = $derived(
		(recorrido.llamadas ?? []).map(({ entra, sale, devuelve }, i, todas) => {
			const k = n - i;
			const siguiente = todas[i + 1];
			const acabada = sale !== null && sale <= actual;
			const pregunta = recorrido.pasos.findIndex((p) => p.llamada === i && p.linea === 4);
			return {
				k,
				acabada,
				devuelve,
				dibujo: repetir(k),
				visible: entra <= actual,
				ahora: paso.llamada === i,
				/** Ya ha pedido lo que le falta. Con 0 no pide nada. */
				pide: pregunta >= 0 && pregunta <= actual,
				dado: siguiente && siguiente.sale !== null && siguiente.sale <= actual && siguiente.devuelve
			};
		})
	);
	const resumen = $derived.by(() => {
		const vistas = filas.filter(({ visible }) => visible);
		const esperan = vistas.filter(({ acabada, ahora }) => !acabada && !ahora).length;
		const { k, acabada, devuelve } = filas[paso.llamada ?? 0]!;
		const ella = acabada ? `factorial(${k}) devuelve ${devuelve}` : `Trabaja factorial(${k})`;
		return `${ella}. ${esperan === 1 ? 'Espera 1 llamada' : `Esperan ${esperan} llamadas`}.`;
	});
</script>

<div class="filas" role="img" aria-label={resumen}>
	{#each filas as { k, acabada, devuelve, dibujo, visible, ahora, pide, dado }, i (i)}
		<div class={['fila', { visible, ahora, acabada }]} style:min-height="{dibujo.alto + 20}px">
			<code>factorial({k})</code>
			<span class="cuenta">
				{#if pide}
					{k} ×
					<span class="hueco">
						{#if dado}<b>{dado}</b>{/if}
					</span>
				{/if}
				{#if acabada}<span class="da">{pide ? '= ' : ''}{devuelve}</span>{/if}
			</span>
			<svg width={dibujo.ancho} height={dibujo.alto} style:--alto="{dibujo.alto}px">
				{#if acabada}
					{#each dibujo.copias as copia, c (c)}
						<g class={{ mueve: ahora }} style:animation-delay="{c * 90}ms">
							{#each copia as { x, y }, p (p)}<circle cx={x} cy={y} r="2" />{/each}
						</g>
					{/each}
				{/if}
			</svg>
		</div>
	{/each}
</div>
{#if alCambiar}
	<Tamano
		que="Canciones"
		tamanos={[1, 2, 3, 4, 5]}
		elegido={n}
		alElegir={(k) => alCambiar([`${k}`], actual === recorrido.pasos.length - 1)}
	/>
{/if}

<style>
	.filas {
		display: grid;
		gap: 0.25rem;
		max-width: 30rem;
		margin-inline: auto;
	}
	.fila {
		display: grid;
		grid-template-columns: 6.5rem 8.5rem 1fr;
		align-items: center;
		gap: 0.5rem;
		padding: 0.25rem 0.625rem;
		border: 1px solid transparent;
		border-radius: 6px;
		font: 500 0.875rem var(--mono);
		opacity: 0;
		transition:
			opacity 0.3s,
			background 0.3s,
			border-color 0.3s;
	}
	.visible {
		opacity: 1;
		border-color: var(--linea);
	}
	.ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	code {
		font-weight: 400;
	}
	.acabada:not(.ahora) code {
		color: var(--gris);
	}
	.hueco {
		display: inline-grid;
		place-items: center;
		min-width: 1.75rem;
		height: 1.5rem;
		padding-inline: 0.125rem;
		border: 1px dashed var(--gris);
		border-radius: 3px;
		vertical-align: middle;
	}
	.hueco:has(b) {
		border-style: solid;
		border-color: transparent;
	}
	/* Lo que contesta la de abajo sube hasta el hueco de la que preguntó. */
	b {
		font-weight: 500;
		animation: subir 0.5s var(--curva);
	}
	.da {
		color: var(--acento);
	}
	svg {
		overflow: visible;
	}
	circle {
		fill: var(--gris);
	}
	.ahora circle {
		fill: var(--acento);
	}
	.mueve {
		animation: aparecer 0.35s backwards;
	}
	@keyframes subir {
		from {
			opacity: 0;
			transform: translateY(2.5rem);
		}
	}
	@keyframes aparecer {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}
	@container (max-width: 24rem) {
		.fila {
			grid-template-columns: 5.625rem 6.5rem 1fr;
			gap: 0.25rem;
			padding-inline: 0.375rem;
			font-size: 0.75rem;
		}
	}
	/* En lo más estrecho, la cuenta baja a la línea de abajo. */
	@container (max-width: 18rem) {
		.fila {
			grid-template-columns: 1fr auto;
			row-gap: 0;
		}
		code {
			align-self: end;
		}
		.cuenta {
			grid-row: 2;
			align-self: start;
			min-height: 1.5rem;
		}
		svg {
			grid-row: 1 / 3;
			grid-column: 2;
		}
	}
</style>
