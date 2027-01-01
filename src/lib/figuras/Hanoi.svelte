<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { sinComillas } from './numeros.ts';
	import Palos from './Palos.svelte';
	import Tamano from './Tamano.svelte';

	/** hanoi: los palos y, debajo, las llamadas que están a medias. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const inicio = $derived(recorrido.pasos[0]!.variables);
	const n = $derived(Number(inicio.n));
	const nombres = $derived([inicio.desde, inicio.hasta, inicio.libre].map(sinComillas).sort());
	const MUEVE = 5;

	/** Un disco pasa al salir de su línea: mientras se está en ella, está en el aire. */
	const estado = $derived.by(() => {
		const torres: number[][] = [[], [], []];
		const palo = (nombre: string | undefined) => torres[nombres.indexOf(sinComillas(nombre))]!;
		for (let disco = n; disco > 0; disco--) palo(inicio.desde).push(disco);
		let movimientos = 0;
		for (const { linea, variables, devuelve } of recorrido.pasos.slice(0, actual)) {
			if (linea !== MUEVE || devuelve !== undefined) continue;
			palo(variables.hasta).push(palo(variables.desde).pop()!);
			movimientos++;
		}
		// Con la pregunta abierta no se señala cuál.
		const alzado = paso.linea === MUEVE && !alElegir ? palo(paso.variables.desde).at(-1)! : null;
		return { torres, movimientos, alzado };
	});

	const PARTES = ['apartar', 'mover', 'poner'];
	/** Una fila por llamada abierta, con la parte por la que va cada una. */
	const abiertas = $derived(
		llamadas.flatMap(({ entra, sale, datos }, i) => {
			if (entra > actual || (sale !== null && sale <= actual)) return [];
			const linea = recorrido.pasos
				.slice(0, actual + 1)
				.findLast(({ llamada }) => llamada === i)!.linea;
			const [desde, hasta] = [sinComillas(datos.desde), sinComillas(datos.hasta)];
			return [{ i, discos: Number(datos.n), desde, hasta, parte: linea - 4 }];
		})
	);
	const fin = $derived(actual === recorrido.pasos.length - 1);
	const resumen = $derived.by(() => {
		const { torres, movimientos } = estado;
		const palos = nombres.map((nombre, i) => {
			const discos = torres[i]!.toReversed().join(', ');
			return `${nombre}: ${discos || 'vacío'}`;
		});
		return `${palos.join('. ')}. Movimientos: ${movimientos}. Llamadas abiertas: ${abiertas.length}.`;
	});
</script>

<div role="img" aria-label={resumen}>
	<Palos {nombres} torres={estado.torres} alzado={estado.alzado} hecho={fin} />
	<p>Movimientos: <b>{estado.movimientos}</b></p>
	<ol style:--filas={n + 1}>
		{#each abiertas as { i, discos, desde, hasta, parte } (i)}
			<li class={{ ahora: i === paso.llamada }}>
				<span>{discos} de {desde} a {hasta}</span>
				<span class="partes">
					{#each PARTES as nombre, k (k)}
						<i class={{ va: k === parte, hecha: k < parte }}>{nombre}</i>
					{/each}
				</span>
			</li>
		{/each}
	</ol>
</div>
{#if alCambiar}
	<Tamano
		que="Discos"
		tamanos={[1, 2, 3, 4, 5]}
		elegido={n}
		alElegir={(k) => alCambiar([`${k}`, inicio.desde!, inicio.hasta!, inicio.libre!], fin)}
	/>
{/if}

<style>
	p {
		margin: 0.5rem 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font: 500 0.875rem var(--mono);
		color: var(--texto);
	}
	ol {
		display: grid;
		align-content: start;
		gap: 0.25rem;
		min-height: calc(var(--filas) * 2.125rem);
		max-width: 34rem;
		margin: 0 auto;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 0.5rem;
		height: 1.875rem;
		padding-inline: 0.5rem;
		font: 500 0.75rem var(--mono);
		white-space: nowrap;
		border: 1px solid var(--linea);
		border-radius: 6px;
		animation: aparecer 0.3s;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	.ahora {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.partes {
		display: flex;
		gap: 0.5rem;
		font-weight: 400;
		font-size: 0.6875rem;
	}
	i {
		font-style: normal;
		color: var(--gris);
		border-bottom: 1.5px solid transparent;
	}
	.va {
		color: var(--texto);
		border-color: var(--acento);
	}
	.hecha {
		text-decoration: line-through;
	}
	@keyframes aparecer {
		from {
			opacity: 0;
			transform: translateY(-0.5rem);
		}
	}
</style>
