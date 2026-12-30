<script lang="ts">
	import { tick } from 'svelte';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { cuaderno } from '#lib/python/cuaderno.svelte.ts';
	import type { Receta } from '#lib/server/ayuda.ts';
	import Codigo from './Codigo.svelte';

	interface Props {
		librerias: Receta[];
		/** Añade código al cuaderno. */
		alUsar: (codigo: string) => void;
	}
	let { librerias, alUsar }: Props = $props();

	let trayendo = $state('');
	let fallo = $state('');

	/** La que se pide puede estar ya en la lista: entonces no hay que traerla. */
	const conocida = $derived(
		librerias.find(({ titulo }) => titulo === mesa.traer.trim().toLowerCase())
	);

	// Al llegar desde un error, se enseña la que falta, que puede estar al final de la lista.
	let caja = $state<HTMLElement>();
	$effect(() => {
		const abierta = conocida ? `[data-libreria="${conocida.titulo}"]` : mesa.traer ? 'form' : '';
		if (abierta && document.activeElement?.tagName !== 'INPUT')
			tick().then(() => caja?.querySelector(abierta)?.scrollIntoView({ block: 'nearest' }));
	});

	async function traer(evento: SubmitEvent) {
		evento.preventDefault();
		const nombre = mesa.traer.trim();
		fallo = '';
		if (!/^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?$/.test(nombre)) {
			fallo = 'Escribe el nombre tal como está en PyPI, sin espacios ni versión.';
			return;
		}
		trayendo = nombre;
		fallo = await cuaderno.traer(nombre);
		trayendo = '';
		if (!fallo) mesa.traer = '';
	}
</script>

<section aria-label="Librerías" bind:this={caja}>
	{#each librerias as { titulo, pesa, texto, codigo, lineas } (titulo)}
		<details data-libreria={titulo} open={conocida?.titulo === titulo}>
			<summary><code>{titulo}</code> <span class="pesa">{pesa}</span></summary>
			{@html texto}
			<Codigo {lineas} />
			<button type="button" onclick={() => alUsar(codigo)}>Añadir al cuaderno</button>
		</details>
	{/each}

	<h2>Traer otra</h2>
	<p>
		De PyPI, donde la gente publica sus librerías. Funcionan las que están escritas solo en Python.
		Es código de otras personas: trae las que conozcas.
	</p>
	<form class="fila" onsubmit={traer}>
		<input
			aria-label="Nombre de la librería"
			bind:value={mesa.traer}
			spellcheck="false"
			autocapitalize="off"
			autocomplete="off"
		/>
		<button type="submit" disabled={!!trayendo || !!conocida || cuaderno.ocupado}>Traer</button>
	</form>
	<p class="nota" role="status">
		{#if trayendo}Trayendo {trayendo}…{:else if conocida}{conocida.titulo} ya está en la lista: basta
			con importarla.{/if}
	</p>
	{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}

	{#if almacen.librerias.length}
		<h2>Las que trajiste</h2>
		<ul>
			{#each almacen.librerias as { nombre, version, modulos } (nombre)}
				{const linea = $derived(`import ${modulos[0] ?? nombre}`)}
				<li>
					<div><code>{nombre}</code> <span class="pesa">{version}</span></div>
					<div class="fila">
						<button type="button" onclick={() => alUsar(linea)}><code>{linea}</code></button>
						<button
							type="button"
							class="discreto"
							aria-label="Quitar {nombre}"
							onclick={() => almacen.quitarLibreria(nombre)}
						>
							Quitar
						</button>
					</div>
				</li>
			{/each}
		</ul>
	{/if}
</section>

<style>
	details {
		border-top: 1px solid var(--linea);
	}
	details:last-of-type {
		border-bottom: 1px solid var(--linea);
	}
	details[open] {
		padding-bottom: 1rem;
	}
	summary {
		padding: 0.6rem 0;
		cursor: pointer;
	}
	.pesa {
		margin-left: 0.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	details :global(p) {
		margin: 0 0 0.75rem;
	}
	h2 {
		margin: 1.75rem 0 0.5rem;
		font-size: 0.9375rem;
	}
	p {
		margin: 0 0 0.75rem;
	}
	form input {
		flex: 1;
		width: 6rem;
	}
	ul {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		padding: 0.6rem 0;
		border-top: 1px solid var(--linea);
	}
</style>
