<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion, Tween } from 'svelte/motion';
	import type { PropsFigura } from './figuras.ts';
	import Filas, { type Renglon } from './Filas.svelte';
	import { limpiar } from './limpiar.ts';
	import { Limpieza } from './limpieza.svelte.ts';
	import { corto, escribirTabla, matriz, real, subir } from './numeros.ts';
	import Pasitos from './Pasitos.svelte';

	/** inversa: lo que endereza la foto, hecho también a la identidad, es la tabla que la endereza. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const TABLAS = [
		['Torcida', '[[2, 1], [1, 1]]'],
		['Girada', '[[0, -1], [1, 0]]'],
		['De lado', '[[1, 1], [0, 1]]'],
		['Aplastada', '[[1, 2], [2, 4]]']
	] as const;

	const paso = $derived(recorrido.pasos[actual]!);
	/** Con `identidad` por delante, la primera línea que se mira es la de `inversa`. */
	const primero = $derived(
		recorrido.pasos.find(({ variables }) => variables.a !== undefined)!.variables
	);
	const a = $derived(matriz(primero.a));
	const n = $derived(a.length);
	/** Desde que se llega a esa línea. Las de `identidad`, la 1 y la 2, no cuentan. */
	const llega = (linea: number) =>
		recorrido.pasos.slice(0, actual + 1).some((uno) => uno.linea >= linea);
	const pegada = $derived(llega(7));
	const limpia = $derived(llega(8));
	const fin = $derived(actual === recorrido.pasos.length - 1);
	const pasos = $derived(
		limpiar(a.map((fila, f) => [...fila, ...a.map((_, c) => (f === c ? '1' : '0'))]))
	);
	const limpieza = new Limpieza(
		() => pasos,
		() => limpia
	);
	const tiene = $derived(
		pasos.at(-1)!.tabla.every((fila, f) => a.every((_, c) => fila[c] === (f === c ? '1' : '0')))
	);

	const filas = $derived.by(() => {
		const { tabla, orden, fila, de } = limpieza.ahora;
		const mueve = limpia && !limpieza.acabada;
		return tabla.map((numeros, f): Renglon => {
			const nada = limpieza.acabada && numeros.slice(0, n).every((x) => x === '0');
			return {
				id: orden[f]!,
				numeros: pegada ? numeros : numeros.slice(0, n),
				estado: nada
					? 'mal'
					: mueve && f === fila
						? 'cambia'
						: mueve && f === de
							? 'quita'
							: undefined
			};
		});
	});
	const marca = (_: number, c: number) =>
		limpieza.acabada && tiene && c >= n && (paso.linea === 10 || fin) ? 'pivote' : undefined;

	/** La foto: una casa con una ventana. Se dibuja derecha, y la tabla la tuerce. */
	const plano = $derived(n === 2);
	const FOTO = { ancho: 4, alto: 3 };
	const VENTANA = [3, 1] as const;
	const llevar = (m: number[], px: number, py: number) =>
		[m[0]! * px + m[1]! * py, m[2]! * px + m[3]! * py] as const;
	const torcida = $derived(
		plano ? limpieza.ahora.tabla.flatMap((fila) => fila.slice(0, 2).map(real)) : [1, 0, 0, 1]
	);
	const suave = Tween.of(() => torcida, {
		duration: () => (prefersReducedMotion.current ? 0 : 700),
		easing: cubicOut
	});
	const esquinas = [
		[0, 0],
		[FOTO.ancho, 0],
		[FOTO.ancho, FOTO.alto],
		[0, FOTO.alto]
	] as const;
	/** Lo que ocupa en todos los momentos, para que no cambie de escala a mitad de camino. */
	const [izquierda, derecha, abajo, arriba] = $derived.by(() => {
		const puntos = plano
			? pasos.flatMap(({ tabla }) => {
					const m = tabla.flatMap((fila) => fila.slice(0, 2).map(real));
					return esquinas.map(([px, py]) => llevar(m, px, py));
				})
			: [];
		const [xs, ys] = [0, 1].map((cual) => [0, 1, ...puntos.map((p) => p[cual]!)]);
		return [Math.min(...xs!), Math.max(...xs!), Math.min(...ys!), Math.max(...ys!)];
	});
	let caja = $state(300);
	const AIRE = 22;
	const L = $derived(
		Math.min(
			(Math.min(caja, 320) - 2 * AIRE) / (derecha - izquierda),
			(210 - 2 * AIRE) / (arriba - abajo),
			32
		)
	);
	const [largo, alto] = $derived([
		(derecha - izquierda) * L + 2 * AIRE,
		(arriba - abajo) * L + 2 * AIRE
	]);
	const x = $derived((valor: number) => AIRE + (valor - izquierda) * L);
	const y = $derived((valor: number) => alto - AIRE - (valor - abajo) * L);
	const cada = $derived([1, 2, 5, 10, 20, 50].find((c) => c * L >= 9) ?? 100);
	const guias = $derived((desde: number, hasta: number) =>
		Array.from(
			{ length: Math.floor(hasta / cada) - Math.ceil(desde / cada) + 1 },
			(_, g) => (g + Math.ceil(desde / cada)) * cada
		)
	);
	const camino = $derived((m: number[], puntos: readonly (readonly [number, number])[]) =>
		puntos
			.map(([px, py]) => llevar(m, px, py))
			.map(([px, py]) => `${x(px)} ${y(py)}`)
			.join('L')
	);
	const marco = $derived((m: number[]) => `M${camino(m, esquinas)}z`);
	const casa = $derived((m: number[]) =>
		[
			[
				[0.8, 0],
				[0.8, 1.5],
				[2.2, 2.5],
				[3.6, 1.5],
				[3.6, 0]
			],
			[
				[2.4, 0.6],
				[3, 0.6],
				[3, 1],
				[2.4, 1],
				[2.4, 0.6]
			],
			[
				[1.3, 0],
				[1.3, 0.9],
				[1.8, 0.9],
				[1.8, 0]
			]
		]
			.map((puntos) => `M${camino(m, puntos as [number, number][])}`)
			.join('')
	);
	const ventana = $derived(llevar(suave.current, ...VENTANA));
	const esta = $derived(llevar(torcida, ...VENTANA));
	const deTabla = $derived(plano ? a.flat().map(real) : [1, 0, 0, 1]);
	const empezada = $derived(limpia && limpieza.k > 0);
