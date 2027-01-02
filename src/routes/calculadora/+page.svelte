<script lang="ts">
	import ArrowLeftRight from '@lucide/svelte/icons/arrow-left-right';
	import NotebookPen from '@lucide/svelte/icons/notebook-pen';
	import Trash2 from '@lucide/svelte/icons/trash-2';
	import { onMount, untrack } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import Botones from '#lib/calculadora/Botones.svelte';
	import { AREAS, leerDatos, leerMatriz, rotulo, type Area } from '#lib/calculadora/calcular.ts';
	import { calculadora, intentar } from '#lib/calculadora/calculadora.svelte.ts';
	import Casillas from '#lib/calculadora/Casillas.svelte';
	import ComoSeEscribe from '#lib/calculadora/ComoSeEscribe.svelte';
	import Escrita from '#lib/calculadora/Escrita.svelte';
	import Buscadas from '#lib/calculadora/Buscadas.svelte';
	import { Escritor, latex, latexDe } from '#lib/calculadora/escribir.ts';
	import type { Operacion } from '#lib/calculadora/operacion.ts';
	import { leer } from '#lib/calculadora/papel.ts';
	import Resultado from '#lib/calculadora/Resultado.svelte';
	import Menu from '#lib/componentes/Menu.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';

	onMount(() => almacen.abrir());
	// Python se enciende mientras se escribe: así la primera cuenta no lo espera.
	$effect(() => {
		if (almacen.abierto) untrack(() => void calculadora.encender());
	});

	const area = $derived(calculadora.area);
	const NOMBRES = $derived<readonly string[]>(AREAS[area].nombres);
	const uno = $derived(NOMBRES[0]!);
	/** La primera de cada área la hace el botón que está al lado de lo que se escribe. */
	const primera = $derived<Operacion>(AREAS[area].CON_UNA[0]!);
	const conUna = $derived<Operacion[]>(AREAS[area].CON_UNA.slice(area === 'matrices' ? 0 : 1));
	const conDos = $derived<Operacion[]>(AREAS[area].CON_DOS);

	/** Cómo se ve y cómo queda en Python lo que se ha escrito. */
	const entender = (texto: string, matrices: string[] = []) =>
		intentar(() => {
			if (!texto.trim()) return { latex: '', python: '' };
			const nodo = leer(texto, { matrices });
			return { latex: latex(nodo), python: new Escritor().escribir(nodo) };
		});
	/** Lo mismo, con lo que hay en una línea de esta área. */
	const entenderDato = (nombre: string) =>
		intentar(() => {
			const texto = calculadora.formula(nombre);
			if (!texto.trim()) return { latex: '', python: '' };
			const { formulas, ecuaciones } = leerDatos(area, { [nombre]: texto }, '');
			const [suya] = ecuaciones;
			if (!suya) {
				const { nodo } = formulas[0]!;
				return { latex: latex(nodo), python: new Escritor().escribir(nodo) };
			}
			return {
				latex: latexDe(suya.relaciones),
				python: suya.relaciones.map((una) => new Escritor().relacion(una)).join(', ')
			};
		});
	const libre = $derived(entender(calculadora.libre, [...AREAS.matrices.nombres]));
	const noLibre = $derived(libre.fallo ?? calculadora.porQueNo(null, [...AREAS.matrices.nombres]));

	const ultima = $derived(calculadora.cuentas[0]);
	/** Lo que oye quien no ve la pantalla. */
	const dicho = $derived.by(() => {
		if (!ultima || calculadora.enMarcha[ultima.id] || !ultima.respuesta) return '';
		return `${ultima.titulo}: ${ultima.respuesta.frase ?? 'hecho'}`;
	});
	function abrirCuaderno() {
		mesa.abrirCuaderno(calculadora.cuaderno!);
		goto(resolve('/laboratorio'));
	}
</script>

<svelte:head>
	<title>Calculadora</title>
	<meta
		name="description"
		content="Calcula como en papel con fórmulas, ecuaciones, matrices y números: el resultado exacto, su decimal y el código de Python que lo da."
	/>
</svelte:head>

