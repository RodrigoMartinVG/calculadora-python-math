<script lang="ts">
	import Flag from '@lucide/svelte/icons/flag';
	import X from '@lucide/svelte/icons/x';
	import type { Vigilada } from '#lib/laboratorio.svelte.ts';
	import { resumir } from '#lib/figuras/numeros.ts';

	/** Expresiones de quien mira, con lo que valen en cada paso. */
	interface Props {
		vigiladas: Vigilada[];
		/** Lo que vale cada una ahora, o null si le falta algún nombre. Vacío mientras se calcula. */
		valores: (string | null)[];
		/** Por qué no se pudo añadir la última. */
		fallo: string;
		alCambiar: (vigiladas: Vigilada[]) => void;
	}
	let { vigiladas, valores, fallo, alCambiar }: Props = $props();

	const id = $props.id();
	let escrita = $state('');

	function anadir(evento: SubmitEvent) {
		evento.preventDefault();
		const texto = escrita.trim();
		if (texto && !vigiladas.some((una) => una.texto === texto))
			alCambiar([...vigiladas, { texto, marca: false }]);
		escrita = '';
	}
</script>

{#each vigiladas as una, i (una.texto)}
	{const valor = $derived(valores[i])}
	<div class="vigilada">
		<button
			type="button"
			class={['icono', { marca: una.marca }]}
			aria-label="Pararse por {una.texto}"
			aria-pressed={una.marca}
			title="Pararse cuando pase a cumplirse o, si no es una condición, cuando cambie"
			onclick={() =>
				alCambiar(vigiladas.map((v) => (v === una ? { ...una, marca: !una.marca } : v)))}
		>
			<Flag class={una.marca ? 'lleno' : ''} />
		</button>
		<code class="texto">{una.texto}</code>
		{#if valor === undefined}<span>…</span>{:else if valor === null}<span>
				sin valor aquí
			</span>{:else}<code class="valor">
				{resumir(valor, 60)}
			</code>{/if}
		<button
			type="button"
			class="icono"
			aria-label="Dejar de vigilar {una.texto}"
			title="Dejar de vigilar"
			onclick={() => alCambiar(vigiladas.filter((v) => v !== una))}
		>
			<X />
		</button>
	</div>
{/each}
<form onsubmit={anadir}>
	<label class="oculto" for={id}>Expresión que se quiere vigilar</label>
	<input
		{id}
		bind:value={escrita}
		placeholder="len(xs) > 3"
		autocomplete="off"
		autocapitalize="off"
		spellcheck="false"
	/>
	<button disabled={!escrita.trim()}>Vigilar</button>
</form>
{#if fallo}<p class="aviso" role="status">{fallo}</p>{/if}

<style>
	.vigilada {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		min-height: 2.1rem;
		padding: 0 0.4rem 0 0.25rem;
		border-bottom: 1px solid var(--linea);
	}
	.icono {
		width: 1.75rem;
		min-height: 1.75rem;
	}
	.icono :global(.lucide-icon) {
		width: 0.875rem;
		height: 0.875rem;
	}
	.marca {
		color: var(--ojo);
	}
	.texto {
		min-width: 0;
		color: var(--gris);
		overflow-wrap: anywhere;
	}
	.valor {
		min-width: 0;
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	span {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.vigilada > :last-child {
		margin-left: auto;
	}
	form {
		display: flex;
		gap: 0.5rem;
		padding: 0.5rem 0.75rem;
	}
	form input {
		flex: 1;
		min-height: 2.125rem;
		font-size: 0.875rem;
		border-color: var(--linea);
	}
	form button {
		min-height: 2.125rem;
		padding: 0 0.75rem;
		font-size: 0.875rem;
	}
	p {
		margin: 0;
		padding: 0 0.75rem 0.6rem;
		font-size: 0.875rem;
	}
	@media (pointer: coarse) {
		.icono,
		form input,
		form button {
			min-width: 2.75rem;
			min-height: 2.75rem;
		}
	}
</style>
