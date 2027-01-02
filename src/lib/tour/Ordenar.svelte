<script lang="ts">
	import GripVertical from '@lucide/svelte/icons/grip-vertical';
	import { tick } from 'svelte';
	import { CORTE, type Linea } from './tour.ts';

	/** Las líneas de un programa, para ponerlas en su sitio. Debajo del corte va la que sobra. */
	interface Props {
		lineas: Linea[];
		orden: number[];
		/** La que se mueve con los botones y con las flechas. */
		elegida: number | null;
		alOrdenar: (orden: number[]) => void;
		alEjecutar: () => void;
	}
	let { lineas, orden, elegida = $bindable(), alOrdenar, alEjecutar }: Props = $props();

	const corte = $derived(orden.indexOf(CORTE));
	let lista: HTMLOListElement;
	const filas = () => [...lista.children] as HTMLElement[];
	/** Lo que se dice a quien no ve la pantalla al mover una. */
	let dicho = $state('');

	function poner(de: number, a: number) {
		if (a < 0 || a >= orden.length || a === de) return;
		const nuevo = [...orden];
		nuevo.splice(a, 0, ...nuevo.splice(de, 1));
		alOrdenar(nuevo);
		const fin = nuevo.indexOf(CORTE);
		dicho = a < fin ? `Línea ${a + 1} de ${fin}` : 'Fuera del programa';
	}
	/** Al cambiar de sitio, una línea pierde el teclado: se le devuelve, para seguir con las flechas. */
	async function enfocar(cual: number) {
		await tick();
		filas()[orden.indexOf(cual)]?.querySelector('button')?.focus({ preventScroll: true });
	}
	/** Sube o baja la elegida. */
	export function mover(cuanto: -1 | 1) {
		if (elegida === null) return;
		const de = orden.indexOf(elegida);
		const conTeclado = filas()[de]?.contains(document.activeElement);
		poner(de, de + cuanto);
		if (conTeclado) enfocar(elegida);
	}
	function teclas(evento: KeyboardEvent, cual: number) {
		if (evento.key === 'Enter' && evento.shiftKey) {
			evento.preventDefault();
			alEjecutar();
		}
		const cuanto = { ArrowUp: -1, ArrowDown: 1 }[evento.key] as -1 | 1 | undefined;
		if (!cuanto) return;
		evento.preventDefault();
		elegida = cual;
		mover(cuanto);
	}

	const noPulsar = (evento: Event) => evento.stopPropagation();
	/** Mientras se arrastra: de dónde sale, dónde caería y cuánto se ha movido. */
	let arrastre = $state<{ de: number; a: number; baja: number; alto: number } | null>(null);
	function coger(evento: PointerEvent, de: number) {
		// Con el dedo, solo del asa: lo demás sirve para bajar la página.
		const asa = (evento.target as Element).closest('.asa');
		if (evento.button || (evento.pointerType !== 'mouse' && !asa)) return;
		const cajas = filas().map((fila) => fila.getBoundingClientRect());
		const centros = cajas.map(({ top, height }) => top + height / 2);
		const suya = cajas[de]!;
		const cual = orden[de]!;
		const arrastrar = ({ clientY }: PointerEvent) => {
			const baja = clientY - evento.clientY;
			if (!arrastre && Math.abs(baja) < 4) return;
			const centro = centros[de]! + baja;
			const a = centros.filter((otro, i) => i !== de && otro < centro).length;
			arrastre = { de, a, baja, alto: suya.height };
		};
		const soltar = ({ type }: PointerEvent) => {
			removeEventListener('pointermove', arrastrar);
			removeEventListener('pointerup', soltar);
			removeEventListener('pointercancel', soltar);
			if (!arrastre) return;
			const { a } = arrastre;
			arrastre = null;
			if (type === 'pointerup') poner(de, a);
			elegida = cual;
			enfocar(cual);
			// Al soltar, el navegador además pulsa la línea, y eso la dejaría sin elegir.
			addEventListener('click', noPulsar, true);
			setTimeout(() => removeEventListener('click', noPulsar, true));
		};
		addEventListener('pointermove', arrastrar);
		addEventListener('pointerup', soltar);
		addEventListener('pointercancel', soltar);
	}
	/** Cuánto se aparta cada fila para hacer sitio a la que se arrastra. */
	function aparta(i: number) {
		if (!arrastre) return 0;
		const { de, a, baja, alto } = arrastre;
		if (i === de) return baja;
		if (de < i && i <= a) return -alto;
		return a <= i && i < de ? alto : 0;
	}
