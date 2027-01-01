<script lang="ts">
	/** Los números en el orden en que llegan. Al tocar uno, pasa a llegar el primero. */
	interface Props {
		numeros: string[];
		/** Cuántos han llegado ya. El último es el de ahora, si sigue entrando. */
		van: number;
		entrando: boolean;
		alCambiar?: ((numeros: string[]) => void) | undefined;
	}
	let { numeros, van, entrando, alCambiar }: Props = $props();

	const enOrden = (al: 1 | -1) => numeros.toSorted((a, b) => al * (Number(a) - Number(b)));
</script>

<div class="llegadas">
	<span class="rotulo">Llegan</span>
	{#each numeros as numero, i (i)}
		{const estado = $derived({ ahora: entrando && i === van - 1, pasado: i < van })}
		{#if alCambiar}
			<button
				type="button"
				class={['numero-suelto', estado]}
				aria-label="Que el {numero} llegue el primero"
				disabled={i === 0}
				onclick={() => alCambiar([numero, ...numeros.slice(0, i), ...numeros.slice(i + 1)])}
			>
				{numero}
			</button>
		{:else}
			<span class={['numero-suelto', estado]}>{numero}</span>
		{/if}
	{/each}
</div>
{#if alCambiar}
	<div class="ordenes">
		<button type="button" onclick={() => alCambiar(enOrden(1))}>En orden</button>
		<button type="button" onclick={() => alCambiar(enOrden(-1))}>Al revés</button>
		<span>o toca uno para que llegue el primero</span>
	</div>
{/if}

<style>
	.llegadas,
	.ordenes {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.25rem 0.375rem;
	}
	.rotulo,
	.ordenes {
		font-size: 0.75rem;
		color: var(--gris);
	}
	.ordenes {
		margin-top: 0.5rem;
	}
	.numero-suelto {
		display: grid;
		place-items: center;
		min-width: 1.875rem;
		height: 1.75rem;
		min-height: 0;
		padding: 0 0.375rem;
		font: 500 0.8125rem var(--mono);
		color: var(--gris);
		background: none;
		border: 1px dashed var(--tenue);
		border-radius: 4px;
		opacity: 1;
	}
	.pasado {
		color: var(--texto);
		border-style: solid;
	}
	.ahora {
		color: var(--texto);
		background: var(--tinte);
		border-color: var(--acento);
	}
	button.numero-suelto:not(:disabled):hover {
		border-color: var(--acento);
	}
	.ordenes button {
		min-height: 1.75rem;
		padding: 0 0.625rem;
		font-size: 0.75rem;
	}
</style>
