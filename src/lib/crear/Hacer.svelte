<script lang="ts">
	import CornerDownRight from '@lucide/svelte/icons/corner-down-right';
	import {
		crear,
		dondeSeDefine,
		editar,
		loEscrito,
		mesa,
		poner,
		seguirFuncion,
		trasLoQueUsa
	} from '#lib/laboratorio.svelte.ts';
	import { enCurso, type Nombre } from '#lib/python/cuaderno.svelte.ts';
	import { acciones, deUnaVariable, type Accion } from './hacer.ts';

	/** Lo que se puede hacer con un nombre de la memoria. */
	let { uno }: { uno: Nombre } = $props();

	const cuaderno = $derived(enCurso());
	/** El código en una línea, sin lo que importa, lo que explica ni el nombre que lo enseña. */
	const corto = ({ codigo, da }: Accion) =>
		codigo
			.split('\n')
			.filter((linea) => linea && linea !== da && !/^(from|import|#)/.test(linea))
			.map((linea) => linea.trim())
			.join(' ');
	const escrito = $derived(dondeSeDefine(uno.nombre));
	/** Si se llegó buscando algo, va lo primero. */
	const esPedida = ({ texto }: { texto: string }) => !!mesa.pedida && texto.startsWith(mesa.pedida);
	const todas = $derived(
		acciones(uno, { memoria: cuaderno.definido.nombres, ...loEscrito(uno.nombre) }).toSorted(
			(a, b) => Number(esPedida(b)) - Number(esPedida(a))
		)
	);
	/** Las señaladas van las primeras de todas. */
	const pedidas = $derived(todas.filter(esPedida).length);
	/** Lo último que se pulsó, para seguir con lo que dio. */
	let hecha = $state.raw<Accion | null>(null);
	const resultado = $derived(
		cuaderno.definido.nombres.some(({ nombre }) => nombre === hecha?.da) ? hecha!.da! : null
	);
	function pulsar(una: Accion) {
		hecha = una;
		poner(una.codigo, trasLoQueUsa(una.codigo));
	}
	const seDibuja = $derived(deUnaVariable(uno) || (uno.forma === 'lista' && uno.texto !== '[]'));
</script>

{#snippet accion(una: Accion, pedida = false)}
	<li>
		<button type="button" class={{ pedida }} title={una.codigo} onclick={() => pulsar(una)}>
			{una.texto}
			<code>{corto(una)}</code>
		</button>
		{#if resultado && hecha?.texto === una.texto}
			<button type="button" class="seguir" onclick={() => (mesa.mirado = resultado)}>
				<CornerDownRight />Seguir con <b>{resultado}</b>
			</button>
		{/if}
	</li>
{/snippet}

{#if todas.length || escrito || uno.propia}
	<h2>Qué hacer con {uno.nombre}</h2>
	<p class="oculto" role="status">{resultado ? `Hecho: ${resultado} está en la memoria.` : ''}</p>
	<ul>
		{#each todas.slice(0, pedidas) as una (una.texto)}{@render accion(una, true)}{/each}
		{#if uno.propia}
			<li>
				<button type="button" onclick={() => seguirFuncion(uno.nombre)}>Ver paso a paso</button>
			</li>
		{/if}
		{#if escrito}
			<li>
				<button type="button" onclick={() => editar(escrito.bloque, escrito.hallado)}>
					Editar en su formulario
				</button>
			</li>
		{/if}
		{#if seDibuja}
			<li>
				<button
					type="button"
					onclick={() => crear('grafica', trasLoQueUsa(uno.nombre), uno.nombre)}
				>
					Dibujar
				</button>
			</li>
		{/if}
		{#each todas.slice(pedidas) as una (una.texto)}{@render accion(una)}{/each}
	</ul>
{/if}

<style>
	h2 {
		margin: 1.25rem 0 0.25rem;
		font-size: 0.875rem;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	button {
		display: block;
		width: calc(100% + 1rem);
		min-height: 2.25rem;
		margin: 0 -0.5rem;
		padding: 0.35rem 0.5rem;
		font-size: 0.875rem;
		font-weight: 400;
		line-height: 1.5;
		text-align: left;
		border: 0;
		border-radius: 6px;
	}
	.pedida {
		background: var(--tinte);
	}
	button:hover {
		background: var(--sutil);
	}
	.seguir {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		justify-content: flex-start;
		color: var(--acento);
	}
	.seguir b {
		font: 600 0.875rem var(--mono);
	}
	code {
		display: block;
		overflow: hidden;
		font-size: 0.8125rem;
		color: var(--gris);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
