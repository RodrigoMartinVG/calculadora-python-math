<script lang="ts">
	import { MAX_PUNTOS } from './leerDatos.ts';
	import { nombreNuevo, vecinosDe, type Dibujo, type Punto } from './redes.ts';

	/** El dibujo de una red, que se hace tocando: puntos en los huecos y líneas entre los puntos. */
	interface Props {
		dibujo: Dibujo;
		/** El punto elegido, si hay alguno. */
		elegido: string | null;
	}
	let { dibujo = $bindable(), elegido = $bindable() }: Props = $props();

	const ALTO = 280;
	const R = 17;
	let ancho = $state(320);
	let lienzo: SVGSVGElement;
	const x = $derived((punto: Punto) => R + 4 + punto.x * (ancho - 2 * R - 8));
	const y = $derived((punto: Punto) => R + 4 + punto.y * (ALTO - 2 * R - 8));
	const de = $derived(new Map(dibujo.puntos.map((punto) => [punto.nombre, punto])));
	const suyos = $derived(elegido ? vecinosDe(dibujo, elegido).map((v) => v.nombre) : []);

	function lugar({ clientX, clientY }: MouseEvent) {
		const { left, top } = lienzo.getBoundingClientRect();
		const entre = (v: number) => Math.max(0, Math.min(1, v));
		return {
			x: entre((clientX - left - R - 4) / (ancho - 2 * R - 8)),
			y: entre((clientY - top - R - 4) / (ALTO - 2 * R - 8))
		};
	}
	function tocarHueco(evento: MouseEvent) {
		if (elegido) elegido = null;
		else if (dibujo.puntos.length < MAX_PUNTOS)
			dibujo.puntos.push({ nombre: nombreNuevo(dibujo.puntos), ...lugar(evento) });
	}
	/** El primero se elige. El segundo se une con él o, si ya lo estaba, se separa. */
	function tocar(nombre: string) {
		if (!elegido) elegido = nombre;
		else if (elegido === nombre) elegido = null;
		else {
			const [uno, otro] = [elegido, nombre];
			const i = dibujo.lineas.findIndex(
				(l) => (l.de === uno && l.a === otro) || (!dibujo.dirigida && l.de === otro && l.a === uno)
			);
			if (i >= 0) dibujo.lineas.splice(i, 1);
			else dibujo.lineas.push({ de: uno, a: otro, peso: '1' });
		}
	}

	/** Si se arrastra, el punto se mueve y no cuenta como tocarlo. */
	let arrastrado = false;
	function agarrar(evento: PointerEvent & { currentTarget: SVGElement }, punto: Punto) {
		const suyo = evento.currentTarget;
		const [x0, y0] = [evento.clientX, evento.clientY];
		arrastrado = false;
		suyo.setPointerCapture(evento.pointerId);
		suyo.onpointermove = (otro) => {
			if (!arrastrado && Math.hypot(otro.clientX - x0, otro.clientY - y0) < 5) return;
			arrastrado = true;
			Object.assign(punto, lugar(otro));
		};
		suyo.onpointerup = suyo.onpointercancel = () => (suyo.onpointermove = null);
	}
	const PASOS: Record<string, [number, number]> = {
		ArrowLeft: [-0.05, 0],
		ArrowRight: [0.05, 0],
		ArrowUp: [0, -0.05],
		ArrowDown: [0, 0.05]
	};
	function teclear(evento: KeyboardEvent, punto: Punto) {
		const paso = PASOS[evento.key];
		if (paso) {
			punto.x = Math.max(0, Math.min(1, punto.x + paso[0]));
			punto.y = Math.max(0, Math.min(1, punto.y + paso[1]));
		} else if (evento.key === 'Enter' || evento.key === ' ') tocar(punto.nombre);
		else return;
		evento.preventDefault();
	}

	/** De borde a borde de los círculos. Si va y vuelve, cada una por su lado. */
	const trazos = $derived(
		dibujo.lineas.flatMap((linea) => {
			const [uno, otro] = [de.get(linea.de), de.get(linea.a)];
			if (!uno || !otro) return [];
			const [dx, dy] = [x(otro) - x(uno), y(otro) - y(uno)];
			const largo = Math.hypot(dx, dy) || 1;
			const [ux, uy] = [dx / largo, dy / largo];
			const doble =
				dibujo.dirigida && dibujo.lineas.some((l) => l.de === linea.a && l.a === linea.de);
			const lado = doble ? 5 : 0;
			const [x1, y1] = [x(uno) + ux * R - uy * lado, y(uno) + uy * R + ux * lado];
			const [x2, y2] = [x(otro) - ux * (R + 1) - uy * lado, y(otro) - uy * (R + 1) + ux * lado];
			const punta = dibujo.dirigida
				? `M${x2 - ux * 9 - uy * 4.5} ${y2 - uy * 9 + ux * 4.5}L${x2} ${y2}L${x2 - ux * 9 + uy * 4.5} ${y2 - uy * 9 - ux * 4.5}`
				: '';
			// El número, algo más cerca del final si hay otra línea de vuelta.
			const parte = doble ? 0.62 : 0.5;
			return [
				{
					...linea,
					trazo: `M${x1} ${y1}L${x2} ${y2}${punta}`,
					nx: x1 + (x2 - x1) * parte,
					ny: y1 + (y2 - y1) * parte,
					suya: linea.de === elegido || (!dibujo.dirigida && linea.a === elegido)
				}
			];
		})
	);
	const contar = (nombre: string) => {
		const vecinos = vecinosDe(dibujo, nombre).map((v) => v.nombre);
		return vecinos.length ? `unido a ${new Intl.ListFormat('es').format(vecinos)}` : 'suelto';
	};
	const corto = (nombre: string) => (nombre.length > 4 ? `${nombre.slice(0, 3)}…` : nombre);
