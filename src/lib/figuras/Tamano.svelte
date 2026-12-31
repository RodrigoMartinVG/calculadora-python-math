<script lang="ts">
	/** Cambia de tamaño lo que se dibuja, para ver cómo crece el trabajo. */
	interface Props {
		que: string;
		tamanos: number[];
		elegido: number;
		/** Cómo se escribe cada uno. Si no se dice, el número solo. */
		escribir?: (tamano: number) => string;
		alElegir: (tamano: number) => void;
	}
	let { que, tamanos, elegido, escribir = String, alElegir }: Props = $props();
	const id = $props.id();
</script>

<div class="tamano" role="group" aria-labelledby={id}>
	<span {id}>{que}</span>
	{#each tamanos as tamano (tamano)}
		<button type="button" aria-pressed={tamano === elegido} onclick={() => alElegir(tamano)}>
			{escribir(tamano)}
		</button>
	{/each}
</div>

<style>
	.tamano {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 0.25rem;
		margin-top: 1rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	span {
		margin-right: 0.25rem;
	}
	button {
		min-width: 2rem;
		padding: 0.25rem 0.375rem;
		font: 500 0.8125rem var(--mono);
	}
	[aria-pressed='true'] {
		border-color: var(--acento);
		color: var(--acento);
	}
</style>
