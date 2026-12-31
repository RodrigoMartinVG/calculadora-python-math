<script module lang="ts">
	export interface Renglon {
		/** Cuál es. Va con ella cuando cambia de sitio. */
		id: number;
		numeros: string[];
		/** quita: la que se resta. cambia: a la que se le resta. */
		estado?: 'quita' | 'cambia' | 'muerta' | 'mal' | undefined;
		/** Lo que se dice a su derecha: «− 1/2 × fila 0». */
		nota?: string | undefined;
		/** Si esa nota es lo que está pasando ahora. */
		viva?: boolean | undefined;
	}
	type Marca = 'ahora' | 'pivote' | 'escalon' | undefined;

	/** «− 1/2 × fila 0», y sumando si quita un negativo. */
	export function quitar(factor: string | undefined, fila: number | string) {
		if (factor === undefined) return `− ? × fila ${fila}`;
		if (factor === '0') return 'se queda igual';
		const signo = factor.startsWith('-') ? '+' : '−';
		const veces = factor.replace('-', '');
		return veces === '1' ? `${signo} fila ${fila}` : `${signo} ${veces} × fila ${fila}`;
	}
</script>

<script lang="ts">
	import { flip } from 'svelte/animate';

	/** Una tabla de números: qué fila cambia, cuál se le quita y cuántas veces. */
	interface Props {
		filas: Renglon[];
		/** Si se guarda sitio para lo que se dice a la derecha, para que nada se mueva. */
		aparte?: boolean | undefined;
		/** Cuántas columnas van delante de la raya. */
		raya?: number | undefined;
		marca?: ((fila: number, columna: number) => Marca) | undefined;
		/** La columna en la que está, y las que se han quedado sin fila. */
		columna?: number | null | undefined;
		libres?: number[] | undefined;
		alPulsar?: ((id: number, columna: number) => void) | undefined;
		/** La pregunta se contesta tocando una fila. */
		alElegir?: ((fila: number) => void) | undefined;
		dicha?: string | undefined;
	}
	let {
		filas,
		aparte = false,
		raya,
		marca,
		columna = null,
		libres = [],
		alPulsar,
		alElegir,
		dicha
	}: Props = $props();

	const ancho = $derived(filas[0]?.numeros.length ?? 0);
	const resumen = $derived(
		filas.map(
			({ numeros, nota }, f) => `fila ${f}: ${numeros.join(', ')}${nota ? `, ${nota}` : ''}`
		)
	);
</script>

<div
	class={['tablero', { aparte }]}
	style:--n={ancho}
	role={alElegir || alPulsar ? 'group' : 'img'}
	aria-label="Tabla. {resumen.join('; ')}"
>
	{#if libres.length || columna !== null}
		<div class="cabeza" aria-hidden="true">
			<span></span>
			{#each { length: ancho }, c (c)}
				<span class={{ aqui: c === columna }}>{libres.includes(c) ? 'libre' : c}</span>
			{/each}
		</div>
	{/if}
	{#each filas as { id, numeros, estado, nota, viva }, f (id)}
		<div class={['renglon', estado]} animate:flip={{ duration: 400 }}>
			<span class="cual" aria-hidden="true">{f}</span>
			{#snippet contenido()}
				{#each numeros as numero, c (c)}
					{const clases = $derived(['casilla', marca?.(f, c), { raya: c === raya }])}
					{#if alPulsar && !alElegir}
						<button
							type="button"
							class={clases}
							aria-label="Fila {f}, columna {c}: {numero}. Subirlo"
							onclick={() => alPulsar(id, c)}
						>
							{numero}
						</button>
					{:else}
						<span class={clases}>{numero}</span>
					{/if}
				{/each}
			{/snippet}
			{#if alElegir}
				<button
					type="button"
					class={['elige', { dicha: dicha === `${f}` }]}
					aria-label="Fila {f}: {numeros.join(', ')}"
					onclick={() => alElegir(f)}
				>
					{@render contenido()}
				</button>
			{:else}
				{@render contenido()}
			{/if}
			<span class={['dicho', { viva }]}>{nota ?? ''}</span>
		</div>
	{/each}
</div>

<style>
	.tablero {
		display: grid;
		--ancho: 0;
		grid-template-columns:
			max-content repeat(var(--n), minmax(2.125rem, max-content))
			minmax(var(--ancho), max-content);
		row-gap: 0.25rem;
		align-items: center;
		width: max-content;
		max-width: 100%;
		font: 500 0.8125rem / 1.75rem var(--mono);
		text-align: center;
	}
	.aparte {
		--ancho: 7.25rem;
	}
	.renglon,
	.cabeza {
		display: grid;
		grid-template-columns: subgrid;
		grid-column: 1 / -1;
	}
	.cabeza,
	.cual {
		font-size: 0.6875rem;
		color: var(--gris);
	}
	.cabeza {
		line-height: 1;
	}
	.cual {
		padding-right: 0.5rem;
	}
	.aqui {
		color: var(--acento);
	}
	.casilla {
		min-height: 0;
		padding: 0 0.375rem;
		font: inherit;
		color: inherit;
		background: none;
		border: 1px solid transparent;
		border-radius: 0;
		transition:
			color 0.3s,
			background 0.3s,
			border-color 0.3s;
	}
	button.casilla:hover {
		background: var(--sutil);
	}
	.raya {
		border-left-color: var(--tenue);
	}
	.quita .casilla {
		border-block-color: var(--acento);
	}
	.cambia .casilla {
		background: var(--tinte);
	}
	.muerta .casilla,
	.muerta .dicho {
		color: var(--gris);
		text-decoration: line-through;
	}
	.mal .casilla {
		color: var(--mal);
	}
	.escalon {
		background: var(--sutil);
	}
	.pivote {
		color: var(--acento);
		background: var(--sutil);
	}
	.casilla.ahora {
		color: var(--acento);
		border-color: var(--acento);
		border-radius: 4px;
	}
	.dicho:not(:empty) {
		padding-left: 0.75rem;
	}
	.dicho {
		font-size: 0.75rem;
		text-align: left;
		white-space: nowrap;
		color: var(--gris);
	}
	.viva {
		color: var(--acento);
	}
	.elige {
		display: grid;
		grid-template-columns: subgrid;
		grid-column: 2 / span var(--n);
		min-height: 0;
		padding: 0;
		font: inherit;
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	.dicha {
		border-style: dashed;
		border-color: var(--texto);
	}
</style>
