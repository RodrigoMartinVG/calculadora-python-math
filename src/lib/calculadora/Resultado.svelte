<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import CornerLeftUp from '@lucide/svelte/icons/corner-left-up';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import RotateCw from '@lucide/svelte/icons/rotate-cw';
	import X from '@lucide/svelte/icons/x';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Codigo from '#lib/componentes/Codigo.svelte';
	import Formula from '#lib/componentes/Formula.svelte';
	import Grafica from '#lib/componentes/Grafica.svelte';
	import Menu from '#lib/componentes/Menu.svelte';
	import Segundos from '#lib/componentes/Segundos.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { resaltar } from '#lib/resaltar.ts';
	import { AREAS } from './calcular.ts';
	import { calculadora } from './calculadora.svelte.ts';
	import type { Cuenta } from './guardado.ts';
	import type { Parte } from './operacion.ts';
	import { comoDato, enLetra } from './usar.ts';

	/** Una cuenta entera: lo que se pidió, lo que da y el Python que lo calcula. */
	let { cuenta }: { cuenta: Cuenta } = $props();

	const { respuesta } = $derived(cuenta);
	const desde = $derived(calculadora.enMarcha[cuenta.id]);
	const { python } = $derived(calculadora.sesion);
	const graficas = $derived(calculadora.graficas[cuenta.id] ?? []);

	/** Lo que sigue a lo que se pidió con un «=», y lo que tiene su propio nombre. */
	const seguidas = $derived(respuesta?.partes.filter(({ nombre }) => !nombre) ?? []);
	/** Cada vector, al lado de su autovalor. */
	const grupos = $derived.by(() => {
		const grupos: Parte[][] = [];
		for (const parte of respuesta?.partes ?? [])
			if (!parte.nombre) continue;
			else if (/^v\b|^v_/.test(parte.nombre) && grupos.length) grupos.at(-1)!.push(parte);
			else grupos.push([parte]);
		return grupos;
	});
	const exactas = $derived(respuesta?.partes.filter(({ largo }) => largo) ?? []);

	/** Lo que se puede volver a poner como dato, y dónde. Un número suelto ya se sabe escribir. */
	const utiles = $derived.by(() => {
		const partes = grupos.length ? grupos.flat() : seguidas.slice(-1);
		return partes.flatMap((parte) => {
			const dato = comoDato(parte);
			if (!dato) return [];
			const esNumero = 'formula' in dato && !/\p{L}/u.test(dato.formula.replaceAll('sqrt', ''));
			if (esNumero && !/^(formulas|numeros)$/.test(cuenta.area)) return [];
			const area =
				'matriz' in dato ? 'matrices' : cuenta.area === 'numeros' ? 'numeros' : 'formulas';
			const { nombres } = AREAS[area];
			const suyo = parte.nombre ? `${enLetra(parte.nombre)} como ` : 'Usar como ';
			return nombres.map((nombre) => ({
				texto: `${suyo}${nombre}`,
				hacer: () => calculadora.usar(area, nombre, dato)
			}));
		});
	});
	const copiar = (texto: string) => void navigator.clipboard.writeText(texto);
	const enLatex = $derived(
		[
			[cuenta.enunciado, ...seguidas.map(({ formula }) => formula)].join(' = '),
			...grupos.flat().map(({ nombre, signo = '=', formula }) => `${nombre} ${signo} ${formula}`)
		].join(' \\\\\n')
	);

	function abrir() {
		mesa.abrirCuaderno(calculadora.cuaderno!);
		mesa.enfocar = cuenta.bloque;
		goto(resolve('/laboratorio'));
	}
	let entero = $state(false);
	/**
	 * La última cuenta se lleva a la vista, al pulsar y otra vez cuando ya se sabe lo que da. Si ya
	 * se ve su principio, la página no se mueve: así se puede pulsar otro botón sin buscarlo.
	 */
	function aLaVista(tarjeta: HTMLElement) {
		if (calculadora.nueva !== cuenta.id || (!respuesta && !desde)) return;
		const { top } = tarjeta.getBoundingClientRect();
		if (top < 0 || top > innerHeight - 160) tarjeta.scrollIntoView({ block: 'nearest' });
		if (respuesta) calculadora.nueva = null;
	}
