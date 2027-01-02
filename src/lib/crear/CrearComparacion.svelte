<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import { cifras } from '#lib/figuras/numeros.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { DATOS, escribirComparacion, PAREJAS, type Datos } from './comparacion.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import { repartir } from './python.ts';
	import { vista } from './vista.svelte.ts';

	/** Dos funciones que hacen lo mismo: si dan lo mismo, y cuál tarda menos. */
	const cuaderno = $derived(enCurso());
	const VARIANTES = Object.values(
		import.meta.glob<string>('/algoritmos/variantes.py', {
			query: '?raw',
			import: 'default',
			eager: true
		})
	).flatMap((codigo) => Array.from(codigo.matchAll(/^def (\w+)/gm), ([, nombre]) => nombre!));
	/** Los que son funciones. Entre los algoritmos también hay clases, como Cola. */
	const ALGORITMOS = new Set(
		Object.values(
			import.meta.glob<string>('/algoritmos/*.py', {
				query: '?raw',
				import: 'default',
				eager: true
			})
		).flatMap((codigo) => Array.from(codigo.matchAll(/^def (\w+)/gm), ([, nombre]) => nombre!))
	);
	const suyas = $derived(
		cuaderno.definido.nombres.filter(({ tipo, traido }) => tipo === 'function' && !traido)
	);
	const grupos = $derived(
		[
			{ titulo: 'Tuyas', nombres: suyas.map(({ nombre }) => nombre) },
			{
				titulo: 'Algoritmos',
				nombres: cuaderno.definido.algoritmos.filter((uno) => ALGORITMOS.has(uno))
			},
			{ titulo: 'Variantes', nombres: VARIANTES },
			{ titulo: 'De Python', nombres: ['sorted', 'sum', 'max', 'min', 'pow'] }
		].filter(({ nombres }) => nombres.length)
	);

	/** Con dos funciones tuyas, son las que quieres comparar. */
	const ultimas = enCurso()
		.definido.nombres.filter(({ tipo, traido }) => tipo === 'function' && !traido)
		.slice(-2);
	const propias = ultimas.length === 2;
	let uno = $state(propias ? ultimas[0]!.nombre : PAREJAS[0]!.dos[0]);
	let otro = $state(propias ? ultimas[1]!.nombre : PAREJAS[0]!.dos[1]);
	let datos = $state<Datos>(propias && ultimas[0]!.texto.includes(',') ? 'buscar' : 'azar');
	let escritos = $state(PAREJAS[0]!.cuantos);
	let grafica = $state(true);

	const pareja = $derived(
		PAREJAS.find(({ dos, datos: suyos }) => dos[0] === uno && dos[1] === otro && suyos === datos)
			?.texto ?? null
	);
	const cuantos = $derived(
		(repartir(escritos)?.flat() ?? [escritos]).filter((n) => n.trim()).map(Number)
	);
	const fallo = $derived.by(() => {
		if (uno === otro) return 'Elige dos funciones distintas.';
		if (!cuantos.length || cuantos.some((n) => !Number.isSafeInteger(n) || n < 1))
			return 'Los tamaños son números enteros, separados por comas.';
		if (cuantos.length > 10) return 'Caben hasta diez tamaños.';
		if (cuantos.some((n, i) => i && n <= cuantos[i - 1]!))
			return 'Los tamaños van de menor a mayor.';
		return datos !== 'numero' && cuantos.at(-1)! > 1_000_000
			? 'Una lista tan larga no cabe: pon tamaños de hasta 1 000 000.'
			: '';
	});
	const deVariantes = $derived([uno, otro].filter((f) => VARIANTES.includes(f)).sort());
	const traerlas = $derived(
		deVariantes.length ? [`from algoritmos.variantes import ${deVariantes.join(', ')}`] : []
	);
	const obra = $derived(
		fallo
			? null
			: {
					importa: [
						...(datos === 'azar' ? ['import random'] : []),
						'import time',
						...(grafica ? ['import matplotlib.pyplot as plt'] : []),
						...traerlas
					],
					codigo: escribirComparacion({ dos: [uno, otro], datos, cuantos, grafica })
				}
	);

	const probado = vista(() => {
		if (fallo) return null;
		const { prepara, llama } = DATOS[datos];
		const [importa, dos, suyos] = [
			['import random', ...traerlas].join('\n'),
			[uno, otro],
			$state.snapshot(cuantos)
		];
		return async () => ({
			dos,
			cuantos: suyos,
			...(await cuaderno.python.pedir(
				'comparar',
				importa,
				prepara,
				dos.map((f) => f + llama),
				suyos
			))
		});
	});
	const dato = $derived(probado.dato);
	/** Safari solo cuenta milisegundos enteros: con uno, puede no haber tardado casi nada. */
	const SE_NOTA = 0.0015;
	const enMs = (s: number) =>
		s < SE_NOTA
			? '< 2'
			: (s * 1000).toLocaleString('es', { maximumFractionDigits: s < 0.01 ? 1 : 0 });
	/** Por cuánto se multiplica al pasar al tamaño siguiente, si se puede medir. */
	const crece = (ahora: number, antes: number | undefined) =>
		antes && antes >= SE_NOTA ? `×${(ahora / antes).toFixed(1).replace('.', ',')}` : '';
	const todos = $derived(dato?.tiempos?.length === dato?.cuantos.length);
	/** Tan poco tiempo es más bien ruido. */
	const muyPoco = $derived(todos && Math.max(...(dato?.tiempos?.at(-1)?.slice(1) ?? [])) < SE_NOTA);

	const cambiar = (veces: number) =>
		(escritos = cuantos.map((n) => Math.max(1, Math.round(n * veces))).join(', '));
