<script lang="ts">
	import { untrack } from 'svelte';
	import type { PropsFigura } from './figuras.ts';
	import { corto, leer } from './numeros.ts';

	/** resumir: los datos en una recta que se apoya en la media, y la mediana, debajo. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const datos = $derived(leer(recorrido.pasos[0]!.variables.datos) as number[]);
	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const fin = $derived(paso.devuelve !== undefined);
	const hecho = $derived((linea: number) => fin || paso.linea > linea);
	const media = $derived(hecho(5) ? Number(v.media) : null);
	const desviacion = $derived(hecho(9) ? Number(v.desviacion) : null);
	const mediana = $derived(hecho(10) ? Number(v.mediana) : null);
	/** A quién le toca: la vuelta en la que está cada uno de los dos bucles. */
	const toca = $derived(
		[4, 8].includes(paso.linea)
			? recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === paso.linea).length
			: null
	);

	/** De dónde a dónde va la recta, con sitio para arrastrar hacia los lados. */
	const limites = (valores: number[]) => {
		const [menor, mayor] = [Math.min(...valores), Math.max(...valores)];
		const largo = mayor - menor || Math.max(1, Math.abs(mayor) / 4);
		return [menor - largo * 0.2, mayor + largo * 0.5] as const;
	};
	let agarrado = $state<{ cual: number; recta: readonly [number, number] } | null>(null);
	const recta = $derived(agarrado?.recta ?? limites(datos));
	const salto = $derived(recta[1] - recta[0] >= 12 ? 1 : 0.1);
	let ancho = $state(340);
	const MARGEN = 20;
	const x = $derived(
		(valor: number) => MARGEN + ((valor - recta[0]) / (recta[1] - recta[0])) * (ancho - 2 * MARGEN)
	);

	/** Quien cae casi en el mismo sitio se pone encima. */
	const pisos = $derived.by(() => {
		const puestos: { lugar: number; piso: number }[] = [];
		return datos.map((dato) => {
			const lugar = x(dato);
			let piso = 0;
			while (puestos.some((otro) => otro.piso === piso && Math.abs(otro.lugar - lugar) < 30))
				piso++;
			puestos.push({ lugar, piso });
			return piso;
		});
	});
	const altura = $derived(Math.min(26, 92 / (Math.max(...pisos) + 1)));
	const SUELO = 106;

	/** Lo último que se pidió. Python contesta después, y otra tecla ya cuenta desde aquí. */
	let pedidos = untrack(() => datos);
	function poner(cual: number, valor: number) {
		const nuevo = Number((Math.round(valor / salto) * salto).toFixed(1));
		if (nuevo === pedidos[cual] || `${nuevo}`.length > 5) return;
		pedidos = pedidos.with(cual, nuevo);
		alCambiar?.([`[${pedidos.join(', ')}]`], fin);
	}
	function arrastrar(evento: PointerEvent & { currentTarget: HTMLElement }) {
		if (!agarrado || !evento.buttons) return;
		const { left } = evento.currentTarget.parentElement!.getBoundingClientRect();
		const parte = (evento.clientX - left - MARGEN) / (ancho - 2 * MARGEN);
		const dentro = Math.max(0, Math.min(1, parte));
		poner(agarrado.cual, recta[0] + dentro * (recta[1] - recta[0]));
	}
	function mover(cual: number, evento: KeyboardEvent) {
		const cuanto = {
			ArrowLeft: -1,
			ArrowDown: -1,
			ArrowRight: 1,
			ArrowUp: 1,
			PageUp: 10,
			PageDown: -10
		}[evento.key];
		if (!cuanto) return;
		evento.preventDefault();
		poner(cual, pedidos[cual]! + cuanto * salto);
	}
</script>

