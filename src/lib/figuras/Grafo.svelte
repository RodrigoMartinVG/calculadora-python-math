<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { leer, sinComillas } from './numeros.ts';
	import { conexionesDe, escribirConexiones, nombresDe, unirOSeparar } from './red.ts';
	import Red from './Red.svelte';

	/** grafo: la misma red, dibujada y escrita de tres maneras. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const conexiones = $derived(conexionesDe(recorrido)!);
	const nombres = $derived(nombresDe(conexiones));
	const v = $derived(paso.variables);
	const red = $derived((leer(v.red) ?? {}) as Record<string, string[]>);
	const uno = $derived(sinComillas(v.uno));
	const otro = $derived(sinComillas(v.otro));
	/** La pareja que se está apuntando: la que dice el bucle, mientras está dentro. */
	const ahora = $derived(paso.linea === 4 || paso.linea === 5);
	const leidas = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 4).length
	);
	/** Lo último que se ha escrito: quién, en la lista de quién. */
	const nuevo = $derived(
		paso.linea === 5
			? { en: uno, quien: otro }
			: paso.linea === 3 && leidas
				? { en: otro, quien: uno }
				: null
	);
	const clase = (i: number) =>
		i >= leidas ? 'falta' : ahora && i === leidas - 1 ? 'ahora' : undefined;

	let elegido = $state<string | null>(null);
	const suyos = $derived(conexiones.filter(([a, b]) => elegido === a || elegido === b).length);
	const cuantas = (n: number, una: string, varias: string) => `${n} ${n === 1 ? una : varias}`;
</script>

<Red
	cual="grafo"
	puntos={nombres.map((nombre) => ({
		nombre,
		clase: ahora && (nombre === uno || nombre === otro) ? 'mira' : undefined
	}))}
	lineas={conexiones.map(([a, b], i) => ({ uno: a, otro: b, clase: clase(i) }))}
	dice="Una red de {nombres.length} personas y {conexiones.length} parejas"
	alTocar={alElegir}
	alUnir={alCambiar &&
		((a, b) => alCambiar([escribirConexiones(unirOSeparar(conexiones, [a, b]))], fin))}
	bind:elegido
/>

<div class="formas">
	<section class="ancha">
		<h2>Las parejas</h2>
		<p class="parejas">
			{#each conexiones as [a, b], i (i)}
				<span class={[clase(i), { suya: a === elegido || b === elegido }]}>{a}–{b}</span>
			{/each}
		</p>
	</section>
	<section>
		<h2>El diccionario</h2>
		<dl>
			{#each Object.entries(red) as [nombre, lista] (nombre)}
				<div class={{ suya: nombre === elegido }}>
					<dt>{nombre}:</dt>
					<dd>
						{#each lista as suyo, i (i)}<span
								class={{
									nuevo: nuevo?.en === nombre && i === lista.length - 1
								}}
							>
								{suyo}
							</span>{i < lista.length - 1 ? ', ' : ''}{/each}
					</dd>
				</div>
			{:else}
				<div><dt>{'{}'}</dt></div>
			{/each}
		</dl>
	</section>
	<section>
		<h2>La tabla</h2>
		<table>
			<thead>
				<tr>
					<td></td>
					{#each nombres as nombre (nombre)}<th scope="col" title={nombre}>
							{nombre.slice(0, 2)}
						</th>{/each}
				</tr>
			</thead>
			<tbody>
				{#each nombres as nombre (nombre)}
					<tr class={{ suya: nombre === elegido }}>
						<th scope="row">{nombre}</th>
						{#each nombres as suyo (suyo)}
							{const hay = $derived(!!red[nombre]?.includes(suyo))}
							<td
								class={{
									hay,
									nuevo: nuevo?.en === nombre && nuevo.quien === suyo
								}}
							>
								{hay ? 1 : 0}
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</section>
</div>
<p class="dice">
	{#if alElegir}
		Tócalo en el dibujo.
	{:else if elegido}
		Para saber a quién conoce {elegido}: con las parejas hay que leer las {conexiones.length}; en la
		tabla, las {nombres.length} casillas de su fila; en el diccionario, {cuantas(
			suyos,
			'nombre',
			'nombres'
		)}.
	{:else if alCambiar}
		Toca a una persona para ver cuánto hay que leer en cada una. Y si tocas después a otra, las unes
		o las separas.
	{/if}
</p>

<style>
	.formas {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.75rem 1rem;
		margin-top: 0.75rem;
		font: 0.75rem/1.25rem var(--mono);
	}
	.ancha {
		grid-column: 1 / -1;
	}
	h2 {
		margin: 0 0 0.25rem;
		font-family: var(--letra, inherit);
		font-size: 0.75rem;
		font-weight: 500;
		color: var(--gris);
	}
	.parejas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		margin: 0;
	}
	.parejas span {
		padding: 0 0.3125rem;
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	.parejas .falta {
		color: var(--gris);
		border-style: dashed;
	}
	.parejas .ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.parejas .suya {
		border-color: var(--acento);
	}
	dl {
		margin: 0;
	}
	dl div {
		display: flex;
		gap: 0.375rem;
		padding-inline: 0.25rem;
		border-radius: 4px;
	}
	dt {
		flex: none;
	}
	dd {
		margin: 0;
	}
	.nuevo {
		color: var(--sobre-acento);
		background: var(--acento);
		border-radius: 3px;
	}
	dd .nuevo {
		padding-inline: 0.1875rem;
	}
	dl .suya,
	tr.suya {
		background: var(--tinte);
	}
	table {
		border-collapse: collapse;
	}
	th,
	td {
		width: 1.125rem;
		padding: 0;
		border: 0;
		text-align: center;
		font-weight: 400;
		color: var(--gris);
	}
	thead th {
		font-size: 0.625rem;
	}
	tbody th {
		width: auto;
		padding-inline: 0.25rem 0.375rem;
		text-align: right;
	}
	td.hay {
		color: var(--texto);
		font-weight: 600;
	}
	td.nuevo {
		color: var(--sobre-acento);
	}
	.dice {
		min-height: 3.9375rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
