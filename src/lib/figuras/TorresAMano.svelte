<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import Palos from './Palos.svelte';
	import Tamano from './Tamano.svelte';

	/** El juguete de Hanoi, para probarlo antes de ver el código. */
	const NOMBRES = ['A', 'B', 'C'];
	const llenas = (n: number) => [Array.from({ length: n }, (_, i) => n - i), [], []];

	let n = $state(3);
	/** Cómo estaban los palos antes de cada movimiento, y cómo están ahora. */
	let pasadas = $state.raw<number[][][]>([llenas(3)]);
	let cogido = $state<number | null>(null);
	let aviso = $state('');

	const torres = $derived(pasadas.at(-1)!);
	const movimientos = $derived(pasadas.length - 1);
	const hecho = $derived(torres[2]!.length === n);
	const dice = $derived.by(() => {
		if (aviso) return aviso;
		const van = movimientos === 1 ? '1 movimiento' : `${movimientos} movimientos`;
		if (hecho)
			return movimientos === 2 ** n - 1
				? `${van}. No se puede en menos.`
				: `${van}. Se puede en menos.`;
		if (cogido !== null)
			return `Tienes el disco ${torres[cogido]!.at(-1)}. Toca el palo al que va.`;
		return movimientos ? `Van ${van}.` : 'Toca un palo para coger su disco de arriba.';
	});

	function empezar(discos = n) {
		n = discos;
		pasadas = [llenas(discos)];
		cogido = null;
		aviso = '';
	}
	function tocar(palo: number) {
		aviso = '';
		if (hecho) return;
		if (cogido === null) {
			if (torres[palo]!.length) cogido = palo;
			else aviso = `En ${NOMBRES[palo]} no hay ningún disco.`;
			return;
		}
		const disco = torres[cogido]!.at(-1)!;
		const debajo = torres[palo]!.at(-1);
		if (palo !== cogido) {
			if (debajo !== undefined && debajo < disco) {
				aviso = `El ${disco} no puede ir encima del ${debajo}.`;
				return;
			}
			const nuevas = torres.map((torre) => [...torre]);
			nuevas[palo]!.push(nuevas[cogido]!.pop()!);
			pasadas = [...pasadas, nuevas];
		}
		cogido = null;
	}
	function deshacer() {
		pasadas = pasadas.slice(0, -1);
		cogido = null;
		aviso = '';
	}
</script>

<Palos
	nombres={NOMBRES}
	{torres}
	{hecho}
	alzado={cogido === null ? null : torres[cogido]!.at(-1)!}
	alTocar={tocar}
/>
<p role="status">{dice}</p>
<div class="fila mandos">
	<Tamano que="Discos" tamanos={[3, 4, 5]} elegido={n} alElegir={empezar} />
	<button type="button" disabled={!movimientos} onclick={deshacer}><Undo />Deshacer</button>
	<button type="button" disabled={!movimientos && cogido === null} onclick={() => empezar()}>
		Empezar otra vez
	</button>
</div>

<style>
	p {
		min-height: 1.5rem;
		margin: 0.75rem 0;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		justify-content: center;
	}
	.mandos > :global(.tamano) {
		margin-top: 0;
	}
</style>
