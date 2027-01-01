<script lang="ts">
	import ChevronRight from '@lucide/svelte/icons/chevron-right';
	import { resumir } from '#lib/figuras/numeros.ts';
	import type { contarJuntas, Dicho, Marcas } from '#lib/pasos.ts';
	import Casillas from './Casillas.svelte';

	/** Una variable en un momento. Al abrirla se ven su tipo y todos los valores que tuvo. */
	interface Props {
		nombre: string;
		valor: Dicho;
		/** Lo que valía antes de la línea que se acaba de hacer. */
		antes: Dicho | undefined;
		/** Si es nueva, o tiene otro valor. */
		cambio: boolean;
		marcas: Marcas | null;
		/** Con quién comparte su lista o su objeto. */
		juntas: ReturnType<typeof contarJuntas> | null;
		/** Los valores que tuvo, y en qué paso recibió cada uno. */
		historia: () => { paso: number; texto: string }[];
		actual: number;
		alIr: (paso: number) => void;
	}
	let { nombre, valor, antes, cambio, marcas, juntas, historia, actual, alIr }: Props = $props();

	const id = $props.id();
	let abierta = $state(false);
	const dibujada = $derived(!!(valor.casillas ?? valor.filas));
	/** Si el valor de antes cabe al lado. Si no, ya lo dice la frase de arriba. */
	const cortos = $derived(!dibujada && `${antes?.texto}${valor.texto}`.length < 22);
	const todos = $derived(abierta ? historia() : []);
	const cual = $derived(todos.findLastIndex(({ paso }) => paso <= actual));
	/** De una historia muy larga, lo que está cerca. */
	const desde = $derived(Math.max(0, cual - 40));
	const cerca = $derived(todos.slice(desde, desde + 80));
</script>

<div class={['variable', { cambio }]}>
	<button
		type="button"
		class="fila"
		aria-expanded={abierta}
		aria-controls={id}
		title={abierta ? 'Cerrar' : 'Ver todos los valores que tuvo'}
		onclick={() => (abierta = !abierta)}
	>
		<ChevronRight />
		<code class="nombre">{nombre}</code>
		{#if !dibujada || valor.tipo === 'str'}<code class="valor">
				{resumir(valor.texto, 80)}
			</code>{/if}
		{#if cambio && antes && cortos}
			<span class="era">antes <code>{antes.texto}</code></span>
		{/if}
	</button>
	{#if dibujada}
		<div class="dibujo"><Casillas {nombre} {valor} {antes} {marcas} /></div>
	{/if}
	{#if juntas}
		<p>
			{juntas.que} que {#each juntas.nombres as otro, i (otro)}{i ? ' y ' : ''}<code>
					{otro}
				</code>{/each}{#if juntas.fuera}{juntas.nombres.length ? ' y ' : ''}<code>
					{juntas.fuera.nombre}
				</code>, {juntas.fuera.quien}{/if}: si cambia aquí, cambia allí.
		</p>
	{/if}
	<div {id} class="dentro" hidden={!abierta}>
		{#if abierta}
			{#if dibujada || valor.texto.length > 80}<pre>{valor.texto}</pre>{/if}
			<p>
				Es de tipo <code>{valor.tipo}</code>.
				{todos.length > 1 ? `Ha tenido ${todos.length} valores:` : 'No cambia en toda la llamada.'}
			</p>
			{#if todos.length > 1}
				<ol>
					{#if desde}<li>…</li>{/if}
					{#each cerca as { paso, texto }, i (paso)}
						<li>
							<button
								type="button"
								aria-current={desde + i === cual ? 'step' : undefined}
								title="Ir al paso {paso + 1}"
								onclick={() => alIr(paso)}
							>
								{resumir(texto, 30)}
							</button>
						</li>
					{/each}
					{#if desde + 80 < todos.length}<li>…</li>{/if}
				</ol>
			{/if}
		{/if}
	</div>
</div>

<style>
	.variable {
		border-left: 2px solid transparent;
		transition: background 0.2s;
	}
	.variable + :global(.variable) {
		border-top: 1px solid var(--linea);
	}
	.cambio {
		background: var(--tinte);
		border-left-color: var(--acento);
	}
	.fila {
		flex-wrap: nowrap;
		gap: 0.4rem;
		justify-content: flex-start;
		width: 100%;
		min-height: 2.1rem;
		padding: 0.2rem 0.75rem 0.2rem 0.5rem;
		font-weight: 400;
		text-align: left;
		border: 0;
		border-radius: 0;
	}
	.fila:hover {
		background: var(--sutil);
	}
	.fila:focus-visible {
		outline-offset: -2px;
	}
	.fila :global(.lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
		color: var(--tenue);
		transition: rotate 0.15s;
	}
	.fila[aria-expanded='true'] :global(.lucide-icon) {
		rotate: 90deg;
	}
	.nombre {
		flex: none;
		min-width: 5.5rem;
		max-width: 45%;
		overflow: hidden;
		color: var(--gris);
		text-overflow: ellipsis;
	}
	.valor {
		min-width: 0;
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.era {
		flex: none;
		margin-left: auto;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.dibujo,
	p,
	.dentro {
		padding: 0 0.75rem 0 1.75rem;
	}
	.dibujo {
		padding-bottom: 0.6rem;
	}
	.dentro {
		padding-left: 0;
	}
	p,
	pre {
		margin: 0;
		padding-bottom: 0.5rem;
		font-size: 0.8125rem;
		line-height: 1.5;
		color: var(--gris);
	}
	pre {
		max-height: 8rem;
		padding-left: 1.75rem;
		overflow: auto;
		font-family: var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		max-height: 9rem;
		margin: 0;
		padding: 0 0.75rem 0.75rem 1.75rem;
		overflow: auto;
		list-style: none;
	}
	li {
		color: var(--gris);
	}
	li button {
		min-height: 1.75rem;
		padding: 0 0.5rem;
		font: 0.8125rem var(--mono);
		border-radius: 4px;
	}
	li button[aria-current] {
		background: var(--tinte);
		border-color: var(--acento);
	}
	@media (pointer: coarse) {
		.fila,
		li button {
			min-height: 2.75rem;
		}
	}
</style>
