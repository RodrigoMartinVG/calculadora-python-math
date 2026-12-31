<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Filas, { type Renglon } from './Filas.svelte';
	import { cifras, matriz } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** potencia_matriz: cada tabla vale por unas noches, y se llega a la última a saltos. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(
		recorrido.pasos.find(({ variables }) => variables.a !== undefined)!.variables
	);
	const dada = $derived(matriz(primero.a));
	const noches = $derived(Number(primero.n));
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));
	const doblada = $derived(antes.filter(({ linea }) => linea === 10).length);
	/** Los saltos que ya ha dado `total`: cuántas noches cada uno. */
	const saltos = $derived.by(() => {
		let vale = 1;
		const dados: number[] = [];
		for (const { linea } of antes) {
			if (linea === 8) dados.push(vale);
			if (linea === 10) vale *= 2;
		}
		return dados;
	});
	const lleva = $derived(saltos.reduce((suma, salto) => suma + salto, 0));
	const vale = $derived(2 ** doblada);
	const productos = $derived(saltos.length + doblada);

	/** Si las dos columnas suman lo mismo, es un reparto y se dibuja con barras. */
	const reparte = $derived.by(() => {
		const [f, g] = dada.map((fila) => fila.map(Number)) as [number[], number[]];
		return (
			dada.length === 2 &&
			[...f, ...g].every((x) => x >= 0) &&
			f[0]! + g[0]! === f[1]! + g[1]! &&
			f[0]! + g[0]! > 0
		);
	});
	const bicis = $derived(primero.a === '[[8, 3], [2, 7]]');
	const nombres = $derived(bicis ? ['Del centro', 'De la playa'] : ['Columna 0', 'Columna 1']);
	const parte = (tabla: string[][], c: number) => {
		const [f, g] = [Number(tabla[0]![c]), Number(tabla[1]![c])];
		return (100 * f) / (f + g);
	};
	const porciento = (cuanto: number) => `${Number(cuanto.toFixed(1)).toLocaleString('es')} %`;
	const deNoches = (cuantas: number) => `${cuantas} ${cuantas === 1 ? 'noche' : 'noches'}`;

	const tablas = $derived([
		{
			nombre: 'total',
			tabla: matriz(v.total),
			dicho: v.total ? `lleva ${alElegir ? '?' : deNoches(lleva)}` : '',
			ahora: paso.linea === 8 || paso.linea === 11 || fin
		},
		{
			nombre: 'a',
			tabla: matriz(v.a),
			dicho: `vale por ${deNoches(vale)}`,
			ahora: paso.linea === 8 || paso.linea === 10
		}
	]);
	const renglones = (tabla: string[][]) =>
		tabla.map((numeros, id): Renglon => ({ id, numeros })) satisfies Renglon[];
</script>

<div class="camino" role="img" aria-label="Va por la noche {lleva} de {noches}">
	{#each saltos as salto, s (s)}
		<span class="salto" style:flex-grow={salto}>{salto}</span>
	{/each}
	{#if paso.linea === 8 && !fin}
		<span class="salto viene" style:flex-grow={vale}>{vale}</span>
	{/if}
	{#if noches > lleva + (paso.linea === 8 && !fin ? vale : 0)}
		<span class="falta" style:flex-grow={noches - lleva - (paso.linea === 8 && !fin ? vale : 0)}
		></span>
	{/if}
</div>
<div class="regla" aria-hidden="true"><span>hoy</span><span>noche {noches}</span></div>

<div class="tablas">
	{#each tablas as { nombre, tabla, dicho, ahora } (nombre)}
		<div class={['tabla', { ahora }]}>
			<div class="cual"><code>{nombre}</code> {dicho}</div>
			{#if !tabla.length}
				<div class="nada">todavía no está</div>
			{:else if reparte}
				{#each nombres as quien, c (c)}
					<div class="reparto">
						<span>{quien}</span>
						<span class="barra">
							<span class="centro" style:width="{parte(tabla, c)}%"></span>
						</span>
						<span class="parte">{porciento(parte(tabla, c))}</span>
					</div>
				{/each}
			{:else}
				<Filas filas={renglones(tabla)} />
			{/if}
		</div>
	{/each}
</div>
<p>
	{#if alElegir}
		Mira el camino de arriba.
	{:else if fin}
		<b>{productos} {productos === 1 ? 'producto' : 'productos'}.</b> De noche en noche serían {cifras(
			noches
		)}.
	{:else if reparte}
		En azul, las que esa noche están {bicis ? 'en el centro' : 'en el primer sitio'}.
	{/if}
</p>
{#if alCambiar}
	<Tamano
		que="Noches"
		tamanos={[1, 3, 6, 20, 30]}
		elegido={noches}
		alElegir={(cuantas) => alCambiar([primero.a!, `${cuantas}`], fin)}
	/>
{/if}

<style>
	.camino {
		display: flex;
		gap: 2px;
		height: 1.5rem;
		font: 500 0.75rem / 1.5rem var(--mono);
		text-align: center;
	}
	.camino > span {
		flex-basis: 0;
		min-width: 0;
		overflow: hidden;
		border-radius: 3px;
		transition: flex-grow 0.5s var(--curva);
	}
	.salto {
		color: var(--sobre-acento);
		background: var(--acento);
	}
	.viene {
		color: var(--acento);
		background: var(--tinte);
		outline: 1px dashed var(--acento);
		outline-offset: -1px;
	}
	.falta {
		background: var(--sutil);
	}
	.regla {
		display: flex;
		justify-content: space-between;
		margin-top: 0.25rem;
		font: 0.6875rem var(--mono);
		color: var(--gris);
	}
	.tablas {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(14rem, 1fr));
		gap: 0.75rem;
		margin-top: 1rem;
	}
	.tabla {
		min-width: 0;
		padding: 0.625rem 0.75rem;
		overflow-x: auto;
		border: 1px solid var(--linea);
		border-radius: 6px;
		transition: border-color 0.3s;
	}
	.ahora {
		border-color: var(--acento);
	}
	.cual,
	.nada {
		margin-bottom: 0.375rem;
		font-size: 0.75rem;
		color: var(--gris);
	}
	code {
		font-weight: 500;
		color: var(--texto);
	}
	.reparto {
		display: grid;
		grid-template-columns: 4.75rem 1fr 3.25rem;
		align-items: center;
		gap: 0.5rem;
		font-size: 0.75rem;
		line-height: 1.625rem;
	}
	.barra {
		height: 0.75rem;
		overflow: hidden;
		background: var(--sutil);
		border: 1px solid var(--tenue);
		border-radius: 3px;
	}
	.centro {
		display: block;
		height: 100%;
		background: var(--acento);
		transition: width 0.6s var(--curva);
	}
	.parte {
		font: 0.75rem var(--mono);
		text-align: right;
	}
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--acento);
	}
</style>
