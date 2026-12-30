<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import { mesa, usar } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import type { Entrada } from '#lib/server/consulta.ts';
	import Titulo from './Titulo.svelte';

	/** Trae al laboratorio una librería que no está entre las explicadas. */
	let { indice }: { indice: Entrada[] } = $props();
	const cuaderno = $derived(enCurso());

	let trayendo = $state('');
	let fallo = $state('');
	/** La que se pide puede estar ya entre las explicadas: entonces no hay que traerla. */
	const conocida = $derived(
		indice.find(({ que, texto }) => que === 'Librería' && texto === mesa.traer.trim().toLowerCase())
	);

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

<Titulo>Traer otra librería</Titulo>
<p>
	De PyPI, donde la gente publica las suyas. Funcionan las que están escritas solo en Python. Es
	código de otras personas: trae las que conozcas.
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
	{#if trayendo}
		Trayendo {trayendo}…
	{:else if conocida}
		{conocida.texto} no hay que traerla: basta con importarla.
	{/if}
</p>
{#if fallo}<p class="aviso" role="alert">{fallo}</p>{/if}

{#if almacen.librerias.length}
	<h2>Las que trajiste</h2>
	<ul>
		{#each almacen.librerias as { nombre, version, modulos } (nombre)}
			{const linea = $derived(`import ${modulos[0] ?? nombre}`)}
			<li>
				<div><code>{nombre}</code> <span>{version}</span></div>
				<div class="fila">
					<button type="button" onclick={() => usar(linea)}><code>{linea}</code></button>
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

<style>
	p {
		margin: 0.75rem 0;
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
	span {
		margin-left: 0.5rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
</style>
