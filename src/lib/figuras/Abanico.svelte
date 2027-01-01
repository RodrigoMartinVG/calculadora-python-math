<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista, matriz } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/**
	 * autovalor_dominante: a muchas flechas, repartidas en círculo, se les hace lo mismo que a la de
	 * la función. Aunque salgan hacia todas partes, acaban apuntando casi todas al mismo sitio.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	type Punto = [number, number];
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const a = $derived(matriz(recorrido.pasos[0]!.variables.a).map((f) => f.map(Number) as Punto));
	const vueltas = $derived(recorrido.pasos[0]!.variables.vueltas ?? '20');
	const por = $derived(([x, y]: Punto): Punto => [
		a[0]![0] * x + a[0]![1] * y,
		a[1]![0] * x + a[1]![1] * y
	]);
	const aUno = ([x, y]: Punto): Punto => {
		const largo = Math.hypot(x, y) || 1;
		return [x / largo, y / largo];
	};
	const CUANTAS = 32;
	const salen = Array.from({ length: CUANTAS }, (_, i): Punto => {
		const angulo = ((i + 0.5) / CUANTAS) * 2 * Math.PI;
		return [Math.cos(angulo), Math.sin(angulo)];
	});
	/** Cuántas veces se ha multiplicado ya, y si todavía falta encoger. */
	const dadas = $derived(
		recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 4).length
	);
	const largas = $derived([5, 6].includes(paso.linea) && !fin);
	const llevar = $derived((flecha: Punto) => {
		let v = aUno(flecha);
		for (let i = 0; i < dadas; i++) {
			const nueva = por(v);
			v = largas && i === dadas - 1 ? nueva : aUno(nueva);
		}
		return v;
	});
	const todas = $derived(salen.map(llevar));
	const estado = $derived(lista(paso.variables.v).map(Number));
	/** La de la función, tal como la tiene. En el primer paso todavía no hay ninguna. */
	const suya = $derived<Punto>(estado.length ? [estado[0]!, estado[1]!] : [1, 1]);
	const estira = $derived(
		Math.max(1, Math.hypot(...suya), ...salen.map((v) => Math.hypot(...por(v))))
	);

	const LADO = 280;
	const MEDIO = LADO / 2;
	/** Mientras están estiradas se ven desde más lejos: el círculo, que mide 1, se hace pequeño. */
	const unidad = $derived((MEDIO - 10) / (largas ? estira : 1));
	const px = $derived((x: number) => MEDIO + x * unidad);
	const py = $derived((y: number) => MEDIO - y * unidad);
	const punta = $derived(([x, y]: Punto) => {
		const [c, s] = [...aUno([x, y])].map((v) => v * 9) as Punto;
		const [fx, fy] = [px(x), py(y)];
		return `M${fx - c - s * 0.5} ${fy + s - c * 0.5}L${fx} ${fy}L${fx - c + s * 0.5} ${fy + s + c * 0.5}`;
	});
	/** Por cuánto se ha multiplicado en cada vuelta. */
	const cuantos = $derived(
		recorrido.pasos
			.slice(0, actual + 1)
			.filter(({ linea }) => linea === 6)
			.map(({ variables }) => Number(variables.cuanto))
	);

	const EJEMPLOS = [
		{ nombre: 'Gallinero', tabla: '[[0, 4], [0.5, 1]]' },
		{ nombre: 'Fibonacci', tabla: '[[1, 1], [1, 0]]' },
		{ nombre: 'Estirón', tabla: '[[3, 0], [0, 1]]' },
		{ nombre: 'Giro', tabla: '[[0, -1], [1, 0]]' }
	];
	const elegido = $derived(
		EJEMPLOS.findIndex(({ tabla }) => tabla === recorrido.pasos[0]!.variables.a)
	);
</script>

<svg
	viewBox="0 0 {LADO} {LADO}"
	role="img"
	aria-label="{CUANTAS} flechas después de {dadas} vueltas. La de la función apunta a {estado
		.map((x) => decir(x, 3))
		.join(' y ')}"
>
	<path class="eje" d="M{MEDIO} 0V{LADO}M0 {MEDIO}H{LADO}" />
	<circle class="uno" cx={MEDIO} cy={MEDIO} r={unidad} />
	{#each todas as [x, y], i (i)}
		<path class="otra" d="M{MEDIO} {MEDIO}L{px(x)} {py(y)}" />
		<circle class="tope" cx={px(x)} cy={py(y)} r="2" />
	{/each}
	<path class="suya" d="M{MEDIO} {MEDIO}L{px(suya[0])} {py(suya[1])}{punta(suya)}" />
</svg>
<p aria-live="polite">
	{dadas === 1 ? 'Una vuelta' : `${dadas} vueltas`}.
	{#if largas}
		Estiradas: la de la función mide <b>{decir(Math.hypot(...suya), 3)}</b>.
	{:else}
		Apunta a <b>{decir(suya[0], 3)}</b> y <b>{decir(suya[1], 3)}</b>.
	{/if}
</p>
<p class="cuantos">
	<span>Ha estirado</span>
	{#each cuantos.slice(-5) as uno, i (cuantos.length - Math.min(5, cuantos.length) + i)}
		<code>{decir(uno, 4)}</code>
	{:else}<code>…</code>{/each}
</p>
{#if alCambiar}
	<Tamano
		que="Prueba con"
		tamanos={EJEMPLOS.map((_, i) => i)}
		{elegido}
		escribir={(i) => EJEMPLOS[i]!.nombre}
		alElegir={(i) => alCambiar([EJEMPLOS[i]!.tabla, vueltas], false)}
	/>
{/if}

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 19rem;
		margin: 0 auto;
	}
	path,
	.uno {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.uno {
		stroke: var(--tenue);
		stroke-dasharray: 3 4;
	}
	.otra {
		stroke: var(--tenue);
	}
	.tope {
		fill: var(--gris);
	}
	.suya {
		stroke: var(--acento);
		stroke-width: 2.25;
		stroke-linejoin: round;
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.cuantos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.25rem 0.625rem;
		min-height: 1.5rem;
	}
	code {
		font-size: 0.8125rem;
		color: var(--texto);
	}
</style>
