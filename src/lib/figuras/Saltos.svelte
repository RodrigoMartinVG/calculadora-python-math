<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Reloj, { type Marca, type Salto } from './Reloj.svelte';
	import Tamano from './Tamano.svelte';

	/** inverso: los saltos que llevan del 0 a cada casilla, hasta que uno cae en el 1. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const m = $derived(Number(primero.m));
	const salto = $derived(((Number(primero.a) % m) + m) % m);
	const enLaRueda = (n: number) => ((n % m) + m) % m;
	const fin = $derived(paso.devuelve !== undefined && paso.linea > 12);

	/** Cuántos saltos se están mirando. Los que van hacia atrás, en negativo. */
	const saltos = $derived.by(() => {
		if (fin) return paso.devuelve === 'None' ? null : Number(paso.devuelve);
		if (paso.linea >= 13) return v.divisor === '1' ? Number(v.x) : null;
		if (paso.linea === 12 || v.otra_x === undefined) return paso.linea === 12 ? 0 : 1;
		// Mientras quede algo más pequeño, ese; si no, lo último antes del 0.
		return Number(paso.linea === 9 || v.b === '0' ? v.x : v.otra_x);
	});
	/** Sin inverso se dan todos, para ver que vuelven al 0 sin pasar por el 1. */
	const cuantos = $derived(saltos === null ? m : Math.abs(saltos));
	const camino = $derived(
		Array.from({ length: cuantos + 1 }, (_, i) => enLaRueda(i * salto * (saltos! < 0 ? -1 : 1)))
	);
	const cae = $derived(camino.at(-1)!);
	const marcas = $derived(
		new Map<number, Marca>([
			[1 % m, 'meta'],
			...camino.map((hora): [number, Marca] => [hora, 'vista']),
			...(saltos ? [[cae, 'ahora'] as [number, Marca]] : [])
		])
	);
	const trazos = $derived(
		camino
			.slice(1)
			.map((a, i): Salto => ({ de: camino[i]!, a, ahora: i === cuantos - 1 && !!saltos }))
	);
	const dicho = $derived.by(() => {
		if (saltos === null) return `Con saltos de ${salto} no se pasa por el 1.`;
		if (saltos === 0) return 'Sale del 0. Hay que caer en el 1.';
		const n = Math.abs(saltos);
		const atras = saltos < 0 ? ' hacia atrás' : '';
		return `${n} ${n === 1 ? 'salto' : 'saltos'} de ${salto}${atras}: cae en el ${cae}.`;
	});
</script>

<Reloj
	horas={m}
	dice="Una rueda de {m} casillas. {dicho}"
	lado={340}
	{marcas}
	saltos={trazos}
	alTocar={alCambiar && ((hora) => hora && alCambiar([`${hora}`, primero.m!], fin))}
/>
<p>{dicho}</p>
{#if alCambiar}
	<p class="gris">Toca una casilla para dar saltos de ese tamaño.</p>
	<Tamano
		que="Casillas"
		tamanos={[11, 12, 26]}
		elegido={m}
		alElegir={(casillas) => alCambiar([`${salto % casillas || 5}`, `${casillas}`], fin)}
	/>
{/if}

<style>
	p {
		min-height: 1.25rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.875rem;
	}
	.gris {
		margin-top: 0.125rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
