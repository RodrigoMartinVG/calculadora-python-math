<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Tamano from './Tamano.svelte';

	/** Fraccion + Fraccion: dos barras que se parten hasta que sus trozos miden lo mismo. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const ALTO = 28;
	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const fin = $derived(paso.devuelve !== undefined);

	const una = $derived({
		num: Number(primero['self.num']),
		den: Number(primero['self.den'])
	});
	const otra = $derived({
		num: Number(primero['otra.num']),
		den: Number(primero['otra.den'])
	});
	const todas = $derived(una.den * otra.den);
	const deUna = $derived(una.num * otra.den);
	const deOtra = $derived(otra.num * una.den);
	const juntas = $derived(deUna + deOtra);

	const creando = $derived(paso.dentro !== undefined);
	const partidas = $derived(creando || fin || paso.linea >= 11);
	const sumadas = $derived(creando || fin || paso.linea >= 12);
	/** De cuántos en cuántos se agrupan, cuando ya se sabe. */
	const comun = $derived(
		fin
			? todas / Number(/\/(\d+)$/.exec(paso.devuelve!)?.[1] ?? todas)
			: creando && paso.linea >= 6
				? Number(paso.variables.comun)
				: 1
	);

	/** Si pasa de la unidad, caben dos en el mismo ancho. */
	const unidad = $derived((ancho - 2) / Math.ceil(Math.max(1, juntas / todas)));
	const barras = $derived([
		{ nombre: 'self', ...una, sitio: 0 },
		{ nombre: 'otra', ...otra, sitio: 1 }
	]);
	const y = (sitio: number) => 18 + sitio * 62;
	const lineas = (cuantas: number, sitio: number, enteros = 1) =>
		Array.from({ length: cuantas * enteros - 1 }, (_, i) => {
			const x = 1 + ((i + 1) * unidad) / cuantas;
			return `M${x} ${y(sitio)}v${ALTO}`;
		}).join('');
	const caja = (sitio: number) =>
		`M1 ${y(sitio)}h${unidad}v${ALTO}h${-unidad}zM${1 + unidad} ${y(sitio)}`;

	const nombres = ['La primera', 'La segunda'];
	const cambiar = (cual: number, num: number, den: number) => {
		const datos = [una, otra].map((f, i) => (i === cual ? { num, den } : f));
		alCambiar?.(
			datos.flatMap((f) => [`${f.num}`, `${f.den}`]),
			fin
		);
	};
	const dice = $derived(
		[
			`self es ${una.num} de ${una.den}, y otra, ${otra.num} de ${otra.den}`,
			partidas && `Partidas en ${todas} trozos: ${deUna} y ${deOtra}`,
			sumadas && `Juntas, ${juntas} de ${todas}`,
			comun > 1 && `Agrupados de ${comun} en ${comun}: ${juntas / comun} de ${todas / comun}`
		]
			.filter(Boolean)
			.join('. ')
	);
</script>

