<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** clases: quién va con quién, y en qué mesa acaba. Con una mala regla, alguien sale en dos. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const REGLAS = [
		['Misma década', 'lambda x, y: x // 10 == y // 10'],
		['Se llevan 5 o menos', 'lambda x, y: abs(x - y) <= 5'],
		['Los dos pares o los dos impares', 'lambda x, y: x % 2 == y % 2']
	] as const;

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const gente = $derived(lista(primero.elementos).map(Number));
	const van = $derived(recorrido.ademas as boolean[][]);
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));
	const numeros = (texto = '') => (texto.match(/-?\d+/g) ?? []).map(Number);

	const mesas = $derived((paso.variables.grupos?.match(/\{[^}]*\}/g) ?? []).map(numeros));
	/** La que se está llenando: desde que se abre hasta que se guarda. */
	const nueva = $derived([7, 8, 9, 10].includes(paso.linea) ? numeros(paso.variables.grupo) : null);
	const sentados = $derived(new Set([...mesas.flat(), ...(nueva ?? [])]));
	const turno = $derived(paso.linea > 4 && paso.linea < 12 ? Number(paso.variables.x) : null);
	const otro = $derived([8, 9].includes(paso.linea) ? Number(paso.variables.y) : null);

	/** Solo las líneas que la regla ya ha contestado. Al final, todas. */
	const unidas = $derived.by(() => {
		const parejas = new Set<string>();
		const unir = (i: number, j: number) => {
			if (i !== j && van[i]?.[j]) parejas.add(`${Math.min(i, j)},${Math.max(i, j)}`);
		};
		if (fin) gente.forEach((_, i) => gente.forEach((_, j) => unir(i, j)));
		else
			for (const { linea, variables } of antes)
				if (linea === 8)
					unir(gente.indexOf(Number(variables.x)), gente.indexOf(Number(variables.y)));
		return [...parejas].map((pareja) => pareja.split(',').map(Number) as [number, number]);
	});

	const sitio = (i: number) => {
		const giro = (2 * Math.PI * i) / gente.length - Math.PI / 2;
		return { x: 150 + 105 * Math.cos(giro), y: 100 + 76 * Math.sin(giro) };
	};
	const comparan = $derived(
		turno !== null && otro !== null && turno !== otro
			? ([gente.indexOf(turno), gente.indexOf(otro)] as const)
			: null
	);
	const cuantas = (n: number) => mesas.filter((mesa) => mesa.includes(n)).length;
	const repetidos = $derived(gente.filter((n) => cuantas(n) > 1));
	const sinMesa = $derived(fin ? gente.filter((n) => !cuantas(n)) : []);
	/** Dos de la misma mesa que, según la regla, no van juntos. */
	const forzados = $derived.by(() => {
		if (!fin) return null;
		for (const mesa of mesas)
			for (const n of mesa)
				for (const m of mesa)
					if (n < m && !van[gente.indexOf(n)]?.[gente.indexOf(m)]) return [n, m];
		return null;
	});
	const aviso = $derived(
		repetidos.length
			? `${repetidos.join(' y ')}, en más de una mesa.`
			: sinMesa.length
				? `${sinMesa.join(' y ')}, sin mesa.`
				: forzados
					? `${forzados.join(' y ')} comparten mesa, y la regla no los junta.`
					: ''
	);
	const enlaces = $derived(
		unidas.map(([i, j]) => `${gente[i]} con ${gente[j]}`).join(', ') || 'nadie todavía'
	);
</script>

