<script lang="ts" module>
	export interface PuntoDeRed {
		nombre: string;
		/** Cómo se ve: el de ahora, uno ya visto, uno que espera… */
		clase?: 'ahora' | 'visto' | 'espera' | 'mira' | undefined;
		/** Un número pequeño en la esquina: el día, los minutos, el grupo… */
		marca?: string | number | undefined;
		/** El color de su grupo, de 0 en adelante. */
		grupo?: number | undefined;
	}
	export interface LineaDeRed {
		uno: string;
		otro: string;
		clase?: 'ahora' | 'hecha' | 'falta' | undefined;
		texto?: string | undefined;
	}
</script>

<script lang="ts">
	import { HOJA, recordar } from './sitios.ts';
	import type { Union } from './sitios.ts';
	import Sentidos, { type Flecha } from './Sentidos.svelte';

	/** Una red: cada nombre en su sitio y una línea entre los que están unidos. */
	interface Props {
		/** De qué dibujo es, para que nadie se mueva de un cambio a otro. */
		cual: string;
		puntos: PuntoDeRed[];
		lineas: LineaDeRed[];
		/** En lugar de las líneas, cuando importa de quién a quién. */
		flechas?: Flecha[];
		dice: string;
		/** Lo larga que es cada línea, si importa. */
		largos?: number[];
		/** Al tocar un punto. Sin esto, con dos toques se unen o se separan. */
		alTocar?: ((nombre: string) => void) | undefined;
		alUnir?: ((uno: string, otro: string) => void) | undefined;
		tocable?: (nombre: string) => boolean;
		alTocarLinea?: ((i: number) => void) | undefined;
		elegido?: string | null;
		lineaElegida?: number | null;
	}
	let {
		cual,
		puntos,
		lineas,
		flechas = [],
		dice,
		largos,
		alTocar,
		alUnir,
		tocable = () => true,
		alTocarLinea,
		elegido = $bindable(null),
		lineaElegida = null
	}: Props = $props();

	const sitios = $derived(
		recordar(
			cual,
			puntos.map(({ nombre }) => nombre),
			[...lineas, ...flechas].map(({ uno, otro }, i): Union => [uno, otro, largos?.[i]])
		)
	);
	/** Quien se ha quedado sin nadie sigue en el papel, para poder volver a unirlo. */
	const todos = $derived([
		...puntos.map((punto) => ({ ...punto, suelto: false })),
		...[...sitios.keys()]
			.filter((nombre) => !puntos.some((punto) => punto.nombre === nombre))
			.map((nombre): PuntoDeRed & { suelto: boolean } => ({ nombre, suelto: true }))
	]);
	const x = (nombre: string) => (sitios.get(nombre)?.x ?? 0) / HOJA.ancho;
	const y = (nombre: string) => (sitios.get(nombre)?.y ?? 0) / HOJA.alto;

	function tocar(nombre: string) {
		if (alTocar) alTocar(nombre);
		else if (!elegido) elegido = nombre;
		else {
			if (elegido !== nombre) alUnir?.(elegido, nombre);
			elegido = null;
		}
	}
	const unidosA = (nombre: string) =>
		flechas.length
			? flechas.flatMap(({ uno, otro }) => (uno === nombre ? [otro] : []))
			: lineas.flatMap(({ uno, otro }) => (uno === nombre ? [otro] : otro === nombre ? [uno] : []));
	let ancho = $state<number>(HOJA.ancho);
	let alto = $state<number>(HOJA.alto);
</script>

