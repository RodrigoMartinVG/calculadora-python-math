<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { leer } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** contar: cada palabra cae en la casilla que dicen sus letras, y solo se mira en esa. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	type Par = [string, number];
	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const palabras = $derived(leer(primero.palabras) as string[]);
	const cuantas = $derived(Number(primero.cuantas));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const casillas = $derived(
		(leer(`${paso.objetos?.todos[0]?.datos.casillas}`) as Par[][] | null) ??
			Array.from({ length: cuantas }, (): Par[] => [])
	);
	/** Las que ya han llegado. En la línea 27 está llegando la siguiente. */
	const van = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 27).length
	);
	const palabra = $derived(van > palabras.length || fin ? null : (palabras[van - 1] ?? null));

	/** Lo mismo que hace `casilla`: por dónde pasa la cuenta con cada letra. */
	const cuenta = $derived.by(() => {
		let lugar = 0;
		return [...(palabra ?? '')].map((letra) => {
			lugar = (lugar * 31 + letra.codePointAt(0)!) % cuantas;
			return { letra, lugar };
		});
	});
	const hecha = $derived(paso.linea !== 27);
	const suya = $derived(hecha && palabra ? cuenta.at(-1)!.lugar : null);
	/** La pareja que se está mirando. */
	const mira = $derived(
		{ 21: leer(v.otra), 15: palabra, 29: palabra, 17: null }[paso.linea] as string | null
	);
	const juntas = $derived(
		casillas.reduce((suma, dentro) => suma + Math.max(0, dentro.length - 1), 0)
	);
</script>

<div class="llega">
	{#if palabra}
		<span>Llega</span>
		<b>{palabra}</b>
		{#if hecha}
			<span class="cuenta" aria-label="Sus letras dan la casilla {suya}">
				{#each cuenta as { letra, lugar }, i (i)}
					<span>{letra}<i class={{ ultimo: i === cuenta.length - 1 }}>{lugar}</i></span>
				{/each}
			</span>
		{/if}
	{:else if fin}
		<span>Cada una, en la casilla que dicen sus letras.</span>
	{/if}
</div>
<div class="casillas">
	{#each casillas as dentro, i (i)}
		<svelte:element
			this={alElegir ? 'button' : 'div'}
			type={alElegir ? 'button' : undefined}
			role={alElegir ? 'button' : 'group'}
			tabindex={alElegir ? 0 : undefined}
			aria-label="Casilla {i}"
			class={['casilla', { suya: i === suya, dicha: !!alElegir && `${i}` === dicha }]}
			onclick={alElegir ? () => alElegir(`${i}`) : undefined}
		>
			<span class="lugar">{i}</span>
			{#each dentro as [clave, veces] (clave)}
				<span class={['par', { mira: i === suya && clave === mira }]}>
					{clave} <b>{veces}</b>
				</span>
			{/each}
			{#if i === suya && paso.linea === 17}
				<span class="par hueco">{palabra}</span>
			{/if}
		</svelte:element>
	{/each}
</div>
<p>
	{#if alElegir}
		Toca una casilla.
	{:else if juntas}
		{juntas === 1 ? 'Una palabra ha' : `${juntas} palabras han`} caído donde ya había otra.
	{:else if casillas.some(({ length }) => length)}
		De momento, ninguna ha caído donde ya había otra.
	{/if}
</p>
{#if alCambiar && !alElegir}
	<Tamano
		que="Casillas"
		tamanos={[1, 2, 3, 5, 7, 11]}
		elegido={cuantas}
		alElegir={(n) => alCambiar([primero.palabras!, `${n}`], fin)}
	/>
{/if}

<style>
	.llega {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.25rem 0.625rem;
		min-height: 2.75rem;
		margin-bottom: 0.75rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.llega b {
		font: 500 1rem var(--mono);
		color: var(--texto);
	}
	/* Debajo de cada letra, por qué casilla va la cuenta. */
	.cuenta {
		display: flex;
		gap: 0.125rem;
		margin-left: 0.5rem;
		font: 0.8125rem var(--mono);
	}
	.cuenta > span {
		display: grid;
		justify-items: center;
		min-width: 1.375rem;
		line-height: 1.3;
	}
	i {
		padding: 0 0.25rem;
		font-style: normal;
		border-radius: 3px;
	}
	i.ultimo {
		color: var(--sobre-acento);
		background: var(--acento);
	}
	.casillas {
		display: grid;
		gap: 0.25rem;
		max-width: 26rem;
		margin-inline: auto;
	}
	.casilla {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-start;
		gap: 0.375rem;
		width: 100%;
		min-height: 2.125rem;
		padding: 0.1875rem 0.5rem 0.1875rem 0;
		text-align: left;
		background: none;
		border: 1px solid var(--linea);
		border-radius: 6px;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	button.casilla:hover {
		border-color: var(--acento);
	}
	.casilla.suya {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.casilla.dicha {
		border: 1px dashed var(--acento);
	}
	.lugar {
		width: 2rem;
		text-align: center;
		font: 0.75rem var(--mono);
		color: var(--gris);
	}
	.par {
		padding: 0.125rem 0.5rem;
		font: 0.8125rem var(--mono);
		color: var(--gris);
		background: var(--papel);
		border: 1px solid var(--tenue);
		border-radius: 4px;
		transition: border-color 0.3s;
	}
	.par b {
		font-weight: 500;
		color: var(--texto);
	}
	.par.mira {
		color: var(--texto);
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	.par.hueco {
		background: none;
		border: 1px dashed var(--acento);
	}
	p {
		min-height: 1.3125rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
