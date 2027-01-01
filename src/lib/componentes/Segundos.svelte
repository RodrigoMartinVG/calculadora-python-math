<script lang="ts">
	/** Los segundos que lleva algo, desde que pasa de uno. No se leen en voz alta: cambian sin parar. */
	let { desde }: { desde: number } = $props();

	let ahora = $state(Date.now());
	$effect(() => {
		const reloj = setInterval(() => (ahora = Date.now()), 250);
		return () => clearInterval(reloj);
	});
	const segundos = $derived(Math.floor((ahora - desde) / 1000));
	const texto = $derived(
		segundos < 60 ? `${segundos} s` : `${Math.floor(segundos / 60)} min ${segundos % 60} s`
	);
</script>

{#if segundos > 0}<span aria-hidden="true">{texto}</span>{/if}

<style>
	span {
		font-variant-numeric: tabular-nums;
		white-space: nowrap;
	}
	span::before {
		content: '· ';
	}
</style>