</script>

<div class="caja" bind:clientWidth={caja}>
	<Filas
		{filas}
		{marca}
		raya={pegada ? n : undefined}
		alPulsar={alCambiar && !alElegir
			? (id, c) => c < n && alCambiar([escribirTabla(subir(a, id, c))], fin)
			: undefined}
	/>
	{#if plano}
		<svg
			viewBox="0 0 {largo} {alto}"
			width={largo}
			height={alto}
			role="img"
			aria-label="Una foto de una casa. La esquina de su ventana está en {corto(
				esta[0],
				3
			)}, {corto(esta[1], 3)}"
		>
			<path
				class="guia"
				d={[
					...guias(izquierda, derecha).map((g) => `M${x(g)} ${AIRE - 8}V${alto - AIRE + 8}`),
					...guias(abajo, arriba).map((g) => `M${AIRE - 8} ${y(g)}H${largo - AIRE + 8}`)
				].join('')}
			/>
			{#if empezada}<path class="antes" d={marco(deTabla)} />{/if}
			<path class="marco" d={marco(suave.current)} />
			<path class="casa" d={casa(suave.current)} />
			<circle cx={x(ventana[0])} cy={y(ventana[1])} r="4" />
			<text
				x={x(ventana[0]) + (x(ventana[0]) > largo - 60 ? -7 : 7)}
				y={y(ventana[1]) - 6}
				text-anchor={x(ventana[0]) > largo - 60 ? 'end' : 'start'}
			>
				({corto(esta[0], 3)}, {corto(esta[1], 3)})
			</text>
		</svg>
	{/if}
</div>
{#if limpia}<Pasitos {limpieza} />{/if}
<p>
	{#if !plano}
		{limpieza.acabada && tiene ? 'A la derecha ha quedado la que lo deshace.' : ''}
	{:else if !limpia}
		La foto, torcida. El punto es la esquina de la ventana.
	{:else if !tiene}
		Está toda en una línea. No se sabe de dónde venía cada punto.
	{:else if fin && limpieza.acabada}
		A la derecha ha quedado la tabla que la endereza.
	{:else}
		Cada cambio la endereza un poco. En punteado, como estaba.
	{/if}
</p>
{#if alCambiar && plano}
	<div class="tablas" role="group" aria-label="Otras fotos">
		{#each TABLAS as [nombre, tabla] (tabla)}
			<button
				type="button"
				aria-pressed={primero.a === tabla}
				onclick={() => alCambiar([tabla], fin)}
			>
				{nombre}
			</button>
		{/each}
	</div>
{/if}

<style>
	.caja,
	.tablas {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 1rem 1.5rem;
	}
	.tablas {
		gap: 0.25rem;
		margin-top: 0.75rem;
	}
	.tablas button {
		padding: 0.25rem 0.625rem;
		font-size: 0.8125rem;
	}
	[aria-pressed='true'] {
		border-color: var(--acento);
		color: var(--acento);
	}
	svg {
		display: block;
		max-width: 100%;
	}
	path {
		fill: none;
		stroke-linejoin: round;
	}
	.guia {
		stroke: var(--linea);
	}
	.marco {
		fill: var(--tinte);
		stroke: var(--gris);
	}
	.antes {
		stroke: var(--gris);
		stroke-dasharray: 3 3;
	}
	.casa {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	circle {
		fill: var(--acento);
	}
	text {
		font: 500 0.75rem var(--mono);
		fill: var(--acento);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
