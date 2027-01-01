<script lang="ts">
	import Ejes from './Ejes.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista, matriz } from './numeros.ts';
	import Pendulo from './Pendulo.svelte';
	import Tamano from './Tamano.svelte';

	/**
	 * simular: el columpio y, al lado, el mapa de sus estados. Con cualquier otra cosa que cambie,
	 * cada número con el paso del tiempo.
	 */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const [t0, t1, pasos] = $derived(
		[inicio.t0, inicio.t1, inicio.pasos].map(Number) as [number, number, number]
	);
	const h = $derived((t1 - t0) / pasos);
	const esColumpio = $derived(
		/-9\.8 \* math\.sin\(\w+\[0\]\)\]$/.test(inicio.f ?? '') && lista(inicio.estado).length === 2
	);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined);
	const fino = $derived(recorrido.ademas as number[][]);

	const estados = (hasta: number) => [
		lista(inicio.estado).map(Number),
		...recorrido.pasos
			.slice(0, hasta)
			.filter(({ linea }) => linea === 7)
			.map(({ variables }) => lista(variables.estado).map(Number))
	];
	const todos = $derived(estados(recorrido.pasos.length));
	const camino = $derived(estados(actual + 1));
	const suelta = $derived(todos[0]![0]!);

	/** Verlo moverse, a la velocidad de verdad: por qué segundo va. */
	let reloj = $state<number | null>(null);
	let cuadro = 0;
	function parar() {
		cancelAnimationFrame(cuadro);
		reloj = null;
	}
	function mirar() {
		const empezo = performance.now();
		const mover = () => {
			const van = (performance.now() - empezo) / 1000;
			if (van >= t1 - t0) return parar();
			reloj = van;
			cuadro = requestAnimationFrame(mover);
		};
		mover();
	}
	$effect(() => {
		// Si se cambia algo mientras se mueve, o se cierra la página, se para.
		void [recorrido, actual];
		return parar;
	});
	/** Dónde está. Entre un paso y otro, lo que toque de los dos. */
	const ahora = $derived.by(() => {
		if (reloj === null) return camino.at(-1)!;
		const i = Math.min(pasos - 1, Math.floor(reloj / h));
		const parte = reloj / h - i;
		return todos[i]!.map((uno, j) => uno + parte * (todos[i + 1]![j]! - uno));
	});

	/** El mapa: los dos números, con el cero en medio. */
	const LADO = 168;
	const [ancho, alto] = $derived(
		[0, 1].map((j) => 1.08 * Math.max(...[...todos, ...fino].map((uno) => Math.abs(uno[j]!)), 0.01))
	) as [number, number];
	const mx = (angulo: number) => LADO / 2 + (angulo / ancho) * (LADO / 2 - 4);
	const my = (velocidad: number) => LADO / 2 - (velocidad / alto) * (LADO / 2 - 4);
	const raya = (puntos: number[][]) =>
		`M${puntos.map((uno) => `${mx(uno[0]!).toFixed(1)} ${my(uno[1]!).toFixed(1)}`).join('L')}`;
	const LARGO = 62;
	/** Hasta dónde subiría uno de verdad: la altura desde la que se suelta. */
	const altura = $derived(LADO / 2 + LARGO * Math.cos(suelta));
	const lejos = $derived(Math.max(...camino.map((uno) => Math.abs(uno[0]!))));
	const TRAZOS = ['', '6 3', '2 3', '8 3 2 3'];

	const cambiar = (angulo: number, cuantos: number) =>
		alCambiar?.(
			[
				inicio.f ?? '',
				esColumpio ? `[${angulo}, ${lista(inicio.estado)[1]}]` : (inicio.estado ?? ''),
				inicio.t0 ?? '',
				inicio.t1 ?? '',
				`${cuantos}`
			],
			fin
		);
</script>

