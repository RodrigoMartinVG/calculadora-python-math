<script lang="ts">
	/** Un columpio colgado de un punto. Va dentro de un `svg`. */
	interface Props {
		x: number;
		y: number;
		largo: number;
		angulo: number;
		/** Si se dice, una flecha con hacia dónde va y cuánto corre. */
		velocidad?: number;
		/** Dónde estaba antes, a rayas. */
		antes?: number;
	}
	let { x, y, largo, angulo, velocidad, antes }: Props = $props();

	const sitio = (a: number) => [x + largo * Math.sin(a), y + largo * Math.cos(a)] as const;
	const [bx, by] = $derived(sitio(angulo));
	/** Con más de un palmo no se ve mejor quién corre más. */
	const corre = $derived(Math.max(-44, Math.min(44, 9 * (velocidad ?? 0))));
	const [fx, fy] = $derived([bx + corre * Math.cos(angulo), by - corre * Math.sin(angulo)]);
	/** La punta: dos rayas hacia atrás, a cada lado. */
	const punta = $derived.by(() => {
		const hacia = Math.atan2(fy - by, fx - bx);
		return [2.6, -2.6]
			.map((giro) => `M${fx} ${fy}l${7 * Math.cos(hacia + giro)} ${7 * Math.sin(hacia + giro)}`)
			.join('');
	});
</script>

{#if antes !== undefined}
	<path class="antes" d="M{x} {y}L{sitio(antes).join(' ')}" />
	<circle class="antes" cx={sitio(antes)[0]} cy={sitio(antes)[1]} r="8" />
{/if}
<path class="cuerda" d="M{x} {y}L{bx} {by}" />
<circle class="clavo" cx={x} cy={y} r="2.5" />
<circle class="peso" cx={bx} cy={by} r="8" />
{#if Math.abs(corre) > 1}
	<path class="flecha" d="M{bx} {by}L{fx} {fy}{punta}" />
{/if}

<style>
	path {
		fill: none;
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.clavo {
		fill: var(--gris);
	}
	.peso {
		fill: var(--tinte);
		stroke: var(--acento);
		stroke-width: 2;
	}
	.antes {
		fill: none;
		stroke: var(--tenue);
		stroke-width: 1.5;
		stroke-dasharray: 3 3;
	}
	.flecha {
		stroke: var(--acento);
		stroke-width: 2.5;
		stroke-linecap: round;
	}
</style>
