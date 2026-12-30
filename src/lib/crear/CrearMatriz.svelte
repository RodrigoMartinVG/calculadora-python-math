<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Colores from '#lib/figuras/Colores.svelte';
	import Movimiento from '#lib/figuras/Movimiento.svelte';
	import { matriz } from '#lib/figuras/numeros.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import Matriz from '#lib/componentes/Matriz.svelte';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import Formula from './Formula.svelte';
	import { falloDe, importes, libre, repartir, sinVista } from './python.ts';
	import { vista } from './vista.svelte.ts';

	/** Una matriz: casilla a casilla, o cada una según su fila y su columna. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'matriz' ? hallada : null;
	const porFormula = inicial && 'formula' in inicial ? inicial : null;
	const TOPE = Math.max(12, inicial && 'casillas' in inicial ? inicial.casillas.length : 0);
	const ANCHO = Math.max(12, inicial && 'casillas' in inicial ? inicial.casillas[0]!.length : 0);

	const cuaderno = $derived(enCurso());
	const sabidos = $derived(conocidos());

	let nombre = $state(inicial?.nombre ?? libre([...'ABCDEFGHJKLMNPQRSTUVWXYZ'], conocidos()));
	let modo = $state<'mano' | 'simetrica' | 'formula'>(porFormula ? 'formula' : 'mano');
	let filas = $state(porFormula ? +porFormula.filas : 2);
	let columnas = $state(porFormula ? +porFormula.columnas : 2);
	let casillas = $state(Array.from({ length: TOPE }, () => Array<string>(ANCHO).fill('')));
	let formula = $state(porFormula?.formula ?? 'int(i == j)');
	let numpy = $state(inicial?.numpy ?? false);
	let tabla = $state<HTMLTableElement>();

	if (inicial && 'casillas' in inicial) llenar(inicial.casillas);

	const TIPOS = [
		{ id: 'ceros', texto: 'Ceros', formula: '0' },
		{ id: 'identidad', texto: 'Identidad', formula: 'int(i == j)' },
		{ id: 'diagonal', texto: 'Diagonal', formula: 'i + 1 if i == j else 0' },
		{ id: 'triangular', texto: 'Triangular', formula: 'i + j + 1 if i <= j else 0' },
		{ id: 'azar', texto: 'Al azar', formula: 'random.randint(-9, 9)' },
		{ id: 'tabla', texto: 'Por fórmula', formula: '(i + 1) * (j + 1)' }
	];
	const opciones = [
		{ id: 'mano', texto: 'A mano', hacer: () => (modo = 'mano') },
		{ id: 'simetrica', texto: 'Simétrica', hacer: reflejar },
		...TIPOS.map((tipo) => ({
			...tipo,
			hacer: () => ([modo, formula] = ['formula', tipo.formula])
		}))
	];
	const elegido = $derived(
		modo !== 'formula' ? modo : (TIPOS.find((tipo) => tipo.formula === formula)?.id ?? 'tabla')
	);

	/** Lo que hay en la cuadrícula, con las casillas vacías a 0. */
	const usadas = $derived(
		casillas
			.slice(0, filas || 1)
			.map((fila) => fila.slice(0, columnas || 1).map((v) => limpiar(v) || '0'))
	);
	const mal = $derived(
		usadas.flat().find((valor) => valor !== '0' && falloDe(valor, sabidos) !== '')
	);
	const enteros = $derived(
		[filas, columnas].every((n) => Number.isInteger(n) && n >= 1) &&
			(modo === 'formula' ? filas <= 100 && columnas <= 100 : filas <= TOPE && columnas <= ANCHO)
	);
	const fallo = $derived.by(() => {
		if (!enteros)
			return modo === 'formula'
				? 'Las filas y las columnas van del 1 al 100.'
				: `A mano caben ${TOPE} filas y ${ANCHO} columnas. Más grande, por fórmula.`;
		if (modo === 'formula') return falloDe(formula, [...sabidos, 'i', 'j']);
		return mal ? `«${mal}» no es un número ni algo definido en el cuaderno.` : '';
	});

	const expresion = $derived(
		modo === 'formula'
			? `[[${formula.trim()} for j in range(${columnas})] for i in range(${filas})]`
			: `[${usadas.map((fila) => `[${fila.join(', ')}]`).join(', ')}]`
	);
	const importa = $derived(
		importes(modo === 'formula' ? [formula] : usadas.flat(), cuaderno.definido.nombres)
	);
	const obra = $derived(
		fallo
			? null
			: {
					importa: [...importa, ...(numpy ? ['import numpy as np'] : [])],
					codigo: `${nombre} = ${numpy ? `np.array(${expresion})` : expresion}`
				}
	);

	const calculada = vista(() => {
		if (fallo) return null;
		const [antes, suya] = [importa.join('\n'), expresion];
		return () => cuaderno.python.pedir('mirar', antes, suya);
	});
	const texto = $derived(calculada.dato?.forma === 'matriz' ? (calculada.dato.valor ?? '') : '');
	const numeros = $derived(matriz(texto).map((fila) => fila.map(Number)));
	const sirve = $derived(numeros.length > 0 && numeros.flat().every(Number.isFinite));
	const deDosPorDos = $derived(numeros.length === 2 && numeros[0]!.length === 2);

	/** Un menos tipográfico o una coma decimal, como salen de un texto o de una hoja de cálculo. */
	function limpiar(valor: string) {
		return valor
			.trim()
			.replace('−', '-')
			.replace(/^(-?\d+),(\d+)$/, '$1.$2');
	}
	function llenar(datos: string[][], i0 = 0, j0 = 0) {
		filas = Math.max(filas, Math.min(TOPE, i0 + datos.length));
		columnas = Math.max(columnas, Math.min(ANCHO, j0 + Math.max(...datos.map((f) => f.length))));
		if (!i0 && !j0)
			[filas, columnas] = [
				Math.min(TOPE, datos.length),
				Math.min(ANCHO, Math.max(...datos.map((f) => f.length)))
			];
		for (const [i, fila] of datos.entries())
			for (const [j, valor] of fila.entries())
				if (i0 + i < TOPE && j0 + j < ANCHO) casillas[i0 + i]![j0 + j] = valor;
	}
	/** Los números de una fórmula, escritos en la cuadrícula para cambiarlos. */
	function pasarAMano() {
		if (texto) llenar(matriz(texto));
		modo = 'mano';
	}
	/** La mitad de arriba manda, y la de abajo es su copia. */
	function reflejar() {
		if (modo === 'formula' && texto) llenar(matriz(texto));
		modo = 'simetrica';
		columnas = filas = Math.min(Math.max(filas, columnas), TOPE, ANCHO);
		for (let i = 0; i < filas; i++) for (let j = 0; j < i; j++) casillas[i]![j] = casillas[j]![i]!;
	}
	function escribir(i: number, j: number, valor: string) {
		casillas[i]![j] = valor;
		if (modo === 'simetrica') casillas[j]![i] = valor;
	}
	function cambiarTamano(filasNuevas: number, columnasNuevas: number) {
		const entre = (n: number, tope: number) => Math.min(tope, Math.max(1, n));
		filas = entre(filasNuevas, TOPE);
		columnas = modo === 'simetrica' ? filas : entre(columnasNuevas, ANCHO);
	}

	/** Las flechas e Intro pasan de casilla. Dentro de un número, izquierda y derecha lo recorren. */
	function mover(evento: KeyboardEvent, i: number, j: number) {
		const caja = evento.target as HTMLInputElement;
		const fin = caja.value.length;
		const lugar = caja.selectionStart === caja.selectionEnd ? caja.selectionStart : null;
		const pasos: Record<string, [number, number] | false> = {
			ArrowUp: [i - 1, j],
			ArrowDown: [i + 1, j],
			ArrowLeft: (lugar === 0 || (lugar === null && fin > 0)) && [i, j - 1],
			ArrowRight: (lugar === fin || (lugar === null && fin > 0)) && [i, j + 1],
			// En la última, Intro termina.
			Enter: j + 1 < columnas ? [i, j + 1] : i + 1 < filas && [i + 1, 0]
		};
		const paso = pasos[evento.key];
		if (!paso) return;
		evento.preventDefault();
		const otra = tabla?.rows[paso[0]]?.cells[paso[1]]?.querySelector('input');
		otra?.focus();
		otra?.select();
	}
	function pegar(evento: ClipboardEvent, i: number, j: number) {
		const datos = repartir(evento.clipboardData?.getData('text') ?? '');
		if (!datos) return;
		evento.preventDefault();
		modo = 'mano';
		llenar(datos, i, j);
	}

	/** Tirar de la esquina cambia el tamaño. */
	function estirar(evento: PointerEvent & { currentTarget: HTMLElement }) {
		const casilla = tabla?.rows[0]?.cells[0]?.getBoundingClientRect();
		if (!casilla) return;
		evento.preventDefault();
		const esquina = evento.currentTarget;
		esquina.setPointerCapture(evento.pointerId);
		const [x, y, f, c] = [evento.clientX, evento.clientY, filas, columnas];
		esquina.onpointermove = ({ clientX, clientY }) =>
			cambiarTamano(
				f + Math.round((clientY - y) / casilla.height),
				c + Math.round((clientX - x) / casilla.width)
			);
		esquina.onpointerup = esquina.onpointercancel = () => (esquina.onpointermove = null);
	}
