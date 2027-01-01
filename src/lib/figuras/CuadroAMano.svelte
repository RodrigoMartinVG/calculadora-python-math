<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import {
		altura,
		escribirFormula,
		esSigno,
		leerFormula,
		type Parte,
		todas,
		trozos
	} from './formula.ts';
	import Nudos, { type Nudo } from './Nudos.svelte';

	/** El cuadro de un torneo, con una cuenta: se tocan los signos en el orden en que se hacen. */
	const CUENTA = '2 * ( x + 3 ) + 1';
	const todos = trozos(CUENTA);
	const entera = leerFormula(CUENTA)!;
	const partes = todas(entera);
	const pisos = altura(entera);

	let hechos = $state<number[]>([]);
	let aviso = $state('');
	const esta = (parte: Parte) => !parte.lados.length || hechos.includes(parte.id);
	const acabado = $derived(esta(entera));

	function tocar(id: number) {
		const parte = partes.find((una) => una.id === id)!;
		const falta = parte.lados.find((lado) => !esta(lado));
		if (falta) aviso = `Todavía no. Antes hay que tener ${escribirFormula(falta)}.`;
		else {
			hechos.push(id);
			aviso = '';
		}
	}

	const nudos = $derived(
		partes.filter(esta).map((parte): Nudo => ({
			id: parte.id,
			texto: parte.texto,
			x: (parte.id + 0.5) / todos.length,
			piso: pisos - altura(parte),
			estado: parte === entera ? 'resultado' : parte.lados.length ? 'camino' : undefined
		}))
	);
	const nudo = (id: number) => nudos.find((uno) => uno.id === id)!;
	const uniones = $derived(
		partes
			.filter((parte) => parte.lados.length && esta(parte))
			.flatMap((parte) => parte.lados.map((lado) => ({ de: nudo(parte.id), a: nudo(lado.id) })))
	);
</script>

<p aria-live="polite">
	{#if aviso}
		{aviso}
	{:else if acabado}
		La final es la suma de fuera. Y los paréntesis ya no están en ningún sitio.
	{:else}
		{hechos.length ? '¿Y ahora?' : '¿Qué signo se hace primero?'} Tócalo.
	{/if}
</p>
<div class="cuenta" style:--n={todos.length}>
	{#each todos as trozo, i (i)}
		{#if esSigno(trozo) && !hechos.includes(i)}
			<button type="button" aria-label="{trozo}, el {i + 1}.º" onclick={() => tocar(i)}>
				{trozo}
			</button>
		{:else}
			<span class={{ hecho: esSigno(trozo) }}>{trozo}</span>
		{/if}
	{/each}
</div>
<Nudos
	{nudos}
	{uniones}
	{pisos}
	sitios={todos.length}
	dice={hechos.length ? `El cuadro, con ${hechos.length} de 3 signos` : 'El cuadro, sin empezar'}
/>
<div class="mandos">
	<button
		type="button"
		disabled={!hechos.length}
		onclick={() => {
			hechos = [];
			aviso = '';
		}}
	>
		<Undo />Empezar de nuevo
	</button>
</div>

<style>
	p {
		min-height: 2.75rem;
		margin: 0 0 0.5rem;
		text-align: center;
		font-size: 0.875rem;
	}
	.cuenta {
		display: grid;
		grid-template-columns: repeat(var(--n), 1fr);
		width: min(100%, calc(var(--n) * 2.75rem));
		margin: 0 auto 0.5rem;
	}
	.cuenta > * {
		display: grid;
		place-items: center;
		height: 2.25rem;
		min-height: 0;
		margin-inline: 2px;
		padding: 0;
		font: 500 1rem var(--mono);
	}
	.cuenta > button:hover {
		border-color: var(--acento);
	}
	.hecho {
		color: var(--acento);
	}
	.mandos {
		display: flex;
		justify-content: center;
		margin-top: 0.5rem;
	}
</style>
