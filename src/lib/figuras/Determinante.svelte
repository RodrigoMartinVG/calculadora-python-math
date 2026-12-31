<script lang="ts">
	import Arbol, { type Rama } from './Arbol.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { matriz } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** determinante: cada llamada, con lo que tapa. Lo que sale vuelve por la línea que la trajo. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const entera = $derived(matriz(recorrido.pasos[0]!.variables.a));
	const n = $derived(entera.length);
	const fin = $derived(actual === recorrido.pasos.length - 1);

	const ramas = $derived(
		llamadas.map(({ madre, nivel, entra, sale }, i): Rama => {
			const acabada = sale !== null && sale <= actual;
			const estado = acabada ? 'acabada' : i === paso.llamada ? 'ahora' : 'espera';
			return { madre, nivel, visible: entra <= actual, estado };
		})
	);
	/** De cada una, su tabla, qué número de la fila la pidió y qué columna tiene tapada. */
	const nodos = $derived.by(() => {
		const hechas = llamadas.map(() => 0);
		const tapa = new Map<number, number>();
		for (const { llamada = 0, linea, variables } of recorrido.pasos.slice(0, actual + 1))
			tapa.set(llamada, linea >= 7 && linea <= 9 ? Number(variables.j) : -1);
		return llamadas.map(({ madre, datos, devuelve }, i) => {
			const cual = madre === null ? 0 : hechas[madre]!++;
			const factor = madre === null ? '' : matriz(llamadas[madre]!.datos.a)[0]![cual]!;
			const menos = (x: string | null) => (x ?? '').replace('-', '−');
			const suyo = factor.startsWith('-') ? `(${menos(factor)})` : factor;
			const pide = `${cual % 2 ? '−' : '+'}${suyo}×`;
			// De un solo número, lo que vuelve es él mismo: ya se ve en su caja.
			const vuelve = datos.a?.includes(', ') ? menos(devuelve) : '';
			return {
				a: matriz(datos.a),
				tapa: ramas[i]!.estado === 'acabada' ? -1 : (tapa.get(i) ?? -1),
				rotulo: pide + (ramas[i]!.estado === 'acabada' ? vuelve : ''),
				/** Lo que llegará a medir, para que le quepa. */
				letras: (pide + vuelve).length
			};
		});
	});
	const lleva = $derived.by(() => {
		if (fin) return recorrido.resultado;
		const ultimo = recorrido.pasos
			.slice(0, actual + 1)
			.findLast(({ llamada, variables }) => llamada === 0 && variables.total !== undefined);
		return ultimo?.variables.total;
	});

	const largo = $derived(Math.max(...entera.flat().map((x) => x.length), 1));
	const LETRA = 6.7;
	const entre = $derived(
		Array.from({ length: n - 1 }, (_, columna) => {
			const suyos = nodos.filter((_, i) => llamadas[i]!.nivel === columna + 1);
			return Math.max(...suyos.map(({ letras }) => letras)) * LETRA + 12;
		})
	);
	const celdas = $derived((n * (n + 1)) / 2);
	const celda = $derived(
		Math.min(
			26,
			Math.floor((ancho - entre.reduce((suma, uno) => suma + uno, 0) - n * 6) / Math.max(1, celdas))
		)
	);
	const alto = $derived(Math.min(celda, 20));
	const anchos = $derived(Array.from({ length: n }, (_, i) => (n - i) * celda + 6));

	/** Con lo que se completa al agrandarla. */
	const RELLENO = [
		[2, 1, 1, 3],
		[1, 3, 2, 0],
		[1, 0, 4, 1],
		[2, 1, 0, 2]
	];
	function cambiar(k: number) {
		const filas = Array.from({ length: k }, (_, i) =>
			Array.from({ length: k }, (_, j) => entera[i]?.[j] ?? RELLENO[i]![j])
		);
		alCambiar?.([`[${filas.map((fila) => `[${fila.join(', ')}]`).join(', ')}]`], fin);
	}
	const resumen = $derived.by(() => {
		const { a, tapa } = nodos[paso.llamada ?? 0]!;
		const tapada = tapa < 0 ? '' : `, con la primera fila y la columna ${tapa + 1} tapadas`;
		return `Tabla de ${a.length} por ${a.length}${tapada}. La primera llamada lleva ${lleva ?? 0}.`;
	});
</script>

<div bind:clientWidth={ancho} role="img" aria-label={resumen}>
	{#if celda > 0}
		<Arbol {ramas} {anchos} {entre} renglon={alto + 6} alto={n * alto + 12}>
			{#snippet caja(i)}
				{const { a, tapa } = $derived(nodos[i]!)}
				<div
					class={['tabla', ramas[i]!.estado, { larga: largo * 7 > celda }]}
					style:--celda="{celda}px"
					style:--alto="{alto}px"
					style:--n={a.length}
				>
					{#each a as fila, f (f)}{#each fila as x, c (c)}
							<span
								class={{
									tapada: tapa >= 0 && (f === 0 || c === tapa),
									pide: f === 0 && c === tapa
								}}
							>
								{x}
							</span>
						{/each}{/each}
				</div>
			{/snippet}
			{#snippet rotulo(i)}{nodos[i]!.rotulo}{/snippet}
		</Arbol>
	{/if}
</div>
<p>{fin ? 'Determinante' : 'La primera lleva'}: <b class={{ fin }}>{lleva ?? '…'}</b></p>
{#if alCambiar}
	<Tamano
		que="Tabla"
		tamanos={[2, 3, 4]}
		elegido={n}
		escribir={(k) => `${k}×${k}`}
		alElegir={cambiar}
	/>
{/if}

<style>
	.tabla {
		display: grid;
		grid-template-columns: repeat(var(--n), var(--celda));
		padding: 0 2px;
		font: 500 0.75rem / var(--alto) var(--mono);
		text-align: center;
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 4px;
		transition: border-color 0.3s;
	}
	.larga {
		font-size: 0.625rem;
	}
	.espera {
		border-color: var(--acento);
	}
	.ahora {
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	span {
		transition:
			color 0.3s,
			background 0.3s;
	}
	.acabada span {
		color: var(--gris);
	}
	.tapada {
		color: var(--tenue);
		background: var(--sutil);
	}
	.tapada.pide {
		color: var(--acento);
		background: var(--tinte);
	}
	p {
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	b.fin {
		color: var(--acento);
	}
</style>
