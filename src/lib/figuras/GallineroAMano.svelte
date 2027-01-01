<script lang="ts">
	import { decir } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** Un gallinero, año a año: cuántos pollos y cuántas gallinas, y qué parte es cada cosa. */
	const SALIDAS = [
		[20, 0],
		[0, 10],
		[10, 10]
	] as const;
	let salida = $state(0);
	let anos = $state<(readonly [number, number])[]>([SALIDAS[0]]);
	const [pollos, gallinas] = $derived(anos.at(-1)!);
	const parte = $derived(pollos / (pollos + gallinas));
	const veces = $derived.by(() => {
		const antes = anos.at(-2);
		return antes ? (pollos + gallinas) / (antes[0] + antes[1]) : null;
	});
	const pasa = () => (anos = [...anos, [4 * gallinas, pollos / 2 + gallinas]]);
	function elegir(cual: number) {
		[salida, anos] = [cual, [SALIDAS[cual]!]];
	}
</script>

<div
	class="barra"
	role="img"
	aria-label="{decir(pollos)} pollos y {decir(gallinas)} gallinas, año {anos.length - 1}"
>
	<i class="pollos" style:width="{parte * 100}%"></i>
	{#each anos.slice(0, -1) as [p, g], i (i)}
		<i class="marca" style:left="{(p / (p + g)) * 100}%"></i>
	{/each}
</div>
<div class="rotulos">
	<span><b>{decir(pollos, 6)}</b> pollos</span>
	<span><b>{decir(gallinas, 6)}</b> gallinas</span>
</div>
<p aria-live="polite">
	Año {anos.length - 1}.
	{#if veces !== null}
		En total hay <b>{decir(veces, 3)}</b> veces lo del año anterior{gallinas
			? `, y ${decir(pollos / gallinas, 3)} pollos por gallina`
			: ''}.
	{/if}
</p>
<div class="mandos">
	<button type="button" onclick={pasa} disabled={anos.length > 15}>Pasa un año</button>
	{#if anos.length > 1}
		<button type="button" onclick={() => elegir(salida)}>Empezar</button>
	{/if}
</div>
<Tamano
	que="Empieza con"
	tamanos={SALIDAS.map((_, i) => i)}
	elegido={salida}
	escribir={(i) => SALIDAS[i]!.join(' y ')}
	alElegir={elegir}
/>

<style>
	.barra {
		position: relative;
		height: 2rem;
		background: var(--sutil);
		box-shadow: inset 0 0 0 1px var(--tenue);
	}
	i {
		position: absolute;
		inset: 0 auto 0 0;
	}
	.pollos {
		background: var(--tinte);
		box-shadow: inset 0 0 0 1px var(--acento);
		transition: width 0.3s;
	}
	/* Por dónde iba cada año. */
	.marca {
		width: 0;
		border-left: 1px solid var(--tenue);
		inset-block: 1.25rem -0.375rem;
	}
	.rotulos {
		display: flex;
		justify-content: space-between;
		margin-top: 0.5rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	p {
		min-height: 2.5rem;
		margin: 0.5rem 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.mandos {
		display: flex;
		justify-content: center;
		gap: 0.5rem;
	}
</style>
