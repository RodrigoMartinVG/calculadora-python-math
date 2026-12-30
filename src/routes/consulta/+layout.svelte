<script lang="ts">
	import { afterNavigate } from '$app/navigation';
	import { abrirAncla } from '#lib/consulta/enlaces.ts';

	let { children } = $props();

	const abrir = () => abrirAncla(document, decodeURIComponent(location.hash.slice(1)));
	// Al llegar de una búsqueda, lo que se busca puede estar plegado.
	afterNavigate(abrir);
</script>

<svelte:window onhashchange={abrir} />

{@render children()}