</script>

<Creador titulo="Comparar dos funciones" {obra} {fallo} ayuda={DE_CREAR.comparacion}>
	<Elegir
		titulo="Por ejemplo"
		opciones={PAREJAS.map((una) => ({
			id: una.texto,
			texto: una.texto,
			hacer: () => ([[uno, otro], datos, escritos] = [una.dos, una.datos, una.cuantos])
		}))}
		valor={pareja}
	/>
	<div class="fila">
		{#snippet elegir(titulo: string, valor: string, alElegir: (nombre: string) => void)}
			<label>
				{titulo}
				<select value={valor} onchange={({ currentTarget }) => alElegir(currentTarget.value)}>
					{#each grupos as grupo (grupo.titulo)}
						<optgroup label={grupo.titulo}>
							{#each grupo.nombres as nombre (nombre)}<option>{nombre}</option>{/each}
						</optgroup>
					{/each}
				</select>
			</label>
		{/snippet}
		{@render elegir('Una', uno, (nombre) => (uno = nombre))}
		{@render elegir('Otra', otro, (nombre) => (otro = nombre))}
	</div>
	<Elegir
		titulo="Reciben"
		opciones={Object.entries(DATOS).map(([id, { texto }]) => ({ id: id as Datos, texto }))}
		bind:valor={datos}
	/>
	<label class="cuantos">
		Tamaños
		<input bind:value={escritos} data-primero autocomplete="off" spellcheck="false" />
	</label>
	<div class="atajos">
		<button type="button" disabled={!!fallo} onclick={() => cambiar(10)}>Diez veces más</button>
		<button type="button" disabled={!!fallo} onclick={() => cambiar(0.1)}>Diez veces menos</button>
	</div>
	<Elegir
		titulo="Enseñarlo en"
		opciones={[
			{ id: 'grafica', texto: 'Una gráfica', hacer: () => (grafica = true) },
			{ id: 'texto', texto: 'Texto', hacer: () => (grafica = false) }
		]}
		valor={grafica ? 'grafica' : 'texto'}
	/>
	<div class={['vista', { vieja: probado.vieja }]} aria-live="polite">
		{#if dato?.error}
			<p class="nota">
				{#if dato.error.tipo === 'Basta'}
					Con esos datos alguna no termina, ni con <code>n = 4</code>. Quizá tiene un bucle sin fin.
				{:else}
					Con esos datos no funcionan: <code>{dato.error.tipo}: {dato.error.mensaje}</code>
				{/if}
			</p>
		{:else if dato?.distintos}
			<p class="aviso">Ojo, no dan lo mismo. Con <code>n = {dato.n}</code>:</p>
			<ul>
				{#each dato.dos as funcion, i (funcion)}
					<li><code>{funcion}</code> da <code>{dato.distintos[i]}</code></li>
				{/each}
			</ul>
		{:else if dato}
			<p class="nota">
				Dan lo mismo hasta con <code>n = {cifras(dato.n)}</code>.
				{#if !dato.tiempos?.length}
					Más grande tarda demasiado para probarlo aquí: pon tamaños más pequeños.
				{:else if muyPoco}
					Tardan muy poco para compararlas: pon tamaños más grandes.
				{:else}
					Así ha ido una prueba, en milisegundos:
				{/if}
			</p>
			{#if dato.tiempos?.length && !muyPoco}
				<table>
					<thead>
						<tr>
							<th scope="col">n</th>
							{#each dato.dos as funcion (funcion)}<th scope="col" colspan="2">{funcion}</th>{/each}
						</tr>
					</thead>
					<tbody>
						{#each dato.tiempos as [n, ...segundos], i (n)}
							<tr>
								<th scope="row">{cifras(n!)}</th>
								{#each segundos as s, k (k)}
									<td>{enMs(s)}</td>
									<td class="crece">{crece(s, dato.tiempos[i - 1]?.[k + 1])}</td>
								{/each}
							</tr>
						{/each}
					</tbody>
				</table>
				<p class="nota">
					{#if !todos}
						Los demás tamaños se miden al ejecutar el bloque.
					{:else}
						En gris, por cuánto se multiplica el tiempo al pasar de un tamaño al siguiente.
					{/if}
				</p>
			{/if}
		{/if}
	</div>
</Creador>

<style>
	.cuantos {
		display: flex;
		margin-top: 0.6rem;
	}
	.cuantos input {
		flex: 1;
		min-width: 0;
		max-width: 26rem;
	}
	select {
		max-width: 15rem;
		min-height: 2.5rem;
		font-size: 0.9375rem;
	}
	.nota,
	.vista p {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	ul {
		margin: 0.5rem 0;
		padding-left: 1.25rem;
	}
	li code {
		overflow-wrap: anywhere;
	}
	table {
		width: auto;
	}
	th,
	td {
		text-align: right;
	}
	thead th:not(:first-child) {
		padding-left: 1.5rem;
	}
	.crece {
		padding-left: 0;
		color: var(--gris);
	}
	/* Guarda el sitio de una tabla de cuatro tamaños. */
	.vista {
		min-height: 260px;
	}
</style>
