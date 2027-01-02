<script lang="ts">
	import { untrack } from 'svelte';
	import type { PropsFigura } from './figuras.ts';
	import { corto } from './numeros.ts';

	/** heron: un rectángulo que mide siempre lo mismo y se va volviendo cuadrado. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const x = $derived(Number(inicio.x));
	const raiz = $derived(Math.sqrt(x));
	const paso = $derived(recorrido.pasos[actual]!);
	const lado = $derived(Number(paso.variables.lado));
	const otro = $derived(x / lado);
	const fin = $derived(paso.devuelve !== undefined);

	/** El primer intento se elige entre una quinta parte y cinco veces la raíz, de medio en medio. */
	const SALTO = $derived(raiz < 2 ? 0.1 : 0.5);
	const menor = $derived(Math.ceil(raiz / 5 / SALTO) * SALTO);
	const mayor = $derived(Math.floor((raiz * 5) / SALTO) * SALTO);

	let caja = $state(374);
	/** A la derecha se escribe el otro lado, y tiene que caber. */
	const ETIQUETA = 84;
	const LARGO = $derived(Math.min(330, caja - ETIQUETA));
	const ALTO = 190;
	/** Mientras se arrastra, la escala no cambia: si no, el borde se escaparía del ratón. */
	let fija = $state<number | null>(null);
	/** La escala es la misma para todos los rectángulos de este recorrido. */
	const escala = $derived.by(() => {
		if (fija) return fija;
		const lados = recorrido.vueltas.map(({ valores }) => Number(valores.lado));
		const ancho = Math.max(...lados, raiz);
		const alto = Math.max(...lados.map((l) => x / l), raiz);
		return Math.min(LARGO / ancho, ALTO / alto);
	});
	const suelo = ALTO + 8;
	const [ancho, alto] = $derived([lado * escala, otro * escala]);
	/** Cada intento, desde el paso en el que aparece: las cifras que ya son de la raíz, y las que no. */
	const intentos = $derived.by(() => {
		const exacta = raiz.toFixed(15);
		const todos: { paso: number; lado: number; buenas: string; resto: string }[] = [];
		for (const [paso, { variables }] of recorrido.pasos.entries()) {
			const texto = variables.lado ?? '';
			if (todos.at(-1)?.lado === Number(texto)) continue;
			let buenas = 0;
			while (buenas < texto.length && texto[buenas] === exacta[buenas]) buenas++;
			todos.push({
				paso,
				lado: Number(texto),
				buenas: texto.slice(0, buenas),
				resto: texto.slice(buenas)
			});
		}
		return todos;
	});
	const previos = $derived(
		intentos.filter(({ paso, lado: suyo }) => paso < actual && suyo !== lado)
	);

	/** Lo último que se pidió. Python contesta después, y otra tecla ya cuenta desde aquí. */
	let pedido = untrack(() => Number(inicio.lado));
	function llevar(nuevo: number) {
		const elegido = Math.round(Math.max(menor, Math.min(mayor, nuevo)) / SALTO) * SALTO;
		if (corto(elegido) === corto(pedido)) return;
		pedido = elegido;
		alCambiar?.([inicio.x ?? '', corto(elegido)]);
	}
	let dibujo: HTMLDivElement;
	function arrastrar(evento: PointerEvent) {
		if (!evento.buttons) return;
		const ancho = Math.min(LARGO, evento.clientX - dibujo.getBoundingClientRect().left) / escala;
		// Más estrecho sería tan alto que no cabría.
		llevar(Math.max(ancho, (x * escala) / ALTO));
	}
	const SALTOS: Record<string, number> = {
		ArrowLeft: -1,
		ArrowDown: -1,
		ArrowRight: 1,
		ArrowUp: 1
	};
	function mover(evento: KeyboardEvent) {
		const salto = SALTOS[evento.key];
		if (!salto) return;
		evento.preventDefault();
		llevar(pedido + salto * SALTO);
	}
</script>

