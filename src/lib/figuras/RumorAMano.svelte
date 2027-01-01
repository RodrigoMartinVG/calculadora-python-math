<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import Red from './Red.svelte';
	import type { Conexion } from './red.ts';

	/** Un rumor en un grupo de seis: se va tocando a quien se entera cada día. */
	const CONEXIONES: Conexion[] = [
		['Ana', 'Leo'],
		['Ana', 'Eva'],
		['Leo', 'Luz'],
		['Eva', 'Hugo'],
		['Luz', 'Hugo'],
		['Hugo', 'Nico']
	];
	const NOMBRES = ['Ana', 'Leo', 'Eva', 'Luz', 'Hugo', 'Nico'];
	const conocidos = (nombre: string) =>
		CONEXIONES.flatMap(([uno, otro]) => (uno === nombre ? [otro] : otro === nombre ? [uno] : []));

	let dias = $state<Record<string, number>>({ Ana: 0 });
	let aviso = $state('');
	/** A quién le puede llegar en un día: a quien conoce a alguien que se enteró el día antes. */
	const faltan = (dia: number) =>
		NOMBRES.filter(
			(nombre) => !(nombre in dias) && conocidos(nombre).some((otro) => dias[otro] === dia - 1)
		);
	const hoy = $derived.by(() => {
		const ultimo = Math.max(...Object.values(dias));
		return ultimo > 0 && faltan(ultimo).length ? ultimo : ultimo + 1;
	});
	const acabado = $derived(NOMBRES.every((nombre) => nombre in dias));
	const lista = (nombres: string[], y: 'conjunction' | 'disjunction') =>
		new Intl.ListFormat('es', { type: y }).format(nombres);

	function tocar(nombre: string) {
		if (nombre in dias) aviso = `${nombre} ya lo sabe desde el día ${dias[nombre]}.`;
		else if (faltan(hoy).includes(nombre)) {
			dias[nombre] = hoy;
			aviso = '';
		} else
			aviso = `A ${nombre} solo se lo puede contar ${lista(conocidos(nombre), 'disjunction')}. Hasta ayer no lo sabía nadie de ahí.`;
	}
</script>

<p aria-live="polite">
	{#if aviso}
		{aviso}
	{:else if acabado}
		Ya lo saben todos. Nico, el día {dias.Nico}.
	{:else}
		<b>Día {hoy}.</b> ¿Quién se entera? Toca a {faltan(hoy).length > 1 ? 'todos' : 'quien falte'}.
	{/if}
</p>
<Red
	cual="rumor"
	puntos={NOMBRES.map((nombre) => ({
		nombre,
		clase: nombre in dias ? 'visto' : undefined,
		marca: dias[nombre]
	}))}
	lineas={CONEXIONES.map(([uno, otro]) => ({
		uno,
		otro,
		clase: uno in dias && otro in dias && dias[uno] !== dias[otro] ? 'hecha' : undefined
	}))}
	dice="El rumor, el día {hoy}"
	alTocar={acabado ? undefined : tocar}
/>
<div class="mandos">
	<button
		type="button"
		disabled={Object.keys(dias).length === 1}
		onclick={() => {
			dias = { Ana: 0 };
			aviso = '';
		}}
	>
		<Undo />Empezar de nuevo
	</button>
</div>

<style>
	p {
		min-height: 2.75rem;
		margin: 0 0 0.5rem;
		text-align: center;
		font-size: 0.875rem;
	}
	.mandos {
		display: flex;
		justify-content: center;
		margin-top: 0.5rem;
	}
</style>
