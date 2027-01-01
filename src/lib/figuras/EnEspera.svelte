<script lang="ts">
	/** Lo que falta por mirar, en fila: una cola, una pila o un montículo. */
	interface Props {
		titulo: string;
		cosas: { clave: string; texto: string; nota?: string | number }[];
		/** Por dónde sale el siguiente. Mientras se pregunta, no se dice. */
		sale?: 'primero' | 'ultimo' | undefined;
		vacia?: string;
		/** Si suelen ser muchas, guarda sitio para dos filas: así lo de debajo no salta. */
		muchas?: boolean;
	}
	let { titulo, cosas, sale, vacia = 'vacía', muchas = false }: Props = $props();
	const quien = $derived(sale === 'primero' ? 0 : sale === 'ultimo' ? cosas.length - 1 : -1);
</script>

<div class={['espera', { muchas }]}>
	<span class="titulo">{titulo}</span>
	<ol>
		{#each cosas as { clave, texto, nota }, i (clave)}
			<li class={{ sale: i === quien }}>
				{texto}{#if nota !== undefined}<small>{nota}</small>{/if}
			</li>
		{:else}
			<li class="nada">{vacia}</li>
		{/each}
	</ol>
</div>

<style>
	.espera {
		display: flex;
		align-items: center;
		gap: 0.625rem;
		min-height: 2.25rem;
		padding: 0.375rem 0.625rem;
		font-size: 0.75rem;
		background: var(--sutil);
		border-radius: 6px;
	}
	.muchas {
		min-height: 4rem;
	}
	.titulo {
		flex: none;
		color: var(--gris);
	}
	ol {
		display: flex;
		flex-wrap: wrap;
		gap: 0.25rem;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		margin: 0;
		padding: 0 0.375rem;
		font: 500 0.75rem/1.375rem var(--mono);
		background: var(--papel);
		border: 1px solid var(--linea);
		border-radius: 4px;
	}
	.sale {
		border-color: var(--acento);
	}
	.nada {
		color: var(--gris);
		background: none;
		border-color: transparent;
	}
	small {
		margin-left: 0.375rem;
		font-size: 0.6875rem;
		color: var(--gris);
	}
</style>
