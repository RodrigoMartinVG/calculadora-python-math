<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import X from '@lucide/svelte/icons/x';
	import { tick } from 'svelte';
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import { cifras } from '#lib/figuras/numeros.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import { enfocar, pasar } from './cuadricula.ts';
	import Elegir from './Elegir.svelte';
	import { MAX_COLUMNAS, MAX_FILAS } from './leerDatos.ts';
	import { libre } from './python.ts';
	import {
		claseDe,
		conNombres,
		entreComillas,
		escribirCasilla,
		partirTabla,
		type Columna
	} from './tablas.ts';

	/** Una tabla: columnas con nombre, y en cada fila un diccionario. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'tabla' ? hallada : null;

	let nombre = $state(inicial?.nombre ?? libre(['tabla', 'datos', 'filas'], conocidos()));
	let columnas = $state<Columna[]>(
		inicial?.columnas.map((c) => ({ ...c })) ?? [
			{ nombre: 'nombre', comoTexto: false },
			{ nombre: 'cantidad', comoTexto: false }
		]
	);
	let filas = $state<string[][]>(
		inicial?.filas.map((fila) => [...fila]) ?? [
			['', ''],
			['', '']
		]
	);
	let pandas = $state(inicial?.pandas ?? false);
	let tabla = $state<HTMLTableElement>();
	/** Dónde está el cursor. La fila -1 es la de los nombres. */
	let aqui = $state<[number, number]>([0, 0]);
	let aviso = $state('');

	const clases = $derived(
		columnas.map(({ comoTexto }, j) =>
			claseDe(
				filas.map((fila) => fila[j] ?? ''),
				comoTexto
			)
		)
	);
	/** Las filas en las que hay algo: una en blanco al final no cuenta. */
	const llenas = $derived(filas.filter((fila) => fila.some((valor) => valor.trim())));
	const fallo = $derived.by(() => {
		const nombres = columnas.map((c) => c.nombre.trim());
		const falta = nombres.indexOf('');
		if (falta >= 0) return `Falta el nombre de la columna ${falta + 1}.`;
		const repetido = nombres.find((n, j) => nombres.indexOf(n) < j);
		if (repetido) return `Hay dos columnas que se llaman ${repetido}.`;
		return '';
	});

	const enPython = (fila: string[]) =>
		`{${columnas
			.map(
				({ nombre }, j) =>
					`${entreComillas(nombre.trim())}: ${escribirCasilla(fila[j] ?? '', clases[j]!)}`
			)
			.join(', ')}}`;
	const obra = $derived.by(() => {
		if (fallo || !llenas.length) return null;
		const suyas = llenas.map(enPython);
		const escrita = suyas.length > 1 ? `[\n    ${suyas.join(',\n    ')},\n]` : `[${suyas[0]}]`;
		return {
			importa: pandas ? ['import pandas as pd'] : [],
			codigo: `${nombre} = ${pandas ? `pd.DataFrame(${escrita})` : escrita}`
		};
	});

	/** Cómo se pide en Python lo que hay donde está el cursor. */
	const pedido = $derived.by(() => {
		const [i, j] = aqui;
		const columna = columnas[j]?.nombre.trim();
		if (fallo || !columna) return null;
		const suya = entreComillas(columna);
		if (i < 0)
			return {
				que: 'La columna entera',
				codigo: pandas ? `${nombre}[${suya}]` : `[fila[${suya}] for fila in ${nombre}]`,
				vale: ''
			};
		const lugar = llenas.indexOf(filas[i]!);
		if (lugar < 0) return null;
		return {
			que: 'Esta casilla',
			codigo: pandas ? `${nombre}.loc[${lugar}, ${suya}]` : `${nombre}[${lugar}][${suya}]`,
			vale: escribirCasilla(filas[i]![j] ?? '', clases[j]!)
		};
	});

	async function ponerFila() {
		if (filas.length >= MAX_FILAS) return;
		filas.push(columnas.map(() => ''));
		await tick();
		enfocar(tabla, [filas.length, 0]);
	}
	async function ponerColumna() {
		if (columnas.length >= MAX_COLUMNAS) return;
		columnas.push({ nombre: '', comoTexto: false });
		for (const fila of filas) fila.push('');
		await tick();
		enfocar(tabla, [0, columnas.length - 1]);
	}
	function quitarColumna(j: number) {
		columnas.splice(j, 1);
		for (const fila of filas) fila.splice(j, 1);
		aqui = [aqui[0], Math.max(0, Math.min(aqui[1], columnas.length - 1))];
	}
	function mover(evento: KeyboardEvent, i: number, j: number) {
		// La fila de los nombres es la primera de la tabla.
		const otra = pasar(evento, [i + 1, j], [filas.length + 1, columnas.length]);
		if (!otra && evento.key !== 'Enter') return;
		evento.preventDefault();
		if (otra) enfocar(tabla, otra);
		else void ponerFila();
	}

	function pegar(evento: ClipboardEvent, i: number, j: number) {
		const datos = partirTabla(evento.clipboardData?.getData('text') ?? '');
		if (!datos) return;
		evento.preventDefault();
		llenar(datos, i, j);
	}
	/** Desde esa casilla. Si lo pegado trae los nombres en la primera fila, van a su sitio. */
	function llenar(datos: string[][], i0: number, j0: number) {
		const entera = i0 < 0 || (i0 === 0 && conNombres(datos));
		const nombres = entera ? datos[0]! : [];
		const suyas = entera ? datos.slice(1) : datos;
		const ancho = Math.min(MAX_COLUMNAS, j0 + Math.max(...datos.map((fila) => fila.length)));
		const desde = Math.max(0, i0);
		const alto = Math.min(MAX_FILAS, desde + suyas.length);
		// Pegada en la esquina, la tabla es la pegada, y no lo que había.
		if (desde + j0 === 0) [columnas, filas] = [columnas.slice(0, ancho), []];
		while (columnas.length < ancho) columnas.push({ nombre: '', comoTexto: false });
		while (filas.length < Math.max(alto, 1)) filas.push([]);
		for (const fila of filas) while (fila.length < columnas.length) fila.push('');
		for (const [k, suyo] of nombres.entries())
			if (j0 + k < ancho) columnas[j0 + k] = { nombre: suyo, comoTexto: false };
		for (const [k, fila] of suyas.entries())
			for (const [l, valor] of fila.entries())
				if (desde + k < alto && j0 + l < ancho) filas[desde + k]![j0 + l] = valor;
		aviso =
			desde + suyas.length > MAX_FILAS
				? `Caben ${MAX_FILAS} filas de las ${cifras(suyas.length)} que has pegado. Para tenerlas todas, guárdalas como un archivo en Datos.`
				: '';
	}
	const ejemplo = () => {
		nombre = libre(['ventas', nombre], conocidos());
		llenar(
			[
				['día', 'producto', 'kilos'],
				['lunes', 'pan', '3'],
				['lunes', 'fruta', '5.5'],
				['martes', 'pan', '4'],
				['martes', 'fruta', '2.5']
			],
			-1,
			0
		);
	};
