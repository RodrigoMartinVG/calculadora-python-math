<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import Llegadas from './Llegadas.svelte';
	import { enMonton, lista } from './numeros.ts';
	import Nudos, { type Nudo } from './Nudos.svelte';

	/** los_menores: el árbol y la lista son la misma cosa. Lo que se cambia en uno, se cambia en la otra. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const numeros = $derived(lista(primero.numeros));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);

	const valores = (i: number) =>
		lista(`${recorrido.pasos[i]!.objetos?.todos[0]?.datos.datos ?? '[]'}`);
	/** Quién está en cada sitio en cada paso: así, al cambiarse dos, se les ve cruzarse. */
	const quienes = $derived.by(() => {
		let [ids, antes, nuevos]: [number[], string[], number] = [[], [], 0];
		return recorrido.pasos.map((_, k) => {
			const ahora = valores(k);
			ids = [...ids];
			if (ahora.length > antes.length) while (ids.length < ahora.length) ids.push(nuevos++);
			else if (ahora.length < antes.length) {
				ids[0] = ids.at(-1)!;
				ids.pop();
			} else {
				const [a, b] = ahora.flatMap((x, i) => (x === antes[i] ? [] : i));
				if (a !== undefined && b !== undefined) [ids[a], ids[b]] = [ids[b]!, ids[a]!];
			}
			antes = ahora;
			return ids;
		});
	});
	const datos = $derived(valores(actual));
	const ids = $derived(quienes[actual]!);
	const mas = $derived(Math.max(1, ...recorrido.pasos.map((_, i) => valores(i).length)));
	const pisos = $derived(enMonton(mas - 1).piso + 1);
	/** Lo ancho que es un piso lleno: el de abajo del todo. */
	const sitios = $derived(2 ** (pisos - 1));
	const i = $derived(Number(v.i));
	/** Los dos que se comparan: el que sube o baja, y con quién. */
	const pareja = $derived.by((): [number, number | null] | null => {
		if (paso.dentro === 'poner') return [i, i > 0 ? Math.floor((i - 1) / 2) : null];
		if (paso.dentro === 'quitar') return [i, Number(v.abajo)];
		return null;
	});
	const estado = $derived((k: number): Nudo['estado'] => {
		if (alElegir) return datos[k] === dicha ? 'dicha' : undefined;
		if (paso.linea === 36 && k === 0) return 'resultado';
		return pareja?.[0] === k ? 'ahora' : pareja?.[1] === k ? 'camino' : undefined;
	});
	const nudos = $derived(
		datos.map((texto, k): Nudo => ({
			id: ids[k]!,
			texto,
			...enMonton(k),
			estado: estado(k)
		}))
	);
	const uniones = $derived(
		nudos.slice(1).map((a, k) => {
			const arriba = Math.floor(k / 2);
			const toca = !!pareja && pareja.includes(k + 1) && pareja.includes(arriba);
			return {
				// Las líneas son de los sitios, no de quien los ocupa.
				de: { ...nudos[arriba]!, id: arriba },
				a: { ...a, id: k + 1 },
				...(toca && { estado: 'camino' as const })
			};
		})
	);
	/** Los que ya no están. El que sale se apunta al volver de `quitar`, pero sale al empezar. */
	const salida = $derived(
		recorrido.pasos
			.slice(0, actual)
			.flatMap(({ linea }, k) => (linea === 36 ? [valores(k)[0]!] : []))
	);
	const van = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea === 32).length
	);
	const sacando = $derived(van > numeros.length);
</script>

<Llegadas
	{numeros}
	{van}
	entrando={!sacando}
	alCambiar={alCambiar && !alElegir
		? (otros) => alCambiar([`[${otros.join(', ')}]`, primero.cuantos!], fin)
		: undefined}
/>
<div class="hueco">
	<Nudos
		{nudos}
		{uniones}
		{pisos}
		sitios={sitios * 1.25}
		dice="El montículo, como árbol: {datos.join(', ') || 'vacío'}"
		alTocar={alElegir}
	/>
	<div class="lista" style:--n={mas}>
		{#each { length: mas }, k (k)}<span class="sitio" style:--k={k}><small>{k}</small></span>{/each}
		{#each nudos as { id, texto, estado }, k (id)}
			<span class={['dato', estado]} style:--k={k}>{texto}</span>
		{/each}
	</div>
</div>
<p>
	{#if alElegir}
		Toca con quién se va a cambiar.
	{:else if sacando}
		{#if salida.length}Han salido: <b>{salida.join(', ')}</b>{:else}Todavía no ha salido ninguno.{/if}
	{:else if pareja && pareja[1] !== null}
		El del sitio {pareja[0]} se compara con el del ({pareja[0]} − 1) // 2 = {pareja[1]}.
	{/if}
</p>

<style>
	.hueco {
		margin-top: 1rem;
	}
	.lista {
		--celda: min(2.75rem, calc(100cqw / var(--n)));
		position: relative;
		width: calc(var(--n) * var(--celda));
		height: 3rem;
		margin: 0.75rem auto 0;
	}
	.sitio,
	.dato {
		position: absolute;
		left: calc(var(--k) * var(--celda));
		width: var(--celda);
		height: 2rem;
		border: 1px solid var(--linea);
	}
	.sitio + .sitio {
		border-left: 0;
	}
	small {
		position: absolute;
		top: calc(100% + 3px);
		width: 100%;
		text-align: center;
		font: 0.625rem/1 var(--mono);
		color: var(--gris);
	}
	.dato {
		display: grid;
		place-items: center;
		font: 500 0.8125rem var(--mono);
		border-color: transparent;
		animation: aparecer 0.4s;
		transition:
			left 0.4s var(--curva),
			background 0.3s,
			border-color 0.3s;
	}
	.dato.ahora {
		background: var(--tinte);
		border-color: var(--acento);
		box-shadow: 0 0 0 1px var(--acento);
	}
	.dato.camino {
		border-color: var(--acento);
	}
	.dato.dicha {
		border: 1.5px dashed var(--acento);
	}
	.dato.resultado {
		color: var(--sobre-acento);
		background: var(--acento);
	}
	p {
		min-height: 1.3125rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	b {
		font: 500 0.8125rem var(--mono);
		color: var(--texto);
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
