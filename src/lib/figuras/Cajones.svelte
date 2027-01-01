<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** interseccion: a cada número le toca el cajón de su última cifra, y se mira solo ahí. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const a = $derived(lista(primero.a).map(Number));
	const b = $derived(lista(primero.b).map(Number));
	const fin = $derived(paso.devuelve !== undefined);
	const antes = $derived(recorrido.pasos.slice(0, actual));
	const cuantas = (linea: number) => antes.filter((uno) => uno.linea === linea).length;

	const repartidos = $derived(cuantas(2) > 0);
	const mirados = $derived(cuantas(5));
	/** La mirada cuenta en cuanto se abre el cajón. */
	const abiertos = $derived(mirados + (paso.linea === 5 && !alElegir ? 1 : 0));
	/** Por quién pregunta ahora, y si ya se sabe dónde mirar. */
	const turno = $derived([5, 6].includes(paso.linea) ? cuantas(4) - 1 : null);
	const ahora = $derived(turno === null ? null : a[turno]!);
	const cifra = (n: number) => ((n % 10) + 10) % 10;
	const abierto = $derived(ahora === null || alElegir ? null : cifra(ahora));
	const cajones = $derived(
		Array.from({ length: 10 }, (_, c) => [...new Set(b)].filter((n) => cifra(n) === c))
	);
	const alto = $derived(Math.max(1, ...cajones.map(({ length }) => length)));
	const comunes = $derived([...new Set(a)].filter((n) => b.includes(n)));
	const estan = $derived(
		comunes.filter((n) => a.indexOf(n) < (paso.linea === 6 ? turno! : fin ? a.length : mirados))
	);

	/** Lo que mira quien busca en la lista, y quien abre el cajón. */
	const enLista = (n: number) => (b.includes(n) ? b.indexOf(n) + 1 : b.length);
	const enCajon = (n: number) => {
		const suyo = cajones[cifra(n)]!;
		return Math.max(1, suyo.includes(n) ? suyo.indexOf(n) + 1 : suyo.length);
	};
	const suma = (cuenta: (n: number) => number) =>
		a.slice(0, abiertos).reduce((total, n) => total + cuenta(n), 0);
	const barras = $derived([
		{ nombre: 'con los cajones', miradas: suma(enCajon), clase: 'suya' },
		{ nombre: 'buscando en la lista', miradas: suma(enLista), clase: '' }
	]);
	const tope = $derived(a.length * Math.max(1, b.length));

	const subir = (sitio: number) =>
		alCambiar?.(
			[a, b].map(
				(datos, k) =>
					`[${datos.map((n, i) => (k && i === sitio ? (n >= 99 ? 0 : n + 1) : n)).join(', ')}]`
			),
			fin
		);
</script>

<div class="todo">
	<div class="fila">
		<code>a</code>
		{#each a as n, i (i)}
			<span
				class={{ ahora: i === turno, visto: i < mirados && i !== turno, comun: estan.includes(n) }}
			>
				{n}
			</span>
		{/each}
	</div>
	<div class="fila">
		<code>b</code>
		{#each b as n, i (i)}
			<button
				type="button"
				disabled={!alCambiar || !!alElegir}
				aria-label="b, posición {i}: {n}"
				onclick={() => subir(i)}
			>
				{n}
			</button>
		{/each}
	</div>
	<div class="cajones" style:--alto={alto} role="group" aria-label="Los cajones de b">
		{#each cajones as suyos, c (c)}
			<button
				type="button"
				class={['cajon', { abierto: c === abierto, dicho: !!alElegir && dicha === `${c}` }]}
				disabled={!alElegir}
				aria-label="Cajón {c}: {repartidos ? suyos.join(', ') || 'vacío' : 'sin llenar'}"
				onclick={() => alElegir?.(`${c}`)}
			>
				<small>{c}</small>
				<span class="dentro">
					{#if repartidos}
						{#each suyos as n (n)}
							<i
								class={{ hallado: c === abierto && n === ahora, comun: fin && comunes.includes(n) }}
							>
								{n}
							</i>{' '}
						{/each}
					{/if}
				</span>
			</button>
		{/each}
	</div>
	<div class="fila">
		<code>comunes</code>
		{#each estan as n (n)}<span class="comun">{n}</span>{/each}
	</div>
	<dl>
		{#each barras as { nombre, miradas, clase } (nombre)}
			<div>
				<dt>{nombre}</dt>
				<dd>
					<i class={clase} style:width="{(miradas / tope) * 100}%"></i>
					<b>{miradas} {miradas === 1 ? 'mirada' : 'miradas'}</b>
				</dd>
			</div>
		{/each}
	</dl>
</div>
<p>
	{#if alElegir}
		Señala un cajón.
	{:else if alCambiar}
		Toca un número de <code>b</code> para subirlo.
	{/if}
</p>

<style>
	.todo {
		display: grid;
		gap: 0.75rem;
		max-width: 24rem;
		margin-inline: auto;
	}
	.fila {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		align-items: center;
		min-height: 2rem;
	}
	code {
		min-width: 1rem;
		margin-right: 0.25rem;
		font-size: 0.75rem;
		color: var(--gris);
	}
	.fila > :is(span, button) {
		display: grid;
		place-items: center;
		width: 2.25rem;
		min-width: 0;
		height: 2rem;
		padding: 0;
		font: 500 0.875rem var(--mono);
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	button:disabled {
		opacity: 1;
		cursor: default;
	}
	.fila > button:enabled:hover,
	.cajon:enabled:hover {
		border-color: var(--acento);
	}
	.fila > .visto {
		color: var(--gris);
		border-color: var(--linea);
	}
	.fila > .ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.fila > .comun:not(.ahora) {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.cajones {
		display: grid;
		grid-template-columns: repeat(10, minmax(0, 1fr));
		gap: 0.1875rem;
	}
	.cajon {
		display: grid;
		grid-template-rows: 1fr auto;
		grid-template-columns: minmax(0, 1fr);
		gap: 0.25rem;
		min-width: 0;
		padding: 0.1875rem 0.0625rem;
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	.dentro {
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: 0.125rem;
		height: calc(var(--alto) * 1.375rem);
	}
	.dentro i {
		font: 500 0.8125rem/1.25rem var(--mono);
		text-align: center;
		border-radius: 3px;
		animation: cae 0.4s ease-out;
	}
	/* Va antes en el texto, para leer primero qué cajón es, y se ve debajo. */
	.cajon small {
		grid-row: 2;
		font: 500 0.6875rem var(--mono);
		color: var(--gris);
		border-top: 1px solid var(--linea);
	}
	.abierto {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.dentro :is(.hallado, .comun) {
		color: var(--sobre-acento);
		background: var(--acento);
	}
	.dicho {
		border-style: dashed;
		border-color: var(--gris);
	}
	dl {
		display: grid;
		gap: 0.375rem;
		margin: 0;
		font-size: 0.8125rem;
	}
	dt {
		color: var(--gris);
	}
	dd {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		margin: 0;
	}
	dd i {
		height: 0.5rem;
		background: var(--gris);
		transition: width 0.4s;
	}
	dd i.suya {
		background: var(--acento);
	}
	dd b {
		font: 500 0.8125rem var(--mono);
		white-space: nowrap;
	}
	p {
		min-height: 1.5rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		text-align: center;
		color: var(--gris);
	}
	@keyframes cae {
		from {
			opacity: 0;
			transform: translateY(-1rem);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.dentro i,
		dd i {
			animation: none;
			transition: none;
		}
	}
</style>