{#if esColumpio}
	<div class="juntos">
		<svg
			viewBox="0 0 {LADO} {LADO}"
			role="img"
			aria-label="El columpio, a {decir(ahora[0]!, 3)} radianes y a {decir(
				ahora[1]!,
				3
			)} por segundo"
		>
			<path class="altura" d="M4 {altura}H{LADO - 4}" />
			<Pendulo x={LADO / 2} y={LADO / 2} largo={LARGO} angulo={ahora[0]!} velocidad={ahora[1]!} />
		</svg>
		<svg
			viewBox="0 0 {LADO} {LADO}"
			role="img"
			aria-label="El mapa de sus estados, con {camino.length} apuntados"
		>
			<path class="eje" d="M0 {LADO / 2}H{LADO}M{LADO / 2} 0V{LADO}" />
			<text x={LADO} y={LADO - 3} text-anchor="end">ángulo →</text>
			<text x="0" y="10">↑ velocidad</text>
			<path class="fino" d={raya(fino)} />
			<path class="camino" d={raya(camino)} />
			<circle cx={mx(ahora[0]!)} cy={my(ahora[1]!)} r="4.5" />
		</svg>
	</div>
	<p>
		{#if fin && reloj === null}
			Se soltó desde {decir(suelta, 3)} y ha llegado hasta {decir(lejos, 3)}.
			{lejos > 1.02 * Math.abs(suelta)
				? 'Nadie lo ha empujado: esa fuerza la ha puesto el método.'
				: 'No pasa de donde se soltó, como uno de verdad.'}
		{:else}
			A rayas, la altura desde la que se suelta. En fino, lo que hace uno de verdad.
		{/if}
	</p>
	{#if fin}
		<div class="mirar">
			<button type="button" onclick={reloj === null ? mirar : parar}>
				{reloj === null ? 'Verlo moverse' : 'Parar'}
			</button>
		</div>
	{/if}
{:else}
	<Ejes
		desde={t0}
		hasta={t1}
		valores={[...todos, ...fino].flat()}
		alto={220}
		describe="Cada número con el paso del tiempo. Va por {camino
			.at(-1)!
			.map((uno) => decir(uno))
			.join('; ')}"
	>
		{#snippet children({ x, y })}
			{#each todos[0]! as _, j (j)}
				<path
					class="fino"
					d="M{fino.map((uno, i) => `${x(t0 + i * h)} ${y(uno[j]!)}`).join('L')}"
				/>
				<path
					class="camino"
					stroke-dasharray={TRAZOS[j]}
					d="M{camino.map((uno, i) => `${x(t0 + i * h)} ${y(uno[j]!)}`).join('L')}"
				/>
				<circle cx={x(t0 + (camino.length - 1) * h)} cy={y(camino.at(-1)![j]!)} r="3.5" />
			{/each}
		{/snippet}
	</Ejes>
	<ul>
		{#each camino.at(-1)! as uno, j (j)}
			<li>
				<svg width="28" height="8" aria-hidden="true">
					<path class="camino" stroke-dasharray={TRAZOS[j]} d="M0 4H28" />
				</svg>
				estado[{j}] = {decir(uno)}
			</li>
		{/each}
	</ul>
{/if}
{#if alCambiar}
	{#if esColumpio}
		<label>
			<span>Se suelta desde {decir(suelta, 2)} radianes</span>
			<input
				type="range"
				min="0.1"
				max="3.1"
				step="0.1"
				value={suelta}
				style:--lleno="{((suelta - 0.1) / 3) * 100}%"
				oninput={(evento) => cambiar(Number(evento.currentTarget.value), pasos)}
			/>
		</label>
	{/if}
	<Tamano
		que="pasos"
		tamanos={[10, 20, 50, 200]}
		elegido={pasos}
		alElegir={(cuantos) => cambiar(suelta, cuantos)}
	/>
{/if}

<style>
	.juntos {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 0.75rem;
	}
	.juntos svg {
		display: block;
		width: 100%;
	}
	path {
		fill: none;
	}
	.altura {
		stroke: var(--tenue);
		stroke-dasharray: 4 4;
	}
	.eje {
		stroke: var(--linea);
	}
	.fino {
		stroke: var(--gris);
	}
	.camino {
		stroke: var(--acento);
		stroke-width: 2;
		stroke-linejoin: round;
	}
	circle {
		fill: var(--acento);
	}
	text {
		font-size: 11px;
		fill: var(--gris);
	}
	p {
		min-height: 2.5rem;
		margin: 0.5rem 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mirar {
		display: flex;
		justify-content: center;
		margin-bottom: 0.5rem;
	}
	ul {
		display: grid;
		gap: 0.25rem;
		margin: 0.5rem 0;
		padding: 0;
		list-style: none;
		font: 0.8125rem var(--mono);
	}
	li svg {
		margin-right: 0.5rem;
		vertical-align: middle;
	}
	label {
		display: grid;
		gap: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
