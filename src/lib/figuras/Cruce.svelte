<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion, Tween } from 'svelte/motion';
	import type { PropsFigura } from './figuras.ts';
	import Filas, { type Renglon } from './Filas.svelte';
	import { limpiar } from './limpiar.ts';
	import { Limpieza } from './limpieza.svelte.ts';
	import { corto, escribirTabla, lista, matriz, real, subir } from './numeros.ts';
	import Pasitos from './Pasitos.svelte';

	/** resolver: cada fila es una recta. Al limpiar la tabla giran, y el punto no se mueve. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const a = $derived(matriz(primero.a));
	const b = $derived(lista(primero.b));
	const n = $derived(a[0]!.length);
	const ampliada = $derived(a.map((fila, f) => [...fila, b[f]!]));
	const fin = $derived(actual === recorrido.pasos.length - 1);
	const pasos = $derived(limpiar(ampliada));
	const limpia = $derived(paso.linea >= 4 || paso.devuelve !== undefined);
	const limpieza = new Limpieza(
		() => pasos,
		() => limpia
	);

	const imposible = (fila: string[]) =>
		fila.slice(0, -1).every((x) => x === '0') && fila.at(-1) !== '0';
	const ultima = $derived(pasos.at(-1)!.tabla);
	const final = $derived.by(() => {
		if (ultima.some(imposible)) return 'ninguna';
		return ultima.filter((fila) => fila.some((x) => x !== '0')).length < n ? 'infinitas' : 'una';
	});

	const lee = $derived.by(() => {
		if (![5, 6].includes(paso.linea)) return null;
		const leidas = recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 5);
		return leidas.length - 1;
	});
	const filas = $derived.by(() => {
		const { tabla, orden, fila, de } = limpieza.ahora;
		return tabla.map((numeros, f): Renglon => {
			const nada = limpieza.acabada && numeros.every((x) => x === '0');
			const mal = limpieza.acabada && imposible(numeros);
			const recien = !limpieza.acabada && limpia;
			const nota = nada ? 'no dice nada' : mal ? 'no puede ser' : undefined;
			return {
				id: orden[f]!,
				numeros,
				nota,
				estado: mal
					? 'mal'
					: nada
						? 'muerta'
						: recien && f === fila
							? 'cambia'
							: recien && f === de
								? 'quita'
								: undefined
			};
		});
	});
	const marca = (f: number, c: number) => {
		if (!limpieza.acabada) return undefined;
		if (lee === f && c < n) return 'ahora';
		return paso.linea === 9 && c === n && final === 'una' && f < n ? 'pivote' : undefined;
	};

	/** El dibujo: con dos números. Cada recta pasa siempre por el mismo punto, y solo gira. */
	const plano = $derived(n === 2);
	const punto = $derived(
		plano && final === 'una' ? ([real(ultima[0]![2]), real(ultima[1]![2])] as const) : null
	);
	const giros = $derived.by(() => {
		const suyo = (tabla: string[][], orden: number[], id: number) => {
			const [p, q] = tabla[orden.indexOf(id)]!.map(real) as [number, number];
			return p || q ? Math.atan2(q, p) : null;
		};
		let ultimos: (number | null)[] = a.map(() => null);
		return pasos.map(({ tabla, orden }) => {
			ultimos = a.map((_, id) => {
				const nuevo = suyo(tabla, orden, id);
				const viejo = ultimos[id];
				if (nuevo === null || viejo === null || viejo === undefined) return nuevo;
				// Una recta es la misma con media vuelta: gira por el lado corto.
				return nuevo + Math.PI * Math.round((viejo - nuevo) / Math.PI);
			});
			return ultimos;
		});
	});
	const quedan = $derived(giros[punto ? limpieza.k : 0]!);
	const suave = Tween.of(() => quedan.map((giro) => giro ?? 0), {
		duration: () => (prefersReducedMotion.current ? 0 : 700),
		easing: cubicOut
	});

	let caja = $state(300);
	const lado = $derived(Math.min(caja, 250));
	const MARGEN = 16;
	const [desde, hasta] = $derived.by(() => {
		const lejos = Math.max(3, ...(punto ?? []).map(Math.abs));
		const cortes = ampliada
			.flatMap((fila) => {
				const [p, q, c] = fila.map(real) as [number, number, number];
				return [p ? c / p : 0, q ? c / q : 0];
			})
			.filter((corte) => Math.abs(corte) <= 3 * lejos);
		const todos = [0, ...(punto ?? []), ...cortes];
		return [Math.min(...todos) - 1, Math.max(...todos, 2) + 1];
	});
	const L = $derived((lado - 2 * MARGEN) / (hasta - desde));
	const x = $derived((valor: number) => MARGEN + (valor - desde) * L);
	const y = $derived((valor: number) => lado - MARGEN - (valor - desde) * L);
	const cada = $derived([1, 2, 5, 10, 20, 50, 100].find((c) => c * L >= 18) ?? 500);
	const marcas = $derived(
		Array.from(
			{ length: Math.floor(hasta / cada) - Math.ceil(desde / cada) + 1 },
			(_, g) => (g + Math.ceil(desde / cada)) * cada
		).filter(Boolean)
	);
	const trazo = $derived((id: number) => {
		const [p, q, c] = ampliada[id]!.map(real) as [number, number, number];
		const giro = suave.current[id] ?? 0;
		const [cos, sen] = [Math.cos(giro), Math.sin(giro)];
		const largo2 = p * p + q * q;
		if (!largo2) return '';
		const [px, py] = punto ?? [(p * c) / largo2, (q * c) / largo2];
		const lejos = 3 * (hasta - desde);
		return `M${x(px - sen * lejos)} ${y(py + cos * lejos)}L${x(px + sen * lejos)} ${y(py - cos * lejos)}`;
	});
	const id = $props.id();
	const leidos = $derived(!!punto && fin && limpieza.acabada);
	const mueve = $derived(
		limpia && !limpieza.acabada && limpieza.ahora.fila !== null
			? limpieza.ahora.orden[limpieza.ahora.fila]
			: null
	);
