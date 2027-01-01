<script lang="ts">
	/** Un caso que falla, paso a paso, en la misma página. */
	interface Props {
		codigo: string;
		funcion: string;
		llamada: string;
		titulo: string;
		alCerrar: () => void;
	}
	let { codigo, funcion, llamada, titulo, alCerrar }: Props = $props();
</script>

<!-- Es grande, y casi nunca hace falta: se descarga al pedirlo. -->
{#await import('./PasoAPaso.svelte')}
	<p class="nota">Siguiendo…</p>
{:then { default: PasoAPaso }}
	<PasoAPaso que={{ que: 'caso', nombre: funcion, llamada }} {codigo} {titulo} {alCerrar} />
{/await}
