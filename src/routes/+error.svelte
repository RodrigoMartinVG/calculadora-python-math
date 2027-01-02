<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';

	const noExiste = $derived(page.status === 404);
</script>

<svelte:head><title>{noExiste ? 'Esta página no existe' : 'No se pudo abrir'}</title></svelte:head>

<h1>{noExiste ? 'Esta página no existe' : 'No se pudo abrir la página'}</h1>
{#if noExiste}
	<p class="lectura">
		La dirección está mal escrita, o la página ha cambiado de nombre. Lo que buscabas quizá esté en
		<a href={resolve('/aprender')}>Aprender</a>, en <a href={resolve('/tour')}>el tour</a> o en
		<a href={resolve('/consulta')}>Consulta</a>. Con la lupa de arriba se busca en toda la web.
	</p>
{:else}
	<p class="lectura">
		Revisa la conexión y recarga la página. Lo que tenías guardado no se ha perdido.
	</p>
{/if}
