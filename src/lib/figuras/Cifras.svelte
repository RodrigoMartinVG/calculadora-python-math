<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { sinComillas } from './numeros.ts';

	let { recorrido, actual }: PropsFigura = $props();

	// Una casilla por cifra, con lo que vale. Se llenan de derecha a izquierda.
	const { n, base } = $derived(recorrido.pasos[0]!.variables);
	const paso = $derived(recorrido.pasos[actual]!);
	const final = $derived(sinComillas(recorrido.resultado));
	const puestas = $derived(sinComillas(paso.variables.cifras));
	const fin = $derived(paso.devuelve !== undefined);

	const casillas = $derived(
		[...final].map((cifra, i) => {
			const lugar = final.length - 1 - i;
			return { cifra, vale: Number(base) ** lugar, puesta: lugar < puestas.length, lugar };
		})
	);
	const suma = $derived(
		casillas
			.filter(({ cifra }) => cifra !== '0')
			.map(({ cifra, vale }) => {
				const cuantas = parseInt(cifra, 16);
				if (vale === 1) return `${cuantas}`;
				return cuantas === 1 ? `${vale}` : `${cuantas} × ${vale}`;
			})
			.join(' + ')
	);
</script>

<div role="img" aria-label="Cifras puestas: {puestas || 'ninguna todavía'}">
	<ol style:--cuantas={casillas.length}>
		{#each casillas as { cifra, vale, puesta, lugar } (lugar)}
			<li class={{ puesta, ahora: puesta && lugar === puestas.length - 1, fin }}>
				<span>{vale}</span>
				<b>{puesta ? cifra : ''}</b>
			</li>
		{/each}
	</ol>
	<p class={{ fin }}>{suma} = {n}</p>
</div>

<style>
	ol {
		display: grid;
		grid-template-columns: repeat(var(--cuantas), minmax(0, 4.5rem));
		gap: 6px;
		margin: 0;
		padding: 0;
		list-style: none;
		font-family: var(--mono);
	}
	li {
		text-align: center;
	}
	span {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		display: grid;
		place-items: center;
		height: 3.5rem;
		margin-top: 0.35rem;
		font-size: 1.375rem;
		font-weight: 500;
		border: 1px dashed var(--tenue);
		border-radius: 5px;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	.puesta b {
		border-style: solid;
	}
	.ahora:not(.fin) b {
		background: var(--tinte);
		border-color: var(--acento);
	}
	p {
		margin: 1rem 0 0;
		font: 500 1rem var(--mono);
		opacity: 0;
		transition: opacity 0.4s;
	}
	p.fin {
		opacity: 1;
	}
</style>
