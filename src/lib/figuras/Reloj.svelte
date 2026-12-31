<script lang="ts" module>
	/** Lo que le pasa a una hora: es donde está, a donde hay que llegar, o ya se pasó por ella. */
	export type Marca = 'ahora' | 'meta' | 'vista';
	export interface Salto {
		de: number;
		a: number;
		ahora?: boolean;
	}
</script>

<script lang="ts">
	/** Un reloj con las horas que haga falta, desde el 0 y hacia la derecha. */
	interface Props {
		horas: number;
		/** Lo que cuenta, para quien no lo ve. */
		dice: string;
		/** Su ancho mayor, en píxeles. */
		lado?: number;
		marcas?: ReadonlyMap<number, Marca>;
		saltos?: Salto[];
		/** Hacia dónde apunta, contando las vueltas: 27 en uno de 12 da dos y se queda en el 3. */
		aguja?: number | null;
		/** Lo que se escribe en el centro. */
		centro?: string;
		alTocar?: ((hora: number) => void) | undefined;
	}
	let {
		horas,
		dice,
		lado = 300,
		marcas = new Map(),
		saltos = [],
		aguja = null,
		centro = '',
		alTocar
	}: Props = $props();

	const CABEN = 40;
	const id = $props.id();
	let ancho = $state(0);
	const mide = $derived(ancho || lado);
	/** Las que se ven. Si son demasiadas, solo las que tienen algo que contar. */
	const visibles = $derived(
		horas <= CABEN
			? Array.from({ length: horas }, (_, hora) => hora)
			: [...marcas.keys()].filter((hora) => hora < horas)
	);
	const grueso = $derived(
		horas <= CABEN ? Math.max(18, Math.min(28, ((mide - 24) * Math.PI * 0.92) / horas)) : 22
	);
	const radio = $derived(50 - ((grueso / 2 + 1) * 100) / mide);
	const lugar = (hora: number, r: number): [number, number] => {
		const giro = (2 * Math.PI * hora) / horas;
		return [50 + r * Math.sin(giro), 50 - r * Math.cos(giro)];
	};
	/** De una hora a otra, sin pisar los números. */
	const trazo = $derived((de: number, a: number) => {
		const [[x1, y1], [x2, y2]] = [lugar(de, radio), lugar(a, radio)];
		const largo = Math.hypot(x2 - x1, y2 - y1);
		if (!largo) return '';
		const quita = Math.min(0.45, (grueso * 58) / mide / largo);
		const en = (t: number) => `${x1 + (x2 - x1) * t} ${y1 + (y2 - y1) * t}`;
		return `M${en(quita)}L${en(1 - quita)}`;
	});
</script>

<div
	class="reloj"
	style:max-width="{lado}px"
	bind:clientWidth={ancho}
	role="group"
	aria-label={dice}
>
	<svg viewBox="0 0 100 100" aria-hidden="true">
		<defs>
			{#each ['punta', 'punta-ahora'] as cual (cual)}
				<marker
					id="{id}-{cual}"
					class={cual}
					viewBox="0 0 6 6"
					refX="5"
					refY="3"
					markerWidth="6"
					markerHeight="6"
					orient="auto"
				>
					<path d="M0 0L6 3L0 6z" />
				</marker>
			{/each}
		</defs>
		<circle class="borde" cx="50" cy="50" r={radio} />
		{#each saltos as { de, a, ahora }, i (i)}
			<path
				class={['salto', { ahora }]}
				d={trazo(de, a)}
				marker-end="url(#{id}-{ahora ? 'punta-ahora' : 'punta'})"
			/>
		{/each}
		{#if aguja !== null}
			<path
				class="aguja"
				d="M50 50V{50 - radio + ((grueso / 2 + 4) * 100) / mide}"
				style:transform="rotate({(aguja * 360) / horas}deg)"
			/>
		{/if}
	</svg>
	{#each visibles.map((hora) => ({ hora, en: lugar(hora, radio) })) as { hora, en: [x, y] } (hora)}
		<svelte:element
			this={alTocar ? 'button' : 'span'}
			type={alTocar ? 'button' : undefined}
			class={['hora', marcas.get(hora)]}
			style:left="{x}%"
			style:top="{y}%"
			style:min-width="{grueso}px"
			style:height="{grueso}px"
			style:font-size="{Math.min(12, grueso * 0.52)}px"
			role={alTocar ? 'button' : undefined}
			tabindex={alTocar ? 0 : undefined}
			onclick={alTocar && (() => alTocar(hora))}
		>
			{hora}
		</svelte:element>
	{/each}
	{#if centro}<span class="centro">{centro}</span>{/if}
</div>

<style>
	.reloj {
		position: relative;
		width: 100%;
		margin: 0 auto;
		aspect-ratio: 1;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.borde {
		fill: none;
		stroke: var(--linea);
		vector-effect: non-scaling-stroke;
	}
	.salto {
		fill: none;
		stroke: var(--tenue);
		stroke-width: 1.25;
		vector-effect: non-scaling-stroke;
	}
	.salto.ahora {
		stroke: var(--acento);
		stroke-width: 1.75;
	}
	marker {
		fill: var(--tenue);
	}
	.punta-ahora {
		fill: var(--acento);
	}
	.aguja {
		stroke: var(--acento);
		stroke-width: 1.75;
		stroke-linecap: round;
		vector-effect: non-scaling-stroke;
		transform-origin: 50px 50px;
		transition: transform 0.8s var(--curva);
	}
	.hora {
		position: absolute;
		display: grid;
		place-items: center;
		min-height: 0;
		padding: 0 2px;
		font-family: var(--mono);
		font-weight: 500;
		line-height: 1;
		color: var(--gris);
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 99px;
		transform: translate(-50%, -50%);
		transition:
			background 0.3s,
			color 0.3s,
			border-color 0.3s;
	}
	button.hora:hover {
		color: var(--texto);
		border-color: var(--acento);
	}
	.hora.vista {
		color: var(--texto);
		background: var(--sutil);
		border-color: var(--gris);
	}
	.hora.meta {
		color: var(--acento);
		border: 1.5px dashed var(--acento);
	}
	.hora.ahora {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.centro {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		font: 500 1.125rem var(--mono);
		pointer-events: none;
	}
</style>
