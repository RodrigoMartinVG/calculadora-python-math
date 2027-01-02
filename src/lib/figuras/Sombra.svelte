<script lang="ts">
	import { untrack } from 'svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista, matriz } from './numeros.ts';

	/**
	 * ortogonalizar: cada flecha, su sombra sobre las que ya están y lo que queda de lado. La línea de
	 * cada dirección lleva una raya por unidad: se puede contar hasta dónde llega la sombra.
	 */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	type Punto = [number, number];
	const pasos = $derived(recorrido.pasos);
	const paso = $derived(pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const punto = (escrito: string | undefined) => lista(escrito).map(Number) as Punto;
	const flechas = $derived(matriz(pasos[0]!.variables.vectores).map((f) => f.map(Number) as Punto));

	const hasta = $derived(pasos.slice(0, actual + 1));
	/** La flecha de la que se ocupa ahora, y en qué paso empezó con ella. */
	const cual = $derived(hasta.filter(({ linea }) => linea === 4).length ? vueltas() : -1);
	function vueltas() {
		return hasta.filter(({ linea }, i) => linea === 3 && pasos[i + 1]?.linea === 4).length - 1;
	}
	const empieza = $derived(hasta.findLastIndex(({ linea }) => linea === 3));
	const base = $derived(matriz(paso.variables.base).map((f) => f.map(Number) as Punto));
	const hechas = $derived(
		fin ? matriz(recorrido.resultado ?? undefined).map((f) => f.map(Number) as Punto) : base
	);
	const mirando = $derived(!fin && actual > empieza && paso.variables.v !== undefined);
	const v = $derived(mirando ? punto(paso.variables.v) : null);
	/** La última sombra que se ha medido de esta flecha: dónde cae, y desde dónde. */
	const cae = $derived.by(() => {
		const dos = fin && flechas.length === 2;
		if (!mirando && !dos) return null;
		const ultimo = hasta.findLastIndex(({ linea }) => linea === 6);
		if (ultimo < 0 || (ultimo < empieza && !dos)) return null;
		const { u, v: entera, sombra } = pasos[ultimo]!.variables;
		const largo = Number(sombra);
		return { de: punto(entera), a: punto(u).map((x) => x * largo) as Punto, largo };
	});
	const sobre = $derived(mirando && [5, 6].includes(paso.linea) ? punto(paso.variables.u) : null);

	const R = $derived.by(() => {
		const todos = [...flechas.flat(), 1];
		return Math.max(6, Math.ceil(Math.max(...todos.map(Math.abs))) + 1);
	});
	/** Solo lo que se usa: si nada baja de ahí, no se enseña el plano entero. */
	const bajo = $derived(Math.max(-R, Math.floor(Math.min(0, ...flechas.map(([, y]) => y))) - 3));
	let caja = $state(360);
	const izquierda = $derived(Math.max(-R, Math.floor(Math.min(0, ...flechas.map(([x]) => x))) - 4));
	const ancho = $derived(R - izquierda + 1);
	const alto = $derived(R - bajo + 1);
	const L = $derived(Math.min(30, caja / ancho));
	const x = $derived((valor: number) => (valor - izquierda + 0.5) * L);
	const y = $derived((valor: number) => (R - valor + 0.5) * L);

	const flecha = $derived(([a, b]: Punto, punta = 9) => {
		const largo = Math.hypot(a, b);
		if (largo < 1e-6) return '';
		const [c, s] = [(a / largo) * punta, (-b / largo) * punta];
		const [px, py] = [x(a), y(b)];
		return `M${x(0)} ${y(0)}L${px} ${py}M${px - c - s * 0.5} ${py - s + c * 0.5}L${px} ${py}L${px - c + s * 0.5} ${py - s - c * 0.5}`;
	});
	/** La línea entera de una dirección, con una raya por unidad. */
	const regla = $derived(([a, b]: Punto) => {
		const rayas = Array.from({ length: 4 * R + 1 }, (_, i) => i - 2 * R);
		const [mx, my] = [-b * 0.16, a * 0.16];
		return (
			`M${x(-2 * R * a)} ${y(-2 * R * b)}L${x(2 * R * a)} ${y(2 * R * b)}` +
			rayas
				.map((k) => `M${x(k * a - mx)} ${y(k * b - my)}L${x(k * a + mx)} ${y(k * b + my)}`)
				.join('')
		);
	});
	const esquina = $derived(([a, b]: Punto, [c, d]: Punto) => {
		const q = 0.4;
		return `M${x(a * q)} ${y(b * q)}L${x((a + c) * q)} ${y((b + d) * q)}L${x(c * q)} ${y(d * q)}`;
	});
	const mide = ([a, b]: Punto) => decir(Math.hypot(a, b), 3);

	const ultima = $derived(flechas.at(-1)!);
	const escribir = (todas: Punto[]) => [`[${todas.map((f) => `[${f.join(', ')}]`).join(', ')}]`];
	/** Lo último que se pidió. Python contesta después, y otra tecla ya cuenta desde aquí. */
	let pedidas = untrack(() => flechas);
	function pedir(todas: Punto[], final: boolean) {
		pedidas = todas;
		alCambiar?.(escribir(todas), final);
	}
	function llevar(a: number, b: number) {
		const dentro = (valor: number, desde: number) =>
			Math.max(desde + 1, Math.min(R - 1, Math.round(valor)));
		const nueva: Punto = [dentro(a, izquierda), dentro(b, bajo)];
		if (nueva.join() !== pedidas.at(-1)!.join()) pedir([...pedidas.slice(0, -1), nueva], true);
	}
	let plano: SVGSVGElement;
	function llevarA({ clientX, clientY }: MouseEvent) {
		const { left, top } = plano.getBoundingClientRect();
		llevar((clientX - left) / L - 0.5 + izquierda, R + 0.5 - (clientY - top) / L);
	}
	const TECLAS: Record<string, Punto> = {
		ArrowLeft: [-1, 0],
		ArrowRight: [1, 0],
		ArrowUp: [0, 1],
		ArrowDown: [0, -1]
	};
	function mover(evento: KeyboardEvent) {
		const salto = TECLAS[evento.key];
		if (!salto) return;
		evento.preventDefault();
		const [a, b] = pedidas.at(-1)!;
		llevar(a + salto[0], b + salto[1]);
	}
	const sobran = $derived(flechas.length - hechas.length);
	const id = $props.id();
</script>

<div class="caja" bind:clientWidth={caja}>
	<div class="plano" style:width="{ancho * L}px">
		<svg
			bind:this={plano}
			viewBox="0 0 {ancho * L} {alto * L}"
			role="img"
			aria-label="{flechas.length} flechas desde el cero, y {hechas.length} {hechas.length === 1
				? 'dirección guardada'
				: 'direcciones guardadas'}"
		>
			<clipPath {id}><rect width={ancho * L} height={alto * L} /></clipPath>
			<g clip-path="url(#{id})">
				{#each { length: ancho }, i (i)}
					<path
						class={['guia', { eje: i + izquierda === 0 }]}
						d="M{x(i + izquierda)} 0V{alto * L}"
					/>
				{/each}
				{#each { length: alto }, i (i)}
					<path class={['guia', { eje: R - i === 0 }]} d="M0 {y(R - i)}H{ancho * L}" />
				{/each}
				{#if sobre}<path class="regla" d={regla(sobre)} />{/if}
				{#each flechas as f, i (i)}
					<path class={['original', { ahora: i === cual && mirando }]} d={flecha(f)} />
				{/each}
				{#if cae}
					<path class="cae" d="M{x(cae.de[0])} {y(cae.de[1])}L{x(cae.a[0])} {y(cae.a[1])}" />
					<path class="sombra" d="M{x(0)} {y(0)}L{x(cae.a[0])} {y(cae.a[1])}" />
				{/if}
				{#if v && paso.linea !== 6}<path class="queda" d={flecha(v)} />{/if}
				{#if hechas.length === 2 && !v}<path
						class="recto"
						d={esquina(hechas[0]!, hechas[1]!)}
					/>{/if}
				{#each hechas as u, i (i)}<path class="lista" d={flecha(u, 7)} />{/each}
			</g>
			{#each flechas as [a, b], i (i)}
				<text x={x(a) + (a < 0 ? -12 : 12)} y={y(b) + (b < 0 ? 12 : -6)}>{i}</text>
			{/each}
		</svg>
		{#if alCambiar && fin}
			<button
				type="button"
				aria-label="Punta de la flecha {flechas.length -
					1}, en {ultima[0]}, {ultima[1]}. Se mueve con las flechas del teclado"
				style:left="{x(ultima[0])}px"
				style:top="{y(ultima[1])}px"
				onkeydown={mover}
				onpointerdown={(evento) => evento.currentTarget.setPointerCapture(evento.pointerId)}
				onpointermove={(evento) => evento.buttons && llevarA(evento)}
			></button>
		{/if}
	</div>
</div>
<p aria-live="polite">
	{#if alElegir}
		En la línea de la dirección guardada hay una raya por unidad.
	{:else if fin && sobran}
		{sobran === 1 ? 'Ha sobrado una' : `Han sobrado ${sobran}`}: ya se podía llegar ahí con las
		otras.
	{:else if fin && cae && Math.abs(cae.largo) < 1e-9}
		La 1 no tiene sombra: ya estaba a 90 grados de la 0.
	{:else if fin && cae}
		Sombra de la 1: <b>{decir(cae.largo, 3)}</b>. De lado,
		<b>{decir(Math.sqrt(Math.max(0, Math.hypot(...cae.de) ** 2 - cae.largo ** 2)), 3)}</b>. Arrastra
		su punta.
	{:else if fin}
		Cada una mide <b>1</b>.
	{:else if cae && paso.linea === 6}
		Su sombra mide <b>{decir(cae.largo, 3)}</b>.
	{:else if cae && v}
		Sombra: <b>{decir(cae.largo, 3)}</b>. De lado quedan <b>{mide(v)}</b>.
	{:else if v}
		La flecha {cual} mide <b>{mide(v)}</b>.
	{:else}
		{hechas.length
			? `Direcciones guardadas: ${hechas.length}.`
			: 'Todavía no hay ninguna dirección.'}
	{/if}
</p>
{#if alCambiar && fin}
	<div class="mandos">
		{#if flechas.length < 3}
			<button type="button" onclick={() => pedir([...flechas, [4, -2]], false)}>
				Añadir otra flecha
			</button>
		{:else}
			<button type="button" onclick={() => pedir(flechas.slice(0, 2), true)}>
				Quitar la última
			</button>
		{/if}
	</div>
{/if}

<style>
	.plano {
		position: relative;
		margin: 0 auto;
	}
	svg {
		display: block;
		width: 100%;
	}
	path {
		fill: none;
	}
	.guia {
		stroke: var(--linea);
	}
	.eje {
		stroke: var(--tenue);
	}
	.regla {
		stroke: var(--gris);
	}
	.original {
		stroke: var(--tenue);
		stroke-width: 1.5;
	}
	.original.ahora {
		stroke: var(--gris);
	}
	.cae {
		stroke: var(--gris);
		stroke-dasharray: 3 4;
	}
	.sombra {
		stroke: var(--tinte);
		stroke-width: 9;
	}
	.queda {
		stroke: var(--texto);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	.lista {
		stroke: var(--acento);
		stroke-width: 2.5;
		stroke-linejoin: round;
	}
	.recto {
		stroke: var(--acento);
	}
	text {
		font: 500 12px var(--mono);
		text-anchor: middle;
		fill: var(--gris);
	}
	.plano button {
		position: absolute;
		width: 2.75rem;
		height: 2.75rem;
		padding: 0;
		border: 0;
		background: none;
		transform: translate(-50%, -50%);
		cursor: grab;
		touch-action: none;
	}
	.plano button::after {
		content: '';
		width: 13px;
		height: 13px;
		border: 2px solid var(--acento);
		border-radius: 50%;
		background: var(--papel);
	}
	.plano button:active {
		cursor: grabbing;
	}
	p {
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.mandos {
		margin-top: 0.75rem;
		text-align: center;
	}
</style>