<div class="balancin" bind:clientWidth={ancho}>
	<svg
		viewBox="0 0 {ancho} 178"
		height="178"
		role="img"
		aria-label="Una recta con {datos.length} datos{media === null
			? ''
			: `, apoyada en ${corto(media)}`}"
	>
		{#if media !== null && desviacion !== null}
			<rect
				x={x(media - desviacion)}
				y={SUELO - 6}
				width={Math.max(1, x(media + desviacion) - x(media - desviacion))}
				height="12"
			/>
		{/if}
		<path class="recta" d="M4 {SUELO}H{ancho - 4}" />
		{#if mediana !== null}
			<g class="mueve" style:transform="translateX({x(mediana)}px)">
				<path class="medio" d="M0 {SUELO}v52" />
				<text class="de-medio" y={SUELO + 66}>mediana {corto(mediana)}</text>
			</g>
		{/if}
		{#if media !== null}
			<g class="mueve" style:transform="translateX({x(media)}px)">
				<path class="apoyo" d="M0 {SUELO + 1}l10 17h-20z" />
				<text y={SUELO + 34}>media {corto(media)}</text>
			</g>
			{#if paso.linea === 8 && toca !== null}
				{const lejos = $derived(datos[toca]!)}
				<path class="lejos" d="M{x(media)} {SUELO}H{x(lejos)}" />
			{/if}
		{/if}
	</svg>
	{#each datos as dato, i (i)}
		<svelte:element
			this={alCambiar ? 'button' : 'span'}
			type={alCambiar ? 'button' : undefined}
			role={alCambiar ? 'slider' : undefined}
			tabindex={alCambiar ? 0 : undefined}
			aria-label={alCambiar ? `El dato ${i + 1}` : undefined}
			aria-valuenow={alCambiar ? dato : undefined}
			aria-valuemin={alCambiar ? Math.ceil(recta[0]) : undefined}
			aria-valuemax={alCambiar ? Math.floor(recta[1]) : undefined}
			class={['dato', { ahora: i === toca, suelto: agarrado?.cual === i, medio: dato === mediana }]}
			style:left="{x(dato)}px"
			style:top="{SUELO - 14 - pisos[i]! * altura}px"
			onpointerdown={(evento: PointerEvent & { currentTarget: HTMLElement }) => {
				if (!alCambiar) return;
				evento.currentTarget.setPointerCapture(evento.pointerId);
				agarrado = { cual: i, recta: limites(datos) };
			}}
			onpointermove={arrastrar}
			onpointerup={() => (agarrado = null)}
			onpointercancel={() => (agarrado = null)}
			onkeydown={(evento: KeyboardEvent) => mover(i, evento)}
		>
			{dato}
		</svelte:element>
	{/each}
</div>
<p>
	{#if desviacion !== null && !alElegir}
		La franja llega a una desviación de la media por cada lado: {corto(desviacion, 3)}.
	{:else if alCambiar}
		Arrastra un dato, o muévelo con las flechas del teclado.
	{/if}
</p>

<style>
	.balancin {
		position: relative;
	}
	svg {
		display: block;
		width: 100%;
	}
	path {
		fill: none;
	}
	.recta {
		stroke: var(--texto);
		stroke-width: 2;
	}
	rect {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-dasharray: 3 3;
	}
	.apoyo {
		fill: var(--acento);
	}
	.lejos {
		stroke: var(--acento);
		stroke-width: 5;
	}
	.medio {
		stroke: var(--gris);
		stroke-dasharray: 2 3;
	}
	.mueve {
		transition: transform 0.3s var(--curva);
	}
	text {
		font: 500 0.8125rem var(--mono);
		text-anchor: middle;
		fill: var(--acento);
		/* Para que se lea aunque una raya le pase por detrás. */
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 5px;
	}
	.de-medio {
		fill: var(--texto);
	}
	.dato {
		position: absolute;
		display: grid;
		place-items: center;
		min-width: 1.625rem;
		min-height: 1.5rem;
		height: 1.5rem;
		padding: 0 0.25rem;
		font: 500 0.75rem var(--mono);
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--gris);
		border-radius: 6px;
		transform: translate(-50%, -50%);
		transition:
			left 0.3s var(--curva),
			top 0.3s var(--curva),
			background 0.3s;
	}
	button.dato {
		cursor: grab;
		touch-action: none;
	}
	button.dato::before {
		content: '';
		position: absolute;
		inset: -0.25rem;
	}
	.dato.medio {
		border: 2px solid var(--texto);
	}
	.dato.ahora {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.dato.suelto {
		cursor: grabbing;
		transition: none;
	}
	p {
		min-height: 2.5rem;
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
