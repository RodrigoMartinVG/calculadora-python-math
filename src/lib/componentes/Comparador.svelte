<script lang="ts">
	import { cifras } from '#lib/figuras/numeros.ts';

	interface Props {
		/** Qué se cuenta: productos, pruebas, comparaciones… */
		mide: string;
		/** El trabajo de cada método. El último es el de la ficha. */
		filas: { nombre: string; valor: number | null }[];
		/** El mayor valor que va a salir, para que la escala no cambie al avanzar. */
		maximo: number;
	}
	let { mide, filas, maximo }: Props = $props();

	/** Si son pocas, la barra se parte en unidades que se pueden contar. */
	const sueltas = $derived(maximo <= 60);
</script>

<p>{mide[0]?.toUpperCase()}{mide.slice(1)}</p>
<ul>
	{#each filas as { nombre, valor }, i (nombre)}
		<li class={{ propia: i === filas.length - 1 }}>
			<span>{nombre}</span>
			<b>{valor === null ? '—' : cifras(valor)}</b>
			<i
				class={{ sueltas }}
				style:--valor={valor || 1}
				style:width="{((valor ?? 0) / Math.max(1, maximo)) * 100}%"
			></i>
		</li>
	{/each}
</ul>

<style>
	p {
		margin: 1.5rem 0 0.5rem;
		font-size: 0.875rem;
		font-weight: 500;
	}
	ul {
		display: grid;
		gap: 0.75rem;
		margin: 0;
		padding: 0;
		list-style: none;
		font-size: 0.9375rem;
		color: var(--gris);
	}
	li {
		display: grid;
		grid-template-columns: 1fr auto;
		gap: 0.35rem 1rem;
	}
	b {
		font-weight: 500;
		color: var(--texto);
		font-variant-numeric: tabular-nums;
	}
	i {
		grid-column: 1 / -1;
		height: 9px;
		background: var(--tenue);
		transition: width 0.4s var(--curva);
	}
	.sueltas {
		--parte: calc(100% / var(--valor));
		mask: repeating-linear-gradient(
			to right,
			#000 0 calc(var(--parte) - 2px),
			transparent calc(var(--parte) - 2px) var(--parte)
		);
	}
	.propia i {
		background: var(--acento);
	}
</style>