<div class="todo">
	<svg viewBox="0 0 300 200" role="img" aria-label="Van juntos: {enlaces}.">
		{#each unidas as [i, j] (`${i},${j}`)}
			{const a = $derived(sitio(i))}
			{const b = $derived(sitio(j))}
			<line class="union" x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
		{/each}
		{#if comparan}
			{const a = $derived(sitio(comparan[0]))}
			{const b = $derived(sitio(comparan[1]))}
			<line
				class={['mira', { si: van[comparan[0]]?.[comparan[1]] }]}
				x1={a.x}
				y1={a.y}
				x2={b.x}
				y2={b.y}
			/>
		{/if}
		{#each gente as n, i (i)}
			{const { x, y } = $derived(sitio(i))}
			<g
				class={{
					sentado: sentados.has(n),
					dentro: nueva?.includes(n),
					turno: n === turno,
					mal: repetidos.includes(n) || sinMesa.includes(n) || forzados?.includes(n)
				}}
			>
				<circle cx={x} cy={y} r="17" />
				<text {x} y={y + 5}>{n}</text>
			</g>
		{/each}
	</svg>

	<ol>
		{#each mesas as mesa, k (k)}
			<li>
				<small>Mesa {k + 1}</small>
				{#each mesa as n (n)}<span class={{ mal: cuantas(n) > 1 }}>{n}</span>{/each}
			</li>
		{/each}
		{#if nueva}
			<li class="nueva">
				<small>Mesa {mesas.length + 1}</small>
				{#each nueva as n (n)}<span class={{ mal: cuantas(n) > 0 }}>{n}</span>{/each}
			</li>
		{/if}
	</ol>
	<p class="mal" aria-live="polite">{aviso}</p>

	{#if alCambiar && !alElegir}
		<div class="reglas" role="group" aria-label="La regla">
			{#each REGLAS as [nombre, regla] (regla)}
				<button
					type="button"
					aria-pressed={primero.relacion === regla}
					onclick={() => alCambiar([primero.elementos!, regla], fin)}
				>
					{nombre}
				</button>
			{/each}
		</div>
	{/if}
</div>

<style>
	.todo {
		max-width: 24rem;
		margin-inline: auto;
	}
	svg {
		display: block;
		width: 100%;
	}
	line {
		stroke: var(--gris);
		stroke-width: 1.5;
	}
	.mira {
		stroke: var(--gris);
		stroke-dasharray: 3 4;
	}
	.mira.si {
		stroke: var(--acento);
		stroke-width: 2.5;
		stroke-dasharray: none;
	}
	circle {
		fill: var(--papel);
		stroke: var(--tenue);
		transition:
			fill 0.3s,
			stroke 0.3s;
	}
	text {
		font: 500 14px var(--mono);
		text-anchor: middle;
		fill: var(--texto);
	}
	.sentado circle {
		stroke: var(--gris);
		stroke-width: 1.5;
		fill: var(--fondo);
	}
	.dentro circle {
		fill: var(--tinte);
		stroke: var(--acento);
	}
	.turno circle {
		fill: var(--acento);
		stroke: var(--acento);
	}
	.turno text {
		fill: var(--sobre-acento);
	}
	g.mal circle {
		stroke: var(--mal);
		stroke-width: 2;
	}
	ol {
		display: grid;
		gap: 0.375rem;
		min-height: 8.25rem;
		align-content: start;
		margin: 0.75rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		align-items: center;
		margin: 0;
	}
	small {
		min-width: 3.5rem;
		font-size: 0.75rem;
		color: var(--gris);
	}
	li span {
		display: grid;
		place-items: center;
		min-width: 2.25rem;
		height: 1.75rem;
		font: 500 0.875rem var(--mono);
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	.nueva span {
		background: var(--tinte);
		border-color: var(--acento);
	}
	li span.mal {
		border-color: var(--mal);
	}
	p {
		min-height: 1.5rem;
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
		color: var(--mal);
	}
	.reglas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.375rem;
		margin-top: 0.5rem;
	}
	.reglas button {
		padding: 0.25rem 0.625rem;
		font-size: 0.8125rem;
	}
	.reglas [aria-pressed='true'] {
		color: var(--acento);
		background: var(--tinte);
		border-color: var(--acento);
	}
	@media (prefers-reduced-motion: reduce) {
		circle {
			transition: none;
		}
	}
</style>
