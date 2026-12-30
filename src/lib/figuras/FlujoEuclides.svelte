<script lang="ts">
	import { untrack } from 'svelte';
	import { cubicInOut } from 'svelte/easing';
	import { Tween, prefersReducedMotion } from 'svelte/motion';
	import type { PropsFigura } from './figuras.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// Cada variable es una caja y cada asignación, una flecha. Al ejecutar la línea, el valor recorre su flecha.
	const caja: Record<string, number> = { a: 45, b: 165, resto: 285 };
	const flechas = [
		{
			id: 'ba',
			linea: 4,
			d: 'M155 62C155 16 45 16 45 60',
			punta: 'M41 53l4 7 4-7',
			texto: 'a = b',
			x: 100
		},
		{
			id: 'rb',
			linea: 5,
			d: 'M285 62C285 16 175 16 175 60',
			punta: 'M171 53l4 7 4-7',
			texto: 'b = resto',
			x: 230
		},
		{ id: 'am', linea: 3, d: 'M45 112C45 152 90 152 151 152' },
		{ id: 'bm', linea: 3, d: 'M165 112V138' },
		{ id: 'mr', linea: 3, d: 'M179 152C240 152 285 152 285 114', punta: 'M281 121l4-7 4 7' }
	];
	let lineas = $state<Record<string, SVGPathElement>>({});
	const p = new Tween(1, { duration: 750, easing: cubicInOut });
	let vista = $state(untrack(() => recorrido.pasos[actual]!.variables));
	let viaje = $state<{
		linea: number;
		antes: Record<string, string>;
		luego: Record<string, string>;
	} | null>(null);
	let previo = untrack(() => actual);

	$effect(() => {
		const antes = recorrido.pasos[previo]!;
		const luego = recorrido.pasos[actual]!.variables;
		const seguido = actual === previo + 1 && antes.linea >= 3 && antes.linea <= 5;
		previo = actual;
		if (!seguido || prefersReducedMotion.current) {
			vista = luego;
			viaje = null;
			return;
		}
		let vigente = true;
		vista = antes.variables;
		viaje = { linea: antes.linea, antes: antes.variables, luego };
		untrack(() => {
			p.set(0, { duration: 0 });
			p.set(1).then(() => {
				if (!vigente) return;
				vista = luego;
				viaje = null;
			});
		});
		return () => (vigente = false);
	});

	const fichas = $derived.by(() => {
		if (!viaje) return [];
		const t = p.current;
		const en = (id: string, valor: string, f: number) => {
			const l = lineas[id];
			if (!l) return [];
			const { x, y } = l.getPointAtLength(l.getTotalLength() * f);
			return [{ id, x, y, valor }];
		};
		if (viaje.linea === 4) return en('ba', viaje.antes.b!, t);
		if (viaje.linea === 5) return en('rb', viaje.antes.resto!, t);
		if (t < 0.5) return [...en('am', viaje.antes.a!, t * 2), ...en('bm', viaje.antes.b!, t * 2)];
		return en('mr', viaje.luego.resto!, t * 2 - 1);
	});
	const linea = $derived(viaje?.linea ?? recorrido.pasos[actual]!.linea);
</script>

<svg
	viewBox="0 0 330 172"
	role="img"
	aria-label="Esquema de cómo pasan los valores entre a, b y resto"
>
	{#each flechas as f (f.id)}
		<g class={{ activa: f.linea === linea }}>
			<path bind:this={lineas[f.id]} d={f.d} />
			{#if f.punta}<path d={f.punta} />{/if}
			{#if f.texto}<text class="rotulo" x={f.x} y="11" dy="0.35em">{f.texto}</text>{/if}
		</g>
	{/each}
	<g class={{ activa: linea === 3 }}>
		<circle cx="165" cy="152" r="13" /><text class="rotulo solo" x="165" y="152" dy="0.36em">
			%
		</text>
	</g>
	{#each Object.entries(caja) as [nombre, x] (nombre)}
		<rect x={x - 38} y="62" width="76" height="50" rx="5" />
		<text class="nombre" {x} y="77" dy="0.35em">{nombre}</text>
		<text class="valor" {x} y="97" dy="0.35em">{vista[nombre] ?? '–'}</text>
	{/each}
	{#each fichas as f (f.id)}
		<g transform="translate({f.x} {f.y})">
			<rect class="viajero" x="-16" y="-12" width="32" height="24" rx="12" />
			<text class="lleva" dy="0.35em">{f.valor}</text>
		</g>
	{/each}
</svg>

<style>
	svg {
		display: block;
		width: 100%;
		max-width: 25rem;
	}
	path {
		fill: none;
		stroke: var(--tenue);
		stroke-width: 1.25;
		transition: stroke 0.25s;
	}
	circle,
	rect {
		fill: var(--papel);
		stroke: var(--tenue);
		stroke-width: 1.25;
	}
	.activa path,
	.activa circle {
		stroke: var(--acento);
	}
	text {
		font: 500 12px var(--mono);
		text-anchor: middle;
		fill: var(--gris);
	}
	.rotulo {
		paint-order: stroke;
		stroke: var(--papel);
		stroke-width: 8px;
	}
	.solo {
		stroke: none;
	}
	.activa .rotulo {
		fill: var(--acento);
	}
	.valor {
		font-size: 19px;
		fill: var(--texto);
	}
	.viajero {
		fill: var(--acento);
		stroke: none;
	}
	.lleva {
		fill: var(--sobre-acento);
		font-size: 13px;
	}
</style>
