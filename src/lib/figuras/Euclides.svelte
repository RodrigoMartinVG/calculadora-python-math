<script lang="ts">
	import { cubicInOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual, dicha, alElegir }: PropsFigura = $props();

	// Un rectángulo de a × b. En cada vuelta se quitan los cuadrados de lado b que caben;
	// lo que queda es el resto, y es el rectángulo de la vuelta siguiente.
	interface Zona {
		x: number;
		y: number;
		w: number;
		h: number;
		/** Si el lado que mide a está tumbado. */
		echada: boolean;
	}
	const vueltas = $derived(recorrido.vueltas.filter((vuelta) => vuelta.numero));
	const A = $derived(Number(recorrido.pasos[0]?.variables.a));
	const B = $derived(Number(recorrido.pasos[0]?.variables.b));
	const medida = $derived(Number(recorrido.resultado));

	const reparto = $derived.by(() => {
		let zona: Zona = { x: 0, y: 0, w: A, h: B, echada: true };
		const zonas = [zona];
		const cuadros: (Omit<Zona, 'w' | 'h'> & { lado: number; vuelta: number; orden: number })[] = [];
		vueltas.forEach(({ valores }, vuelta) => {
			const lado = Number(valores.b);
			const caben = Math.floor(Number(valores.a) / lado);
			for (let orden = 0; orden < caben; orden++) {
				const { x, y, w, h, echada } = zona;
				cuadros.push({ x, y, echada, lado, vuelta, orden });
				zona = echada
					? { ...zona, x: x + lado, w: w - lado }
					: { ...zona, y: y + lado, h: h - lado };
			}
			zona = { ...zona, echada: !zona.echada };
			zonas.push(zona);
		});
		return { zonas, cuadros };
	});

	const escena = $derived.by(() => {
		const { linea, variables } = recorrido.pasos[actual]!;
		const { a, b, resto } = variables;
		const empezadas = vueltas.filter((vuelta) => vuelta.paso <= actual).length;
		const empezada = linea >= 3 && linea <= 5;
		const vuelta = empezada ? empezadas - 1 : empezadas;
		// Con la pregunta abierta, los cuadrados todavía no se enseñan.
		const dentro = empezada && !alElegir;
		if (b === '0') {
			return {
				vuelta,
				dentro,
				fin: true,
				sobra: null,
				ancho: { desde: 0, texto: `${A} = ${A / medida} × ${medida}` },
				alto: { desde: 0, textos: [`${B} =`, `${B / medida} × ${medida}`] }
			};
		}
		const zona = reparto.zonas[vuelta]!;
		const queda = reparto.zonas[vuelta + 1]!;
		const sobra = dentro && linea > 3 && queda.w * queda.h > 0 ? queda : null;
		const { echada } = zona;
		let ladoA = { desde: echada ? zona.x : zona.y, textos: [`a = ${a}`] };
		let ladoB = { desde: echada ? zona.y : zona.x, textos: [`b = ${b}`] };
		if (linea === 5) {
			ladoB = { ...ladoB, textos: [`a = ${a}`, `b = ${b}`] };
			ladoA = { desde: echada ? queda.x : queda.y, textos: sobra ? [`resto = ${resto}`] : [] };
		}
		const [ancho, alto] = echada ? [ladoA, ladoB] : [ladoB, ladoA];
		return {
			vuelta,
			dentro,
			fin: false,
			sobra,
			ancho: { desde: ancho.desde, texto: ancho.textos.join(', ') },
			alto
		};
	});

	/** Los cuadrados que se contestaron, aunque no quepan: así se ve por qué. */
	const intento = $derived.by(() => {
		if (!alElegir || dicha === undefined) return [];
		const { x, y, echada } = reparto.zonas[escena.vuelta]!;
		const lado = Number(vueltas[escena.vuelta]!.valores.b);
		return Array.from({ length: Number(dicha) }, (_, i) => ({
			x: echada ? x + i * lado : x,
			y: echada ? y : y + i * lado,
			lado
		}));
	});

	// Todo se dibuja en píxeles para que la letra mida lo mismo en cualquier pantalla.
	const MARGEN = 104;
	let caja = $state(620);
	const s = $derived(Math.min(Math.max(0, caja - MARGEN) / A, 300 / B));
	const X = $derived(A * s);
	const Y = $derived(B * s);
	const g = $derived(medida * s);

	const cotas = new Tween({ x: 0, y: 0 }, { duration: 600, easing: cubicInOut });
	$effect(() => {
		const duration = prefersReducedMotion.current ? 0 : 600;
		cotas.set({ x: escena.ancho.desde, y: escena.alto.desde }, { duration });
	});
	const cx = $derived(cotas.current.x * s);
	const cy = $derived(cotas.current.y * s);

	const estado = (vuelta: number) => {
		if (escena.fin || vuelta < escena.vuelta) return 'pasado';
		return vuelta === escena.vuelta && escena.dentro ? 'ahora' : 'oculto';
	};
	// Al final, el rectángulo entero se cubre con cuadrados del tamaño del resultado.
	const reja = $derived.by(() => {
		if (g < 5) return [];
		const [columnas, filas] = [A / medida, B / medida];
		const lineas = [
			...Array.from({ length: columnas - 1 }, (_, i) => `M${(columnas - 1 - i) * g} 0V${Y}`),
			...Array.from({ length: filas - 1 }, (_, i) => `M0 ${(filas - 1 - i) * g}H${X}`)
		];
		return lineas.map((d, i) => ({ d, espera: (i / lineas.length) * 700 }));
	});
