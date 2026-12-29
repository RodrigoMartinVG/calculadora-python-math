<script lang="ts">
	/** Una cuadrícula para escribir una matriz. Lo que da es código: A = [[2, 1], [1, 3]]. */
	interface Props {
		/** Los nombres que ya se usan en el cuaderno, para no proponer uno que los pise. */
		usados: string[];
		alCrear: (codigo: string) => void;
		alCerrar: () => void;
	}
	let { usados, alCrear, alCerrar }: Props = $props();

	const TOPE = 8;
	// svelte-ignore state_referenced_locally
	let nombre = $state([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].find((n) => !usados.includes(n)) ?? 'A');
	let filas = $state(2);
	let columnas = $state(2);
	let valores = $state(Array.from({ length: TOPE }, () => Array<string>(TOPE).fill('')));

	const NUMERO = /^-?\d+(\.\d+)?(\/\d+)?$/;
	const usadas = $derived(
		valores.slice(0, filas).map((fila) => fila.slice(0, columnas).map((v) => v.trim()))
	);
	const mal = $derived(usadas.flat().find((valor) => valor && !NUMERO.test(valor)));
	const nombreBien = $derived(/^[\p{L}_][\p{L}\d_]*$/u.test(nombre));
	const codigo = $derived(
		`${nombre} = [${usadas.map((fila) => `[${fila.map((v) => v || '0').join(', ')}]`).join(', ')}]`
	);

	/** Intro pasa a la casilla siguiente, y en la última añade la matriz. */
	function pasar(evento: KeyboardEvent & { currentTarget: HTMLElement }) {
		if (evento.key !== 'Enter') return;
		const casillas = [...evento.currentTarget.querySelectorAll('input')];
		const siguiente = casillas[casillas.indexOf(evento.target as HTMLInputElement) + 1];
		if (!siguiente) return;
		evento.preventDefault();
		siguiente.focus();
	}
</script>

<form
	onsubmit={(evento) => {
		evento.preventDefault();
		if (!mal && nombreBien) alCrear(codigo);
	}}
>
	<div class="fila">
		<label>
			Nombre <input bind:value={nombre} size="4" autocomplete="off" spellcheck="false" />
		</label>
		<label>Filas <input type="number" min="1" max={TOPE} bind:value={filas} /></label>
		<label>Columnas <input type="number" min="1" max={TOPE} bind:value={columnas} /></label>
	</div>
	<div class="rueda">
		<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
		<table onkeydown={pasar}>
			<tbody>
				{#each usadas as fila, i (i)}
					<tr>
						{#each fila, j}
							<td>
								<input
									bind:value={valores[i]![j]}
									aria-label="Fila {i}, columna {j}"
									placeholder="0"
									inputmode="text"
									autocomplete="off"
								/>
							</td>
						{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	{#if mal}
		<p class="aviso" role="alert">
			«{mal}» no es un número. Se escribe como 3, −2 con guion, 0.5 o 1/3.
		</p>
	{:else if !nombreBien}
		<p class="aviso" role="alert">
			El nombre lleva letras y números, sin espacios, y empieza por una letra.
		</p>
	{:else}
		<p><code>{codigo}</code></p>
	{/if}
	<div class="fila">
		<button class="principal" disabled={!!mal || !nombreBien}>Añadir al cuaderno</button>
		<button type="button" class="discreto" onclick={alCerrar}>Cerrar</button>
	</div>
</form>

<style>
	form {
		margin: 0 0 1.5rem;
		padding: 1.25rem;
		border: 1px solid var(--linea);
		border-radius: 8px;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		margin-right: 0.75rem;
	}
	label input {
		width: 4.5rem;
	}
	td {
		padding: 0 4px 4px 0;
		border: 0;
	}
	td input {
		width: 4.25rem;
		padding: 0 0.5rem;
		text-align: right;
	}
	td input::placeholder {
		color: var(--gris);
	}
	p {
		margin: 0 0 1rem;
		overflow-wrap: anywhere;
	}
</style>
