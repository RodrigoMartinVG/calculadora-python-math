<script lang="ts">
	import Check from '@lucide/svelte/icons/check';
	import Copy from '@lucide/svelte/icons/copy';
	import X from '@lucide/svelte/icons/x';

	/** Un botón que lleva algo al portapapeles, y dice si pudo. */
	interface Props {
		/** «el valor del bloque 2». */
		que: string;
		copiar: () => Promise<void>;
		/** Sin él, el botón es solo el icono. */
		texto?: string;
	}
	let { que, copiar, texto }: Props = $props();

	let dicho = $state('');
	let reloj: ReturnType<typeof setTimeout>;
	async function alPulsar() {
		clearTimeout(reloj);
		dicho = await copiar().then(
			() => 'Copiado',
			() => 'No se pudo copiar'
		);
		reloj = setTimeout(() => (dicho = ''), 2000);
	}
</script>

<button
	type="button"
	class={texto ? 'discreto' : 'icono'}
	aria-label="Copiar {que}"
	title={dicho || `Copiar ${que}`}
	onclick={alPulsar}
>
	{#if dicho === 'Copiado'}<Check />{:else if dicho}<X />{:else}<Copy />{/if}
	{texto}
</button>
<span class="oculto" role="status">{dicho}</span>
