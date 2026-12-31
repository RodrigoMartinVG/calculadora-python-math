<script lang="ts">
	import { resumir } from '#lib/figuras/numeros.ts';

	interface Props {
		variables: Record<string, string>;
		previas: Record<string, string> | undefined;
	}
	let { variables, previas }: Props = $props();
</script>

<dl>
	{#each Object.entries(variables) as [nombre, valor] (nombre)}
		<div
			class={{
				cambio: previas !== undefined && previas[nombre] !== valor,
				lista: /^(\[|lambda )/.test(valor)
			}}
		>
			<dt>{nombre}</dt>
			<dd>{resumir(valor)}</dd>
		</div>
	{/each}
</dl>

<style>
	dl {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		margin: 0;
		font-family: var(--mono);
	}
	div {
		flex: 1 1 auto;
		min-width: 4.5rem;
		max-width: 100%;
		padding: 0.4rem 0.6rem 0.5rem;
		text-align: center;
		border: 1px solid var(--linea);
		border-radius: 6px;
		transition:
			border-color 0.3s,
			background 0.3s;
	}
	dt {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	dd {
		margin: 0;
		font-size: 1.1875rem;
		font-weight: 500;
		line-height: 1.35;
		overflow-wrap: anywhere;
	}
	.lista {
		flex-basis: 100%;
		text-align: left;
	}
	.lista dd {
		font-size: 0.9375rem;
		font-weight: 400;
		line-height: 1.6;
	}
	.cambio {
		background: var(--tinte);
		border-color: var(--acento);
	}
</style>
