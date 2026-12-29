<script lang="ts">
	import { onMount } from 'svelte';
	import { prefersReducedMotion } from 'svelte/motion';
	import Esquema, { fasesDe } from '#lib/figuras/Esquema.svelte';

	interface Props {
		funcion: string;
		titulo: string;
		resumen: string;
		href: string;
	}
	let { funcion, titulo, resumen, href }: Props = $props();

	// El esquema se anima una vez al aparecer y otra cada vez que se señala.
	const ultima = $derived(fasesDe(funcion));
	let fase = $state<number | null>(null);
	let reloj: ReturnType<typeof setInterval> | undefined;
	let fila: HTMLElement;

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
		vigia.observe(fila);
		return () => {
			vigia.disconnect();
			clearInterval(reloj);
		};
	});
</script>

<a {href} bind:this={fila} onpointerenter={animar} onfocus={animar}>
	<div class="esquema">
		{#if ultima !== undefined}<Esquema {funcion} fase={fase ?? ultima} />{/if}
	</div>
	<div>
		<h3>{titulo}</h3>
		<p>{@html resumen}</p>
	</div>
</a>

<style>
	a {
		display: grid;
		grid-template-columns: 10rem minmax(0, 1fr);
		gap: 2.5rem;
		align-items: center;
		padding: 1.75rem 0;
		text-decoration: none;
	}
	h3 {
		font-size: 1.125rem;
		letter-spacing: -0.01em;
		margin: 0;
	}
	a:hover h3 {
		text-decoration: underline;
		text-decoration-thickness: 1px;
	}
	p {
		margin: 0.25rem 0 0;
		color: var(--gris);
	}
	@media (max-width: 34rem) {
		a {
			grid-template-columns: 7rem minmax(0, 1fr);
			gap: 1.5rem;
		}
	}
</style>
