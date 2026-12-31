<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import { enMonton } from './numeros.ts';
	import Nudos, { type Nudo } from './Nudos.svelte';

	/** La sala de urgencias: llega un 2 y sube, y cuando entra, el último ocupa su sitio y baja. */
	let datos = $state.raw([4, 7, 9, 2]);
	let i = $state(3);
	let entra = $state(false);
	let aviso = $state('');

	const encima = $derived(Math.floor((i - 1) / 2));
	/** De los que tiene debajo, el más urgente. */
	const debajo = $derived(
		[2 * i + 1, 2 * i + 2]
			.filter((k) => k < datos.length)
			.sort((a, b) => datos[a]! - datos[b]!)
			.at(0)
	);
	const buena = $derived(
		entra
			? debajo !== undefined && datos[debajo]! < datos[i]!
				? debajo
				: null
			: i > 0 && datos[i]! < datos[encima]!
				? encima
				: null
	);
	const nudos = $derived(
		datos.map((n, k): Nudo => ({
			id: n,
			texto: `${n}`,
			...enMonton(k),
			estado: k === i && (buena !== null || !entra) ? 'ahora' : undefined,
			fijo: k === i
		}))
	);
	const uniones = $derived(
		nudos.slice(1).map((a, k) => ({ de: nudos[Math.floor(k / 2)]!, a: { ...a, id: k + 1 } }))
	);
	const dice = $derived.by(() => {
		if (aviso) return aviso;
		if (!entra)
			return buena === null
				? 'El 2 está arriba del todo: es quien entra ahora.'
				: `Llega un 2 y se sienta en el primer sitio libre. Toca con quién se cambia.`;
		return buena === null
			? 'Nadie tiene debajo a alguien más urgente. El siguiente es el 4.'
			: 'Ha entrado el 2, y en su sitio está el último, el 7. Toca con quién se cambia.';
	});

	function tocar(texto: string) {
		if (buena === null) return;
		const cual = datos.indexOf(Number(texto));
		if (cual !== buena) {
			aviso =
				entra && Math.floor((cual - 1) / 2) === i
					? `Si sube el ${texto}, tendrá debajo al ${datos[buena]}, que es más urgente.`
					: `Al ${texto} no lo tiene justo ${entra ? 'debajo' : 'encima'}.`;
			return;
		}
		const otros = [...datos];
		[otros[i], otros[cual]] = [otros[cual]!, otros[i]!];
		datos = otros;
		i = cual;
		aviso = '';
		if (!entra && i > 0) aviso = `Se cambian. Ahora tiene encima al ${datos[encima]}. ¿Y ahora?`;
	}
	function empezar() {
		[datos, i, entra, aviso] = [[4, 7, 9, 2], 3, false, ''];
	}
</script>

<p aria-live="polite">{dice}</p>
<Nudos
	{nudos}
	{uniones}
	pisos={3}
	sitios={5}
	dice="La sala: {datos.join(', ')}"
	alTocar={buena === null ? undefined : tocar}
/>
<div class="mandos">
	<button
		type="button"
		disabled={entra || buena !== null}
		onclick={() => {
			datos = [datos.at(-1)!, ...datos.slice(1, -1)];
			[i, entra] = [0, true];
		}}
	>
		Que entre el 2
	</button>
	<button type="button" disabled={i === 3 && !aviso} onclick={empezar}>
		<Undo />Empezar de nuevo
	</button>
</div>

<style>
	p {
		min-height: 2.75rem;
		margin: 0 0 0.75rem;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 0.5rem;
		margin-top: 0.75rem;
	}
</style>
