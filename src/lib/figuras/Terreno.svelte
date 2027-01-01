<script lang="ts">
	import { cubicOut } from 'svelte/easing';
	import { prefersReducedMotion, Tween } from 'svelte/motion';
	import type { PropsFigura } from './figuras.ts';
	import Filas, { quitar, type Renglon } from './Filas.svelte';
	import { escribirTabla, matriz, real, subir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** determinante_rapido: la tabla y, si tiene dos filas, el terreno. Se desliza y mide lo mismo. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const dada = $derived(matriz(recorrido.pasos[0]!.variables.a));
	const a = $derived(matriz(v.a));
	const n = $derived(dada.length);
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));

	/** Qué fila de las dadas está en cada sitio, después de cada cambio. */
	const orden = $derived.by(() => {
		const suyo = dada.map((_, f) => f);
		for (const { linea, variables } of antes) {
			if (linea !== 13) continue;
			const [i, p] = [Number(variables.i), Number(variables.p)];
			[suyo[i], suyo[p]] = [suyo[p]!, suyo[i]!];
		}
		return suyo;
	});
	const i = $derived(paso.linea >= 7 && !fin ? Number(v.i) : null);
	const k = $derived([17, 18].includes(paso.linea) ? Number(v.k) : null);
	const busca = $derived([8, 9, 10, 12, 13].includes(paso.linea) ? Number(v.p) : null);
	/** Las filas cuyo número de la diagonal ya se ha multiplicado. */
	const llevadas = $derived(antes.filter(({ linea }) => linea === 15).length);
	const cambios = $derived(antes.filter(({ linea }) => linea === 14).length);

	const filas = $derived(
		a.map((numeros, f): Renglon => ({
			id: orden[f] ?? f,
			numeros,
			estado: k === null ? undefined : f === k ? 'cambia' : f === i ? 'quita' : undefined,
			nota: f === k ? quitar(paso.linea === 18 ? v.factor : undefined, i!) : undefined,
			viva: true
		}))
	);
	const marca = (f: number, c: number) => {
		if (busca !== null && f === busca && c === i) return 'ahora';
		if (paso.linea === 15 && f === i && c === i) return 'ahora';
		return f === c && f < llevadas ? 'pivote' : undefined;
	};
	/** Los números de la diagonal que ha ido multiplicando. Si se para antes, es por un 0. */
	const factores = $derived([
		...a
			.slice(0, llevadas)
			.map((fila, f) => (fila[f]!.startsWith('-') ? `(${fila[f]})` : fila[f]!)),
		...(fin && llevadas < n ? ['0'] : [])
	]);
	const cuenta = $derived(
		factores.length > 1 || (factores.length === 1 && cambios % 2)
			? `${cambios % 2 ? '− ' : ''}${factores.join(' × ')} =`
			: ''
	);
	const lleva = $derived(fin ? paso.devuelve! : (v.total ?? '…'));

	/** Los dos lados, por orden de llegada, en todos los momentos: para que quepan siempre. */
	const plano = $derived(n === 2 && dada[0]!.length === 2);
	const momentos = $derived(
		plano ? [...new Set(recorrido.pasos.map(({ variables }) => variables.a))].map(matriz) : []
	);
	const [izquierda, derecha, abajo, arriba] = $derived.by(() => {
		const puntos = momentos.flatMap(([u, w]) => {
			const [x, y, z, t] = [...u!, ...w!].map(real) as [number, number, number, number];
			return [
				[x, y],
				[z, t],
				[x + z, y + t]
			];
		});
		const [xs, ys] = [0, 1].map((cual) => [0, ...puntos.map((p) => p[cual]!)]);
		return [Math.min(...xs!), Math.max(...xs!), Math.min(...ys!), Math.max(...ys!)];
	});
	let caja = $state(300);
	/** Sitio para los nombres: a los lados caben «fila 0» y «fila 1». */
	const AIRE = 24;
	const LADO = 46;
	const L = $derived(
		Math.min(
			(Math.min(caja, 350) - 2 * LADO) / (derecha - izquierda || 1),
			(220 - 2 * AIRE) / (arriba - abajo || 1),
			34
		)
	);
	const [largo, alto] = $derived([
		(derecha - izquierda) * L + 2 * LADO,
		(arriba - abajo) * L + 2 * AIRE
	]);
	const x = $derived((valor: number) => LADO + (valor - izquierda) * L);
	const y = $derived((valor: number) => alto - AIRE - (valor - abajo) * L);
	const cada = $derived([1, 2, 5, 10, 20, 50].find((c) => c * L >= 9) ?? 100);
	const guias = $derived((desde: number, hasta: number) =>
		Array.from(
			{ length: Math.floor(hasta / cada) - Math.ceil(desde / cada) + 1 },
			(_, g) => (g + Math.ceil(desde / cada)) * cada
		)
	);

	/** Los lados de ahora, cada uno en el lugar en que llegó. */
	const lados = $derived(
		plano ? [0, 1].flatMap((id) => a[orden.indexOf(id)]!.map(real)) : [0, 0, 0, 0]
	);
	const suave = Tween.of(() => lados, {
		duration: () => (prefersReducedMotion.current ? 0 : 700),
		easing: cubicOut
	});
	const contorno = $derived((suyos: number[]) => {
		const [ux, uy, wx, wy] = suyos as [number, number, number, number];
		return `M${x(0)} ${y(0)}L${x(ux)} ${y(uy)}L${x(ux + wx)} ${y(uy + wy)}L${x(wx)} ${y(wy)}z`;
	});
	const lado = $derived((id: number) => {
		const [px, py] = suave.current.slice(2 * id, 2 * id + 2) as [number, number];
		return { px, py, d: `M${x(0)} ${y(0)}L${x(px)} ${y(py)}` };
	});
	/** El lado que queda más a la derecha lleva el nombre a su derecha, y el otro, a su izquierda. */
	const alLado = $derived.by(() => {
		const [ux, uy, wx, wy] = lados as [number, number, number, number];
		return ux * wy - uy * wx >= 0 ? 0 : 1;
	});
	const mueve = $derived(k === null ? null : orden[k]);
	const deslizado = $derived(antes.some(({ linea }) => linea === 18));
	/** Al acabar, un lado va recto al norte: el ancho por el alto. */
	const recto = $derived(fin && plano && llevadas === 2);
	const [ancho, sube] = $derived(recto ? [real(a[0]![0]), real(a[1]![1])] : [0, 0]);

	const RELLENO = [
		[2, 1, 1, 3],
		[1, 3, 2, 0],
		[1, 0, 4, 1],
		[2, 1, 0, 2]
	];
	const agrandar = (cuantas: number) =>
		alCambiar?.(
			[
				escribirTabla(
					Array.from({ length: cuantas }, (_, f) =>
						Array.from({ length: cuantas }, (_, c) => dada[f]?.[c] ?? RELLENO[f]![c]!)
					)
				)
			],
			fin
		);
