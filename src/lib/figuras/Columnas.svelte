<script lang="ts" module>
	export interface Hueco {
		texto?: string | undefined;
		/** Sin estado, todavía no se ha llegado a él. */
		estado?: 'hecho' | 'usado' | 'ahora' | 'resultado' | 'tachado' | undefined;
		/** Su posición en la lista, en la esquina. */
		posicion?: number;
		/** Si está, se puede pulsar. */
		alPulsar?: (() => void) | undefined;
		/** Cómo lo lee un lector de pantalla cuando se puede pulsar. */
		nombre?: string;
		dicho?: boolean;
	}
	export interface Fila {
		id: string;
		nombre: string;
		/** Uno por columna. Donde no hay nada, `null`. */
		huecos: (Hueco | null)[];
		/** Una raya encima, como al echar una cuenta en papel. */
		raya?: boolean;
	}

	const ALTAS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
	/** La potencia de una columna: x², x, y al final la que no lleva x. */
	export const potencia = (exp: number) =>
		exp === 0
			? 'sin x'
			: exp === 1
				? 'x'
				: `x${[...`${exp}`].map((cifra) => ALTAS[Number(cifra)]).join('')}`;

	/** Una lista de coeficientes como en un libro: x² + 5x − 6. */
	export function comoEnUnLibro(coeficientes: string[]) {
		const trozos = coeficientes.flatMap((c, i) => {
			const exp = coeficientes.length - 1 - i;
			if (Number(c) === 0) return [];
			const letra = exp ? potencia(exp) : '';
			const n = c.replace(/^-/, '');
			return [{ menos: c.startsWith('-'), texto: letra && Number(n) === 1 ? letra : n + letra }];
		});
		return (
			trozos
				.map(({ menos, texto }, i) => (i ? (menos ? ' − ' : ' + ') : menos ? '−' : '') + texto)
				.join('') || '0'
		);
	}
</script>

<script lang="ts">
	/** Una cuenta con polinomios puesta en columnas, una por potencia, como se hace en papel. */
	interface Props {
		/** La potencia más alta, que es la de la primera columna. */
		grado: number;
		filas: Fila[];
	}
	let { grado, filas }: Props = $props();
	const columnas = $derived(grado + 1);
</script>

<div class="cuenta" style:--n={columnas}>
	<span></span>
	{#each { length: columnas }, c (c)}<span class="potencia">{potencia(grado - c)}</span>{/each}
	{#each filas as { id, nombre, huecos, raya } (id)}
		{#if raya}<hr />{/if}
		<code>{nombre}</code>
		{#each huecos as hueco, c (c)}
			{#if !hueco}
				<span></span>
			{:else}
				<button
					type="button"
					class={[hueco.estado, { dicho: hueco.dicho, largo: (hueco.texto?.length ?? 0) > 4 }]}
					disabled={!hueco.alPulsar}
					aria-label={hueco.nombre}
					aria-hidden={!hueco.nombre && hueco.texto === undefined}
					onclick={hueco.alPulsar}
				>
					{#if hueco.posicion !== undefined}<small>{hueco.posicion}</small>{/if}
					{hueco.texto ?? ''}
				</button>
			{/if}
		{/each}
	{/each}
</div>

<style>
	.cuenta {
		display: grid;
		grid-template-columns: minmax(2.25rem, auto) repeat(var(--n), minmax(0, 2.75rem));
		gap: 0.25rem;
		justify-content: center;
		align-items: center;
	}
	.potencia {
		font: 500 0.75rem var(--mono);
		color: var(--gris);
		text-align: center;
		white-space: nowrap;
	}
	code {
		padding-right: 0.25rem;
		font-size: 0.75rem;
		color: var(--gris);
		white-space: nowrap;
	}
	hr {
		grid-column: 1 / -1;
		width: 100%;
		margin: 0.125rem 0;
		border: 0;
		border-top: 1px solid var(--gris);
	}
	button {
		position: relative;
		min-width: 0;
		height: 2.25rem;
		padding: 0.375rem 0 0;
		font: 500 0.875rem var(--mono);
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--linea);
		border-radius: 4px;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	.largo {
		font-size: 0.75rem;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}
	button:not(:has(small)) {
		padding-top: 0;
	}
	button:disabled {
		opacity: 1;
		cursor: default;
	}
	button:enabled:hover {
		border-color: var(--acento);
	}
	small {
		position: absolute;
		top: 1px;
		left: 3px;
		font-size: 0.625rem;
		line-height: 1.2;
		color: var(--gris);
	}
	.hecho {
		border-color: var(--tenue);
	}
	.usado {
		border-color: var(--acento);
	}
	.ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.resultado {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.resultado small {
		color: inherit;
	}
	.tachado {
		color: var(--gris);
		text-decoration: line-through;
		border-color: var(--linea);
	}
	.dicho {
		border-color: var(--mal, var(--gris));
		border-style: dashed;
	}
	@media (prefers-reduced-motion: reduce) {
		button {
			transition: none;
		}
	}
</style>
