<script lang="ts">
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import type { Component } from 'svelte';
	import type { Algoritmo, Bloque } from '#lib/fichas.ts';
	import Ejemplo from '#lib/consulta/Ejemplo.svelte';
	import { enlazar } from '#lib/consulta/enlaces.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import Cambiar from './Cambiar.svelte';
	import Codigo from './Codigo.svelte';
	import CodigoExplicado from './CodigoExplicado.svelte';
	import CodigoTocable from './CodigoTocable.svelte';
	import Destinos from './Destinos.svelte';
	import DosCodigos from './DosCodigos.svelte';
	import Ejecutor from './Ejecutor.svelte';
	import Limites from './Limites.svelte';
	import Medir from './Medir.svelte';
	import Prediccion from './Prediccion.svelte';
	import Problemas from './Problemas.svelte';
	import PythonNuevo from './PythonNuevo.svelte';
	import Ventaja from './Ventaja.svelte';
	import ArbolAMano from '#lib/figuras/ArbolAMano.svelte';
	import BarAMano from '#lib/figuras/BarAMano.svelte';
	import CafeAMano from '#lib/figuras/CafeAMano.svelte';
	import CercaAMano from '#lib/figuras/CercaAMano.svelte';
	import CuadroAMano from '#lib/figuras/CuadroAMano.svelte';
	import EscapaAMano from '#lib/figuras/EscapaAMano.svelte';
	import FotosAMano from '#lib/figuras/FotosAMano.svelte';
	import CuentasAMano from '#lib/figuras/CuentasAMano.svelte';
	import GallineroAMano from '#lib/figuras/GallineroAMano.svelte';
	import GrifoAMano from '#lib/figuras/GrifoAMano.svelte';
	import HuertoAMano from '#lib/figuras/HuertoAMano.svelte';
	import MonedaAMano from '#lib/figuras/MonedaAMano.svelte';
	import MonticuloAMano from '#lib/figuras/MonticuloAMano.svelte';
	import PecesAMano from '#lib/figuras/PecesAMano.svelte';
	import RectaAMano from '#lib/figuras/RectaAMano.svelte';
	import RectasAMano from '#lib/figuras/RectasAMano.svelte';
	import ReinasAMano from '#lib/figuras/ReinasAMano.svelte';
	import RumorAMano from '#lib/figuras/RumorAMano.svelte';
	import Suelo from '#lib/figuras/Suelo.svelte';
	import TecladoAMano from '#lib/figuras/TecladoAMano.svelte';
	import TorresAMano from '#lib/figuras/TorresAMano.svelte';
	import VueltasAMano from '#lib/figuras/VueltasAMano.svelte';

	interface Props {
		id: string;
		algoritmo: Algoritmo;
		bloques: Bloque[];
	}
	let { id, algoritmo, bloques }: Props = $props();

	const primera = $derived(bloques.findIndex(({ tipo }) => tipo === 'predecir'));
	/** Los dibujos de «A mano», por el nombre que les da la ficha. */
	const DIBUJOS: Record<string, Component> = {
		suelo: Suelo,
		torres: TorresAMano,
		arbol: ArbolAMano,
		monticulo: MonticuloAMano,
		reinas: ReinasAMano,
		rumor: RumorAMano,
		cuadro: CuadroAMano,
		huerto: HuertoAMano,
		bar: BarAMano,
		moneda: MonedaAMano,
		cafe: CafeAMano,
		fotos: FotosAMano,
		peces: PecesAMano,
		grifo: GrifoAMano,
		escapa: EscapaAMano,
		rectas: RectasAMano,
		cerca: CercaAMano,
		recta: RectaAMano,
		gallinero: GallineroAMano,
		teclado: TecladoAMano,
		vueltas: VueltasAMano,
		cuentas: CuentasAMano
	};
</script>

{#each bloques as bloque, i (i)}
	{#if bloque.tipo === 'texto'}
		<div class="lectura">{@html enlazar(bloque.html)}</div>
	{:else if bloque.tipo === 'dibujo'}
		{const Dibujo = $derived(DIBUJOS[bloque.nombre])}
		<div class="lectura pieza dibujo"><Dibujo /></div>
	{:else if bloque.tipo === 'respuesta'}
		<details class="lectura respuesta">
			<summary>Ver la respuesta</summary>
			{@html enlazar(bloque.html)}
		</details>
	{:else if bloque.tipo === 'predecir'}
		<div class="lectura">
			<!-- Con varias preguntas seguidas, el código se enseña una vez. -->
			{#if i === primera}<CodigoTocable {algoritmo} />{/if}
			<Prediccion {bloque} fuente={algoritmo.fuente} />
		</div>
	{:else if bloque.tipo === 'ejecutar'}
		<Ejecutor {algoritmo} />
	{:else if bloque.tipo === 'lineas'}
		<CodigoExplicado {algoritmo} />
	{:else if bloque.tipo === 'variante'}
		<DosCodigos variante={bloque.variante} />
	{:else if bloque.tipo === 'medir'}
		<Medir variante={bloque.variante} predecir={bloque.predecir} />
	{:else if bloque.tipo === 'muestra'}
		<div class="lectura"><Ejemplo ejemplo={bloque.muestra} /></div>
	{:else if bloque.tipo === 'ventaja'}
		<div class="lectura"><Ventaja ventaja={bloque.ventaja} /></div>
	{:else if bloque.tipo === 'destinos'}
		<div class="lectura"><Destinos {...bloque} /></div>
	{:else if bloque.tipo === 'python-nuevo'}
		<div class="lectura"><PythonNuevo terminos={bloque.terminos} /></div>
	{:else if bloque.tipo === 'cambiar'}
		<div class="lectura"><Cambiar {id} {algoritmo} {bloque} /></div>
	{:else if bloque.tipo === 'laboratorio'}
		<div class="lectura">
			<Codigo lineas={bloque.lineas}>
				<button type="button" onclick={() => llevarAlLaboratorio(bloque.codigo)}>
					<FlaskConical />Abrir en el laboratorio
				</button>
			</Codigo>
		</div>
	{:else if bloque.tipo === 'limite'}
		<div class="lectura"><Limites {algoritmo} casos={bloque.casos} /></div>
	{:else if bloque.tipo === 'problemas'}
		<div class="lectura">
			<Problemas {id} problemas={bloque.problemas} romper={bloque.romper} />
		</div>
	{/if}
{/each}

<style>
	.dibujo {
		margin-top: 1.5rem;
		padding: 1.25rem;
	}
	.respuesta {
		margin-top: -0.25rem;
	}
	.respuesta summary {
		color: var(--gris);
	}
	.respuesta > :global(:last-child) {
		margin-bottom: 0;
	}
	.lectura > :global(h2) {
		margin: 3.5rem 0 0.75rem;
		font-size: 1.5rem;
	}
</style>
