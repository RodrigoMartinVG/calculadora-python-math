<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { enorme } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** es_primo_probable: el camino de cada testigo, y si llega al 1 por donde llegan los primos. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const n = $derived(recorrido.pasos[0]!.variables.n!);
	const ultima = $derived(`${BigInt(n) - 1n}`);
	const fin = $derived(paso.devuelve !== undefined && paso.linea > 15);

	interface Camino {
		testigo: string;
		/** El exponente del que sale, y cuántas veces se puede elevar al cuadrado. */
		impar: string;
		mitades: number;
		pasa: string[];
		delata?: boolean;
	}
	const recorrer = (pasos: PropsFigura['recorrido']['pasos']) => {
		const todos: Camino[] = [];
		for (const { linea, variables: v, devuelve } of pasos) {
			if (linea === 2 && devuelve === undefined)
				todos.push({ testigo: v.testigo!, impar: ultima, mitades: 0, pasa: [] });
			const uno = todos.at(-1);
			if (!uno || linea > 13) continue;
			if (v.impar) [uno.impar, uno.mitades] = [v.impar, Number(v.mitades)];
			if (linea === 7 || linea === 11) uno.pasa.push(v.y!);
			if (linea === 8 || linea === 12) uno.delata = false;
			if (linea === 13) uno.delata = true;
		}
		return todos;
	};
	const caminos = $derived(recorrer(recorrido.pasos.slice(0, actual + 1)));
	const VISIBLES = 5;
	const vistos = $derived(caminos.slice(-VISIBLES));
	/** El sitio que hará falta al final, para que nada se mueva. */
	const cuantos = $derived(recorrer(recorrido.pasos).length);
	const callados = $derived(caminos.length - vistos.length);
	/** Lo que se eleva en cada parada: el impar, y después el doble cada vez. */
	const exponente = (camino: Camino, i: number) =>
		enorme(`${BigInt(camino.impar) * 2n ** BigInt(i)}`);
	/** El siguiente cuadrado, que la función no llega a hacer: con él se ve por qué lo delata. */
	const sigue = (camino: Camino) => {
		const y = BigInt(camino.pasa.at(-1) ?? 0);
		return `${(y * y) % BigInt(n)}`;
	};
</script>

<div class="titular">
	<b>{enorme(n)}</b>
	<span>
		{#if fin}
			{paso.devuelve === 'True' ? 'Nadie lo ha delatado.' : 'No es primo.'}
		{:else}
			¿Pasa por la última hora, que es −1, antes de llegar al 1?
		{/if}
	</span>
</div>
<ol style:min-height="{Math.min(cuantos, VISIBLES) * 3.375 + (cuantos > VISIBLES ? 1.75 : 0)}rem">
	{#if callados}
		<li class="antes">
			Antes, {callados}
			{callados === 1 ? 'testigo' : 'testigos'} que no han dicho nada.
		</li>
	{/if}
	{#each vistos as camino (camino.testigo)}
		<li class={{ delata: camino.delata }}>
			<span class="quien">El {camino.testigo}</span>
			<span class="paradas">
				{#each camino.pasa as y, i (i)}
					{#if i}<span class="flecha">→</span>{/if}
					<span class={['parada', { ultima: y === ultima, uno: y === '1' }]}>
						{y === ultima && !alElegir ? '−1' : enorme(y)}
						<small>{exponente(camino, i)}</small>
					</span>
				{:else}
					<span class="nada">
						{enorme(ultima)} = {enorme(camino.impar)} × 2<sup>{camino.mitades}</sup>
					</span>
				{/each}
				{#if camino.delata && camino.pasa.at(-1) !== '1'}
					<span class="flecha">→</span>
					<span class="parada sobra">
						{enorme(sigue(camino))}<small>{exponente(camino, camino.pasa.length)}</small>
					</span>
				{/if}
			</span>
			<span class="dice">
				{camino.delata === undefined ? '' : camino.delata ? 'Lo delata' : 'Nada'}
			</span>
		</li>
	{/each}
</ol>
<p>Debajo de cada parada, a cuánto se ha elevado el testigo.</p>
{#if alCambiar}
	<Tamano
		que="n"
		tamanos={[561, 97, 2047, 1000003]}
		elegido={Number(n)}
		escribir={(cual) => enorme(`${cual}`)}
		alElegir={(cual) => alCambiar([`${cual}`], fin)}
	/>
{/if}

<style>
	.titular {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: 0.25rem 0.75rem;
		margin-bottom: 0.75rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.titular b {
		font: 500 1.125rem var(--mono);
		color: var(--texto);
	}
	ol {
		display: grid;
		align-content: start;
		gap: 0.375rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: grid;
		grid-template-columns: 2.25rem 1fr auto;
		align-items: center;
		gap: 0.375rem;
		min-height: 2.875rem;
		padding: 0.25rem 0.625rem;
		font-size: 0.75rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.antes {
		display: block;
		min-height: 0;
		color: var(--gris);
		border-color: transparent;
	}
	.delata {
		border-color: var(--acento);
	}
	.dice {
		font-weight: 500;
		color: var(--gris);
	}
	.delata .dice {
		color: var(--acento);
	}
	.paradas {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 0.125rem;
		font-family: var(--mono);
	}
	.parada {
		display: grid;
		justify-items: center;
		padding: 0.125rem 0.375rem;
		font-weight: 500;
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	small {
		font-size: 0.625rem;
		font-weight: 400;
		color: var(--gris);
	}
	.parada.ultima {
		background: var(--sutil);
		border-color: var(--gris);
	}
	.parada.uno {
		color: var(--acento);
		border-color: var(--acento);
	}
	.sobra {
		border-style: dashed;
	}
	.flecha,
	.nada {
		color: var(--gris);
	}
	p {
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.75rem;
		color: var(--gris);
	}
</style>