</script>

<div bind:clientWidth={caja}>
	<svg
		viewBox="-1 -1 {caja} {Y + 36}"
		role="img"
		aria-label="Rectángulo de {A} por {B} que se divide en cuadrados"
	>
		<defs>
			<pattern
				id="trama"
				width="6"
				height="6"
				patternUnits="userSpaceOnUse"
				patternTransform="rotate(45)"
			>
				<path d="M0 0V6" />
			</pattern>
		</defs>
		{#each reparto.cuadros as { x, y, lado, vuelta, orden, echada }, i (i)}
			<rect
				class={['cuadro', estado(vuelta), echada ? 'echado' : 'alto']}
				style:transition-delay="{estado(vuelta) === 'ahora' ? Math.min(orden * 220, 900) : 0}ms"
				x={x * s}
				y={y * s}
				width={lado * s}
				height={lado * s}
			/>
		{/each}
		{#each reja as { d, espera }, i (i)}
			<path
				class={['reja', { visible: escena.fin }]}
				style:transition-delay="{escena.fin ? espera : 0}ms"
				{d}
			/>
		{/each}
		{#each intento as { x, y, lado }, i (i)}
			<rect class="intento" x={x * s} y={y * s} width={lado * s} height={lado * s} />
		{/each}
		<g class={['sobra', { visible: escena.sobra }]}>
			{#if escena.sobra}
				<rect
					x={escena.sobra.x * s}
					y={escena.sobra.y * s}
					width={escena.sobra.w * s}
					height={escena.sobra.h * s}
				/>
			{/if}
		</g>
		<rect class={['medida', { visible: escena.fin }]} x={X - g} y={Y - g} width={g} height={g} />
		{#if g >= 24}
			<text class={['dentro', { visible: escena.fin }]} x={X - g / 2} y={Y - g / 2} dy="0.35em">
				{medida}
			</text>
		{/if}
		<rect class="marco" width={X} height={Y} />

		<g class={['cota', { oculta: !escena.ancho.texto }]}>
			<path d="M{cx} {Y + 13}v10M{X} {Y + 13}v10M{cx} {Y + 18}H{X}" />
			<!-- Si el tramo es corto, el texto va a su izquierda. -->
			<text
				class={X - cx > escena.ancho.texto.length * 8 + 20 ? 'centro' : 'antes'}
				x={X - cx > escena.ancho.texto.length * 8 + 20 ? (cx + X) / 2 : cx - 8}
				y={Y + 18}
				dy="0.35em"
			>
				{escena.ancho.texto}
			</text>
		</g>
		<g class={['cota', { oculta: !escena.alto.textos.length }]}>
			<path d="M{X + 9} {cy}h10M{X + 9} {Y}h10M{X + 14} {cy}V{Y}" />
			{#each escena.alto.textos as texto, i (i)}
				<text
					x={X + 25}
					y={(cy + Y) / 2 + (i - (escena.alto.textos.length - 1) / 2) * 17}
					dy="0.35em"
				>
					{texto}
				</text>
			{/each}
		</g>
	</svg>
</div>

<style>
	/* Lo que se contesta puede salirse del rectángulo. */
	div {
		overflow-x: clip;
	}
	.intento {
		fill: none;
		stroke: var(--texto);
		stroke-dasharray: 4 3;
	}
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	pattern path {
		stroke: var(--acento);
		stroke-width: 1.6;
	}
	.marco {
		fill: none;
		stroke: var(--texto);
		stroke-width: 1.25;
	}
	.cuadro {
		stroke-width: 1.25;
		transform-box: fill-box;
		transform-origin: left top;
		transition:
			transform 0.5s var(--curva),
			opacity 0.3s,
			fill 0.4s,
			stroke 0.4s;
	}
	.oculto {
		opacity: 0;
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.oculto.echado {
		transform: scaleX(0);
	}
	.oculto.alto {
		transform: scaleY(0);
	}
	.ahora {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.pasado {
		fill: transparent;
		stroke: var(--tenue);
	}
	.reja,
	.medida,
	.sobra,
	.dentro {
		opacity: 0;
		transition: opacity 0.45s;
	}
	.visible {
		opacity: 1;
	}
	.reja {
		stroke: var(--tenue);
	}
	.medida {
		fill: var(--acento);
	}
	.sobra rect {
		fill: url(#trama);
	}
	.cota path {
		fill: none;
		stroke: var(--gris);
	}
	.cota {
		transition: opacity 0.3s;
	}
	.oculta {
		opacity: 0;
	}
	text {
		font: 500 13px var(--mono);
		fill: var(--texto);
	}
	.centro {
		text-anchor: middle;
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 10px;
	}
	.antes {
		text-anchor: end;
	}
	.dentro {
		text-anchor: middle;
		font-size: 15px;
		fill: var(--sobre-acento);
	}
</style>