<div class="barras" bind:clientWidth={ancho}>
	{#if ancho > 0}
		<svg width={ancho} height={y(2) + ALTO + 26} role="img" aria-label={dice}>
			{#each barras as { nombre, num, den, sitio } (nombre)}
				<text x="1" y={y(sitio) - 6}>{nombre}</text>
				<text class={{ dato: true, ahora: partidas && !sumadas }} x={ancho - 1} y={y(sitio) - 6}>
					{num}/{den}{partidas ? ` = ${(num * todas) / den}/${todas}` : ''}
				</text>
				<rect class="parte" x="1" y={y(sitio)} width={(unidad * num) / den} height={ALTO} />
				{#if partidas}<path class="fina" d={lineas(todas, sitio)} />{/if}
				<path class="gruesa" d={lineas(den, sitio)} />
				<path class="borde" d={caja(sitio)} />
			{/each}
			{#if sumadas}
				{const enteros = $derived(Math.ceil(juntas / todas))}
				<text x="1" y={y(2) - 6}>{fin ? 'la suma' : 'num y den'}</text>
				<text class="dato ahora" x={ancho - 1} y={y(2) - 6}>
					{juntas}/{todas}{comun > 1 ? ` = ${juntas / comun}/${todas / comun}` : ''}
				</text>
				<g class={{ fin }}>
					<rect
						class="parte baja"
						style:--dy="{y(0) - y(2)}px"
						x="1"
						y={y(2)}
						width={(unidad * deUna) / todas}
						height={ALTO}
					/>
					<rect
						class="parte baja"
						style:--dy="{y(1) - y(2)}px"
						style:--dx="{(-unidad * deUna) / todas}px"
						x={1 + (unidad * deUna) / todas}
						y={y(2)}
						width={(unidad * deOtra) / todas}
						height={ALTO}
					/>
				</g>
				<path class={{ fina: true, dentro: fin }} d={lineas(todas, 2, enteros)} />
				{#if comun > 1}
					<path class={{ gruesa: true, dentro: fin }} d={lineas(todas / comun, 2, enteros)} />
				{:else}
					<path
						class="gruesa"
						d="M{1 + (unidad * deUna) / todas} {y(2) - 3}v{ALTO + 6}"
						visibility={fin ? 'hidden' : 'visible'}
					/>
				{/if}
				<path class="borde" d="M1 {y(2)}h{unidad * enteros}v{ALTO}h{-unidad * enteros}z" />
				{#if enteros > 1}<path class="unidad" d="M{1 + unidad} {y(2) - 5}v{ALTO + 10}" />{/if}
				<text x="1" y={y(2) + ALTO + 16} class="cuenta">
					{comun > 1
						? `de ${comun} en ${comun}`
						: fin
							? ''
							: `${deUna} de la primera y ${deOtra} de la segunda`}
				</text>
			{/if}
		</svg>
		{#if alCambiar}
			{#each barras as { nombre, num, den, sitio } (nombre)}
				{#each { length: den }, i (i)}
					<button
						type="button"
						aria-pressed={i + 1 === num}
						aria-label="{nombres[sitio]}: {i + 1} de {den}"
						style:left="{1 + (i * unidad) / den}px"
						style:top="{y(sitio)}px"
						style:width="{unidad / den}px"
						style:height="{ALTO}px"
						onclick={() => cambiar(sitio, i + 1, den)}
					></button>
				{/each}
			{/each}
		{/if}
	{/if}
</div>
{#if alCambiar}
	<div class="mandos">
		{#each barras as { nombre, num, den, sitio } (nombre)}
			<Tamano
				que="{nombre}, en"
				tamanos={[2, 3, 4, 5, 6, 8]}
				elegido={den}
				alElegir={(cual) => cambiar(sitio, Math.min(num, cual - 1), cual)}
			/>
		{/each}
	</div>
	<p class="ayuda">Toca un trozo para coger hasta ahí.</p>
{/if}

<style>
	.barras {
		position: relative;
	}
	svg {
		display: block;
		overflow: visible;
	}
	text {
		font: 500 0.75rem var(--mono);
		fill: var(--gris);
	}
	.dato {
		text-anchor: end;
		fill: var(--texto);
	}
	.dato.ahora {
		fill: var(--acento);
	}
	.cuenta {
		font-family: var(--letra);
		font-weight: 400;
	}
	path,
	rect {
		shape-rendering: crispEdges;
	}
	path {
		fill: none;
		stroke: var(--gris);
	}
	.parte {
		fill: var(--tinte);
		transition: width 0.4s;
	}
	.fina {
		stroke: var(--tenue);
		animation: sale 0.5s;
	}
	.gruesa {
		stroke: var(--acento);
	}
	.unidad {
		stroke: var(--texto);
		stroke-width: 1.5;
	}
	.baja {
		animation: baja 0.6s ease-out;
	}
	.fin .parte {
		fill: var(--acento);
	}
	.gruesa.dentro {
		stroke: var(--papel);
		stroke-width: 2;
	}
	.fina.dentro {
		stroke: none;
	}
	button {
		position: absolute;
		min-width: 0;
		padding: 0;
		background: none;
		border: 0;
		border-radius: 0;
	}
	button:hover {
		background: var(--sutil);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0 1.5rem;
	}
	.ayuda {
		margin: 0.5rem 0 0;
		font-size: 0.8125rem;
		text-align: center;
		color: var(--gris);
	}
	@keyframes sale {
		from {
			opacity: 0;
		}
	}
	@keyframes baja {
		from {
			transform: translate(var(--dx, 0), var(--dy));
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.parte,
		.fina {
			transition: none;
			animation: none;
		}
	}
</style>
