<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Tamano from './Tamano.svelte';

	/** euclides_extendido: cada fila, lo que se llena arriba, lo que se vacía debajo y lo que queda. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const PAREJAS = [
		[7, 5],
		[6, 4],
		[13, 8],
		[11, 3]
	] as const;

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const [a, b] = $derived([Number(primero.a), Number(primero.b)]);

	interface Fila {
		litros: number;
		/** Cuántas de cada jarra. Mientras no se ha calculado, no está. */
		x?: number | undefined;
		y?: number | undefined;
	}
	const filas = $derived.by((): Fila[] => {
		const todas: Fila[] = [{ litros: a, x: 1, y: 0 }];
		if (b) todas.push({ litros: b, x: 0, y: 1 });
		const vueltas = recorrido.pasos
			.slice(0, actual + 1)
			.filter(({ linea, devuelve }) => linea === 4 && devuelve === undefined);
		for (const { variables: v } of vueltas.slice(1))
			todas.push({ litros: Number(v.b), x: Number(v.otra_x), y: Number(v.otra_y) });
		const v = paso.variables;
		if (paso.linea === 7) todas.push({ litros: Number(v.b) });
		if (paso.linea === 8) todas.push({ litros: Number(v.b), x: Number(v.otra_x) });
		return todas;
	});
	/** Las jarras que se llenan y las que se vacían, cada una con lo que mide. */
	const lados = ({ x = 0, y = 0 }: Fila) => {
		const parte = (signo: number) => [
			...Array.from({ length: Math.max(0, x * signo) }, () => ({ cabe: a, una: true })),
			...Array.from({ length: Math.max(0, y * signo) }, () => ({ cabe: b, una: false }))
		];
		return [parte(1), parte(-1)];
	};
	const llena = ({ x = 0, y = 0 }: Fila) => Math.max(0, x * a) + Math.max(0, y * b);
	const entera = ({ x, y }: Fila) => x !== undefined && y !== undefined;
	const mayor = $derived(
		Math.max(a, b, ...filas.filter((fila) => fila.litros > 0 && entera(fila)).map(llena))
	);
	/** La que contesta: la última que no mide 0. */
	const respuesta = $derived(
		[4, 9].includes(paso.linea) && Number(paso.variables.b) === 0
			? filas.findLastIndex(({ litros }) => litros > 0)
			: -1
	);
	const cuenta = ({ x, y }: Fila) =>
		[
			{ n: x, de: a },
			{ n: y, de: b }
		]
			.filter(({ n }) => n !== 0)
			.sort((una, otra) => (otra.n ?? 0) - (una.n ?? 0))
			.map(({ n, de }, i) => {
				const signo = n !== undefined && n < 0 ? '− ' : i ? '+ ' : '';
				return `${signo}${n === undefined ? '?' : Math.abs(n)} × ${de}`;
			})
			.join(' ');
</script>

<ol>
	{#each filas as fila, f (f)}
		<li class={{ respuesta: f === respuesta }}>
			<div class="dice">
				<b>{fila.litros} {fila.litros === 1 ? 'litro' : 'litros'}</b>
				<span>{cuenta(fila)}</span>
			</div>
			{#if fila.litros === 0}
				<p>Se llena y se vacía lo mismo: no queda nada.</p>
			{:else if entera(fila)}
				<div class="lados">
					{#each lados(fila) as jarras, l (l)}
						<div class={['lado', { vacia: l === 1 }]}>
							{#each jarras as { cabe, una }, j (j)}
								<span class={['jarra', { una }]} style:width="{(100 * cabe) / mayor}%">
									{cabe * (300 / mayor) > 11 ? cabe : ''}
								</span>
							{/each}
							{#if l === 1}
								<span class="queda" style:width="{(100 * fila.litros) / mayor}%"></span>
							{/if}
						</div>
					{/each}
				</div>
			{:else}
				<p>Faltan sus jarras.</p>
			{/if}
		</li>
	{/each}
</ol>
{#if alCambiar}
	<Tamano
		que="Jarras"
		tamanos={PAREJAS.map((_, i) => i)}
		elegido={PAREJAS.findIndex(([una, otra]) => una === a && otra === b)}
		escribir={(i) => PAREJAS[i]!.join(' y ')}
		alElegir={(i) => alCambiar(PAREJAS[i]!.map(String), fin)}
	/>
{/if}
{#if alElegir}<p class="mira">Mira cuántas llevan las dos filas de encima.</p>{/if}

<style>
	ol {
		display: grid;
		gap: 0.625rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		padding: 0.375rem 0.625rem 0.5rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	li.respuesta {
		border-color: var(--acento);
	}
	.dice {
		display: flex;
		justify-content: space-between;
		margin-bottom: 0.25rem;
		font: 0.75rem / 1.5 var(--mono);
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.respuesta b {
		color: var(--acento);
	}
	.lados {
		display: grid;
		gap: 2px;
	}
	.lado {
		display: flex;
		height: 1.125rem;
	}
	.jarra {
		overflow: hidden;
		font: 0.6875rem / 1rem var(--mono);
		text-align: center;
		color: var(--gris);
		border: 1px solid var(--gris);
		border-radius: 2px;
	}
	.una {
		background: var(--sutil);
	}
	.vacia .jarra {
		border-style: dashed;
		border-color: var(--tenue);
	}
	.queda {
		background: var(--acento);
		border-radius: 2px;
	}
	p {
		margin: 0;
		padding: 0.5rem 0;
		font-size: 0.75rem;
		line-height: 1.375rem;
		color: var(--gris);
	}
	.mira {
		text-align: center;
	}
</style>