<div class="red" role="group" aria-label={dice} bind:clientWidth={ancho} bind:clientHeight={alto}>
	<svg viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
		{#each lineas as { uno, otro, clase }, i (i)}
			<line
				class={[clase, { elegida: lineaElegida === i }]}
				x1={x(uno)}
				y1={y(uno)}
				x2={x(otro)}
				y2={y(otro)}
			/>
		{/each}
	</svg>
	{#if flechas.length}
		<svg viewBox="0 0 {ancho} {alto}" aria-hidden="true">
			<Sentidos {flechas} sitioDe={(nombre) => ({ x: x(nombre) * ancho, y: y(nombre) * alto })} />
		</svg>
	{/if}
	{#each lineas as { uno, otro, clase, texto }, i (i)}
		{#if texto}
			<svelte:element
				this={alTocarLinea ? 'button' : 'span'}
				type={alTocarLinea ? 'button' : undefined}
				role={alTocarLinea ? 'button' : undefined}
				tabindex={alTocarLinea ? 0 : undefined}
				aria-label={alTocarLinea ? `${texto}, de ${uno} a ${otro}` : undefined}
				aria-pressed={alTocarLinea ? lineaElegida === i : undefined}
				class={['largo', clase]}
				style:left="{((x(uno) + x(otro)) / 2) * 100}%"
				style:top="{((y(uno) + y(otro)) / 2) * 100}%"
				onclick={alTocarLinea ? () => alTocarLinea(i) : undefined}
			>
				{texto}
			</svelte:element>
		{/if}
	{/each}
	{#each todos as { nombre, clase, marca, grupo, suelto } (nombre)}
		{const toca = $derived(!!(alTocar || alUnir) && tocable(nombre))}
		<svelte:element
			this={toca ? 'button' : 'span'}
			type={toca ? 'button' : undefined}
			role={toca ? 'button' : undefined}
			tabindex={toca ? 0 : undefined}
			aria-pressed={toca && !alTocar ? elegido === nombre : undefined}
			title={toca
				? `Con ${new Intl.ListFormat('es').format(unidosA(nombre)) || 'nadie'}`
				: undefined}
			class={['punto', clase, { suelto, elegido: elegido === nombre, con: grupo !== undefined }]}
			style:--grupo={grupo === undefined ? undefined : `var(--grupo-${grupo % 6})`}
			style:left="{x(nombre) * 100}%"
			style:top="{y(nombre) * 100}%"
			onclick={toca ? () => tocar(nombre) : undefined}
		>
			{nombre}{#if marca !== undefined}<small>{marca}</small>{/if}
		</svelte:element>
	{/each}
</div>

<style>
	.red {
		--grupo-0: var(--acento);
		--grupo-1: var(--ojo);
		--grupo-2: var(--bien);
		--grupo-3: var(--mal);
		--grupo-4: color-mix(in oklab, var(--acento), var(--mal));
		--grupo-5: var(--gris);
		position: relative;
		width: min(25rem, 100%);
		height: 15.5rem;
		margin-inline: auto;
	}
	svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	line {
		stroke: var(--gris);
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
		transition: stroke 0.3s;
	}
	line.falta {
		stroke: var(--tenue);
		stroke-dasharray: 3 4;
	}
	line.hecha,
	line.elegida {
		stroke: var(--acento);
		stroke-width: 2;
	}
	line.ahora {
		stroke: var(--acento);
		stroke-width: 3;
	}
	.punto,
	.largo {
		position: absolute;
		display: grid;
		place-items: center;
		gap: 0;
		min-height: 0;
		font: 500 0.8125rem var(--mono);
		color: var(--texto);
		background: var(--papel);
		transform: translate(-50%, -50%);
	}
	.punto {
		min-width: 2.5rem;
		height: 1.75rem;
		padding: 0 0.5rem;
		border: 1px solid var(--gris);
		border-radius: 6px;
		transition:
			background 0.3s,
			border-color 0.3s,
			color 0.3s;
	}
	/* El dedo necesita más sitio que el nombre. */
	button.punto::before {
		content: '';
		position: absolute;
		inset: -0.5rem -0.25rem;
	}
	button.largo::before {
		content: '';
		position: absolute;
		inset: -0.5rem;
	}
	button.punto:hover,
	button.largo:hover {
		border-color: var(--acento);
	}
	.visto {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.espera {
		border: 1.5px dashed var(--acento);
	}
	.mira {
		border: 2px solid var(--acento);
	}
	.ahora.punto {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.con {
		background: color-mix(in srgb, var(--grupo) 14%, var(--papel));
		border-color: var(--grupo);
	}
	.suelto {
		color: var(--gris);
		border: 1px dashed var(--tenue);
	}
	.elegido {
		box-shadow:
			0 0 0 2px var(--papel),
			0 0 0 4px var(--acento);
	}
	small {
		position: absolute;
		top: -0.5625rem;
		right: -0.5625rem;
		min-width: 1.125rem;
		padding: 0 0.25rem;
		font: 500 0.6875rem/1.125rem var(--mono);
		text-align: center;
		color: var(--papel);
		background: var(--texto);
		border-radius: 0.5625rem;
	}
	.largo {
		min-width: 1.5rem;
		padding: 0 0.1875rem;
		font-size: 0.75rem;
		line-height: 1.25rem;
		color: var(--gris);
		border: 1px solid transparent;
		border-radius: 4px;
	}
	button.largo {
		border-color: var(--linea);
	}
	button.largo[aria-pressed='true'] {
		color: var(--texto);
		border-color: var(--acento);
	}
</style>