<div class="todo" bind:clientWidth={caja}>
	<div class="terreno" bind:this={dibujo}>
		<svg
			viewBox="0 0 {LARGO + ETIQUETA} {suelo + 24}"
			style:width="{LARGO + ETIQUETA}px"
			role="img"
			aria-label="Un rectángulo de {corto(lado)} por {corto(otro)}, que mide {inicio.x}"
		>
			{#each previos as { paso, lado: suyo } (paso)}
				{const arriba = $derived((x / suyo) * escala)}
				<rect x="1" y={suelo - arriba} width={suyo * escala} height={arriba} />
			{/each}
			<rect class={['ahora', { fin }]} x="1" y={suelo - alto} width={ancho} height={alto} />
			{#if paso.linea === 4}
				<!-- El lado corto, tumbado junto al largo: el promedio queda en medio. -->
				<path class="tumbado" d="M1 {suelo}H{1 + alto}" />
				<circle cx={1 + (ancho + alto) / 2} cy={suelo} r="4.5" />
			{/if}
			<text x={Math.max(1 + ancho / 2, corto(lado).length * 4.4)} y={suelo + 17}>
				{corto(lado)}
			</text>
			<text class="junto" x={ancho + (actual ? 9 : 17)} y={suelo - alto / 2} dy="0.35em">
				{corto(otro)}
			</text>
		</svg>
		{#if actual === 0}
			<button
				type="button"
				role="slider"
				aria-label="Primer intento"
				aria-valuemin={menor}
				aria-valuemax={mayor}
				aria-valuenow={lado}
				style:left="{1 + ancho}px"
				style:top="{suelo - alto / 2}px"
				style:height="{alto}px"
				onpointerdown={(evento) => {
					evento.currentTarget.setPointerCapture(evento.pointerId);
					fija = escala;
				}}
				onpointermove={arrastrar}
				onpointerup={() => (fija = null)}
				onkeydown={mover}
			></button>
		{/if}
	</div>
	<ol>
		{#each intentos as { paso, buenas, resto }, i (paso)}
			<li class={{ visto: paso <= actual }}>
				<span>{i ? `vuelta ${i}` : 'al empezar'}</span><code><b>{buenas}</b>{resto}</code>
			</li>
		{/each}
	</ol>
	<p>
		{#if actual === 0}
			Arrastra el lado de la derecha para empezar con otro rectángulo. Mide siempre {inicio.x}.
		{:else}
			En azul, las cifras que ya son de la raíz.
		{/if}
	</p>
</div>

<style>
	.terreno {
		position: relative;
	}
	svg {
		display: block;
		max-width: 100%;
	}
	rect {
		fill: none;
		stroke: var(--linea);
	}
	.ahora {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-width: 1.5;
		transition:
			x 0.5s var(--curva),
			y 0.5s var(--curva),
			width 0.5s var(--curva),
			height 0.5s var(--curva);
	}
	.tumbado {
		stroke: var(--texto);
		stroke-width: 3;
	}
	circle {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 2;
	}
	text {
		font: 500 14px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
		stroke: var(--papel);
		stroke-width: 5;
		paint-order: stroke;
	}
	.junto {
		text-anchor: start;
	}
	button {
		position: absolute;
		width: 2.75rem;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		transform: translate(-50%, -50%);
		cursor: ew-resize;
		touch-action: none;
	}
	button::after {
		content: '';
		width: 13px;
		height: 13px;
		border: 2px solid var(--acento);
		border-radius: 50%;
		background: var(--papel);
	}
	ol {
		min-height: 13.5em;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
	}
	li {
		display: flex;
		gap: 1rem;
		line-height: 1.7;
		opacity: 0;
		transition: opacity 0.4s;
	}
	.visto {
		opacity: 1;
	}
	li span {
		width: 6em;
		color: var(--gris);
	}
	code {
		padding: 0;
		border: 0;
		background: none;
	}
	b {
		font-weight: 500;
		color: var(--acento);
	}
	p {
		min-height: 3.2em;
		margin: 0.25rem 0 0;
	}
</style>