</script>

<div class="caja" bind:clientWidth={caja}>
	<Filas
		{filas}
		aparte
		{marca}
		alPulsar={alCambiar && ((id, c) => alCambiar([escribirTabla(subir(dada, id, c))], fin))}
	/>
	{#if plano}
		<svg
			viewBox="0 0 {largo} {alto}"
			width={largo}
			height={alto}
			role="img"
			aria-label="El terreno que forman las dos filas. {recto
				? `Mide ${Math.abs(ancho)} de ancho y ${Math.abs(sube)} de alto`
				: 'Se desliza un lado, y mide lo mismo'}"
		>
			<path
				class="guia"
				d={[
					...guias(izquierda, derecha).map((g) => `M${x(g)} ${AIRE - 8}V${alto - AIRE + 8}`),
					...guias(abajo, arriba).map((g) => `M${LADO - 8} ${y(g)}H${largo - LADO + 8}`)
				].join('')}
			/>
			<path class="terreno" d={contorno(suave.current)} />
			{#if deslizado}<path class="antes" d={contorno(dada.flat().map(real))} />{/if}
			{#each [0, 1] as id (id)}
				<path class={['lado', { mueve: mueve === id }]} d={lado(id).d} />
				<text
					x={x(lado(id).px) + (id === alLado ? 6 : -6)}
					y={y(lado(id).py) + (id === alLado ? 11 : -3)}
					text-anchor={id === alLado ? 'start' : 'end'}
				>
					fila {orden.indexOf(id)}
				</text>
			{/each}
			{#if recto}
				<path class="mide" d="M{x(0)} {y(0)}V{y(sube)}M{x(0)} {y(0)}H{x(ancho)}" />
				<text
					class="cuanto"
					x={x(0) + (ancho < 0 ? 5 : -5)}
					y={y(sube / 2)}
					dy="0.35em"
					text-anchor={ancho < 0 ? 'start' : 'end'}
				>
					{a[1]![1]!.replace('-', '')}
				</text>
				<text class="cuanto" x={x(ancho / 2)} y={y(0) + (sube < 0 ? -5 : 14)} text-anchor="middle">
					{a[0]![0]!.replace('-', '')}
				</text>
			{/if}
		</svg>
	{/if}
</div>
<p>
	{fin ? 'Determinante' : 'Lleva'}:
	{#if cuenta}<code>{cuenta}</code>{/if}
	<b class={{ fin }}>{lleva}</b>
</p>
<p class="dice">
	{#if !plano}
		{n > 2 ? 'Con más de dos filas no hay terreno que dibujar, pero se hace lo mismo.' : ''}
	{:else if recto}
		Ancho por alto. En punteado, como era: mide lo mismo.
	{:else if fin}
		Los dos lados van en la misma dirección: no encierran nada.
	{:else if deslizado}
		En punteado, como era al principio. Mide lo mismo.
	{:else}
		Cada fila es un lado: cuánto va al este y cuánto al norte.
	{/if}
</p>
{#if alCambiar}
	<Tamano
		que="Tabla"
		tamanos={[2, 3, 4]}
		elegido={n}
		escribir={(cuantas) => `${cuantas}×${cuantas}`}
		alElegir={agrandar}
	/>
{/if}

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
		stroke-linejoin: round;
	}
	.guia {
		stroke: var(--linea);
	}
	.terreno {
		fill: var(--tinte);
		stroke: var(--texto);
	}
	.antes {
		stroke: var(--gris);
		stroke-dasharray: 3 3;
	}
	.lado {
		stroke: var(--texto);
		stroke-width: 2.5;
	}
	.mueve,
	.mide {
		stroke: var(--acento);
		stroke-width: 3;
	}
	text {
		font: 0.6875rem var(--mono);
		fill: var(--gris);
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 3px;
	}
	.cuanto {
		font-weight: 500;
		font-size: 0.8125rem;
		fill: var(--acento);
	}
	p {
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.dice {
		min-height: 1.25rem;
		margin-top: 0.25rem;
	}
	b,
	code {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	b.fin {
		color: var(--acento);
	}
</style>