</script>

<Creador
	titulo={inicial ? `Editar la tabla ${inicial.nombre}` : 'Crear una tabla de datos'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.tabla}
>
	<p class="nota">
		También se puede pegar una hoja de cálculo, con sus nombres. En la última casilla, Intro añade
		una fila.
		{#if !llenas.length}
			<button type="button" class="discreto" onclick={ejemplo}>Rellenar con un ejemplo</button>
		{/if}
	</p>
	{#if aviso}<p class="aviso" role="status">{aviso}</p>{/if}

	<div class="vista rueda">
		<table bind:this={tabla} aria-label="Casillas de {nombre}">
			<thead>
				<tr>
					{#each columnas as columna, j (columna)}
						<th scope="col">
							<input
								bind:value={columna.nombre}
								aria-label="Nombre de la columna {j + 1}"
								placeholder="columna {j + 1}"
								autocomplete="off"
								autocapitalize="off"
								spellcheck="false"
								onfocus={() => (aqui = [-1, j])}
								onkeydown={(evento) => mover(evento, -1, j)}
								onpaste={(evento) => pegar(evento, -1, j)}
							/>
							<div class="suyo">
								{#if columna.comoTexto || clases[j] === 'números'}
									<button
										type="button"
										class="discreto"
										aria-pressed={columna.comoTexto}
										title={columna.comoTexto
											? 'Son textos aunque parezcan números. Pulsa para que decida lo escrito'
											: 'Son números. Pulsa para guardarlos como textos: un código postal no se suma'}
										onclick={() => (columna.comoTexto = !columna.comoTexto)}
									>
										{clases[j]}
									</button>
								{:else}
									<span>{filas.some((fila) => fila[j]?.trim()) ? clases[j] : ''}</span>
								{/if}
								{#if columnas.length > 1}
									<button
										type="button"
										class="icono"
										aria-label="Quitar la columna {columna.nombre || j + 1}"
										title="Quitar la columna"
										onclick={() => quitarColumna(j)}
									>
										<X />
									</button>
								{/if}
							</div>
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each filas as fila, i (fila)}
					<tr>
						{#each columnas as { nombre: suyo }, j (j)}
							<td>
								<input
									class={{ cifras: clases[j] === 'números' }}
									bind:value={fila[j]}
									aria-label="Fila {i}, {suyo || `columna ${j + 1}`}"
									data-primero={(!inicial && i + j === 0) || undefined}
									autocomplete="off"
									autocapitalize="off"
									spellcheck="false"
									onfocus={() => (aqui = [i, j])}
									onkeydown={(evento) => mover(evento, i, j)}
									onpaste={(evento) => pegar(evento, i, j)}
								/>
							</td>
						{/each}
						<td>
							{#if filas.length > 1}
								<button
									type="button"
									class="icono"
									aria-label="Quitar la fila {i}"
									title="Quitar la fila"
									onclick={() => {
										filas.splice(i, 1);
										aqui = [0, 0];
									}}
								>
									<X />
								</button>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
	<div class="atajos">
		<button type="button" disabled={filas.length >= MAX_FILAS} onclick={ponerFila}>
			<Plus />Fila
		</button>
		<button type="button" disabled={columnas.length >= MAX_COLUMNAS} onclick={ponerColumna}>
			<Plus />Columna
		</button>
	</div>
	<p class="nota pedido">
		{#if pedido}
			{pedido.que}: <code>{pedido.codigo}</code>{#if pedido.vale}, que vale <code>
					{pedido.vale}
				</code>{/if}.
		{/if}
	</p>
	<Elegir
		titulo="Guardarla en"
		opciones={[
			{ id: 'listas', texto: 'Una lista de diccionarios', hacer: () => (pandas = false) },
			{ id: 'pandas', texto: 'pandas', hacer: () => (pandas = true) }
		]}
		valor={pandas ? 'pandas' : 'listas'}
	/>
</Creador>

<style>
	/* Lo ancho se desplaza por dentro, con sitio para el borde de la casilla elegida. */
	.rueda {
		max-width: calc(100% + 6px);
		margin: 0.5rem -3px;
		padding: 3px;
		overflow-x: auto;
	}
	th,
	td {
		padding: 0 4px 4px 0;
		font-weight: 400;
		vertical-align: top;
		background: none;
		border: 0;
	}
	th input,
	td input {
		width: 8.5rem;
		padding: 0 0.5rem;
	}
	th input {
		font-weight: 500;
	}
	.cifras {
		text-align: right;
	}
	.suyo {
		display: flex;
		align-items: center;
		justify-content: space-between;
		min-height: 1.75rem;
		padding-left: 0.25rem;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.suyo button {
		min-height: 1.5rem;
		padding: 0 0.25rem;
		font-size: 0.8125rem;
	}
	.suyo .icono {
		width: 1.5rem;
	}
	.nota button {
		display: block;
		margin-left: -0.75rem;
	}
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	/* Aparece y desaparece al escribir, y nada tiene que saltar. */
	.pedido {
		min-height: 1.6em;
	}
</style>
