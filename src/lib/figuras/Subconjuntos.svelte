<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** subconjuntos: una fila por manera de elegir. Con cada elemento, las que había se copian. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const todos = $derived(lista(recorrido.pasos[0]!.variables.lista));
	const n = $derived(todos.length);
	const fin = $derived(actual === recorrido.pasos.length - 1);
	/** Las que se apartaron antes de la llamada de ahora, que esperan a que les contesten. */
	const nivel = $derived(recorrido.llamadas?.[paso.llamada ?? 0]?.nivel ?? 0);

	/** Cuántas filas se saben ya, y cuántas de ellas acaban de copiarse. */
	const sabidas = $derived.by(() => {
		const { sin, con } = paso.variables;
		if (con !== undefined) return { filas: 2 ** (n - nivel), nuevas: 2 ** (n - nivel - 1) };
		if (sin !== undefined) return { filas: 2 ** (n - nivel - 1), nuevas: 0 };
		return { filas: paso.devuelve === undefined && paso.linea !== 3 ? 0 : 1, nuevas: 0 };
	});
	/** Desde qué columna se ha decidido. Las de antes todavía no han entrado en ninguna fila. */
	const desde = $derived(n - Math.log2(Math.max(1, sabidas.filas)));

	/** La fila número f, leída en binario, dice quién entra. */
	const entra = (f: number, columna: number) => Math.floor(f / 2 ** (n - 1 - columna)) % 2 === 1;
	const filas = $derived(
		Array.from({ length: 2 ** n }, (_, f) => ({
			f,
			visible: f < sabidas.filas,
			nueva: sabidas.nuevas > 0 && f >= sabidas.filas - sabidas.nuevas,
			dentro: todos.filter((_, columna) => entra(f, columna))
		}))
	);
	const MONEDAS = ['1', '2', '5', '10'];
	function cambiar(cuantas: number) {
		const nuevas = todos.slice(0, cuantas);
		for (const m of MONEDAS) if (nuevas.length < cuantas && !nuevas.includes(m)) nuevas.push(m);
		alCambiar?.([`[${nuevas.join(', ')}]`], fin);
	}
	const resumen = $derived(
		sabidas.filas
			? `Maneras de elegir entre ${todos.slice(desde).join(', ') || 'nada'}: ${sabidas.filas}.`
			: `Queda por saber cómo elegir entre ${paso.variables.lista}.`
	);
</script>

<div class="rejilla" role="img" aria-label={resumen} style:--n={n}>
	<div class="fila cabeza">
		{#each todos as x, columna (columna)}
			<span
				class={{
					decidida: columna >= desde && sabidas.filas > 0,
					ahora: columna === nivel && paso.linea > 3 && !fin,
					espera: columna < nivel
				}}
			>
				{x}
			</span>
		{/each}
		<code>{n ? 'la lista' : ''}</code>
	</div>
	{#each filas as { f, visible, nueva, dentro } (f)}
		<div
			class={['fila', { visible, nueva, fin }]}
			style:--sube={nueva ? sabidas.nuevas : 0}
			style:--orden={nueva ? f - (sabidas.filas - sabidas.nuevas) : 0}
		>
			{#each todos as x, columna (columna)}
				<span class={{ entra: columna >= desde && entra(f, columna), nada: columna < desde }}>
					{columna < desde ? '' : entra(f, columna) ? x : '·'}
				</span>
			{/each}
			<code>[{dentro.join(', ')}]</code>
		</div>
	{/each}
</div>
{#if alCambiar}
	<Tamano que="Monedas" tamanos={[1, 2, 3, 4]} elegido={n} alElegir={cambiar} />
{/if}

<style>
	.rejilla {
		--alto: 1.625rem;
		display: grid;
		width: max-content;
		margin-inline: auto;
	}
	.fila {
		display: grid;
		grid-template-columns: repeat(var(--n), 1.875rem) 7.25rem;
		align-items: center;
		height: var(--alto);
		font: 500 0.8125rem var(--mono);
		text-align: center;
		white-space: nowrap;
		visibility: hidden;
	}
	.cabeza,
	.visible {
		visibility: visible;
	}
	.cabeza {
		height: 2rem;
		margin-bottom: 0.375rem;
		border-bottom: 1px solid var(--linea);
	}
	.cabeza span {
		margin: 0 0.1875rem;
		line-height: 1.375rem;
		color: var(--gris);
		border: 1px solid transparent;
		border-radius: 4px;
		transition:
			border-color 0.3s,
			color 0.3s;
	}
	.cabeza .espera {
		border: 1px dashed var(--tenue);
	}
	.cabeza .decidida {
		color: var(--texto);
	}
	.cabeza .ahora {
		border: 1px solid var(--acento);
		color: var(--acento);
	}
	.cabeza code {
		font-size: 0.75rem;
		color: var(--gris);
	}
	code {
		padding-left: 0.75rem;
		text-align: left;
		font-size: 0.8125rem;
	}
	.fila:not(.cabeza) span {
		margin: 0 0.1875rem;
		line-height: 1.25rem;
		color: var(--gris);
		border: 1px solid transparent;
		border-radius: 4px;
	}
	.fila:not(.cabeza) .entra {
		color: var(--texto);
		border-color: var(--gris);
	}
	/* Las copias salen de encima de las que ya había. */
	.nueva {
		animation: copiar 0.6s var(--curva) backwards;
		animation-delay: calc(var(--orden) * 40ms);
	}
	.fila.nueva .entra {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.visible.fin .entra {
		background: var(--acento);
		border-color: var(--acento);
		color: var(--sobre-acento);
	}
	@container (max-width: 15rem) {
		.fila {
			grid-template-columns: repeat(var(--n), 1.625rem) auto;
		}
		.cabeza span,
		.fila:not(.cabeza) span {
			margin: 0 0.125rem;
		}
		.fila code {
			padding-left: 0.375rem;
			font-size: 0.75rem;
		}
	}
	@keyframes copiar {
		from {
			opacity: 0;
			transform: translateY(calc(var(--sube) * -1 * var(--alto)));
		}
	}
</style>