<div class="arriba">
	<h1>Calculadora</h1>
	<!-- Antes de abrir no se sabe en cuál se estaba, y pulsar no haría nada. -->
	{#if almacen.abierto}
		<div class="areas" role="group" aria-label="Área">
			{#each Object.entries(AREAS) as [id, { texto }] (id)}
				<button
					type="button"
					aria-pressed={area === id}
					onclick={() => calculadora.verArea(id as Area)}
				>
					{texto}
				</button>
			{/each}
		</div>
	{/if}
	<p class="nota">Escribe como en papel. Cada resultado trae su Python.</p>
</div>

{#if almacen.abierto}
	{#if almacen.lleno}
		<p class="aviso" role="alert">
			No queda sitio en el navegador, y lo último que hiciste no está guardado. Quita resultados o
			borra algún archivo grande del laboratorio.
		</p>
	{/if}
	<div class="datos">
		{#each NOMBRES as nombre (nombre)}
			<section class="pieza dato" aria-label={rotulo(nombre)}>
				{#if area === 'matrices'}
					<Casillas
						{nombre}
						leida={intentar(() => leerMatriz(nombre, calculadora.matriz(nombre)))}
					/>
				{:else}
					{const suya = $derived(entenderDato(nombre))}
					{const letras = $derived(calculadora.letras(nombre))}
					<div class="cabecera">
						<h2 class={{ palabra: area === 'ecuaciones' }}>
							{rotulo(nombre)}{area === 'formulas' && letras.length ? `(${letras.join(', ')})` : ''}
						</h2>
						{#if area === 'ecuaciones'}
							<Buscadas {nombre} {letras} />
						{:else if letras.length > 1}
							<label>
								respecto de
								<select
									value={calculadora.letra(nombre)}
									onchange={({ currentTarget }) =>
										calculadora.elegirLetra(nombre, currentTarget.value)}
								>
									{#each letras as letra (letra)}<option>{letra}</option>{/each}
								</select>
							</label>
						{/if}
					</div>
					<div class="contenido">
						<Escrita
							etiqueta="{rotulo(nombre)}, como en papel"
							texto={calculadora.formula(nombre)}
							alEscribir={(texto) => calculadora.ponerFormula(nombre, texto)}
							alAceptar={() => calculadora.hacer(primera, [nombre])}
							ejemplo={AREAS[area].ejemplo}
							{...suya.bien}
							fallo={suya.fallo}
						>
							<button
								type="button"
								class={{ principal: nombre === uno }}
								disabled={!!calculadora.porQueNo(primera, [nombre])}
								onclick={() => calculadora.hacer(primera, [nombre])}
							>
								{area === 'formulas' && !letras.length ? 'Calcular' : primera.texto}
							</button>
						</Escrita>
					</div>
				{/if}
				<div class="responde">
					{#key area}<Botones operaciones={conUna} nombres={[nombre]} />{/key}
				</div>
			</section>
		{/each}
		<section class="dos" aria-labelledby="con-los-dos">
			<h2 id="con-los-dos">{AREAS[area].con}</h2>
			{#key area}<Botones operaciones={conDos} nombres={[...NOMBRES]} />{/key}
			<button type="button" class="discreto cambiar" onclick={() => calculadora.intercambiar()}>
				<ArrowLeftRight />Cambiar {area === 'ecuaciones' ? 'las dos' : NOMBRES.join(' y ')} de sitio
			</button>
		</section>
	</div>
	{#if area === 'matrices'}
		<section class="libre" aria-labelledby="cuenta-libre">
			<h2 id="cuenta-libre">O escribe la cuenta entera</h2>
			<Escrita
				etiqueta="Una cuenta con A y B"
				texto={calculadora.libre}
				alEscribir={(texto) => (calculadora.libre = texto)}
				alAceptar={() => calculadora.hacer(null, [...NOMBRES])}
				ejemplo="Por ejemplo, 2A + 3B"
				{...libre.bien}
				fallo={calculadora.libre.trim() ? noLibre : ''}
			>
				<button
					type="button"
					class="principal"
					disabled={!!noLibre}
					onclick={() => calculadora.hacer(null, [...NOMBRES])}
				>
					Calcular
				</button>
			</Escrita>
		</section>
	{/if}
	<ComoSeEscribe {area} />

	<section class="resultados" aria-labelledby="resultados">
		<div class="titulo">
			<h2 id="resultados">Resultados</h2>
			{#if calculadora.cuaderno !== null}
				<button type="button" class="discreto" onclick={abrirCuaderno}>
					<NotebookPen />Abrir el cuaderno
				</button>
			{/if}
			{#if calculadora.cuentas.length > 1}
				<Menu
					etiqueta="Con todos los resultados"
					acciones={[
						{
							texto: 'Quitar todos',
							Icono: Trash2,
							hacer: () => calculadora.quitar([...calculadora.cuentas])
						}
					]}
				/>
			{/if}
		</div>
		<p class="oculto" role="status">{dicho}</p>
		{#each calculadora.cuentas as cuenta (cuenta.id)}
			<Resultado {cuenta} />
		{:else}
			<p class="nota">
				Aquí sale lo que calcules, lo último arriba. Cada cuenta queda también en un cuaderno del
				laboratorio, para seguir con ella en Python.
			</p>
		{/each}
	</section>

	{#if calculadora.aviso}
		{const { texto, devolver } = $derived(calculadora.aviso)}
		<p class="dicho" role="status">
			<span>{texto}</span>
			{#if devolver}
				<button
					type="button"
					onclick={() => {
						devolver();
						calculadora.aviso = null;
					}}
				>
					Deshacer
				</button>
			{/if}
			<button type="button" class="discreto" onclick={() => (calculadora.aviso = null)}>
				Cerrar
			</button>
		</p>
	{/if}
{/if}

<style>
	.arriba {
		display: flex;
		flex-wrap: wrap;
		gap: 0.75rem 1.25rem;
		align-items: center;
		margin: -1rem 0 1rem;
	}
	h1 {
		font-size: 1.5rem;
	}
	.arriba .nota {
		margin: 0 0 0 auto;
		font-size: 0.9375rem;
	}
	.areas {
		display: flex;
		padding: 3px;
		background: var(--lado);
		border: 1px solid var(--linea);
		border-radius: 8px;
	}
	.areas button {
		min-height: 2.25rem;
		color: var(--gris);
		border-color: transparent;
		border-radius: 5px;
	}
	.areas button[aria-pressed='true'] {
		color: var(--acento);
		background: var(--pieza);
		border-color: var(--linea);
	}
	/* Lo que se hace con los dos va entre ellos. */
	.datos {
		display: grid;
		grid-template-columns: minmax(0, 1fr) 11.5rem minmax(0, 1fr);
		gap: 1rem;
		align-items: start;
	}
	.dato:first-child {
		grid-area: 1 / 1;
	}
	.dato:nth-child(2) {
		grid-area: 1 / 3;
	}
	.dos {
		grid-area: 1 / 2;
	}
	h2 {
		margin: 0;
	}
	.dato h2 {
		flex: 1;
		font: 600 1rem var(--mono);
		letter-spacing: 0;
		color: var(--texto);
	}
	.dato h2.palabra {
		font-family: var(--letra);
	}
	.contenido {
		padding: 1rem 1rem 0.75rem;
	}
	.cabecera label {
		display: flex;
		gap: 0.5rem;
		align-items: center;
	}
	label select {
		min-height: 1.75rem;
		padding: 0 0.35rem;
		font-size: 0.875rem;
	}
	.dos h2,
	.libre h2 {
		margin-bottom: 0.6rem;
		font: 500 0.8125rem/1.3 var(--letra);
		letter-spacing: 0;
		color: var(--gris);
	}
	.dos {
		padding-top: 0.75rem;
	}
	.cambiar {
		gap: 0.4rem;
		min-height: 2.25rem;
		margin-top: 0.5rem;
		padding: 0;
		font-size: 0.875rem;
		text-align: left;
	}
	.libre {
		margin-top: 1.25rem;
	}
	.resultados {
		margin-top: 2rem;
	}
	.resultados > :global(.pieza + .pieza) {
		margin-top: 1rem;
	}
	.titulo {
		display: flex;
		gap: 0.25rem;
		align-items: center;
		min-height: 2.75rem;
		margin-bottom: 0.5rem;
	}
	.titulo h2 {
		flex: 1;
	}
	.titulo > .discreto {
		font-size: 0.875rem;
	}
	.dicho {
		position: fixed;
		z-index: 1;
		bottom: 1rem;
		left: 50%;
		display: flex;
		gap: 0.5rem;
		align-items: center;
		width: max-content;
		max-width: calc(100% - 2rem);
		margin: 0;
		padding: 0.35rem 0.35rem 0.35rem 1rem;
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 8px;
		transform: translateX(-50%);
	}
	@media (width < 62rem) {
		.arriba .nota {
			flex-basis: 100%;
			margin-left: 0;
		}
		.datos {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
		.dato:nth-child(2) {
			grid-area: 1 / 2;
		}
		.dos {
			grid-area: 2 / 1 / auto / -1;
			padding-top: 0;
		}
	}
	@media (width < 44rem) {
		/* Que quepan todas: si no, unas debajo de otras. */
		.areas {
			flex-wrap: wrap;
		}
		.areas button {
			flex: 1;
			padding: 0 0.5rem;
			font-size: 0.9375rem;
		}
		.datos {
			grid-template-columns: minmax(0, 1fr);
		}
		.dato:nth-child(2) {
			grid-area: 3 / 1;
		}
	}
</style>
