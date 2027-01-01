<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';
	import Rejilla from './Rejilla.svelte';
	import Tamano from './Tamano.svelte';

	/** monedas: una casilla por cantidad, con las monedas con las que se llega y las que se prueban. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const paso = $derived(recorrido.pasos[actual]!);
	const total = $derived(Number(recorrido.pasos[0]!.variables.total));
	const valores = $derived(lista(recorrido.pasos[0]!.variables.valores).map(Number));
	const fin = $derived(paso.devuelve !== undefined);

	/** «inf» no es un número que entienda JavaScript. */
	const leer = (texto: string | undefined) =>
		lista(texto).map((una) => (una === 'inf' ? Infinity : Number(una)));
	const minimo = $derived(leer(paso.variables.minimo));
	const alFinal = $derived(leer(recorrido.pasos.at(-1)!.variables.minimo));
	/** Se vuelve por donde se vino: la primera moneda que dejaba una menos, y luego lo que queda. */
	function conQue(tabla: number[], cantidad: number): number[] {
		if (!cantidad || !Number.isFinite(tabla[cantidad] ?? Infinity)) return [];
		const ultima = valores.find((v) => tabla[cantidad - v] === tabla[cantidad]! - 1)!;
		return [ultima, ...conQue(tabla, cantidad - ultima)];
	}
	/** Coger siempre la mayor que cabe. Puede quedarse a medias. */
	const voraz = $derived.by(() => {
		const cogidas: number[] = [];
		let queda = total;
		for (const valor of valores.toSorted((a, b) => b - a))
			for (; queda >= valor; queda -= valor) cogidas.push(valor);
		return { cogidas, queda };
	});
	const mejor = $derived(conQue(alFinal, total));

	const cantidad = $derived(paso.linea >= 6 && !fin ? Number(paso.variables.cantidad) : null);
	/** Las que ya se probaron para esta casilla, y la que se está probando. */
	const arcos = $derived.by(() => {
		if (cantidad === null || paso.linea > 9) return [];
		const valor = paso.linea === 6 ? null : Number(paso.variables.valor);
		const ultima = valor === null ? -1 : valores.indexOf(valor);
		const probadas = paso.linea === 6 && !empieza ? valores.length : ultima + 1;
		return valores
			.slice(0, probadas)
			.map((v, i) => ({ valor: v, ahora: i === ultima }))
			.filter((arco) => arco.valor <= cantidad);
	});
	/** La primera vez que se mira esta casilla: todavía no se ha probado nada. */
	const empieza = $derived(recorrido.pasos[actual - 1]?.linea === 5);

	const paso_x = $derived(Math.min(44, Math.floor(ancho / (total + 1))));
	const x = (casilla: number) => (casilla + 0.5) * paso_x - 2;
	const usada = $derived(arcos.find(({ ahora }) => ahora)?.valor ?? null);
	const casillas = $derived(
		Array.from({ length: total + 1 }, (_, i) => {
			const veces = minimo[i];
			const texto = veces === undefined ? '' : Number.isFinite(veces) ? `${veces}` : '∞';
			const llega = alElegir && cantidad !== null && valores.includes(cantidad - i);
			return {
				texto,
				nombre: `Cantidad ${i}: ${veces === undefined ? 'vacía' : texto === '∞' ? 'todavía no se llega' : texto === '1' ? '1 moneda' : `${texto} monedas`}`,
				...(llega && { respuesta: `${i}` }),
				estado:
					fin && i === total
						? ('resultado' as const)
						: texto === '∞' || !texto
							? ('vacia' as const)
							: ('hallada' as const),
				usada: cantidad !== null && usada === cantidad - i,
				ahora: i === cantidad,
				dicha: alElegir !== undefined && `${i}` === dicha
			};
		})
	);
	/** La pila más alta de todas, también a medias: así nada salta. */
	const pila = $derived(
		Math.max(
			1,
			...recorrido.pasos.flatMap(({ variables }) => leer(variables.minimo).filter(Number.isFinite))
		)
	);
	const hondo = $derived(Math.max(...valores.filter((v) => v <= total), 1));
	const baja = $derived(10 + Math.min(34, hondo * 7));
	const cae = (valor: number) => 8 + (Math.min(34, hondo * 7) * valor) / hondo;

	const pagos = $derived([
		{ nombre: 'Las menos', monedas: mejor, queda: total && !mejor.length ? total : 0 },
		{ nombre: 'La mayor primero', monedas: voraz.cogidas, queda: voraz.queda }
	]);
</script>

