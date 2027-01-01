<script lang="ts">
	import Arbol, { type Rama } from './Arbol.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { diccionario } from './numeros.ts';
	import Tamano from './Tamano.svelte';

	/** fibonacci: todas las preguntas que habría que hacer, y encendidas las que se hacen. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const paso = $derived(recorrido.pasos[actual]!);
	const n = $derived(Number(recorrido.pasos[0]!.variables.n));
	const fin = $derived(actual === recorrido.pasos.length - 1);

	interface Pregunta {
		n: number;
		madre: number | null;
		nivel: number;
		/** Qué número de llamada es, o null si no llega a hacerse. */
		llamada: number | null;
	}
	/** El árbol entero, con las llamadas de verdad en su sitio: una llama primero a la de n − 1. */
	const preguntas = $derived.by(() => {
		const llamadas = recorrido.llamadas ?? [];
		const todas: Pregunta[] = [];
		const preguntar = (n: number, madre: number | null, nivel: number, llamada: number | null) => {
			const yo = todas.push({ n, madre, nivel, llamada }) - 1;
			if (n < 2) return;
			const suyas = llamadas.flatMap((una, i) =>
				llamada !== null && una.madre === llamada ? [i] : []
			);
			preguntar(n - 1, yo, nivel + 1, suyas[0] ?? null);
			preguntar(n - 2, yo, nivel + 1, suyas[1] ?? null);
		};
		preguntar(n, null, 0, 0);
		return todas;
	});
	const ramas = $derived(
		preguntas.map(({ madre, nivel, llamada }): Rama => {
			const suya = llamada === null ? undefined : recorrido.llamadas?.[llamada];
			const estado =
				!suya || suya.entra > actual
					? 'pendiente'
					: suya.sale !== null && suya.sale <= actual
						? 'acabada'
						: llamada === paso.llamada
							? 'ahora'
							: 'espera';
			return { madre, nivel, visible: true, estado };
		})
	);
	const hechas = $derived(ramas.filter(({ estado }) => estado !== 'pendiente').length);

	const lado = $derived(n > 6 ? 18 : 20);
	const niveles = $derived(Math.max(1, n));
	const entre = $derived(
		Math.min(40, Math.floor((ancho - niveles * lado) / Math.max(1, niveles - 1)))
	);

	const apuntado = $derived(new Map(diccionario(paso.variables.vistos)));
	const peldanos = $derived(Array.from({ length: Math.max(0, n - 1) }, (_, i) => `${i + 2}`));
	/** La que se acaba de escribir o de leer. */
	const leida = $derived(paso.linea === 8 ? paso.variables.n : null);
</script>

<div
	bind:clientWidth={ancho}
	role="img"
	aria-label="Árbol de {preguntas.length} preguntas. Hechas hasta ahora: {hechas}. La de ahora, por el peldaño {paso
		.variables.n}. En el cuaderno: {paso.variables.vistos}."
>
	{#if ancho > 0}
		<Arbol
			{ramas}
			anchos={Array(niveles).fill(lado)}
			entre={Array(niveles - 1).fill(entre)}
			renglon={lado + 3}
		>
			{#snippet caja(i)}
				<span class={['pregunta', ramas[i]!.estado]} style:--lado="{lado}px">
					{preguntas[i]!.n}
				</span>
			{/snippet}
		</Arbol>
	{/if}
	<div class="cuaderno">
		<code>vistos</code>
		{#each peldanos as peldano (peldano)}
			{const valor = $derived(apuntado.get(peldano))}
			<span class={['hoja', { escrita: valor !== undefined, leida: leida === peldano }]}>
				<small>{peldano}</small>{valor ?? ''}
			</span>
		{/each}
	</div>
</div>
{#if alCambiar}
	<Tamano
		que="Peldaño"
		tamanos={[3, 4, 5, 6, 7]}
		elegido={n}
		alElegir={(cual) => alCambiar([`${cual}`, '{}'], fin)}
	/>
{/if}

<style>
	.pregunta {
		display: block;
		width: var(--lado);
		font: 500 0.75rem / calc(var(--lado) - 2px) var(--mono);
		text-align: center;
		background: var(--papel);
		border: 1px solid var(--acento);
		border-radius: 50%;
		transition:
			background 0.3s,
			border-color 0.3s,
			color 0.3s;
	}
	.pregunta.pendiente {
		font-weight: 400;
		color: var(--gris);
		border-color: var(--linea);
	}
	.pregunta:is(.acabada, .ahora) {
		background: var(--tinte);
	}
	.pregunta.ahora {
		box-shadow: 0 0 0 1px var(--acento);
	}
	.cuaderno {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: 3px;
		margin-top: 1rem;
	}
	code {
		margin-right: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.hoja {
		display: grid;
		justify-items: center;
		width: 1.625rem;
		height: 2.375rem;
		padding-top: 0.1875rem;
		font: 500 0.8125rem/1.1875rem var(--mono);
		border: 1px solid var(--linea);
		border-radius: 4px;
		transition:
			background 0.3s,
			border-color 0.3s;
	}
	.hoja small {
		font: 400 0.625rem/0.75rem var(--mono);
		color: var(--gris);
	}
	.escrita {
		border-color: var(--tenue);
	}
	.leida {
		background: var(--tinte);
		border-color: var(--acento);
	}
</style>
