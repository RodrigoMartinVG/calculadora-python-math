<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import Esquema, { fasesDe } from '#lib/figuras/Esquema.svelte';

	let { funcion }: { funcion: string } = $props();

	// Se anima una vez al aparecer y otra cada vez que se señala el enlace en el que está.
	const ultima = $derived(fasesDe(funcion));
	let fase = $state<number | null>(null);
	let reloj: ReturnType<typeof setInterval> | undefined;
	let caja: HTMLElement;

	function animar() {
		if (prefersReducedMotion.current || ultima === undefined) return;
		clearInterval(reloj);
		fase = 0;
		reloj = setInterval(() => {
			fase = (fase ?? 0) + 1;
			if (fase >= ultima) clearInterval(reloj);
		}, 650);
	}

	onMount(() => {
		const vigia = new IntersectionObserver(
			(vistas) => {
				if (!vistas.some((vista) => vista.isIntersecting)) return;
				vigia.disconnect();
				animar();
			},
			{ threshold: 0.6 }
		);
		vigia.observe(caja);
		const enlace = caja.closest('a');
		enlace?.addEventListener('pointerenter', animar);
		enlace?.addEventListener('focus', animar);
		return () => {
			vigia.disconnect();
			clearInterval(reloj);
			enlace?.removeEventListener('pointerenter', animar);
			enlace?.removeEventListener('focus', animar);
		};
	});
</script>

<div bind:this={caja}>
	{#if ultima !== undefined}<Esquema {funcion} fase={fase ?? ultima} />{/if}
</div>

<style>
	div {
		width: 100%;
	}
</style>
