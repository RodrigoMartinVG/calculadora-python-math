<script lang="ts">
	import ArrowDownToDot from '@lucide/svelte/icons/arrow-down-to-dot';
	import ArrowUpFromDot from '@lucide/svelte/icons/arrow-up-from-dot';
	import Flag from '@lucide/svelte/icons/flag';
	import Footprints from '@lucide/svelte/icons/footprints';
	import X from '@lucide/svelte/icons/x';
	import { onMount, tick, untrack } from 'svelte';
	import { resolve } from '$app/paths';
	import { definidas, soloDefine, ultimaLlamada } from '#lib/crear/leer.ts';
	import { cifras } from '#lib/figuras/numeros.ts';
	import { mesa, type Siguiendo, type Vigilada } from '#lib/laboratorio.svelte.ts';
	import { contarJuntas, Grabacion, type Dicho, type Marcas } from '#lib/pasos.ts';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { losQueUsa } from '#lib/archivos.ts';
	import { PROGRAMA, seguir as seguirAparte } from '#lib/python/aparte.svelte.ts';
	import { enCurso, type Pedido } from '#lib/python/cuaderno.svelte.ts';
	import { explicarBloque, mensajeDe } from '#lib/python/errores.ts';
	import CodigoPasos from './CodigoPasos.svelte';
	import Frases from './Frases.svelte';
	import Mandos from './Mandos.svelte';
	import Tabla from './Tabla.svelte';
	import Variable from './Variable.svelte';
	import Vigilar from './Vigilar.svelte';

	/** Un bloque, un archivo o una función, línea a línea, hacia delante y hacia atrás. */
	interface Props {
		que: Siguiendo;
		/** El código del bloque o del archivo. */
		codigo?: string;
		/** Cómo se llama: «El bloque 2» u `ops.py`. */
		titulo: string;
		/** Los algoritmos de la librería, con su ficha. */
		funciones?: { nombre: string; id: string }[];
		/** Si ya hay pasos que ver. Hasta entonces, el código sigue a la vista en su sitio. */
		grabado?: boolean;
		alCerrar: () => void;
	}
	let {
		que,
		codigo = '',
		titulo,
		funciones = [],
		grabado = $bindable(false),
		alCerrar
	}: Props = $props();

	const id = $props.id();
	const cuaderno = $derived(enCurso());
	const deMemoria = $derived(que.que === 'memoria' ? que : null);
	const deCaso = $derived(que.que === 'caso' ? que : null);
	const suelto = $derived(que.que === 'programa' ? que : null);
	const archivo = $derived(que.que === 'archivo' ? que.archivo : suelto && PROGRAMA);
	/** Cómo se llama el código entero. */
	const todo = $derived(suelto ? 'El programa' : archivo ? 'El archivo' : 'El bloque');
	/** Las funciones que define: se pueden ver por separado. */
	const propias = $derived(deMemoria ? [] : definidas(codigo));

	/** La función que se sigue, o vacío si es el código entero. */
	let elegida = $state(
		untrack(
			() => (deMemoria ?? deCaso)?.nombre ?? (soloDefine(codigo) ? propias.at(-1)!.nombre : '')
		)
	);
	/** Los datos que pide: `a, b`. */
	const pide = $derived.by(() => {
		if (!deMemoria) return propias.find(({ nombre }) => nombre === elegida)?.pide ?? '';
		const firma = cuaderno.definido.nombres.find(({ nombre }) => nombre === elegida)?.texto;
		return /\((.+)\)/.exec(firma ?? '')?.[1] ?? '';
	});
	/** La última vez que se la llama en ese mismo código. */
	const escrita = $derived(
		elegida && !deMemoria && !deCaso ? ultimaLlamada(codigo, [elegida]) : null
	);
	let llamada = $state('');

	const clave = $derived(
		que.que === 'bloque' ? `bloque ${que.bloque}` : que.que === 'archivo' ? que.archivo : que.nombre
	);
	const vigiladas = $derived(mesa.vigiladas[clave] ?? []);

	let grabacion = $state.raw<Grabacion | null>(null);
	let siguiendo = $state(false);
	/** Lo que impide seguirlo. */
	let fallo = $state<{ explicacion: string; original?: string } | null>(null);
	let falloVigilar = $state('');
	let actual = $state(0);
	/** La llamada que se está mirando, si no es la última. Dura lo que dura el paso. */
	let mirada = $state<{ paso: number; marco: number } | null>(null);

	let mandos = $state<ReturnType<typeof Mandos>>();
	let campo = $state<HTMLInputElement>();
	let seccion = $state<HTMLElement>();
	let guia = $state<HTMLElement>();

	const g = $derived(grabacion);
	const paso = $derived(g?.pasos[actual]);
	const camino = $derived(g && paso ? g.camino(paso.marco) : []);
	const deArriba = $derived(mirada?.paso === actual ? mirada.marco : null);
	/** El paso en el que está lo que se enseña: el actual, o por donde va quien hizo la llamada. */
	const visto = $derived(g && deArriba !== null ? g.por(deArriba, actual) : actual);
	const lugar = $derived(g?.lugarDe(visto));
	const estado = $derived(g?.estados[visto]);
	const antes = $derived(deArriba === null ? g?.antes(actual) : undefined);
	/** Una función sola lleva los números que tiene en su bloque o en su archivo. */
	const desplazada = $derived((g?.lugarDe(actual).desde ?? 1) - 1);
	const hecho = $derived(g?.hecho(actual));
	const ahora = $derived(g?.ahora(actual));
	/** Si la línea que se acaba de hacer es del mismo código: al entrar en una función, no. */
	const hecha = $derived(deArriba === null ? (hecho?.linea ?? null) : null);
	const variables = $derived(Object.entries(estado?.valores ?? {}));

	const conMarca = $derived(vigiladas.flatMap(({ marca }, i) => (marca ? i : [])));
	const hayMarcas = $derived(
		conMarca.length > 0 ||
			!!g?.seguido.lugares.some(({ codigo: suyo }) => mesa.marcas[suyo]?.length)
	);
	const entra = $derived(g?.entrar(actual) ?? null);
	const sale = $derived(g?.salir(actual) ?? null);
	const marco = $derived(g?.pasos[visto]?.marco ?? 0);
	const tabla = $derived(g?.vueltas(marco) ?? null);
	let conTabla = $state(false);
	const nombreDe = (marco: number) =>
		g?.seguido.marcos[marco]!.llamada ?? (suelto ? todo : (archivo ?? todo));
	const ficha = $derived(
		funciones.find(
			({ nombre }) => nombre === lugar?.nombre && !propias.some((s) => s.nombre === nombre)
		)
	);

	/** Lo que vale cada nombre que el código usa como posición de una lista. */
	const marcar = (nombres: string[]) =>
		Object.fromEntries(
			nombres.flatMap((suyo) => {
				const texto = estado?.valores[suyo]?.texto;
				return texto ? [[suyo, texto]] : [];
			})
		);
	function marcas(lista: string): Marcas | null {
		const suyas = lugar?.posiciones[lista];
		return suyas ? [marcar(suyas[0]), marcar(suyas[1])] : null;
	}
	function juntas(nombre: string, { tipo = '' }: Dicho) {
		const suyas = estado?.juntas[nombre];
		const padre = g?.marcoDe(visto).padre ?? null;
		const quien = padre === null ? '' : `de ${nombreDe(padre)}`.replace('de El', 'del');
		return suyas ? contarJuntas(suyas, tipo, quien) : null;
	}

	const error = $derived(g?.seguido.error ? sinLugar(g.seguido.error) : null);
	const enCuaderno = $derived(!deCaso && !suelto);
	/** La línea ya está señalada en el código: del error solo hace falta el motivo. */
	function sinLugar(fallo: NonNullable<Grabacion['seguido']['error']>) {
		return explicarBloque({ ...fallo, linea: null, bloque: null, archivo: null }, null, enCuaderno);
	}
	const escrito = $derived(g?.salida.slice(0, g.estados[actual]!.escrito) ?? '');
	const final = $derived.by(() => {
		if (!g) return '';
		const { pasos, total, detenido, marcos } = g.seguido;
		const como = detenido
			? `Se paró sola: después de ${cifras(total)} pasos no había terminado.`
			: `Fueron ${cifras(total)} pasos.`;
		if (total <= pasos.length) return detenido ? como : '';
		return marcos[0]!.cortada
			? `${como} Se guardaron los primeros ${cifras(pasos.length)}.`
			: `${como} De lo de más adentro, solo se guardó el principio.`;
	});

	const NO = {
		falta: () =>
			deMemoria
				? `${elegida} no está en la memoria. Ejecuta antes el bloque que la define.`
				: `Al ejecutar el código no queda definida ${elegida}.`,
		cambio: () =>
			`El archivo de ${elegida} cambió después de importarla. Ejecuta otra vez su import.`,
		tarda: () => 'Lo que hay antes de la llamada tarda demasiado. Prueba a seguirlo entero.',
		expresion: () => ''
	};
	/** Qué hay que pedirle a Python. */
	function pedido(): Pedido {
		if (!elegida) return { codigo, nombre: null, archivo };
		if (deCaso) return { codigo: llamada, nombre: elegida, antes: codigo };
		const antes = deMemoria ? deMemoria.antes : codigo.slice(0, escrita?.desde ?? codigo.length);
		return { codigo: llamada, nombre: elegida, archivo, antes };
	}
	/** Cambia cada vez: si se pide otra cosa mientras tanto, lo de antes ya no se enseña. */
	let turno = 0;
	/** `desde` es el paso en el que hay que quedarse. */
	async function seguir(desde = 0) {
		const este = ++turno;
		siguiendo = true;
		fallo = null;
		falloVigilar = '';
		try {
			const encargo = { ...pedido(), vigiladas: vigiladas.map(({ texto }) => texto) };
			const r = suelto
				? await seguirAparte(encargo, { ...suelto.archivos, [PROGRAMA]: codigo })
				: deCaso
					? await seguirAparte(encargo, losQueUsa(codigo, $state.snapshot(almacen.archivos)))
					: await cuaderno.seguir(encargo);
			if (este !== turno) return;
			if ('no' in r && r.no === 'expresion') {
				const mala = vigiladas.at(-1)!.texto;
				mesa.vigiladas[clave] = vigiladas.slice(0, -1);
				falloVigilar = `${mala} no es una expresión de Python.`;
				siguiendo = false;
				return;
			}
			grabacion = null;
			if ('no' in r) fallo = { explicacion: NO[r.no]() };
			else if (!('pasos' in r)) {
				const suyo = suelto ? null : r.error.archivo;
				fallo = explicarBloque({ ...r.error, bloque: null, archivo: suyo }, null, enCuaderno);
			} else if (r.pasos.length) {
				const primera = !grabado;
				grabacion = new Grabacion(r);
				actual = Math.min(desde, r.pasos.length - 1);
				if (primera) tick().then(colocar);
			} else if (r.error) fallo = sinLugar(r.error);
			else if (r.perezosa)
				fallo = {
					explicacion: `${elegida} usa yield, y no calcula nada hasta que se le piden sus valores.`
				};
			else fallo = { explicacion: `Esa línea no llega a entrar en ${elegida}.` };
		} catch (error) {
			if (este !== turno) return;
			fallo = { explicacion: mensajeDe(error) };
		}
		siguiendo = false;
	}

	/** Que se vea todo a la vez. En un teléfono solo cabe con los mandos arriba. */
	function colocar() {
		if (seccion && seccion.clientWidth < 512) guia?.scrollIntoView({ block: 'start' });
		else seccion?.scrollIntoView({ block: 'nearest' });
	}

	/** Empieza con lo elegido. Si faltan los datos de la llamada, los pide. */
	async function empezar() {
		turno++;
		grabacion = null;
		fallo = null;
		siguiendo = false;
		llamada =
			elegida && ((deCaso?.llamada ?? deMemoria?.codigo ?? escrita?.codigo) || `${elegida}()`);
		if (!elegida || !pide || !llamada.endsWith('()')) {
			await seguir();
			await tick();
			mandos?.enfocar();
			return;
		}
		await tick();
		// El cursor, entre los paréntesis.
		campo?.focus({ preventScroll: true });
		campo?.setSelectionRange(llamada.length - 1, llamada.length - 1);
	}

	function vigilar(nuevas: Vigilada[]) {
		const cambian = nuevas.length !== vigiladas.length;
		mesa.vigiladas[clave] = nuevas;
		// Con otras expresiones hay que grabarlo de nuevo. Los pasos son los mismos.
		if (cambian) seguir(actual);
	}
	function marcarLinea(linea: number) {
		if (!lugar) return;
		const suyas = mesa.marcas[lugar.codigo] ?? [];
		mesa.marcas[lugar.codigo] = suyas.includes(linea)
			? suyas.filter((otra) => otra !== linea)
			: [...suyas, linea];
	}
	/** El paso en el que se buscó la marca y ya no había más. */
	let sinMarca = $state<number | null>(null);
	function hastaLaMarca() {
		const llega = g!.hastaLaMarca(actual, mesa.marcas, conMarca);
		if (llega === null) sinMarca = actual;
		else mandos?.mover(llega);
	}

	const TECLAS: Record<string, () => number | null> = {
		ArrowRight: () => g!.siguiente(actual),
		ArrowLeft: () => g!.anterior(actual),
		ArrowDown: () => entra,
		ArrowUp: () => sale
	};
	function alPulsar(evento: KeyboardEvent) {
		const donde = evento.target as HTMLElement;
		if (evento.ctrlKey || evento.metaKey || evento.altKey || !g) return;
		// Donde se escribe o se desplaza, las flechas son de ahí.
		if (donde.closest('input, select, [role="region"], pre')) return;
		const mover = TECLAS[evento.key];
		if (!mover) return;
		evento.preventDefault();
		mandos?.mover(mover());
	}

	onMount(() => void empezar());
	$effect(() => {
		grabado = !!grabacion;
	});
