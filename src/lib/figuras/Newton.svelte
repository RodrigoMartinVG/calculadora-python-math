<script lang="ts">
	import type { Curva } from '#lib/python/python.svelte.ts';
	import type { PropsFigura } from './figuras.ts';
	import Grafica from './Grafica.svelte';
	import { corto } from './numeros.ts';

	/** newton: la recta que sigue el ritmo de cada punto, y dónde llega a 0. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const inicio = $derived(recorrido.pasos[0]!.variables);
	const x0 = $derived(Number(inicio.x));
	const paso = $derived(recorrido.pasos[actual]!);
	/** Si divide entre 0, se queda en la recta que no llega a ningún sitio. */
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const ahora = $derived(Number(paso.variables.x));

	/** Lo que vale la función y la cuesta que tiene, en cada punto por el que se pasó. */
	const sabe = $derived(recorrido.ademas as Record<string, [number | null, number | null]> | null);
	const en = $derived((escrito: string | undefined) => {
		const [vale, cuesta] = sabe?.[escrito ?? ''] ?? [null, null];
		return vale === null || cuesta === null ? null : { x: Number(escrito), vale, cuesta };
	});

	/** Con la misma función, la vista no se encoge: si no, se movería al elegir otro comienzo. */
	let guardada: { f: string; curva: Curva } | null = null;
	const entera = $derived.by(() => {
		const nueva = recorrido.entera!;
		const f = inicio.f ?? '';
		if (
			guardada?.f === f &&
			guardada.curva.desde <= nueva.desde &&
			guardada.curva.hasta >= nueva.hasta
		)
			return guardada.curva;
		guardada = { f, curva: nueva };
		return nueva;
	});

	/** Cada intento, desde el paso en el que aparece. */
	const intentos = $derived.by(() => {
		const todos: { paso: number; escrito: string }[] = [];
		for (const [paso, { variables }] of recorrido.pasos.entries())
			if (variables.x !== undefined && todos.at(-1)?.escrito !== variables.x)
				todos.push({ paso, escrito: variables.x });
		return todos;
	});
	const cual = $derived(intentos.findLastIndex(({ paso }) => paso <= actual));
	const punto = $derived(en(paso.variables.x));
	/** La recta de ahora se traza al ir a buscar el siguiente. Antes se ve la que trajo hasta aquí. */
	const recta = $derived(
		paso.linea === 10 && !fin ? punto : cual > 0 ? en(intentos[cual - 1]!.escrito) : null
	);
	const corte = $derived(recta && recta.cuesta ? recta.x - recta.vale / recta.cuesta : null);

	const buena = $derived(recorrido.pasos.at(-1)?.devuelve);
	const VISIBLES = 8;
	/** Hasta dónde se parece al resultado. 3.9999 y 4 no tienen ni una cifra igual, y se parecen. */
	function hasta(escrito: string) {
		const final = Number(buena);
		if (!buena || Number.isNaN(final)) return 0;
		let iguales = 0;
		while (iguales < escrito.length && escrito[iguales] === buena[iguales]) iguales++;
		const error = Math.abs(Number(escrito) - final) / Math.abs(final || 1);
		let faltan = error ? Math.floor(-Math.log10(error)) - 1 : 17;
		let k = 0;
		if (faltan > 0) k = escrito.search(/[1-9]/); // los ceros de delante no cuentan
		for (; k < escrito.length && faltan > 0 && escrito[k] !== 'e'; k++)
			if (escrito[k] !== '.') faltan--;
		return Math.max(iguales, k);
	}
	/** Las cifras que ya son buenas, y las que todavía no. */
	const filas = $derived(
		intentos
			.map(({ paso, escrito }, i) => {
				const bien = hasta(escrito);
				return { i, paso, buenas: escrito.slice(0, bien), resto: escrito.slice(bien) };
			})
			.slice(Math.max(0, Math.min(cual - VISIBLES + 2, intentos.length - VISIBLES)))
			.slice(0, VISIBLES)
	);

	const SALTO = $derived((entera.hasta - entera.desde) / 80);
	function empezar(evento: Event & { currentTarget: HTMLInputElement }) {
		alCambiar?.([inicio.f ?? '', corto(Number(evento.currentTarget.value))]);
	}
</script>

<Grafica
	curva={entera}
	alto={250}
	pie={24}
	describe={punto
		? `La función en ${corto(ahora)} vale ${corto(punto.vale)}. ${
				corte === null ? '' : `La recta corta al 0 en ${corto(corte)}`
			}`
		: 'La función entera'}
>
	{#snippet children({ x, y })}
		{const dentro = (v: number) => Math.max(-9999, Math.min(9999, v))}
		{#if recta}
			{const alto = (v: number) => dentro(y(recta.vale + recta.cuesta * (v - recta.x)))}
			<path
				class={['recta', { pasada: recta !== punto }]}
				d="M{x(entera.desde)} {alto(entera.desde)}L{x(entera.hasta)} {alto(entera.hasta)}"
			/>
			{#if recta !== punto}
				<circle class="pasado" cx={dentro(x(recta.x))} cy={dentro(y(recta.vale))} r="3.5" />
			{:else if corte !== null}
				<circle class="corte" cx={dentro(x(corte))} cy={y(0)} r="4.5" />
			{/if}
		{/if}
		{#if punto}
			<path class="sube" d="M{dentro(x(ahora))} {y(0)}V{dentro(y(punto.vale))}" />
			<circle class={{ fin }} cx={dentro(x(ahora))} cy={dentro(y(punto.vale))} r="4.5" />
		{/if}
	{/snippet}
</Grafica>
<label>
	<input
		type="range"
		min={entera.desde}
		max={entera.hasta}
		step={SALTO}
		value={x0}
		oninput={empezar}
	/>
	<span>Empieza en {inicio.x}. Muévelo para probar otro comienzo.</span>
</label>
<ol>
	{#each filas as { i, paso: suyo, buenas, resto } (i)}
		<li class={{ visto: suyo <= actual }}>
			<span>{i ? `tras ${i} ${i === 1 ? 'vuelta' : 'vueltas'}` : 'al empezar'}</span><code>
				<b>{buenas}</b>{resto}
			</code>
		</li>
	{/each}
</ol>
<p>
	{#if buena === undefined || buena === 'None'}
		{fin
			? 'Después de 50 vueltas no ha llegado. Prueba con otro comienzo.'
			: recorrido.error && paso.linea === 10
				? 'Esta recta no llega a 0 en ningún sitio.'
				: 'Mira por dónde va pasando.'}
	{:else}
		En azul, las cifras que ya son buenas.
	{/if}
</p>

<style>
	path {
		fill: none;
	}
	.recta {
		stroke: var(--acento);
		stroke-width: 1.5;
	}
	.pasada {
		stroke-width: 1;
		stroke-dasharray: 3 4;
	}
	.sube {
		stroke: var(--gris);
		stroke-dasharray: 3 4;
	}
	circle {
		fill: var(--papel);
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	.pasado {
		stroke: var(--tenue);
	}
	.corte {
		stroke: var(--acento);
		stroke-width: 2;
	}
	.fin {
		fill: var(--acento);
		stroke: none;
	}
	label {
		display: grid;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	/* El mando va justo debajo de su sitio en la curva. */
	input {
		--lleno: 0%;
		height: 2rem;
		margin: 0 19px;
	}
	ol {
		min-height: 13.6em;
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
		font-size: 0.875rem;
	}
	li {
		display: flex;
		gap: 1rem;
		line-height: 1.7;
		opacity: 0;
	}
	.visto {
		opacity: 1;
	}
	li span {
		width: 7.5em;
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
