<script lang="ts">
	import { corregir } from './python.ts';

	/** Una fórmula en Python. Si se escribe como en la pizarra, dice cómo se pone. */
	interface Props {
		valor: string;
		etiqueta: string;
		/** Lo que va delante, como `f(x) =`. */
		antes?: string;
		/** Lo que se escribe con un botón: lo que se lee y lo que pone. */
		teclas?: [texto: string, escribe: string, nombre: string][];
		/** El cursor empieza aquí. */
		primero?: boolean;
	}
	let { valor = $bindable(), etiqueta, antes, teclas = [], primero = false }: Props = $props();

	let caja: HTMLInputElement;
	const arreglo = $derived(corregir(valor));

	/** Donde está el cursor. Si hay algo elegido, queda dentro: `x` pasa a `sqrt(x)`. */
	function poner(escribe: string) {
		const [desde, hasta] = [caja.selectionStart ?? valor.length, caja.selectionEnd ?? valor.length];
		const elegido = valor.slice(desde, hasta);
		const abre = escribe.indexOf('()') + 1;
		const nuevo = abre ? escribe.slice(0, abre) + elegido + escribe.slice(abre) : elegido + escribe;
		caja.setRangeText(nuevo, desde, hasta, 'end');
		if (abre && !elegido) caja.setSelectionRange(desde + abre, desde + abre);
		valor = caja.value;
		caja.focus();
	}
</script>

<div class="formula">
	<label>
		{#if antes}<code>{antes}</code><span class="oculto">{etiqueta}</span>{:else}{etiqueta}{/if}
		<input
			bind:this={caja}
			bind:value={valor}
			data-primero={primero || undefined}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
		/>
	</label>
	{#if teclas.length}
		<div class="atajos">
			{#each teclas as [texto, escribe, nombre] (texto)}
				<button type="button" aria-label={nombre} title={nombre} onclick={() => poner(escribe)}>
					{texto}
				</button>
			{/each}
		</div>
	{/if}
	{#if arreglo}
		<p class="nota" role="status">
			{arreglo.motivo}
			<button type="button" class="cambiar" onclick={() => (valor = arreglo.formula)}>
				Cambiar por <code>{arreglo.formula}</code>
			</button>
		</p>
	{/if}
</div>

<style>
	.formula {
		flex: 1;
		min-width: min(100%, 14rem);
	}
	label {
		display: flex;
		width: 100%;
	}
	input {
		flex: 1;
		width: 6rem;
		min-width: 0;
		font-family: var(--mono);
	}
	label code {
		white-space: nowrap;
	}
	.atajos button {
		min-width: 2.5rem;
		font-family: var(--mono);
	}
	p {
		margin: 0.4rem 0;
		font-size: 0.9375rem;
	}
	.cambiar {
		min-height: 2rem;
		margin-left: 0.35rem;
		padding: 0 0.6rem;
		font-size: 0.875rem;
		font-weight: 400;
	}
</style>
