<script lang="ts">
	import X from '@lucide/svelte/icons/x';
	import { onMount, tick } from 'svelte';
	import { resolve } from '$app/paths';
	import { cifras } from '#lib/figuras/numeros.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { contar, estados, hasta, vueltas, type Dicho, type Seguido } from '#lib/pasos.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { explicarBloque, mensajeDe } from '#lib/python/errores.ts';
	import { resaltar } from '#lib/resaltar.ts';
	import Casillas from './Casillas.svelte';
	import Codigo from './Codigo.svelte';
	import Mandos from './Mandos.svelte';
	import Tabla from './Tabla.svelte';
	import Variables from './Variables.svelte';

	/** Una función o un bloque del cuaderno, línea a línea. */
	interface Props {
		/** Los algoritmos de la librería, con su ficha. */
		funciones: { nombre: string; id: string }[];
	}
	let { funciones }: Props = $props();

	const id = $props.id();
	const cuaderno = $derived(enCurso());
	// La tarjeta se hace de nuevo cada vez que se pide seguir otra cosa.
	const { nombre, codigo, antes: datos } = mesa.siguiendo!;
	const ficha = $derived(funciones.find((una) => una.nombre === nombre)?.id);
	const firma = $derived(
		cuaderno.definido.nombres.find((uno) => uno.nombre === nombre)?.texto ?? ''
	);
	/** Los datos que pide: `(a, b)`. */
	const pide = $derived(/\((.+)\)/.exec(firma)?.[1] ?? '');

	let llamada = $state(codigo || `${nombre}()`);
	let seguido = $state.raw<Seguido | null>(null);
	let siguiendo = $state(false);
	/** Lo que impide seguirlo. */
	let fallo = $state<{ explicacion: string; original?: string } | null>(null);
	let actual = $state(0);
	let mandos = $state<ReturnType<typeof Mandos>>();
	let campo = $state<HTMLInputElement>();
	let tarjeta = $state<HTMLElement>();
	let zona = $state<HTMLElement>();

	const valores = $derived(seguido ? estados(seguido.pasos) : []);
	const paso = $derived(seguido?.pasos[actual]);
	const { antes, ahora } = $derived(valores[actual] ?? { antes: undefined, ahora: {} });
	const llamadas = $derived(seguido && paso ? hasta(seguido.marcos, paso.marco) : []);
	const frases = $derived(
		paso ? contar(paso, antes, nombre ? (llamadas.at(-1) ?? null) : null) : []
	);
	const tabla = $derived(seguido && vueltas(seguido, valores));

	/** Lo que se dibuja, y lo que se queda en un número o en un texto. */
	const dibujada = ({ casillas, filas }: Dicho) => !!(casillas ?? filas);
	const dibujos = $derived(Object.entries(ahora).filter(([, valor]) => dibujada(valor)));
	const escritas = (cuales: typeof ahora | undefined) =>
		cuales &&
		Object.fromEntries(
			Object.entries(cuales).flatMap(([suyo, valor]) =>
				ahora[suyo] && dibujada(ahora[suyo]) ? [] : [[suyo, valor.texto]]
			)
		);
	const sueltas = $derived(escritas(ahora) ?? {});
	/** Dónde está cada nombre que el código usa como posición. */
	const marcar = (nombres: string[] = []) =>
		Object.fromEntries(
			nombres.flatMap((suyo) => {
				const n = ahora[suyo]?.texto ?? '';
				return /^-?\d+$/.test(n) ? [[suyo, Number(n)]] : [];
			})
		);
	const marcas = (lista: string): [Record<string, number>, Record<string, number>] => {
		const [filas, columnas] = seguido?.posiciones[lista] ?? [];
		return [marcar(filas), marcar(columnas)];
	};

	const error = $derived(seguido?.error ? sinLugar(seguido.error) : null);
	/** La línea ya está señalada en el código: del error solo hace falta el motivo. */
	function sinLugar(fallo: NonNullable<Seguido['error']>) {
		return explicarBloque({ ...fallo, linea: null, bloque: null, archivo: null }, null);
	}
	const final = $derived.by(() => {
		if (!seguido) return '';
		const { pasos, total, detenido } = seguido;
		const vistos = total > pasos.length ? ` Se ven los primeros ${cifras(pasos.length)}.` : '';
		if (detenido)
			return `Se paró sola: después de ${cifras(total)} pasos no había terminado.${vistos}`;
		return vistos && `Fueron ${cifras(total)} pasos.${vistos}`;
	});

	const NO = {
		falta: () => `${nombre} no está en la memoria. Ejecuta antes el bloque que la define.`,
		cambio: () =>
			`El archivo de ${nombre} cambió después de importarla. Ejecuta otra vez su import.`
	};
	/** Cambia cada vez: si se pide otra cosa mientras tanto, lo de antes ya no se enseña. */
	let turno = 0;
	async function seguir(lo = llamada) {
		const este = ++turno;
		llamada = lo;
		siguiendo = true;
		fallo = null;
		try {
			const r = await cuaderno.seguir(lo, nombre, datos);
			if (este !== turno) return;
			seguido = null;
			if ('no' in r) fallo = { explicacion: NO[r.no]() };
			else if (!('pasos' in r)) fallo = sinLugar(r.error);
			else if (r.pasos.length) {
				seguido = r;
				actual = 0;
				await tick();
				aLaVista();
			} else if (r.error) fallo = sinLugar(r.error);
			else if (r.perezosa)
				fallo = {
					explicacion: `${nombre} usa yield, y no calcula nada hasta que se le piden sus valores.`
				};
			else fallo = { explicacion: `Esa línea no llega a entrar en ${nombre}.` };
		} catch (error) {
			if (este !== turno) return;
			fallo = { explicacion: mensajeDe(error) };
		}
		siguiendo = false;
	}

	/** La tarjeta entera o, si no cabe, desde el código: lo que se mira al avanzar. */
	function aLaVista() {
		const cabe = (tarjeta?.offsetHeight ?? 0) < (tarjeta?.closest('.corre')?.clientHeight ?? 0);
		if (cabe) tarjeta?.scrollIntoView({ block: 'nearest' });
		else zona?.scrollIntoView({ block: 'start' });
	}

	/** Va a la próxima vez que pasa por una línea y, tras la última, a la primera. */
	function irA(linea: number) {
		const pasos = seguido?.pasos ?? [];
		const pasa = (_: unknown, i: number) => pasos[i]!.linea === linea;
		const siguiente = pasos.findIndex((p, i) => i > actual && pasa(p, i));
		const cual = siguiente < 0 ? pasos.findIndex(pasa) : siguiente;
		mandos?.parar();
		if (cual >= 0) actual = cual;
	}

	// Un código largo se desplaza solo para que la línea por la que va se vea siempre.
	let caja = $state<HTMLDivElement>();
	$effect(() => {
		const linea = paso && caja?.querySelectorAll<HTMLElement>('.linea')[paso.linea - 1];
		if (!caja || !linea) return;
		const [suya, toda] = [linea.getBoundingClientRect(), caja.getBoundingClientRect()];
		if (suya.top < toda.top) caja.scrollTop -= toda.top - suya.top + suya.height;
		else if (suya.bottom > toda.bottom) caja.scrollTop += suya.bottom - toda.bottom + suya.height;
	});

	onMount(async () => {
		if (codigo || !pide) return seguir().then(() => mandos?.enfocar());
		// Falta decirle los datos: el cursor, entre los paréntesis.
		campo?.focus({ preventScroll: true });
		campo?.setSelectionRange(llamada.length - 1, llamada.length - 1);
	});