</script>

{#snippet decimal({ decimal, justo, largo }: Parte)}
	{#if decimal && !largo}
		<span class="decimal"><Formula latex="{justo ? '=' : '\\approx'} {decimal}" /></span>
	{/if}
{/snippet}
{#snippet valor(parte: Parte, antes: string)}
	{#if parte.largo && parte.decimal}
		<Formula latex="{antes} {parte.signo ?? (parte.justo ? '=' : '\\approx')} {parte.decimal}" />
	{:else}
		<Formula latex="{antes} {parte.signo ?? '='} {parte.formula}" />
	{/if}
	{@render decimal(parte)}
{/snippet}

<article class="pieza" aria-busy={!!desde} {@attach aLaVista}>
	<div class="cabecera">
		<h3>{cuenta.titulo}</h3>
		<Menu
			etiqueta="Copiar: {cuenta.titulo}"
			Icono={Copy}
			acciones={[
				{ texto: 'Copiar el código', si: !!cuenta.codigo, hacer: () => copiar(cuenta.codigo) },
				{ texto: 'Copiar en LaTeX', hacer: () => copiar(enLatex) }
			]}
		/>
		<button
			type="button"
			class="icono"
			aria-label="Quitar: {cuenta.titulo}"
			title="Quitar"
			onclick={() => calculadora.quitar([cuenta])}
		>
			<X />
		</button>
	</div>

	<div class="contenido">
		<div class="cuenta">
			<Formula latex={cuenta.enunciado} />
			{#each seguidas as parte, i (i)}{@render valor(parte, '')}{/each}
		</div>
		{#if desde}
			<p class="enMarcha">
				<span>
					{python.aviso || (python.estado === 'cargando' ? 'Preparando Python…' : 'Calculando…')}
				</span>
				<Segundos {desde} />
				<button type="button" onclick={() => calculadora.detener()}>Detener</button>
			</p>
		{:else if !respuesta}
			<p class="frase">Se quedó a medias.</p>
		{:else}
			{#if respuesta.frase}<p class="frase">{respuesta.frase}</p>{/if}
			{#if grupos.length}
				<div class="grupos">
					{#each grupos as grupo, i (i)}
						<div class="cuenta">
							{#each grupo as parte, j (j)}{@render valor(parte, parte.nombre!)}{/each}
						</div>
					{/each}
				</div>
			{/if}
			{#if exactas.length}
				<details>
					<summary>Ver {exactas.length > 1 ? 'los valores exactos' : 'el valor exacto'}</summary>
					{#each exactas as { nombre, signo = '=', formula }, i (i)}
						<Formula latex={nombre ? `${nombre} ${signo} ${formula}` : formula} />
					{/each}
				</details>
			{/if}
			{#each graficas as grafica (grafica.clave)}
				<Grafica
					{...grafica}
					nombre={cuenta.titulo}
					pedirSvg={(clave) => calculadora.sesion.python.pedir('svg', clave)}
				/>
			{/each}
			{#if respuesta.dibuja && !graficas.length}
				<p class="nota">Las gráficas no se guardan al cerrar la página.</p>
			{/if}
			{#if respuesta.lista}<p class="lista">{respuesta.lista.join('   ')}</p>{/if}
			{#each respuesta.notas as nota (nota)}<p class="nota">{nota}</p>{/each}
		{/if}
		{#if !desde && (!respuesta || respuesta.detenida || (respuesta.dibuja && !graficas.length))}
			<button type="button" class="otra" onclick={() => calculadora.repetir(cuenta)}>
				<RotateCw />{respuesta?.dibuja ? 'Dibujar otra vez' : 'Calcular otra vez'}
			</button>
		{/if}
	</div>

	{#if cuenta.lineas}
		<div class="responde">
			{#if entero}
				<div class="codigo"><Codigo lineas={resaltar(cuenta.codigo)} suelto /></div>
			{:else}
				<pre><code>{@html resaltar(cuenta.lineas).join('\n')}</code></pre>
			{/if}
			<div class="acciones">
				{#if utiles.length > 2}
					<Menu texto="Usar…" Icono={CornerLeftUp} acciones={utiles} />
				{:else}
					{#each utiles as { texto, hacer } (texto)}
						<button type="button" class="discreto" onclick={hacer}><CornerLeftUp />{texto}</button>
					{/each}
				{/if}
				<button
					type="button"
					class="discreto"
					aria-expanded={entero}
					onclick={() => (entero = !entero)}
				>
					{entero ? 'Solo lo que calcula' : 'Ver el código entero'}
				</button>
				{#if calculadora.tieneBloque(cuenta)}
					<button type="button" class="discreto" onclick={abrir}>
						<NotebookPen />Abrir en el cuaderno
					</button>
				{/if}
			</div>
		</div>
	{/if}
</article>

<style>
	article {
		scroll-margin: 1rem;
	}
	h3 {
		flex: 1;
		margin: 0;
		padding: 0.35rem 0;
		font: inherit;
		letter-spacing: 0;
		text-wrap: auto;
	}
	.cabecera {
		gap: 0.25rem;
		padding-right: 0.35rem;
	}
	.contenido {
		padding: 1rem;
	}
	/* Si no cabe en una línea, el resultado pasa a la siguiente. */
	.cuenta {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		align-items: center;
	}
	.cuenta > :global(*) {
		min-width: 0;
		max-width: 100%;
	}
	.decimal {
		color: var(--gris);
	}
	.decimal :global(.formula) {
		font-size: 1.0625rem;
	}
	.grupos {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 2.5rem;
		margin-top: 0.75rem;
	}
	.grupos .cuenta {
		min-width: 0;
		max-width: 100%;
		gap: 0.35rem 1rem;
	}
	.frase {
		margin: 0.75rem 0 0;
		font-size: 1.0625rem;
		font-weight: 500;
	}
	.nota {
		max-width: 42rem;
		font-size: 0.9375rem;
	}
	/* Muchos números seguidos, cada uno entero en su línea. */
	.lista {
		max-height: 16rem;
		margin: 0.75rem 0 0;
		overflow: auto;
		font: 0.9375rem/1.7 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	details {
		margin-top: 0.5rem;
		font-size: 0.9375rem;
	}
	summary {
		width: fit-content;
		color: var(--gris);
	}
	.enMarcha {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		margin: 0.75rem 0 0;
		color: var(--gris);
	}
	.enMarcha button {
		min-height: 2rem;
		margin-left: 0.6rem;
		padding: 0 0.7rem;
		font-size: 0.875rem;
	}
	.otra {
		margin-top: 0.75rem;
	}
	/* Del mismo color que lo de detrás de una gráfica. */
	.contenido :global(figure) {
		margin-top: 0.75rem;
		padding: 0.5rem 0.75rem;
		background: var(--resultado);
		border-radius: 6px;
	}
	pre {
		margin: 0;
		overflow: auto;
		font-size: 0.9375rem;
		line-height: 1.6;
	}
	.codigo {
		margin: -0.5rem -1rem 0;
	}
	.acciones {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1.1rem;
		margin-top: 0.35rem;
	}
	.acciones :global(button) {
		gap: 0.35rem;
		min-height: 2rem;
		padding: 0;
		font-size: 0.875rem;
	}
	@media (pointer: coarse) {
		.acciones :global(button),
		.enMarcha button {
			min-height: 2.75rem;
		}
	}
</style>
