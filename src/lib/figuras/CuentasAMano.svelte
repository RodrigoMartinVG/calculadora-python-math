<script lang="ts">
	import { decir } from './numeros.ts';

	/** Cuántas multiplicaciones hacen falta con cada forma, y cuánto se tarda, según las medidas. */
	const POR_SEGUNDO = 10_000_000;
	let doblado = $state(3);
	const medidas = $derived(2 ** doblado);
	const formas = $derived([
		{ nombre: 'Todas con todas', cuentas: medidas ** 2 },
		{ nombre: 'Partiendo por la mitad', cuentas: (medidas / 2) * doblado }
	]);
	function tarda(cuentas: number) {
		const segundos = cuentas / POR_SEGUNDO;
		if (segundos < 0.001) return 'nada';
		if (segundos < 1) return `${decir(segundos * 1000, 2)} milésimas`;
		for (const [cuanto, unidad] of [
			[86400, 'días'],
			[3600, 'horas'],
			[60, 'minutos'],
			[1, 'segundos']
		] as const)
			if (segundos >= 2 * cuanto) return `${decir(segundos / cuanto, 2)} ${unidad}`;
		return 'un segundo';
	}
</script>

<label>
	<span>Medidas</span>
	<input
		type="range"
		min="1"
		max="20"
		step="1"
		bind:value={doblado}
		aria-valuetext="{medidas} medidas"
		style:--lleno="{((doblado - 1) / 19) * 100}%"
	/>
	<output>{decir(medidas, 7)}</output>
</label>
<dl aria-live="polite">
	{#each formas as { nombre, cuentas } (nombre)}
		<dt>{nombre}</dt>
		<dd>
			<b>{decir(cuentas, 13)}</b>
			<span>{tarda(cuentas)}</span>
		</dd>
	{/each}
</dl>
<p>A diez millones de multiplicaciones por segundo.</p>

<style>
	label {
		display: grid;
		grid-template-columns: auto 1fr 5rem;
		align-items: center;
		gap: 0.75rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	output {
		text-align: right;
		font-family: var(--mono);
		color: var(--texto);
	}
	dl {
		margin: 0.75rem 0 0;
	}
	dt {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	dd {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 0 1rem;
		margin: 0 0 0.5rem;
		padding-bottom: 0.5rem;
		border-bottom: 1px solid var(--linea);
	}
	dd b {
		font-family: var(--mono);
		font-weight: 500;
	}
	dd span {
		color: var(--acento);
	}
	p {
		margin: 0;
		font-size: 0.75rem;
		color: var(--gris);
	}
</style>
