<script lang="ts">
	import type { Snippet } from 'svelte';

	/** Una ventana encima de la página. Se cierra con Escape, con su botón o tocando fuera. */
	interface Props {
		titulo: string;
		alCerrar: () => void;
		/** El título solo se oye. */
		sinTitulo?: boolean;
		children: Snippet;
	}
	let { titulo, alCerrar, sinTitulo = false, children }: Props = $props();
	const id = $props.id();
</script>

<!-- El teclado ya la cierra con Escape. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
	aria-labelledby={id}
	{@attach (dialogo) => {
		dialogo.showModal();
		return () => dialogo.close();
	}}
	onclose={alCerrar}
	onclick={({ target, currentTarget }) => target === currentTarget && currentTarget.close()}
>
	<div class="dentro">
		<div class={{ cabeza: true, oculto: sinTitulo }}>
			<h2 {id}>{titulo}</h2>
			<form method="dialog"><button class="discreto">Cerrar</button></form>
		</div>
		{@render children()}
	</div>
</dialog>

<style>
	dialog {
		width: min(38rem, calc(100vw - 2rem));
		max-height: 80dvh;
		margin-top: 12dvh;
		padding: 0;
		color: var(--texto);
		background: var(--fondo);
		border: 1px solid var(--tenue);
		border-radius: 10px;
	}
	dialog::backdrop {
		background: rgb(0 0 0 / 0.35);
	}
	.dentro {
		padding: 1.25rem 1.5rem;
	}
	.cabeza:not(.oculto) {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 0.5rem;
	}
	h2 {
		margin: 0;
	}
	.cabeza button {
		padding: 0;
	}
</style>