</script>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<!-- En Safari un botón no se queda con el teclado al pulsarlo con el ratón: se lo queda la sección. -->
<section class="pieza" aria-labelledby={id} tabindex="-1" bind:this={seccion} onkeydown={alPulsar}>
	<div class="cabecera">
		<Footprints />
		<h2 {id}>{titulo}, paso a paso</h2>
		{#if propias.length && !deCaso}
			<label>
				<span class="oculto">Qué seguir</span>
				<select bind:value={elegida} onchange={empezar}>
					<option value="">{todo} entero</option>
					{#each propias as { nombre } (nombre)}<option value={nombre}>Solo {nombre}</option>{/each}
				</select>
			</label>
		{/if}
		<button type="button" class="icono" aria-label="Cerrar" title="Cerrar" onclick={alCerrar}>
			<X />
		</button>
	</div>
	{#if elegida}
		<form
			class="llamada"
			onsubmit={async (evento) => {
				evento.preventDefault();
				await seguir();
				await tick();
				mandos?.enfocar();
			}}
		>
			<label for="{id}-llamada">Llamada</label>
			<input
				id="{id}-llamada"
				bind:this={campo}
				bind:value={llamada}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
			/>
			<button class={{ principal: !g }} disabled={!llamada.trim()}>Seguir</button>
			{#if pide}<p>Pide <code>{pide}</code></p>{/if}
		</form>
	{/if}
	{#if fallo}
		<div class="fallo" role="status">
			<p class="aviso">{fallo.explicacion}</p>
			{#if fallo.original}<pre>{fallo.original}</pre>{/if}
			{#if fallo.explicacion.includes('yield')}
				<button
					type="button"
					onclick={() => {
						llamada = `list(${llamada})`;
						seguir();
					}}
				>
					Seguir <code>list({llamada})</code>
				</button>
			{:else if !elegida}
				<button type="button" onclick={empezar}>Volver a intentarlo</button>
			{/if}
		</div>
	{:else if siguiendo && !g}
		<p class="fallo nota" role="status">Siguiendo…</p>
	{/if}

	{#if g && paso && lugar && estado && hecho && ahora}
		<div class="guia" bind:this={guia}>
			<Mandos
				bind:this={mandos}
				bind:actual
				cuantos={g.pasos.length}
				siguiente={g.siguiente}
				anterior={g.anterior}
			>
				<button
					type="button"
					class="otro"
					title="Entrar en la función a la que se llama (↓)"
					disabled={entra === null}
					onclick={() => mandos?.mover(entra)}
				>
					<ArrowDownToDot /><span>Entrar</span>
				</button>
				<button
					type="button"
					class="otro"
					title="Terminar esta función y volver a quien la llamó (↑)"
					disabled={sale === null}
					onclick={() => mandos?.mover(sale)}
				>
					<ArrowUpFromDot /><span>Salir</span>
				</button>
				{#if hayMarcas}
					<button
						type="button"
						class="otro"
						title="Avanzar hasta la próxima marca"
						onclick={hastaLaMarca}
					>
						<Flag /><span>Hasta la marca</span>
					</button>
				{/if}
			</Mandos>
			{#if sinMarca === actual}
				<p class="nota" role="status">
					{g.seguido.detenido || g.seguido.total > g.seguido.pasos.length
						? 'No se llega a la marca en los pasos que se guardan, los primeros.'
						: 'De aquí al final ya no se pasa por la marca.'}
				</p>
			{/if}
			<dl aria-live="polite">
				<div class="hecho">
					<dt>Hecho</dt>
					<dd>
						{#if hecho.linea}<span class="donde">línea {hecho.linea + desplazada}</span>{/if}
						<Frases frases={hecho.frases} />
						{#if paso.falla && error && actual === g.pasos.length - 1}
							<span class="aviso">{error.explicacion}</span>
						{/if}
					</dd>
				</div>
				<div class="ahora">
					<dt>Ahora</dt>
					<dd>
						{#if ahora.linea}<span class="donde">línea {ahora.linea + desplazada}</span>{/if}
						<Frases frases={ahora.frases} />
					</dd>
				</div>
			</dl>
		</div>
		<div class="mesa">
			<div class="lado">
				<div class="cabecera camino" role="group" aria-label="Llamadas a medias">
					{#each camino as uno, i (uno)}
						{#if camino.length <= 4 || !i || i > camino.length - 3}
							{#if i}<span aria-hidden="true">›</span>{/if}
							<button
								type="button"
								aria-current={(deArriba ?? paso.marco) === uno ? 'true' : undefined}
								title="Ver cómo está {nombreDe(uno)}"
								onclick={() => (mirada = uno === paso.marco ? null : { paso: actual, marco: uno })}
							>
								{nombreDe(uno)}
							</button>
						{:else if i === 1}
							<span>› {camino.length - 3} más</span>
						{/if}
					{/each}
					{#if ficha}
						<a href={resolve('/fichas/[ficha]/[paso]', { ficha: ficha.id, paso: 'ejecutar' })}>
							Su ficha
						</a>
					{/if}
				</div>
				<CodigoPasos
					codigo={lugar.codigo}
					desde={lugar.desde}
					activa={g.pasos[visto]!.linea}
					{hecha}
					marcas={mesa.marcas[lugar.codigo] ?? []}
					alTocar={(linea) => mandos?.mover(g.porLaLinea(visto, lugar.codigo, linea))}
					alMarcar={marcarLinea}
				/>
			</div>
			<div class="lado">
				<p class="cabecera variables">Variables</p>
				{#each variables as [nombre, valor] (nombre)}
					<Variable
						{nombre}
						{valor}
						antes={antes?.[nombre]}
						cambio={!!antes && antes[nombre] !== valor}
						marcas={marcas(nombre)}
						juntas={juntas(nombre, valor)}
						historia={() => g.historia(marco, nombre)}
						actual={visto}
						alIr={(a) => mandos?.mover(a)}
					/>
				{:else}
					<p class="nada">Todavía no hay ninguna.</p>
				{/each}
				<div class="vigilar">
					<Vigilar
						{vigiladas}
						valores={siguiendo ? [] : vigiladas.map((_, i) => estado.vigila[i] ?? null)}
						fallo={falloVigilar}
						alCambiar={vigilar}
					/>
				</div>
			</div>
		</div>
		{#if g.salida}
			<div class="responde">
				<p class="titulo">Lo que escribe{escrito ? '' : ': todavía nada'}</p>
				<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
				<pre tabindex="0">{escrito}</pre>
			</div>
		{/if}
		{#if tabla}
			<details bind:open={conTabla}>
				<summary>Vuelta por vuelta</summary>
				{#if conTabla}<Tabla {...tabla} nombre="vuelta por vuelta" />{/if}
			</details>
		{/if}
		{#if final}<p class="nota final">{final}</p>{/if}
	{/if}
</section>

<style>
	section:focus {
		outline: none;
	}
	section {
		scroll-margin: 1.25rem;
		container-type: inline-size;
		border-color: var(--acento);
	}
	h2 {
		flex: 1;
		min-width: 0;
		margin: 0;
		overflow: hidden;
		font: inherit;
		color: var(--texto);
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.cabecera .icono {
		margin-right: -0.6rem;
	}
	select {
		max-width: 12rem;
		min-height: 1.875rem;
		padding: 0 0.4rem;
		font: 0.8125rem var(--letra);
		border-color: var(--linea);
	}
	.llamada {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem 0.75rem;
		align-items: center;
		padding: 0.6rem 1rem;
		font-size: 0.875rem;
		border-bottom: 1px solid var(--linea);
	}
	.llamada label {
		color: var(--gris);
	}
	.llamada input {
		flex: 0 1 22rem;
	}
	.llamada :is(input, button) {
		min-height: 2.25rem;
		font-size: 0.875rem;
	}
	.llamada p {
		margin: 0;
		color: var(--gris);
	}
	.fallo {
		margin: 0;
		padding: 0.85rem 1rem;
	}
	.fallo p {
		margin: 0 0 0.35rem;
	}
	pre {
		margin: 0;
		font: 0.8125rem/1.6 var(--mono);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}
	.fallo pre {
		margin-bottom: 0.75rem;
		color: var(--gris);
	}
	/* Los mandos y las frases están siempre a la vista y en el mismo sitio. */
	.guia {
		position: sticky;
		z-index: 1;
		top: -1rem;
		container-type: inline-size;
		padding: 0.6rem 1rem 0.5rem;
		background: var(--pieza);
		border-bottom: 1px solid var(--linea);
	}
	.guia :global(.mandos button) {
		min-height: 2.25rem;
		font-size: 0.875rem;
	}
	.guia :global(.mandos .icono) {
		width: 2.25rem;
	}
	.guia :global(.mandos input) {
		height: 2.25rem;
	}
	.otro {
		padding: 0 0.7rem;
		font-weight: 400;
	}
	dl {
		display: grid;
		gap: 0.15rem;
		margin: 0.5rem 0 0;
		font-size: 0.9375rem;
	}
	dl div {
		display: grid;
		grid-template-columns: 3.75rem minmax(0, 1fr);
		line-height: 1.6;
	}
	dt {
		font-size: 0.8125rem;
		line-height: 1.85;
		color: var(--gris);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	/* Sitio para dos líneas: que al avanzar no se mueva lo de debajo. */
	.hecho dd {
		min-height: 3.2em;
	}
	.ahora :is(dt, dd :global(code)) {
		color: var(--acento);
	}
	.donde {
		margin-right: 0.35rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mesa {
		display: grid;
		grid-template-columns: minmax(0, 1.15fr) minmax(0, 1fr);
	}
	.lado {
		min-width: 0;
	}
	.lado + .lado {
		border-left: 1px solid var(--linea);
	}
	.lado > .cabecera {
		min-height: 2.125rem;
		background: var(--resultado);
	}
	/* En una fila, aunque las llamadas sean largas: si no, el código bajaría al entrar. */
	.camino {
		gap: 0.3rem;
	}
	.camino > :is(span, a) {
		flex: none;
	}
	.camino button {
		display: block;
		flex: 0 1 auto;
		min-width: 2rem;
		min-height: 1.75rem;
		padding: 0 0.3rem;
		overflow: hidden;
		font: 0.8125rem var(--mono);
		color: var(--gris);
		text-overflow: ellipsis;
		white-space: nowrap;
		border: 0;
		border-radius: 4px;
	}
	.camino button:hover {
		background: var(--sutil);
	}
	.camino [aria-current] {
		flex-shrink: 0.3;
		font-weight: 600;
		color: var(--texto);
	}
	.camino a {
		margin-left: auto;
	}
	.nada {
		margin: 0;
		padding: 0.5rem 0.75rem 0.75rem;
		font-size: 0.875rem;
		color: var(--gris);
	}
	.vigilar {
		border-top: 1px solid var(--linea);
	}
	.responde {
		border-radius: 0;
	}
	.titulo {
		margin: 0 0 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	/* Lo que se escribe va creciendo: con sitio para lo primero. */
	.responde pre {
		min-height: 1.6em;
		max-height: 12rem;
		overflow: auto;
	}
	details {
		border-top: 1px solid var(--linea);
	}
	summary {
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
	}
	details > :global(.caja) {
		margin: 0 1rem 1rem;
	}
	.final {
		margin: 0;
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
		border-top: 1px solid var(--linea);
	}
	@container (max-width: 40rem) {
		.mesa {
			grid-template-columns: minmax(0, 1fr);
		}
		.lado + .lado {
			border-top: 1px solid var(--linea);
			border-left: 0;
		}
		/* Que quepan a la vez los mandos, el código y los valores. */
		.mesa :global(.codigo) {
			max-height: clamp(7.75rem, 20svh, 10rem);
		}
		.llamada p {
			display: none;
		}
		.llamada input {
			flex: 1 1 0;
			min-width: 0;
		}
	}
	@container (max-width: 32rem) {
		/* Se ve lo que es, y la fila hace falta para las casillas. */
		.variables {
			position: absolute;
			clip-path: inset(50%);
		}
		.otro span {
			position: absolute;
			clip-path: inset(50%);
		}
	}
	@media (pointer: coarse) {
		.guia :global(.mandos :is(button, input)) {
			min-height: 2.75rem;
		}
		.guia :global(.mandos .icono),
		.otro {
			min-width: 2.75rem;
		}
	}
</style>
