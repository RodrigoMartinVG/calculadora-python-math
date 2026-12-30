<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Pencil from '@lucide/svelte/icons/pencil';
	import { almacen, type Trozo } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';

	/** Una nota del cuaderno: se lee, y al tocarla se escribe. */
	let { bloque, lugar }: { bloque: Trozo; lugar: number } = $props();

	// svelte-ignore state_referenced_locally
	let escribiendo = $state(!bloque.codigo);
	let caja = $state<HTMLTextAreaElement>();

	$effect(() => {
		if (mesa.enfocar !== bloque.id) return;
		escribiendo = true;
		if (!caja) return;
		caja.focus();
		mesa.enfocar = null;
	});
	function editar() {
		mesa.enfocar = bloque.id;
	}
	function terminar(evento: KeyboardEvent) {
		if (
			evento.key !== 'Escape' &&
			!(evento.key === 'Enter' && (evento.shiftKey || evento.ctrlKey || evento.metaKey))
		)
			return;
		evento.preventDefault();
		escribiendo = false;
	}
</script>

<div class="lado">
	<button
		type="button"
		class="icono"
		title={escribiendo ? 'Listo' : 'Editar la nota'}
		aria-label="{escribiendo ? 'Listo con' : 'Editar'} la nota {lugar}"
		onclick={() => (escribiendo ? (escribiendo = false) : editar())}
	>
		{#if escribiendo}<Check />{:else}<Pencil />{/if}
	</button>
</div>
<div class="cuerpo">
	{#if escribiendo}
		<textarea
			bind:this={caja}
			aria-label="Texto de la nota {lugar}"
			placeholder="Escribe una nota. Con **dos asteriscos** queda en negrita; con - al principio, una lista; y entre dólares, una fórmula: $x^2$."
			rows={Math.max(3, bloque.codigo.split('\n').length + 1)}
			value={bloque.codigo}
			oninput={({ currentTarget }) => almacen.escribir(bloque.id, currentTarget.value)}
			onkeydown={terminar}></textarea>
	{:else}
		<!-- Con el teclado se edita con el botón de al lado. -->
		<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
		<div class="texto" ondblclick={editar}>
			{#if bloque.codigo.trim()}
				{#await import('#lib/notas.ts').then(({ comoHtml }) => comoHtml(bloque.codigo)) then html}
					{@html html}
				{/await}
			{:else}
				<p class="nota">Nota vacía</p>
			{/if}
		</div>
	{/if}
</div>

<style>
	.cuerpo {
		min-width: 0;
	}
	textarea {
		width: 100%;
		padding: 0.6rem 0.75rem;
		font: 1rem/1.6 var(--letra);
		color: var(--texto);
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 8px;
		resize: vertical;
	}
	.texto {
		max-width: 42rem;
		padding: 0.1rem 0;
		overflow-wrap: anywhere;
	}
	.texto > :global(:first-child) {
		margin-top: 0;
	}
	.texto > :global(:last-child) {
		margin-bottom: 0;
	}
	.texto :global(h2) {
		margin: 0.5rem 0;
	}
	.texto :global(:is(h3, h4)) {
		margin: 0.5rem 0;
		font-size: 1.0625rem;
	}
	.texto :global(:is(p, ul, ol)) {
		margin: 0.5rem 0;
	}
	.texto :global(pre) {
		overflow: auto;
		font: 0.9375rem/1.6 var(--mono);
	}
	@media (max-width: 34rem) {
		.lado {
			height: 2.75rem;
		}
		.lado button {
			width: 2.75rem;
			min-height: 2.75rem;
		}
	}
</style>
