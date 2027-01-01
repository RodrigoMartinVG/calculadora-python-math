<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { leer } from './numeros.ts';

	/** equilibrados: debajo del texto, cada pareja con su línea. Y al lado, la pila. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const letras = $derived([...(leer(recorrido.pasos[0]!.variables.texto) as string)]);
	const pila = $derived(leer(paso.variables['abiertos.datos'] ?? '[]') as string[]);
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	const bien = $derived(paso.devuelve === 'True');
	/** Cuál se está mirando. Al terminar, la última que se miró. */
	const cual = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 18).length - 1
	);
	const PAREJA: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
	const ABREN = Object.values(PAREJA);

	/** Lo que se sabe después de leerlo: quién va con quién, cuál no encaja y cuáles quedan abiertos. */
	const leido = $derived.by(() => {
		const abiertas: number[] = [];
		const lineas: { de: number; a: number; hondo: number; mal: boolean }[] = [];
		for (const [i, letra] of letras.entries()) {
			if (ABREN.includes(letra)) abiertas.push(i);
			else if (PAREJA[letra]) {
				const de = abiertas.pop();
				const mal = de === undefined || letras[de] !== PAREJA[letra];
				if (de !== undefined) lineas.push({ de, a: i, hondo: abiertas.length, mal });
				if (mal) return { lineas, rojas: [i] };
			}
		}
		return { lineas, rojas: abiertas };
	});
	const parejas = $derived(leido.lineas);
	const honda = $derived(Math.max(0, ...parejas.map(({ hondo }) => hondo)));
	/** Ya cerradas: la de ahora, solo cuando se ha terminado de mirar. */
	const quitada = $derived(paso.linea === 17 || paso.linea === 23);
	const vistas = $derived(
		parejas.filter(({ a, mal }) => a < cual || (a === cual && (mal ? fin : quitada)))
	);
	const alta = $derived(
		Math.max(
			1,
			...recorrido.pasos.map((p) => (leer(p.variables['abiertos.datos'] ?? '[]') as []).length)
		)
	);
</script>

<div class="lectura" style:--n={letras.length} style:--alta={alta}>
	<div class="texto">
		<div class="letras">
			{#each letras as letra, i (i)}
				{const estado = $derived({
					ahora: i === cual && !fin,
					vista: i < cual || (fin && bien),
					signo: ABREN.includes(letra) || PAREJA[letra],
					mal: fin && leido.rojas.includes(i)
				})}
				{#if alCambiar && estado.signo}
					<button
						type="button"
						class={['letra', estado]}
						aria-label="Quitar {letra}, la {i + 1}.ª"
						onclick={() => alCambiar([JSON.stringify(letras.toSpliced(i, 1).join(''))], fin)}
					>
						{letra}
					</button>
				{:else}
					<span class={['letra', estado]}>{letra}</span>
				{/if}
			{/each}
		</div>
		<svg
			viewBox="0 0 {letras.length * 10} {(honda + 1) * 5 + 3}"
			preserveAspectRatio="none"
			style:height="{(honda + 1) * 11 + 6}px"
			aria-hidden="true"
		>
			{#each vistas as { de, a, hondo, mal } (a)}
				{const y = $derived((honda - hondo + 1) * 5)}
				<path class={{ mal }} d="M{de * 10 + 5} 0V{y}H{a * 10 + 5}V0" />
			{/each}
		</svg>
	</div>
	<div class="pila" role="group" aria-label="La pila: {pila.join(' ') || 'vacía'}">
		{#each pila as signo, i (i)}
			<span class={['plato', { arriba: i === pila.length - 1 && !alElegir }]} style:--piso={i}>
				{signo}
			</span>
		{/each}
		<span class="suelo">{pila.length ? 'la pila' : 'la pila, vacía'}</span>
	</div>
</div>
<p>
	{#if fin && bien}
		{parejas.length
			? 'Cada uno con su pareja, y ninguna línea cruza otra.'
			: 'No había nada que cerrar.'}
	{:else if fin && pila.length && cual === letras.length - 1 && !vistas.some(({ mal }) => mal)}
		Se ha acabado el texto y en la pila {pila.length === 1 ? 'queda uno' : `quedan ${pila.length}`}.
	{:else if fin}
		{vistas.some(({ mal }) => mal) ? 'No era su pareja.' : 'No había ninguno abierto.'}
	{/if}
	{#if alCambiar}Toca un signo del texto para quitarlo.{/if}
</p>

<style>
	.lectura {
		--lado: min(2.25rem, calc((100cqw - 7rem) / var(--n)));
		display: flex;
		align-items: end;
		justify-content: center;
		gap: 2rem;
	}
	.texto {
		align-self: center;
		width: calc(var(--n) * var(--lado));
	}
	.letras {
		display: flex;
	}
	.letra {
		display: grid;
		place-items: center;
		width: var(--lado);
		height: 2.25rem;
		min-height: 0;
		padding: 0;
		font: 500 clamp(0.75rem, calc(var(--lado) * 0.55), 1.125rem) var(--mono);
		color: var(--tenue);
		background: none;
		border: 1px solid transparent;
		border-radius: 4px;
		transition:
			color 0.3s,
			background 0.3s,
			border-color 0.3s;
	}
	.letra.signo {
		color: var(--gris);
	}
	.letra.vista {
		color: var(--gris);
	}
	.letra.vista.signo {
		color: var(--texto);
	}
	.letra.ahora {
		color: var(--texto);
		background: var(--tinte);
		border-color: var(--acento);
	}
	.letra.mal {
		color: var(--mal);
		border-color: var(--mal);
	}
	button.letra:hover {
		border-color: var(--acento);
	}
	svg {
		display: block;
		width: 100%;
		overflow: visible;
	}
	path {
		fill: none;
		stroke: var(--acento);
		stroke-width: 1.5;
		vector-effect: non-scaling-stroke;
		animation: aparecer 0.4s;
	}
	path.mal {
		stroke: var(--mal);
		stroke-dasharray: 4 3;
	}
	.pila {
		position: relative;
		flex: none;
		width: 4.5rem;
		height: calc(var(--alta) * 2rem + 1.75rem);
	}
	.plato {
		position: absolute;
		bottom: calc(1.5rem + var(--piso) * 2rem);
		left: 0.5rem;
		display: grid;
		place-items: center;
		width: 3.5rem;
		height: 1.75rem;
		font: 500 0.9375rem var(--mono);
		color: var(--gris);
		border: 1px solid var(--tenue);
		border-radius: 4px;
		animation: caer 0.35s var(--curva);
		transition:
			color 0.3s,
			border-color 0.3s;
	}
	.plato.arriba {
		color: var(--texto);
		background: var(--tinte);
		border-color: var(--acento);
	}
	.suelo {
		position: absolute;
		bottom: 0;
		width: 100%;
		padding-top: 0.125rem;
		text-align: center;
		font-size: 0.75rem;
		color: var(--gris);
		border-top: 1px solid var(--gris);
	}
	p {
		min-height: 1.3125rem;
		margin: 1rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	@container (max-width: 30rem) {
		.lectura {
			--lado: min(2.25rem, calc(100cqw / var(--n)));
			flex-direction: column;
			align-items: center;
			gap: 1rem;
		}
	}
	@keyframes caer {
		from {
			opacity: 0;
			transform: translateY(-1rem);
		}
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
