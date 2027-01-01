<script lang="ts">
	import Ejes from './Ejes.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { decir, lista } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/**
	 * ajustar_recta: cada dato, desde el centro de todos. Si se aparta a la vez en los dos sentidos,
	 * tira de la recta hacia arriba. Al final, la recta, y un cuadrado en lo que se equivoca cada uno.
	 */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const x = $derived(lista(inicio.x).map(Number));
	const y = $derived(lista(inicio.y).map(Number));
	const numero = (escrito: string | undefined) => (escrito === undefined ? null : Number(escrito));
	const mediaX = $derived(numero(paso.variables.media_x));
	const mediaY = $derived(numero(paso.variables.media_y));
	const [empieza, sube] = $derived(
		lista((recorrido.resultado ?? '').replace('(', '[').replace(')', ']')).map(Number) as [
			number,
			number
		]
	);
	/** El dato del que se ocupa ahora. */
	const cual = $derived.by(() => {
		if (![6, 7].includes(paso.linea)) return -1;
		return recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 6).length - 1;
	});
	const aparta = $derived(
		cual < 0 || mediaX === null || mediaY === null ? null : [x[cual]! - mediaX, y[cual]! - mediaY]
	);
	const tira = $derived(aparta ? Math.sign(aparta[0]! * aparta[1]!) : 0);

	const desde = $derived(Math.min(0, ...x));
	const hasta = $derived(Math.max(...x) * 1.04);
	/** Hasta dónde se mueve un dato. No depende de ellos, para que no salte al moverlo. */
	let tope = $state(0);
	const valores = $derived([0, ...y, tope]);
	$effect(() => {
		tope = Math.max(tope, ...y.map((v) => v * 1.25));
	});

	let elegido = $state(1);
	const suyo = $derived(Math.min(elegido, x.length) - 1);
	function mover(valor: number) {
		const nueva = y.map((v, i) => (i === suyo ? valor : v));
		alCambiar?.([inicio.x ?? '', `[${nueva.join(', ')}]`], true);
	}
	const cuadrados = $derived(x.reduce((suma, a, i) => suma + (empieza + sube * a - y[i]!) ** 2, 0));
	const TIRA: Record<string, string> = {
		'1': 'tira de la recta hacia arriba',
		'-1': 'tira de la recta hacia abajo',
		'0': 'no la inclina'
	};
</script>

<Ejes {desde} {hasta} {valores} alto={230} describe="{x.length} datos{fin ? ' y su recta' : ''}">
	{#snippet children(e)}
		{#if mediaX !== null}
			<path class="medio" d="M{e.x(mediaX)} {e.arriba}V{e.abajo}" />
		{/if}
		{#if mediaY !== null}
			<path class="medio" d="M{e.x(desde)} {e.y(mediaY)}H{e.x(hasta)}" />
		{/if}
		{#if aparta && mediaX !== null && mediaY !== null}
			{const [px, py, cx, cy] = $derived([e.x(x[cual]!), e.y(y[cual]!), e.x(mediaX), e.y(mediaY)])}
			<rect
				class={['tiron', { baja: tira < 0, callado: !!alElegir }]}
				x={Math.min(px, cx)}
				y={Math.min(py, cy)}
				width={Math.abs(px - cx)}
				height={Math.abs(py - cy)}
			/>
		{/if}
		{#if fin}
			{#each x as a, i (i)}
				{const [medido, sale] = $derived([e.y(y[i]!), e.y(empieza + sube * a)])}
				{const lado = $derived(Math.abs(medido - sale))}
				<rect
					class="fallo"
					x={e.x(a) - (a > (desde + hasta) / 2 ? lado : 0)}
					y={Math.min(medido, sale)}
					width={lado}
					height={lado}
				/>
			{/each}
			<path
				class="recta"
				d="M{e.x(desde)} {e.y(empieza + sube * desde)}L{e.x(hasta)} {e.y(empieza + sube * hasta)}"
			/>
		{/if}
		{#each x as a, i (i)}
			<circle
				class={{ ahora: i === cual || (fin && !!alCambiar && i === suyo) }}
				cx={e.x(a)}
				cy={e.y(y[i]!)}
				r="4.5"
			/>
		{/each}
	{/snippet}
</Ejes>
<p aria-live="polite">
	{#if fin}
		Cada paso a la derecha sube <b>{decir(sube, 3)}</b>. En el 0 vale <b>{decir(empieza, 3)}</b>.
		Los cuadrados suman <b>{decir(cuadrados, 3)}</b>.
	{:else if aparta && !alElegir}
		Está a <b>{decir(aparta[0]!, 3)}</b> del centro de lado y a <b>{decir(aparta[1]!, 3)}</b> de
		alto: {TIRA[tira]}.
	{:else if mediaX !== null && mediaY !== null}
		El centro de todos: <b>{decir(mediaX, 3)}</b> y <b>{decir(mediaY, 3)}</b>.
	{:else}
		{x.length} datos.
	{/if}
</p>
{#if fin && alCambiar}
	<Tamano
		que="Mueve el dato"
		tamanos={x.map((_, i) => i + 1)}
		elegido={suyo + 1}
		alElegir={(n) => (elegido = n)}
	/>
	<label>
		<span>Vale {decir(y[suyo]!)}</span>
		<input
			type="range"
			min="0"
			max={tope}
			step={tope > 30 ? 1 : 0.5}
			value={y[suyo]}
			oninput={(evento) => mover(evento.currentTarget.valueAsNumber)}
			style:--lleno="{(y[suyo]! / tope) * 100}%"
		/>
	</label>
{/if}

<style>
	path {
		fill: none;
	}
	.medio {
		stroke: var(--gris);
		stroke-dasharray: 4 4;
	}
	.recta {
		stroke: var(--acento);
		stroke-width: 2;
	}
	.tiron,
	.fallo {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.tiron.baja {
		fill: none;
		stroke: var(--ojo);
		stroke-dasharray: 4 3;
	}
	.tiron.callado {
		fill: none;
		stroke: var(--tenue);
		stroke-dasharray: none;
	}
	circle {
		fill: var(--texto);
	}
	circle.ahora {
		fill: var(--papel);
		stroke: var(--acento);
		stroke-width: 2.5;
	}
	p {
		min-height: 2.5rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	label {
		display: grid;
		gap: 0.25rem;
		margin-top: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