</script>

<div class="caja" bind:clientWidth={caja}>
	<Filas
		{filas}
		aparte={final !== 'una' || a.length > n}
		{marca}
		raya={n}
		alPulsar={alCambiar && !alElegir
			? (id, c) => {
					const nueva = subir(ampliada, id, c);
					alCambiar(
						[
							escribirTabla(nueva.map((f) => f.slice(0, -1))),
							`[${nueva.map((f) => f.at(-1)).join(', ')}]`
						],
						fin
					);
				}
			: undefined}
	/>
	{#if plano}
		<svg
			viewBox="0 0 {lado} {lado}"
			width={lado}
			height={lado}
			role="img"
			aria-label="Una recta por fila. {punto
				? 'Se cruzan en un punto'
				: final === 'ninguna'
					? 'No hay ningún punto que esté en todas'
					: 'Todas son la misma'}"
		>
			<clipPath {id}><rect width={lado} height={lado} /></clipPath>
			<g clip-path="url(#{id})">
				<path class="eje" d="M0 {y(0)}H{lado}M{x(0)} 0V{lado}" />
				{#each marcas as m (m)}
					<path class="eje" d="M{x(m)} {y(0) - 3}v6M{x(0) - 3} {y(m)}h6" />
					<text x={x(m)} y={y(0) + 14} text-anchor="middle">{m}</text>
					<text x={x(0) - 6} y={y(m)} dy="0.35em" text-anchor="end">{m}</text>
				{/each}
				{#each ampliada as _, fila (fila)}
					<path
						class={[
							'recta',
							{
								mueve: mueve === fila,
								segunda: fila % 2 === 1,
								fuera: quedan[fila] === null
							}
						]}
						d={trazo(fila)}
					/>
				{/each}
				{#if punto}
					{#if leidos}
						<text class="vale" x={x(punto[0])} y={y(0) + 14} text-anchor="middle">
							{corto(punto[0], 3)}
						</text>
						<text class="vale" x={x(0) - 6} y={y(punto[1])} dy="0.35em" text-anchor="end">
							{corto(punto[1], 3)}
						</text>
					{/if}
					<circle cx={x(punto[0])} cy={y(punto[1])} r="5" />
				{/if}
				<text x={lado - 4} y={y(0) - 6} text-anchor="end">primero</text>
				<text x={x(0) + 6} y="11">segundo</text>
			</g>
		</svg>
	{/if}
</div>
{#if limpia}<Pasitos {limpieza} />{/if}
<p>
	{#if alElegir}
		Está en la tabla.
	{:else if !limpia}
		{plano ? 'Cada fila es una recta: los pares de números que la cumplen.' : ''}
	{:else if !limpieza.acabada}
		{punto ? 'Las rectas giran, y el punto no se mueve.' : ''}
	{:else if final === 'una'}
		{plano ? 'Una de pie y otra tumbada: el punto se lee solo.' : 'Cada fila dice un número.'}
	{:else if final === 'ninguna'}
		{plano ? 'No hay ningún punto que esté en todas.' : 'Una fila pide algo imposible.'}
	{:else}
		{plano ? 'Es la misma recta. Sirven todos sus puntos.' : 'Faltan filas que digan algo.'}
	{/if}
</p>

<style>
	.caja {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	svg {
		display: block;
		max-width: 100%;
	}
	path {
		fill: none;
	}
	.eje {
		stroke: var(--linea);
	}
	.recta {
		stroke: var(--texto);
		stroke-width: 1.75;
		transition: opacity 0.4s;
	}
	/* Si las dos son la misma, la de encima deja ver la de debajo. */
	.segunda {
		stroke-dasharray: 7 4;
	}
	.recta.mueve {
		stroke: var(--acento);
		stroke-width: 2.25;
	}
	.fuera {
		opacity: 0;
	}
	circle {
		fill: var(--acento);
		stroke: var(--papel);
		stroke-width: 1.5;
	}
	text {
		font: 0.6875rem var(--mono);
		fill: var(--gris);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
	.vale {
		font-weight: 500;
		font-size: 0.8125rem;
		fill: var(--acento);
	}
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
