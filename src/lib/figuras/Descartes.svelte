<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { leer } from './numeros.ts';

	/** quickselect: en cada vuelta se separan en tres, y solo un grupo sigue en juego. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	interface Persona {
		id: number;
		tiempo: number;
	}
	const primero = $derived(recorrido.pasos[0]!.variables);
	const todas = $derived(
		(leer(primero.lista) as number[]).map((tiempo, id): Persona => ({ id, tiempo }))
	);
	const puesto = $derived(Number(primero.k));
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const encontrada = $derived(fin || paso.linea === 13);
	/** En la 6 y la 7, el pivote que se ve es el de la vuelta anterior. */
	const pivote = $derived(
		(paso.linea >= 8 && paso.linea <= 15) || fin ? Number(paso.variables.pivote) : null
	);

	const separar = (grupo: Persona[], p: number) =>
		[
			grupo.filter(({ tiempo }) => tiempo < p),
			grupo.filter(({ tiempo }) => tiempo === p),
			grupo.filter(({ tiempo }) => tiempo > p)
		] as const;
	/** Las olvidadas de delante, las que siguen en juego y las olvidadas de detrás. */
	const grupos = $derived.by(() => {
		let [delante, quedan, detras]: Persona[][] = [[], todas, []];
		for (const { linea, variables } of recorrido.pasos.slice(0, actual)) {
			if (linea !== 11 && linea !== 15) continue;
			const [menores, iguales, mayores] = separar(quedan!, Number(variables.pivote));
			if (linea === 11) [quedan, detras] = [menores, [...iguales, ...mayores, ...detras!]];
			else [delante, quedan] = [[...delante!, ...menores, ...iguales], mayores];
		}
		return { delante: delante!, quedan: quedan!, detras: detras! };
	});
	/** Las de ahora, según lo que ya se ha separado. */
	const partes = $derived.by(() => {
		const { quedan } = grupos;
		if (pivote === null || (paso.linea < 9 && !fin)) return [[], quedan, []];
		const [menores, iguales, mayores] = separar(quedan, pivote);
		return paso.linea === 9
			? [menores, quedan.filter(({ tiempo }) => tiempo >= pivote), []]
			: [menores, iguales, mayores];
	});
	const fila = $derived([...grupos.delante, ...partes.flat(), ...grupos.detras]);
	const separadas = $derived(pivote !== null && (paso.linea >= 10 || fin));
	const letreros = $derived(
		separadas && !fin
			? [
					{ que: 'antes', desde: grupos.delante.length, cuantas: partes[0]!.length },
					{
						que: 'después',
						desde: grupos.delante.length + partes[0]!.length + partes[1]!.length,
						cuantas: partes[2]!.length
					}
				].filter(({ cuantas }) => cuantas)
			: []
	);
	const vueltas = $derived(
		recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 7).length
	);

	const escrita = $derived(`[${todas.map(({ tiempo }) => tiempo).join(', ')}]`);
	const buscar = (k: number, semilla = primero.semilla!) =>
		alCambiar?.([escrita, `${k}`, semilla], fin);
	const centro = (lugar: number) => `${((lugar + 0.5) / todas.length) * 100}%`;
</script>

<div class="carrera" style:--cuantas={todas.length}>
	<div
		role="img"
		aria-label="Siguen en juego {grupos.quedan
			.map(({ tiempo }) => tiempo)
			.join(', ')}. Descartadas: {todas.length - grupos.quedan.length}"
	>
		{#each todas as { id, tiempo } (id)}
			{const lugar = $derived(fila.findIndex((una) => una.id === id))}
			<span
				class={[
					'persona',
					{
						sigue: !encontrada && grupos.quedan.some((una) => una.id === id),
						pivote: encontrada
							? lugar === puesto
							: pivote === tiempo && grupos.quedan.some((una) => una.id === id)
					}
				]}
				style:left={centro(lugar)}
			>
				{tiempo}
			</span>
		{/each}
		{#each letreros as { que, desde, cuantas } (que)}
			<span
				class="letrero"
				style:left="{(desde / todas.length) * 100}%"
				style:width="{(cuantas / todas.length) * 100}%"
			>
				{que}
			</span>
		{/each}
	</div>
	{#each todas as _, k (k)}
		{const pedido = $derived(k === puesto && !alElegir)}
		<svelte:element
			this={alCambiar ? 'button' : 'span'}
			type={alCambiar ? 'button' : undefined}
			role={alCambiar ? 'button' : undefined}
			tabindex={alCambiar ? 0 : undefined}
			aria-pressed={alCambiar ? pedido : undefined}
			class={['puesto', { pedido }]}
			style:left={centro(k)}
			aria-label={alCambiar ? `Puesto ${k + 1}` : undefined}
			onclick={() => buscar(k)}
		>
			{k + 1}
		</svelte:element>
	{/each}
</div>
<p>
	{#if fin}
		{vueltas === 1 ? 'En una vuelta' : `En ${vueltas} vueltas`}, y sin ordenar a las demás.
	{:else if alElegir}
		Cuenta cuántas hay en cada grupo.
	{:else}
		Abajo, los puestos. En azul, el que se busca.
	{/if}
</p>
{#if alCambiar}
	<div class="mandos">
		<button type="button" onclick={() => buscar(puesto, `${(Number(primero.semilla) || 0) + 1}`)}>
			Otros pivotes
		</button>
	</div>
{/if}

<style>
	.carrera {
		position: relative;
		height: 7.5rem;
		width: min(100%, calc(var(--cuantas) * 3.25rem));
		margin-inline: auto;
	}
	.persona,
	.puesto,
	.letrero {
		position: absolute;
		display: grid;
		place-items: center;
		font: 500 0.8125rem var(--mono);
	}
	.persona,
	.puesto {
		width: calc(100% / var(--cuantas) - 0.25rem);
		transform: translateX(-50%);
	}
	.persona {
		top: 0;
		height: 2.25rem;
		color: var(--gris);
		background: var(--papel);
		border: 1px solid var(--linea);
		border-radius: 6px;
		transition:
			left 0.6s var(--curva),
			background 0.3s,
			border-color 0.3s;
	}
	.sigue {
		color: var(--texto);
		background: var(--tinte);
		border-color: var(--acento);
	}
	.persona.pivote {
		color: var(--sobre-acento);
		background: var(--acento);
		border-color: var(--acento);
	}
	.letrero {
		top: 2.5rem;
		height: 1.25rem;
		font-size: 0.75rem;
		color: var(--gris);
		border-top: 2px solid var(--tenue);
	}
	.puesto {
		top: 4.75rem;
		min-height: 2.25rem;
		padding: 0;
		font-size: 0.75rem;
		color: var(--gris);
		background: none;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.puesto.pedido {
		color: var(--acento);
		border-color: var(--acento);
	}
	p {
		min-height: 2.5rem;
		margin: 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mandos {
		display: flex;
		justify-content: center;
	}
</style>