</script>

<section aria-labelledby={id} bind:this={tarjeta}>
	<div class="cabeza">
		<h2 {id}>
			{#if nombre}<code>{nombre}</code>, paso a paso{:else}El bloque, paso a paso{/if}
		</h2>
		{#if ficha}
			<a href={resolve('/fichas/[ficha]/[paso]', { ficha, paso: 'ejecutar' })}>
				Con su dibujo, en la ficha
			</a>
		{/if}
		<button
			type="button"
			class="icono"
			aria-label="Cerrar"
			title="Cerrar"
			onclick={() => (mesa.siguiendo = null)}
		>
			<X />
		</button>
	</div>
	{#if nombre}
		<form
			class="fila"
			onsubmit={(evento) => {
				evento.preventDefault();
				seguir();
			}}
		>
			<label>
				Llamada
				<input
					bind:this={campo}
					bind:value={llamada}
					autocomplete="off"
					autocapitalize="off"
					spellcheck="false"
				/>
			</label>
			<button disabled={!llamada.trim()}>Seguir</button>
			{#if pide}<p class="nota">Pide <code>{pide}</code>.</p>{/if}
		</form>
	{/if}
	{#if fallo}
		<div class="fallo" role="status">
			<p class="aviso">{fallo.explicacion}</p>
			{#if fallo.original}<pre>{fallo.original}</pre>{/if}
			{#if fallo.explicacion.includes('yield')}
				<button type="button" onclick={() => seguir(`list(${llamada})`)}>
					Seguir <code>list({llamada})</code>
				</button>
			{/if}
		</div>
	{:else if siguiendo && !seguido}
		<p class="nota" role="status">Siguiendo…</p>
	{/if}

	{#if seguido && paso}
		<div class="mesa" bind:this={zona}>
			<div class="codigo">
				{#if seguido.marcos.length > 1}
					<p class="llamadas" aria-label="Llamadas a medias">
						{#if llamadas.length > 4}<span>{llamadas.length - 4} más ›</span>{/if}
						{#each llamadas.slice(-4) as una, i (i)}
							{#if i}<span aria-hidden="true">›</span>{/if}
							<code class={{ esta: i === Math.min(llamadas.length, 4) - 1 }}>{una}</code>
						{/each}
					</p>
				{/if}
				<div class="renglones" bind:this={caja}>
					<Codigo lineas={resaltar(seguido.codigo)} activa={paso.linea} alTocar={irA} suelto />
				</div>
			</div>
			<div class="valores">
				{#each dibujos as [suyo, valor] (suyo)}
					<div>
						<code class="nombre">{suyo}</code>
						<Casillas nombre={suyo} {valor} antes={antes?.[suyo]} marcas={marcas(suyo)} />
					</div>
				{/each}
				<Variables variables={sueltas} previas={escritas(antes)} />
			</div>
		</div>
		<div class="responde">
			<p class="frase" aria-live="polite">
				{#each frases as { textos, codigos }, i (i)}
					{#each textos as texto, j (j)}
						{texto}{#if j < codigos.length}<code>{codigos[j]}</code>{/if}
					{/each}{' '}
				{/each}
			</p>
			{#if paso.falla && error}
				<p class="aviso">{error.explicacion}</p>
				<pre>{error.original}</pre>
			{/if}
			<Mandos bind:this={mandos} bind:actual cuantos={seguido.pasos.length} />
			{#if final}<p class="nota">{final}</p>{/if}
		</div>
		{#if tabla}
			<details>
				<summary>Vuelta por vuelta</summary>
				<Tabla {...tabla} nombre="vuelta por vuelta" />
			</details>
		{/if}
	{/if}
</section>

<style>
	section {
		container-type: inline-size;
		padding: 0.75rem 1.25rem 1.25rem;
		background: var(--pieza);
		border: 1px solid var(--acento);
		border-radius: 8px;
	}
	.cabeza {
		display: flex;
		gap: 1rem;
		align-items: center;
	}
	h2 {
		flex: 1;
		margin: 0;
		font-size: 1.0625rem;
	}
	h2 code {
		font-size: inherit;
	}
	.cabeza a {
		font-size: 0.875rem;
	}
	.cabeza button {
		margin-right: -0.5rem;
	}
	form {
		align-items: end;
		margin-top: 0.5rem;
	}
	form label {
		flex: 0 1 22rem;
	}
	form input {
		width: 100%;
		font-family: var(--mono);
	}
	form .nota {
		align-self: center;
		margin: 1.4rem 0 0;
	}
	.fallo {
		margin-top: 0.75rem;
	}
	.fallo p,
	.responde .aviso {
		margin: 0 0 0.35rem;
	}
	pre {
		margin: 0 0 0.75rem;
		font: 0.8125rem/1.6 var(--mono);
		color: var(--gris);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.mesa {
		display: grid;
		grid-template-columns: fit-content(58%) minmax(0, 1fr);
		gap: 1.25rem;
		align-items: start;
		margin-top: 1rem;
		scroll-margin-top: 0.75rem;
	}
	.codigo {
		min-width: 0;
		overflow: hidden;
		border: 1px solid var(--linea);
		border-radius: 7px;
	}
	.renglones {
		max-height: 24rem;
		overflow-y: auto;
	}
	.llamadas {
		display: flex;
		flex-wrap: wrap;
		gap: 0.15rem 0.45rem;
		margin: 0;
		padding: 0.5rem 0.75rem;
		font-size: 0.8125rem;
		color: var(--gris);
		border-bottom: 1px solid var(--linea);
	}
	.llamadas code {
		font-size: inherit;
	}
	.esta {
		font-weight: 600;
		color: var(--texto);
	}
	/* Lo que ocupan los valores cambia a cada paso: que no mueva el código. */
	.valores {
		display: grid;
		gap: 0.75rem;
		contain: inline-size;
	}
	.valores :global(dl > div:not(.lista)) {
		flex: 0 1 auto;
		min-width: 5rem;
	}
	.nombre {
		font-size: 0.8125rem;
		color: var(--gris);
	}
	/* Los mandos y la frase están a la vista aunque el código no quepa entero. */
	.responde {
		position: sticky;
		z-index: 1;
		bottom: calc(-1 * var(--pie, 0px));
		container-type: inline-size;
		margin: 1rem -1.25rem 0;
		padding: 0.85rem 1.25rem;
		background: var(--pieza);
		border-top: 1px solid var(--linea);
	}
	.frase {
		min-height: 1.6em;
		margin: 0 0 0.5rem;
		font-size: 1rem;
		line-height: 1.6;
	}
	.responde .nota {
		margin: 0.6rem 0 0;
	}
	details {
		margin-top: 0.5rem;
	}
	summary {
		padding: 0.35rem 0;
		font-size: 0.875rem;
	}
	@container (max-width: 38rem) {
		.mesa {
			grid-template-columns: minmax(0, 1fr);
			gap: 0.75rem;
		}
		/* Que quepan a la vez el código, los valores y los mandos: el código se desplaza solo. */
		.renglones {
			max-height: 12.5rem;
		}
		form .nota {
			display: none;
		}
		form label {
			flex: 1 1 0;
			min-width: 0;
		}
		.responde {
			margin-top: 0.75rem;
			padding-block: 0.6rem;
		}
	}
</style>
