<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
</script>

<svelte:head><title>No se pudo abrir</title></svelte:head>

<h1>{page.status === 404 ? 'Esta página no existe' : 'Algo falló al abrir la página'}</h1>
<p><a href={resolve('/aprender')}>Ver todas las etapas</a></p>
