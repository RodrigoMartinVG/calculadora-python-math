<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Check from '@lucide/svelte/icons/check';
	import CornerLeftUp from '@lucide/svelte/icons/corner-left-up';
	import GraduationCap from '@lucide/svelte/icons/graduation-cap';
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
	import { AREAS, rotulo, type Area } from './calcular.ts';
	import { calculadora } from './calculadora.svelte.ts';
	import type { Cuenta } from './guardado.ts';
	import type { Parte, Respuesta } from './operacion.ts';
	import { comoDato, enLetra } from './usar.ts';

	/** Una cuenta entera: lo que se pidió, lo que da y el Python que lo calcula. */
	interface Props {
		cuenta: Cuenta;
		/** El título de cada ficha, para enlazarla. */
		titulos: Record<string, string>;
	}
	let { cuenta, titulos }: Props = $props();

	const { respuesta } = $derived(cuenta);
	const enMarcha = $derived(calculadora.enMarcha[cuenta.id]);
	/** Se está haciendo por otro camino: lo que dio ya se sabe. */
	const comprobando = $derived(!!enMarcha && cuenta.prueba === null);
	const desde = $derived(comprobando ? undefined : enMarcha);
	const ficha = $derived(calculadora.fichaDe(cuenta));
	const { python } = $derived(calculadora.sesion);
	const graficas = $derived(calculadora.graficas[cuenta.id] ?? []);

	/** Lo que sigue a lo que se pidió con un «=», y lo que tiene su propio nombre. */
	const sinNombre = (suya: Respuesta | null) => suya?.partes.filter(({ nombre }) => !nombre) ?? [];
	const seguidas = $derived(sinNombre(respuesta));
	/** Cada vector, al lado de su autovalor. */
	function porGrupos(suya: Respuesta | null) {
		const grupos: Parte[][] = [];
		for (const parte of suya?.partes ?? [])
			if (!parte.nombre) continue;
			else if (/^v\b|^v_/.test(parte.nombre) && grupos.length) grupos.at(-1)!.push(parte);
			else grupos.push([parte]);
		return grupos;
	}
	const grupos = $derived(porGrupos(respuesta));

	/** Lo que se puede volver a poner como dato, y dónde. Un número suelto ya se sabe escribir. */
	const utiles = $derived.by(() => {
		const partes = grupos.length ? grupos.flat() : seguidas.slice(-1);
		return partes.flatMap((parte) => {
			const dato = comoDato(parte);
			if (!dato) return [];
			const suyo = parte.nombre ? `${enLetra(parte.nombre)} como ` : 'Usar como ';
			const enSuArea = (area: Area) =>
				AREAS[area].nombres.map((nombre) => ({
					texto: `${suyo}${rotulo(nombre)}`,
					hacer: () => calculadora.usar(area, nombre, dato)
				}));
			if (parte.como) return enSuArea(parte.como);
			const esNumero = 'formula' in dato && !/\p{L}/u.test(dato.formula.replaceAll('sqrt', ''));
			if (esNumero && !/^(formulas|numeros)$/.test(cuenta.area)) return [];
			return enSuArea(
				'matriz' in dato ? 'matrices' : cuenta.area === 'numeros' ? 'numeros' : 'formulas'
			);
		});
	});
	const copiar = (texto: string) => void navigator.clipboard.writeText(texto);
	const conNombre = ({ nombre = '', signo = nombre && '=', formula }: Parte) =>
		[nombre, signo, formula].filter(Boolean).join(' ');
	const enLatex = $derived(
		[
			[cuenta.enunciado, ...seguidas.map(({ formula }) => formula)].join(' = '),
			...grupos.flat().map(conNombre),
			...(respuesta?.filas ?? []).flatMap(({ que, respuesta: suya }) => [
				[
					`\\text{${[que, suya.frase].filter(Boolean).join(': ')}}`,
					...suya.partes.map(conNombre)
				].join(',\\; ')
			])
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

{#snippet cuerpo(suya: Respuesta)}
	{const exactas = $derived(suya.partes.filter(({ largo }) => largo))}
	{const suyos = $derived(porGrupos(suya))}
	{#if suya.frase}<p class="frase">{suya.frase}</p>{/if}
	{#if suyos.length}
		<div class="grupos">
			{#each suyos as grupo, i (i)}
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
{/snippet}
{#snippet detras(suya: Respuesta)}
	{#if suya.lista}<p class="lista">
			{suya.lista.map((uno) => uno.replaceAll(' ', '\u00a0')).join('   ')}
		</p>{/if}
	{#if suya.tabla}
		{const { cabeza, filas, formulas } = $derived(suya.tabla)}
		<div class="tabla">
			<table>
				<thead>
					<tr>
						{#each cabeza as una, i (i)}
							<th scope="col">
								{#if formulas}
									<span class="oculto">{una}</span>
									<span aria-hidden="true"><Formula latex={formulas[i]!} /></span>
								{:else}
									{una}
								{/if}
							</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each filas as fila, i (i)}
						<tr>
							{#each fila as casilla, j (j)}
								<td class={{ no: casilla === 'F' }}>{casilla}</td>
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	{#each suya.notas as nota (nota)}<p class="nota">{nota}</p>{/each}
{/snippet}
{#snippet filas(suya: Respuesta | null)}
	{#if suya?.filas?.length}
		<dl>
			{#each suya.filas as { que, respuesta: una } (que)}
				{const sueltas = $derived(sinNombre(una))}
				<div class="fila">
					<dt>{que}</dt>
					<dd>
						{#if sueltas.length}
							<div class="cuenta">
								{#each sueltas as parte, i (i)}{@render suelta(parte)}{/each}
							</div>
						{/if}
						{@render cuerpo(una)}
						{@render detras(una)}
					</dd>
				</div>
			{/each}
		</dl>
	{/if}
{/snippet}
{#snippet suelta(parte: Parte)}
	<Formula latex={parte.largo && parte.decimal ? parte.decimal : parte.formula} />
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
				{ texto: 'Copiar en LaTeX', hacer: () => copiar(enLatex) },
				...(cuenta.prueba
					? [
							{
								texto: 'Copiar la comprobación',
								hacer: () => copiar(cuenta.prueba!.codigo)
							}
						]
					: [])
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
		{@render filas(respuesta)}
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
			{@render cuerpo(respuesta)}
			{#each graficas as grafica (grafica.clave)}
				<Grafica
					{...grafica}
					nombre={cuenta.titulo.replace('Todo sobre', 'Gráfica de')}
					pedirSvg={(clave) => calculadora.sesion.python.pedir('svg', clave)}
				/>
			{/each}
			{#if respuesta.dibuja && !graficas.length}
				<p class="nota">Las gráficas no se guardan al cerrar la página.</p>
			{/if}
			{@render detras(respuesta)}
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
			{:else if !respuesta?.filas}
				<!-- «Ver todo» es un programa largo: se abre si se quiere. -->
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
				{#if calculadora.sePuedeComprobar(cuenta)}
					<button
						type="button"
						class="discreto"
						title="Hacer la cuenta por otro camino"
						onclick={() => calculadora.comprobar(cuenta)}
					>
						<Check />Comprobar
					</button>
				{/if}
				<button
					type="button"
					class="discreto"
					aria-expanded={entero}
					onclick={() => (entero = !entero)}
				>
					{#if respuesta?.filas}
						{entero ? 'Ocultar el código' : 'Ver el código'}
					{:else}
						{entero ? 'Solo lo que calcula' : 'Ver el código entero'}
					{/if}
				</button>
				{#if calculadora.tieneBloque(cuenta)}
					<button type="button" class="discreto" onclick={abrir}>
						<NotebookPen />Abrir en el cuaderno
					</button>
				{/if}
				{#if ficha && titulos[ficha]}
					<a
						href={resolve('/fichas/[ficha]/[paso]', { ficha, paso: 'a-mano' })}
						title="En Aprender: un algoritmo para esto, construido paso a paso"
					>
						<GraduationCap />Cómo se hace: {titulos[ficha]}
					</a>
				{/if}
			</div>
		</div>
		{#if comprobando}
			<p class="prueba">
				Comprobando… <Segundos desde={enMarcha!} />
				<button type="button" onclick={() => calculadora.detener()}>Detener</button>
			</p>
		{:else if cuenta.prueba}
			{const { bien, texto, lineas } = $derived(cuenta.prueba)}
			<div class="prueba" role="status">
				<p class={{ bien: bien, mal: bien === false }}>
					{#if bien}<Check />{/if}
					{bien ? 'Comprobado.' : bien === false ? 'No coincide.' : 'No se sabe.'}
					<span>{texto}</span>
				</p>
				<pre><code>{@html resaltar(lineas).join('\n')}</code></pre>
			</div>
		{/if}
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
	/* Una tabla de verdad puede tener 32 filas: bajas, y si no cabe a lo ancho, se desliza. */
	.tabla {
		margin-top: 0.75rem;
		overflow-x: auto;
	}
	.tabla :is(th, td) {
		padding-block: 0.3rem;
	}
	.tabla .no {
		color: var(--gris);
	}
	/* «Ver todo»: a la izquierda, qué es; a la derecha, lo que da. */
	dl {
		margin: 1rem 0 0;
	}
	.fila {
		display: grid;
		align-items: baseline;
		grid-template-columns: 9.5rem minmax(0, 1fr);
		gap: 0.25rem 1rem;
		padding: 0.75rem 0;
		border-top: 1px solid var(--linea);
	}
	dt {
		padding-top: 0.15rem;
		color: var(--gris);
		font-size: 0.9375rem;
	}
	dd {
		min-width: 0;
		margin: 0;
	}
	dd .frase {
		font-size: 1rem;
	}
	dd > :global(:first-child) {
		margin-top: 0;
	}
	dd .nota {
		margin: 0.35rem 0 0;
		font-size: 0.875rem;
	}
	.prueba {
		margin: 0;
		padding: 0.75rem 1rem;
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	.prueba p {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem;
		align-items: center;
		margin: 0 0 0.5rem;
		font-weight: 500;
	}
	.prueba p span {
		font-weight: 400;
	}
	.prueba .bien :global(.lucide-icon) {
		color: var(--bien);
	}
	.prueba .mal {
		color: var(--mal);
	}
	.prueba button {
		min-height: 2rem;
		margin-left: 0.6rem;
		padding: 0 0.7rem;
		font-size: 0.875rem;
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
		white-space: pre-wrap;
		overflow-wrap: anywhere;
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
	.acciones a {
		display: inline-flex;
		align-items: center;
	}
	.acciones :global(:is(button, a)) {
		gap: 0.35rem;
		min-height: 2rem;
		padding: 0;
		font-size: 0.875rem;
	}
	@media (width < 44rem) {
		.fila {
			grid-template-columns: minmax(0, 1fr);
		}
	}
	@media (pointer: coarse) {
		.acciones :global(:is(button, a)),
		.prueba button,
		.enMarcha button {
			min-height: 2.75rem;
		}
	}
</style>