<div
	bind:clientWidth={ancho}
	class="tabla"
	role={alElegir ? 'group' : 'img'}
	aria-label={casillas.map(({ nombre }) => nombre).join('. ')}
	style:--lado="{paso_x - 4}px"
	style:--letra="{Math.min(14, (paso_x - 4) * 0.6)}px"
	style:--ancho="{(total + 1) * paso_x - 4}px"
>
	{#if ancho > 0}
		<div class="pilas" style:height="{pila * 15 + 4}px" aria-hidden="true">
			{#each casillas as _, i (i)}
				<div>
					{#each conQue(minimo, i) as moneda, k (k)}<span>{moneda}</span>{/each}
				</div>
			{/each}
		</div>
		<Rejilla {casillas} porFila={total + 1} filas={1} {alElegir} />
		<div class="cantidades" aria-hidden="true">
			{#each casillas as _, i (i)}<small class={{ ahora: i === cantidad }}>{i}</small>{/each}
		</div>
	{/if}
</div>
<!-- Los arcos y, al terminar, las dos maneras de pagar: ocupan el mismo sitio. -->
<div class="debajo">
	{#if ancho > 0}
		<svg width={(total + 1) * paso_x - 4} height={baja + 12} aria-hidden="true">
			{#each arcos as { valor, ahora } (valor)}
				{const de = $derived(x(cantidad! - valor))}
				{const a = $derived(x(cantidad!))}
				<g class={{ ahora }}>
					<path d="M{de} 2Q{(de + a) / 2} {2 * cae(valor)} {a} 2" />
					<text x={(de + a) / 2} y={cae(valor) + 9}>{valor}</text>
				</g>
			{/each}
		</svg>
	{/if}
	<dl class={{ fin }} aria-hidden={!fin}>
		{#each pagos as { nombre, monedas, queda } (nombre)}
			<div>
				<dt>{nombre}</dt>
				<dd>
					{#each monedas as moneda, k (k)}<span>{moneda}</span>{/each}
					{#if queda}<em>{monedas.length ? `y faltan ${queda}` : 'No se puede'}</em>{/if}
				</dd>
			</div>
		{/each}
	</dl>
</div>
{#if alCambiar}
	<Tamano
		que="Pagar"
		tamanos={[6, 7, 8, 9, 10]}
		elegido={total}
		alElegir={(cual) => alCambiar([`${cual}`, `[${valores.join(', ')}]`], fin)}
	/>
{/if}

<style>
	.tabla > :global(*) {
		width: var(--ancho);
		margin-inline: auto;
	}
	.tabla :global(.casilla) {
		font-size: var(--letra);
	}
	.pilas,
	.cantidades {
		display: grid;
		grid-auto-flow: column;
		grid-auto-columns: var(--lado);
		gap: 4px;
	}
	.pilas > div {
		display: flex;
		flex-direction: column-reverse;
		align-items: center;
		gap: 2px;
		padding-bottom: 4px;
	}
	span {
		min-width: 13px;
		padding-inline: 2px;
		font: 500 0.625rem/13px var(--mono);
		text-align: center;
		color: var(--acento);
		background: var(--tinte);
		border-radius: 7px;
	}
	small {
		font: 400 0.625rem/1.125rem var(--mono);
		text-align: center;
		color: var(--gris);
	}
	small.ahora {
		font-weight: 600;
		color: var(--acento);
	}
	.debajo {
		display: grid;
		justify-items: center;
	}
	.debajo > * {
		grid-area: 1 / 1;
	}
	path {
		fill: none;
		stroke: var(--tenue);
		transition: stroke 0.3s;
	}
	text {
		font: 500 0.6875rem var(--mono);
		text-anchor: middle;
		fill: var(--gris);
		stroke: var(--papel);
		stroke-width: 4px;
		paint-order: stroke;
	}
	.ahora path {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	.ahora text {
		fill: var(--acento);
	}
	dl {
		visibility: hidden;
		display: grid;
		gap: 0.375rem;
		width: fit-content;
		min-height: 3.25rem;
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
	}
	dl.fin {
		visibility: visible;
	}
	dl div {
		display: grid;
		grid-template-columns: 7.5rem minmax(0, 1fr);
		align-items: baseline;
	}
	dt {
		color: var(--gris);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		margin: 0;
	}
	dd span {
		min-width: 1.25rem;
		font: 500 0.75rem/1.25rem var(--mono);
		border-radius: 0.625rem;
	}
	dl div + div span {
		color: var(--texto);
		background: var(--linea);
	}
	em {
		font-style: normal;
		color: var(--gris);
	}
</style>