</script>

<Creador
	titulo={inicial ? `Editar la matriz ${inicial.nombre}` : 'Crear una matriz'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.matriz}
>
	{#snippet medidas()}
		<label>
			Filas
			<input
				type="number"
				min="1"
				max={modo === 'formula' ? 100 : TOPE}
				bind:value={() => filas, (n) => ((filas = n), modo === 'simetrica' && (columnas = n))}
			/>
		</label>
		<label>
			Columnas
			<input
				type="number"
				min="1"
				max={modo === 'formula' ? 100 : ANCHO}
				bind:value={() => columnas, (n) => ((columnas = n), modo === 'simetrica' && (filas = n))}
			/>
		</label>
	{/snippet}
	<Elegir titulo="Tipo" {opciones} valor={elegido} />

	{#if modo === 'formula'}
		<div class="fila">
			<Formula bind:valor={formula} etiqueta="Cada número" primero />
		</div>
		<p class="nota">
			<code>i</code> es la fila y <code>j</code> la columna, contando desde 0.
			{#if formula.includes('random')}Cada vez que ejecutes el bloque saldrán otros.{/if}
		</p>
	{:else if modo === 'simetrica'}
		<p class="nota">Lo que escribas en una casilla se copia al otro lado de la diagonal.</p>
	{:else}
		<p class="nota">También se puede pegar una tabla de una hoja de cálculo.</p>
	{/if}

	<div class="vista partes">
		<div class="rueda">
			{#if modo === 'formula'}
				{#if sirve && filas <= 12 && columnas <= 12}
					<Matriz {texto} />
				{:else if calculada.dato?.error}
					<p class="aviso">
						{sinVista(calculada.dato.error.tipo, 'Con esa fórmula no salen números.')}
					</p>
				{/if}
				{#if texto && filas <= TOPE && columnas <= ANCHO}
					<button type="button" class="discreto pasar" onclick={pasarAMano}>
						Cambiar algún número a mano
					</button>
				{/if}
			{:else}
				<div class="cuadricula">
					<table bind:this={tabla} aria-label="Casillas de {nombre}">
						<tbody>
							{#each usadas as fila, i (i)}
								<tr>
									{#each fila, j (j)}
										<td>
											<input
												bind:value={() => casillas[i]![j]!, (v) => escribir(i, j, v)}
												aria-label="Fila {i}, columna {j}"
												placeholder="0"
												data-primero={i + j === 0 || undefined}
												autocomplete="off"
												autocapitalize="off"
												spellcheck="false"
												onkeydown={(evento) => mover(evento, i, j)}
												onpaste={(evento) => pegar(evento, i, j)}
											/>
										</td>
									{/each}
								</tr>
							{/each}
						</tbody>
					</table>
					<div
						class="esquina"
						title="Tira para cambiar el tamaño"
						aria-hidden="true"
						onpointerdown={estirar}
					></div>
				</div>
			{/if}
		</div>
		{#if sirve && deDosPorDos}
			<Movimiento {nombre} filas={matriz(texto)} />
		{:else if sirve && numeros.length > 1}
			<Colores {nombre} filas={numeros} />
		{/if}
	</div>
	<Elegir
		titulo="Guardarla en"
		opciones={[
			{ id: 'listas', texto: 'Listas de Python', hacer: () => (numpy = false) },
			{ id: 'numpy', texto: 'numpy', hacer: () => (numpy = true) }
		]}
		valor={numpy ? 'numpy' : 'listas'}
	/>
</Creador>

<style>
	.partes {
		display: flex;
		flex-wrap: wrap;
		gap: 1rem 2.5rem;
		align-items: flex-start;
	}
	.partes :global(figure) {
		margin: 0;
		max-width: 16rem;
	}
	.rueda {
		max-width: calc(100% + 6px);
		margin: -3px;
		padding: 3px; /* sitio para el borde de la casilla elegida */
	}
	.cuadricula {
		position: relative;
		width: max-content;
		padding: 0 0.75rem 0.75rem 0;
	}
	td {
		padding: 0 4px 4px 0;
		border: 0;
	}
	td input {
		width: 4.25rem;
		padding: 0 0.5rem;
		text-align: right;
	}
	td input::placeholder {
		color: var(--gris);
	}
	/* La esquina de una ventana: se tira de ella. */
	.esquina {
		position: absolute;
		right: 0;
		bottom: 0;
		width: 1.5rem;
		height: 1.5rem;
		border: solid var(--gris);
		border-width: 0 2px 2px 0;
		cursor: nwse-resize;
		touch-action: none;
	}
	.esquina:hover {
		border-color: var(--acento);
	}
	.pasar {
		margin-top: 0.5rem;
		padding: 0;
	}
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
</style>
