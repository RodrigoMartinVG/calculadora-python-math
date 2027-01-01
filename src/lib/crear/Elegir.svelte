<script lang="ts" generics="T extends string">
	/** Una fila de botones de los que se elige uno. */
	interface Props {
		titulo?: string;
		opciones: { id: T; texto: string; hacer?: () => void }[];
		/** El elegido, si hay alguno. */
		valor: T | null;
	}
	let { titulo, opciones, valor = $bindable() }: Props = $props();
</script>

<div class="atajos" role="group" aria-label={titulo}>
	{#if titulo}<span>{titulo}</span>{/if}
	{#each opciones as { id, texto, hacer } (id)}
		<button
			type="button"
			aria-pressed={valor === id}
			onclick={() => {
				if (hacer) hacer();
				else valor = id;
			}}
		>
			{texto}
		</button>
	{/each}
</div>
