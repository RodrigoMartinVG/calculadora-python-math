<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Barras from '#lib/figuras/Barras.svelte';
	import Curva from '#lib/figuras/Curva.svelte';
	import { lista } from '#lib/figuras/numeros.ts';
	import { crear, mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import { deUnaVariable } from './hacer.ts';
	import { vista } from './vista.svelte.ts';

	/** Las líneas de matplotlib que dibujan algo de la memoria. */
	const cuaderno = $derived(enCurso());
	const nombres = $derived(cuaderno.definido.nombres.filter(({ traido }) => !traido));
	const funciones = $derived(nombres.filter(deUnaVariable).map((n) => n.nombre));
	const listas = $derived(
		nombres.filter(({ forma, texto }) => forma === 'lista' && texto !== '[]').map((n) => n.nombre)
	);

	let elegidos = $state<string[]>(mesa.creando?.de ? [mesa.creando.de] : []);
	// Si no se eligió nada, lo último que se definió.
	const dibujados = $derived.by(() => {
		const quedan = elegidos.filter((n) => funciones.includes(n) || listas.includes(n));
		const ultimo = nombres.findLast((n) => [...funciones, ...listas].includes(n.nombre));
		return quedan.length ? quedan : ultimo ? [ultimo.nombre] : [];
	});
	const deFunciones = $derived(funciones.includes(dibujados[0] ?? ''));

	let desde = $state(-5);
	let hasta = $state(5);
	let enteros = $state(false);
	let como = $state<'linea' | 'barras' | 'puntos' | 'histograma'>('linea');
	let titulo = $state('');

	/** Se pueden dibujar varias a la vez, si son de la misma clase. */
	function elegir(nombre: string) {
		const suyas = funciones.includes(nombre) ? funciones : listas;
		const antes = dibujados.filter((n) => suyas.includes(n));
		elegidos =
			antes.includes(nombre) && antes.length > 1
				? antes.filter((n) => n !== nombre)
				: [...new Set([...antes, nombre])];
	}

	const intervalo = $derived(
		Number.isFinite(desde) &&
			Number.isFinite(hasta) &&
			desde < hasta &&
			(!enteros || (Number.isInteger(desde) && Number.isInteger(hasta) && hasta - desde <= 1000))
	);
	const curvas = vista(() => {
		if (!deFunciones || !intervalo) return null;
		const [suyas, a, b] = [dibujados, desde, hasta];
		const tramos = enteros ? b - a : 200;
		return () =>
			Promise.all(
				suyas.map(async (nombre) => ({
					nombre,
					...(await cuaderno.python.pedir('curva', '', nombre, a, b, tramos))
				}))
			);
	});
	/** Donde alguna no existe, matplotlib no llegaría a dibujar. Se busca el trozo más largo que sí. */
	const hueco = $derived.by(() => {
		if (!deFunciones || !curvas.dato) return null;
		const mala = curvas.dato.find(
			({ puntos }) => !puntos.length || puntos.some(([, y]) => y === null)
		);
		if (!mala) return null;
		let mejor: number[] = [];
		let actual: number[] = [];
		for (const [x, y] of mala.puntos) {
			actual = y === null ? [] : [...actual, x];
			if (actual.length > mejor.length) mejor = actual;
		}
		const donde = mala.puntos.find(([, y]) => y === null)?.[0];
		return {
			nombre: mala.nombre,
			donde,
			tramo: mejor.length > 1 ? [mejor[0]!, mejor.at(-1)!] : null
		};
	});
	const corto = (n: number) => Number(n.toFixed(2));

	const fallo = $derived.by(() => {
		if (!dibujados.length) return 'Falta algo que dibujar.';
		if (!deFunciones) return '';
		if (!intervalo)
			return enteros
				? 'Desde y hasta son números enteros, y caben mil puntos.'
				: 'El primer número tiene que ser menor que el segundo.';
		return hueco
			? `${hueco.nombre} no da ningún número en ${corto(hueco.donde ?? desde)}. Cambia el intervalo.`
			: '';
	});

	const obra = $derived.by(() => {
		if (fallo) return null;
		const varios = dibujados.length > 1;
		const etiqueta = (n: string) => (varios ? `, label="${n}"` : '');
		const lineas: string[] = [];
		if (deFunciones) {
			lineas.push(
				enteros
					? `xs = range(${desde}, ${hasta + 1})`
					: `xs = [${desde} + ${corto(hasta - desde)} * k / 200 for k in range(201)]`,
				...dibujados.map(
					(n) => `plt.plot(xs, [${n}(x) for x in xs]${enteros ? ', "o"' : ''}${etiqueta(n)})`
				)
			);
		} else {
			const orden = {
				linea: (n: string) => `plt.plot(${n}${etiqueta(n)})`,
				puntos: (n: string) => `plt.plot(${n}, "o"${etiqueta(n)})`,
				barras: (n: string) => `plt.bar(range(len(${n})), ${n}${etiqueta(n)})`,
				histograma: (n: string) => `plt.hist(${n}${etiqueta(n)})`
			}[como];
			lineas.push(...dibujados.map(orden));
		}
		if (titulo.trim()) lineas.push(`plt.title(${JSON.stringify(titulo.trim())})`);
		if (varios) lineas.push('plt.legend()');
		if (deFunciones || como !== 'histograma') lineas.push('plt.grid()');
		return {
			importa: ['import matplotlib.pyplot as plt'],
			codigo: [...lineas, 'plt.show()'].join('\n')
		};
	});

	/** Las listas, como si fueran funciones de la posición. */
	const deListas = $derived(
		dibujados
			.map((nombre) => ({
				nombre,
				puntos: lista(nombres.find((n) => n.nombre === nombre)?.texto).map(
					(v, i) => [i, Number(v)] as [number, number]
				)
			}))
			.filter(({ puntos }) => puntos.length && puntos.every(([, y]) => Number.isFinite(y)))
	);
</script>

<Creador titulo="Crear una gráfica" {obra} {fallo} ayuda={DE_CREAR.grafica}>
	{#if funciones.length + listas.length}
		<div class="atajos" role="group" aria-label="Qué dibujar">
			<span>Qué dibujar</span>
			{#each [...funciones, ...listas] as nombre (nombre)}
				<button
					type="button"
					aria-pressed={dibujados.includes(nombre)}
					onclick={() => elegir(nombre)}
				>
					<code>{nombre}</code>
				</button>
			{/each}
		</div>
	{:else}
		<p class="nota">
			Se dibuja una función o una lista de números, y en la memoria no hay ninguna todavía.
		</p>
		<div class="atajos">
			<button type="button" onclick={() => crear('funcion', mesa.creando?.lugar)}>
				Crear una función
			</button>
			<button type="button" onclick={() => crear('lista', mesa.creando?.lugar)}>
				Crear una lista
			</button>
		</div>
	{/if}
	{#if dibujados.length}
		{#if deFunciones}
			<Elegir
				titulo="Cómo"
				opciones={[
					{ id: 'curva', texto: 'Una curva', hacer: () => (enteros = false) },
					{ id: 'puntos', texto: 'Solo en los enteros', hacer: () => (enteros = true) }
				]}
				valor={enteros ? 'puntos' : 'curva'}
			/>
			<div class="fila">
				<label>Desde <input type="number" step="any" bind:value={desde} /></label>
				<label>hasta <input type="number" step="any" bind:value={hasta} /></label>
				{#if hueco?.tramo}
					<button
						type="button"
						onclick={() => ([desde, hasta] = [corto(hueco.tramo![0]!), corto(hueco.tramo![1]!)])}
					>
						Dibujar de {corto(hueco.tramo[0]!)} a {corto(hueco.tramo[1]!)}
					</button>
				{/if}
			</div>
		{:else}
			<Elegir
				titulo="Cómo"
				opciones={[
					{ id: 'linea', texto: 'Una línea' },
					{ id: 'barras', texto: 'Barras' },
					{ id: 'puntos', texto: 'Puntos' },
					{ id: 'histograma', texto: 'Cuántas veces sale cada valor' }
				]}
				bind:valor={como}
			/>
		{/if}
		<label class="titulo">
			Título
			<input bind:value={titulo} placeholder="Sin título" autocomplete="off" />
		</label>
		<div class={['vista', { vieja: curvas.vieja }]}>
			{#if deFunciones && curvas.dato?.some(({ puntos }) => puntos.some(([, y]) => y !== null))}
				<Curva curvas={curvas.dato} sueltos={enteros} />
			{:else if !deFunciones && como === 'barras' && deListas[0]}
				<Barras nombre={deListas[0].nombre} numeros={deListas[0].puntos.map(([, y]) => y)} />
			{:else if !deFunciones && como !== 'histograma' && deListas.length}
				<Curva curvas={deListas} sueltos={como === 'puntos'} />
			{/if}
			<p class="nota">
				La definitiva la dibuja <code>matplotlib</code> debajo del bloque. La primera vez descarga 13
				MB.
			</p>
		</div>
	{/if}
</Creador>

<style>
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.titulo {
		margin-top: 0.6rem;
	}
	.titulo input {
		width: 14rem;
		font-family: var(--letra);
	}
	.titulo input::placeholder {
		color: var(--gris);
	}
</style>