</script>

<ol bind:this={lista} class={{ moviendo: arrastre }} aria-label="Las líneas del programa">
	{#each orden as cual, i (cual)}
		{#if cual === CORTE}
			<li class="corte" style:translate="0 {aparta(i)}px">Aquí abajo, la que sobra</li>
		{:else}
			<!-- Con el teclado se mueve desde el botón. -->
			<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
			<li
				class={{ fuera: i > corte, cogida: arrastre?.de === i, elegida: elegida === cual }}
				style:translate="0 {aparta(i)}px"
				onpointerdown={(evento) => coger(evento, i)}
			>
				<span class="asa" aria-hidden="true"><GripVertical /></span>
				<button
					type="button"
					aria-pressed={elegida === cual}
					title="Arrástrala, o muévela con ↑ y ↓"
					onclick={({ currentTarget }) => {
						elegida = elegida === cual ? null : cual;
						currentTarget.focus(); // en Safari, pulsar un botón no le da el teclado
					}}
					onkeydown={(evento) => teclas(evento, cual)}
				>
					<span class="numero" aria-hidden="true">{i < corte ? i + 1 : ''}</span>
					<code>{@html lineas[cual]!.html}</code>
				</button>
			</li>
		{/if}
	{/each}
</ol>
<p class="oculto" aria-live="polite">{dicho}</p>

<style>
	ol {
		margin: 0;
		padding: 0.4rem 0;
		list-style: none;
		user-select: none;
	}
	li {
		position: relative;
		display: flex;
		background: var(--pieza);
		border-left: 2px solid transparent;
	}
	.moviendo li:not(.cogida) {
		transition: translate 0.15s var(--curva);
	}
	.cogida {
		z-index: 1;
		cursor: grabbing;
		background: var(--tinte);
		outline: 1px solid var(--acento);
	}
	.elegida {
		background: var(--tinte);
		border-left-color: var(--acento);
	}
	.asa {
		display: grid;
		flex: none;
		place-items: center;
		width: 1.75rem;
		color: var(--gris);
		touch-action: none;
		cursor: grab;
	}
	button {
		flex: 1;
		justify-content: flex-start;
		align-items: baseline;
		gap: 0;
		min-width: 0;
		min-height: 0;
		padding: 0 1rem 0 0;
		font-weight: 400;
		line-height: 2;
		text-align: left;
		background: none;
		border: 0;
		border-radius: 0;
	}
	li:hover:not(.elegida, .cogida, .corte) {
		background: var(--sutil);
	}
	button:focus-visible {
		outline-offset: -2px;
	}
	.numero {
		flex: none;
		width: 1.75rem;
		padding-right: 0.75rem;
	}
	/* Una línea larga sigue debajo, metida hacia dentro, para que no parezca otra. */
	code {
		padding-left: 2ch;
		text-indent: -2ch;
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.fuera code {
		opacity: 0.65;
	}
	.corte {
		margin-top: 0.4rem;
		padding: 0.35rem 1rem 0.35rem 3.5rem;
		font-size: 0.875rem;
		color: var(--gris);
		border-top: 1px dashed var(--tenue);
	}
	@media (pointer: coarse) {
		.asa {
			width: 2.75rem;
		}
		button {
			line-height: 2.75;
		}
		.corte {
			padding-left: 4.5rem;
		}
	}
</style>