</script>

<div class="caja" bind:clientWidth={ancho}>
	<!-- Con el teclado, los puntos se añaden con el botón de debajo. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<svg bind:this={lienzo} viewBox="0 0 {ancho} {ALTO}" height={ALTO} onclick={tocarHueco}>
		{#each trazos as { de, a, peso, trazo, nx, ny, suya } (`${de}→${a}`)}
			<path class={{ suya }} d={trazo} />
			{#if dibujo.pesada}<text class="peso" x={nx} y={ny + 4}>{peso}</text>{/if}
		{/each}
		{#each dibujo.puntos as punto (punto.nombre)}
			{const { nombre } = $derived(punto)}
			<g
				role="button"
				tabindex="0"
				aria-pressed={elegido === nombre}
				aria-label="Punto {nombre}, {contar(nombre)}"
				class={['punto', { elegido: elegido === nombre, vecino: suyos.includes(nombre) }]}
				transform="translate({x(punto)} {y(punto)})"
				onpointerdown={(evento) => agarrar(evento, punto)}
				onclick={(evento) => {
					evento.stopPropagation();
					if (!arrastrado) tocar(nombre);
				}}
				onkeydown={(evento) => teclear(evento, punto)}
			>
				<circle r={R} />
				<text y="4">{corto(nombre)}</text>
			</g>
		{/each}
	</svg>
</div>

<style>
	.caja {
		border: 1px solid var(--linea);
		border-radius: 7px;
	}
	svg {
		display: block;
		width: 100%;
		cursor: copy;
	}
	path {
		fill: none;
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	path.suya {
		stroke: var(--acento);
	}
	.punto {
		cursor: pointer;
		touch-action: none;
	}
	circle {
		fill: var(--pieza);
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.vecino circle {
		stroke: var(--acento);
	}
	.elegido circle {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-width: 2;
	}
	.punto:hover circle {
		stroke: var(--acento);
	}
	.punto:focus-visible {
		outline: none;
	}
	.punto:focus-visible circle {
		stroke: var(--acento);
		stroke-width: 3;
	}
	text {
		font: 0.8125rem var(--mono);
		fill: var(--texto);
		text-anchor: middle;
		pointer-events: none;
	}
	.peso {
		font-size: 0.75rem;
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 5px;
	}
</style>
