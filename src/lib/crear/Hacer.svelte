<script lang="ts">
	import { crear, dondeSeDefine, editar, poner, seguirFuncion } from '#lib/laboratorio.svelte.ts';
	import { enCurso, type Nombre } from '#lib/python/cuaderno.svelte.ts';
	import { acciones, deUnaVariable } from './hacer.ts';

	/** Lo que se puede hacer con un nombre de la memoria. */
	let { uno }: { uno: Nombre } = $props();

	const cuaderno = $derived(enCurso());
	/** El código en una línea, sin lo que importa ni lo que explica. */
	const corto = (codigo: string) =>
		codigo
			.split('\n')
			.filter((linea) => linea && !/^(from|import|#)/.test(linea))
			.map((linea) => linea.trim())
			.join(' ');
	const escrito = $derived(dondeSeDefine(uno.nombre));
	const todas = $derived(acciones(uno, cuaderno.definido.nombres, escrito?.hallado));
	const seDibuja = $derived(deUnaVariable(uno) || (uno.forma === 'lista' && uno.texto !== '[]'));
</script>

{#if todas.length || escrito || uno.propia}
	<h3>Qué hacer con {uno.nombre}</h3>
	<ul>
		{#if uno.propia}
			<li>
				<button type="button" onclick={() => seguirFuncion(uno.nombre)}>Ver paso a paso</button>
			</li>
		{/if}
		{#if escrito}
			<li>
				<button type="button" onclick={() => editar(escrito.bloque, escrito.hallado)}>
					Editar en su formulario
				</button>
			</li>
		{/if}
		{#if seDibuja}
			<li>
				<button type="button" onclick={() => crear('grafica', undefined, uno.nombre)}>
					Dibujar
				</button>
			</li>
		{/if}
		{#each todas as { texto, codigo, etapa } (texto)}
			<li>
				<button type="button" title={codigo} onclick={() => poner(codigo)}>
					{texto}
					<code>{corto(codigo)}</code>
					{#if etapa}<small>Lo construirás en la etapa {etapa}</small>{/if}
				</button>
			</li>
		{/each}
	</ul>
{/if}

<style>
	h3 {
		margin: 1.25rem 0 0.25rem;
		font-size: 0.875rem;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	button {
		display: block;
		width: calc(100% + 1rem);
		min-height: 2.25rem;
		margin: 0 -0.5rem;
		padding: 0.35rem 0.5rem;
		font-size: 0.875rem;
		font-weight: 400;
		line-height: 1.5;
		text-align: left;
		border: 0;
		border-radius: 6px;
	}
	button:hover {
		background: var(--sutil);
	}
	code,
	small {
		display: block;
		overflow: hidden;
		font-size: 0.8125rem;
		color: var(--gris);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
