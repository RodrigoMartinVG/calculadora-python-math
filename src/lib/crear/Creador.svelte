<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import type { Snippet } from 'svelte';
	import { mesa, terminar } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { resaltar } from '#lib/resaltar.ts';
	import { malNombre, unir, type Obra } from './python.ts';

	/** El marco de un creador: su nombre, el código que va escribiendo y los botones. */
	interface Props {
		titulo: string;
		nombre?: string;
		/** Lo que va a escribir, o null si todavía falta algo. Sin nada mal, es que está vacío. */
		obra: Omit<Obra, 'nombre'> | null;
		/** Lo que falta o está mal. */
		fallo?: string;
		/** La página de Consulta que dice cómo se escribe a mano. */
		ayuda: string;
		/** Lo que va junto al nombre, como el tamaño. */
		medidas?: Snippet;
		children: Snippet;
	}
	let {
		titulo,
		nombre = $bindable(),
		obra,
		fallo = '',
		ayuda,
		medidas,
		children
	}: Props = $props();

	const id = $props.id();
	let ancho = $state(600);
	/** Cuántas líneas ocupa el código, contando las que se parten por no caber. */
	const lineas = $derived(
		obra
			? unir(obra)
					.split('\n')
					.reduce((suma, linea) => suma + Math.max(1, Math.ceil((linea.length * 8.5) / ancho)), 0)
			: 0
	);
	const cuaderno = $derived(enCurso());
	const editando = $derived(mesa.creando?.editar?.hallado.nombre);
	const malo = $derived((nombre !== undefined && malNombre(nombre)) || fallo);
	const aviso = $derived.by(() => {
		if (nombre === undefined || nombre === editando) return '';
		if (cuaderno.definido.algoritmos.includes(nombre))
			return `${nombre} es un algoritmo que ya está cargado, y este nombre lo taparía.`;
		return cuaderno.definido.nombres.some((n) => n.nombre === nombre)
			? `Ya hay algo que se llama ${nombre}: lo reemplaza.`
			: '';
	});

	function alTerminar(evento: SubmitEvent) {
		evento.preventDefault();
		if (obra && !malo) terminar({ nombre: nombre ?? '', ...obra });
	}
	/** Con un ratón se empieza a escribir ya. En un teléfono, el teclado taparía el formulario. */
	function empezar(formulario: HTMLElement) {
		if (matchMedia('(pointer: fine)').matches)
			formulario.querySelector<HTMLElement>('[data-primero]')?.focus({ preventScroll: true });
	}
</script>

<form onsubmit={alTerminar} aria-labelledby={id} bind:clientWidth={ancho} {@attach empezar}>
	<div class="cabeza">
		<h2 {id}>{titulo}</h2>
		<button
			type="button"
			class="icono"
			aria-label="Cerrar"
			title="Cerrar"
			onclick={() => (mesa.creando = mesa.pedida = null)}
		>
			<X />
		</button>
	</div>
	{#if mesa.pedida}
		<p class="nota">Después, en la memoria, pulsa «{mesa.pedida}».</p>
	{/if}
	<div class="fila arriba">
		{#if nombre !== undefined}
			<label>
				Nombre
				<input
					class="nombre"
					bind:value={nombre}
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
				/>
			</label>
		{/if}
		{@render medidas?.()}
	</div>
	{@render children()}
	<div class={['abajo', { fijo: lineas < (ancho < 500 ? 5 : 9) }]}>
		<div class="codigo" aria-live="polite">
			{#if malo}
				<p class="aviso">{malo}</p>
			{:else if obra}
				<p class="oculto">Se escribirá</p>
				<pre>{#each resaltar(unir(obra)) as linea, i (i)}<span
							class={{ renglon: true, hueco: !linea }}>{@html linea + '\n'}</span
						>{/each}</pre>
				{#if aviso}<p class="nota">{aviso}</p>{/if}
			{:else}
				<p class="nota">Aquí irá saliendo el código.</p>
			{/if}
		</div>
		<div class="fila">
			<button class="principal" disabled={!obra || !!malo}>
				{editando ? 'Cambiar el código' : 'Añadir al cuaderno'}
			</button>
			<button type="button" class="discreto" onclick={() => mesa.consultar(ayuda)}>
				Cómo se escribe a mano
			</button>
		</div>
	</div>
</form>

<style>
	form {
		padding: 0.75rem 1.25rem 0;
		background: var(--pieza);
		border: 1px solid var(--acento);
		border-radius: 8px;
	}
	.cabeza {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}
	h2 {
		margin: 0;
		font-size: 1.0625rem;
	}
	.cabeza button {
		margin-right: -0.5rem;
	}
	.nombre {
		width: 7rem;
	}
	/* El código y el botón están a la vista por largo que sea el formulario, si no lo tapan. */
	.renglon {
		display: block;
	}
	/* Una línea en blanco ocupa menos, para que quepa todo. */
	.hueco {
		height: 0.6em;
	}
	.fijo {
		position: sticky;
		bottom: calc(-1 * var(--pie, 0px));
	}
	.abajo {
		margin: 0 -1.25rem;
		padding: 0.75rem 1.25rem 1rem;
		background: var(--resultado);
		border-top: 1px solid var(--linea);
		border-radius: 0 0 7px 7px;
	}
	form :global(label) {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		margin-right: 0.75rem;
	}
	form :global(label input[type='number']) {
		width: 5rem;
	}
	form :global(input:not([type='range'], [type='checkbox'])) {
		min-height: 2.5rem;
		font-size: 0.9375rem;
	}
	/* Los que rellenan algo de golpe. */
	form :global(.atajos) {
		margin: 0.6rem 0;
	}
	form :global(.vista) {
		margin: 1rem 0;
	}
	/* Con algo mal escrito, lo de antes no puede pasar por la respuesta. */
	form :global(.vista.vieja > :not(.fila)) {
		opacity: 0.3;
	}
	form :global(.vista.vieja > p) {
		visibility: hidden;
	}
	.codigo {
		margin: 0 0 0.75rem;
	}
	.codigo p {
		margin: 0;
		font-size: 0.9375rem;
	}
	pre {
		margin: 0;
		font: var(--codigo, 0.9375rem) / 1.55 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
</style>
