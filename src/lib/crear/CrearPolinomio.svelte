<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Curva from '#lib/figuras/Curva.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import { cerosCerca, cruces, desdeCeros, escribirFormula, tramoDe } from './polinomio.ts';
	import { falloDe, importes, libre, repartir, sinVista } from './python.ts';
	import { leerNumero } from './racional.ts';
	import { comoNumero } from './tablas.ts';
	import { vista } from './vista.svelte.ts';

	/** Un polinomio, por sus coeficientes o por dónde vale cero. En el código queda una lista. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'polinomio' ? hallada : null;
	const GRADO = 8;

	const cuaderno = $derived(enCurso());
	const sabidos = $derived(conocidos());

	let nombre = $state(inicial?.nombre ?? libre([...'pqrs'], conocidos()));
	let modo = $state<'coeficientes' | 'ceros'>('coeficientes');
	/** El de mayor grado va primero, como en la lista. */
	let escritos = $state(inicial?.coeficientes.slice() ?? ['1', '-3', '2']);
	let ceros = $state('1, 2');
	/** Lo que se ve, si se cambió. Si no, lo que haga falta para que quepan los ceros. */
	let tramo = $state<[number | null, number | null] | null>(null);

	const grado = $derived(escritos.length - 1);
	const POTENCIAS = ['', 'x', 'x²', 'x³', 'x⁴', 'x⁵', 'x⁶', 'x⁷', 'x⁸'];

	const losCeros = $derived(
		(repartir(ceros)?.flat() ?? [ceros]).map((uno) => uno.trim()).filter(Boolean)
	);
	const coeficientes = $derived(
		modo === 'ceros'
			? (desdeCeros(losCeros) ?? [])
			: escritos.map((c) => comoNumero(c) ?? (c.trim() || '0'))
	);
	const fallo = $derived.by(() => {
		if (modo === 'ceros') {
			if (!losCeros.length) return 'Falta escribir dónde vale cero.';
			if (losCeros.length > GRADO) return `Caben hasta ${GRADO} números.`;
			const mal = losCeros.find((uno) => !leerNumero(uno));
			return mal ? `«${mal}» no es un número.` : '';
		}
		const mal = coeficientes.find((c) => falloDe(c, sabidos));
		if (mal) return `«${mal}» no es un número ni algo definido en el cuaderno.`;
		return grado && coeficientes[0] === '0'
			? `El número de ${POTENCIAS[grado]} no puede ser 0. Si no la lleva, baja el grado.`
			: '';
	});
	const formula = $derived(escribirFormula(coeficientes));
	const importa = $derived(importes(coeficientes, cuaderno.definido.nombres));
	const obra = $derived(
		fallo
			? null
			: {
					importa,
					codigo: `# Polinomio: ${formula}\n${nombre} = [${coeficientes.join(', ')}]`
				}
	);

	const exactos = $derived(
		losCeros.flatMap((uno) => {
			const cero = leerNumero(uno);
			return cero ? [Number(cero.n) / Number(cero.d)] : [];
		})
	);
	const [desde, hasta] = $derived<[number | null, number | null]>(
		tramo ?? tramoDe(modo === 'ceros' ? exactos : cerosCerca(coeficientes))
	);
	const dibujo = vista(() => {
		if (!obra || desde === null || hasta === null || desde >= hasta) return null;
		const [codigo, a, b] = [
			[...importa, `def _p(x):`, `    return evaluar([${coeficientes.join(', ')}], x)`].join('\n'),
			desde,
			hasta
		];
		return () => cuaderno.python.pedir('curva', codigo, '_p', a, b, 400);
	});
	const puntos = $derived(dibujo.dato?.puntos ?? []);
	const pasa = $derived(cruces(puntos).map((x) => Number(x.toFixed(2))));
	const juntos = new Intl.ListFormat('es');

	function cambiarGrado(nuevo: number) {
		if (nuevo < 0 || nuevo > GRADO) return;
		escritos = nuevo > grado ? ['1', ...escritos] : escritos.slice(1);
	}
	/** Lo que salió de los ceros se queda escrito, para seguir desde ahí. */
	function porCoeficientes() {
		if (modo === 'ceros' && !fallo) escritos = [...coeficientes];
		modo = 'coeficientes';
	}
</script>

<Creador
	titulo={inicial ? `Editar el polinomio ${inicial.nombre}` : 'Crear un polinomio'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.polinomio}
>
	<Elegir
		titulo="Por"
		opciones={[
			{ id: 'coeficientes', texto: 'Sus números', hacer: porCoeficientes },
			{ id: 'ceros', texto: 'Dónde vale cero', hacer: () => (modo = 'ceros') }
		]}
		valor={modo}
	/>
	{#if modo === 'coeficientes'}
		<div class="fila numeros">
			{#each escritos, i}
				{const suya = $derived(POTENCIAS[grado - i])}
				<label>
					{#if i}<span aria-hidden="true">+</span>{/if}
					<input
						bind:value={escritos[i]}
						aria-label={suya ? `Número de ${suya}` : 'Número suelto'}
						data-primero={i === 0 || undefined}
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
					/>
					{suya}
				</label>
			{/each}
		</div>
		<div class="atajos">
			<button type="button" disabled={grado === GRADO} onclick={() => cambiarGrado(grado + 1)}>
				Subir el grado
			</button>
			<button type="button" disabled={grado === 0} onclick={() => cambiarGrado(grado - 1)}>
				Bajar el grado
			</button>
		</div>
		<p class="nota">
			En la lista, el primero es el de la potencia mayor. Así los pide <code>evaluar</code>.
		</p>
	{:else}
		<label class="ceros">
			Vale cero en
			<input bind:value={ceros} autocomplete="off" autocapitalize="off" spellcheck="false" />
		</label>
		<p class="nota">
			Separados por comas. Cada uno añade un grado. Si se repite, la curva toca el cero y se da la
			vuelta.
		</p>
	{/if}
	<div class={['vista', { vieja: dibujo.vieja }]}>
		{#if puntos.some(([, y]) => y !== null)}
			<Curva curvas={[{ nombre, puntos }]} />
			<p class="nota">
				{#if pasa.length && pasa.length < 9}
					Vale cero en
					{#each juntos.formatToParts(pasa.map( (x) => x.toLocaleString('es') )) as { type, value }, i (i)}
						{#if type === 'element'}<code>{value}</code>{:else}{value}{/if}
					{/each}{modo === 'ceros' || pasa.every(Number.isInteger) ? '.' : ', más o menos.'}
				{:else}
					No se ve que valga cero en ningún punto de este trozo.
				{/if}
			</p>
		{:else if dibujo.dato?.error}
			<p class="nota">
				{sinVista(dibujo.dato.error.tipo, 'Con esos números no sale ninguna curva.')}
			</p>
		{/if}
		<div class="fila">
			<label>
				Ver desde
				<input type="number" step="any" bind:value={() => desde, (n) => (tramo = [n, hasta])} />
			</label>
			<label>
				hasta
				<input type="number" step="any" bind:value={() => hasta, (n) => (tramo = [desde, n])} />
			</label>
		</div>
	</div>
</Creador>

<style>
	.numeros {
		gap: 0.5rem 0;
		font-family: var(--mono);
	}
	.numeros input {
		width: 4.25rem;
		text-align: right;
	}
	.ceros {
		display: flex;
	}
	.ceros input {
		flex: 1;
		min-width: 0;
		max-width: 20rem;
		font-family: var(--mono);
	}
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.vista {
		min-height: 230px;
	}
</style>
