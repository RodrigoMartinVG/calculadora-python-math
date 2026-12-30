<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Barras from '#lib/figuras/Barras.svelte';
	import { cifras, lista } from '#lib/figuras/numeros.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import Formula from './Formula.svelte';
	import { hallar } from './leer.ts';
	import { falloDe, importes, libre, repartir } from './python.ts';
	import { vista } from './vista.svelte.ts';

	/** Una lista escrita a mano, o los valores de una fórmula entre dos números. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'lista' ? hallada : null;
	const cuenta = inicial && 'formula' in inicial ? inicial : null;

	const cuaderno = $derived(enCurso());
	const sabidos = $derived(conocidos());

	let nombre = $state(
		inicial?.nombre ?? libre(['datos', 'lista', 'valores', 'v', 'w'], conocidos())
	);
	let modo = $state<'mano' | 'formula'>(cuenta || !inicial ? 'formula' : 'mano');
	let escrita = $state(inicial && 'valores' in inicial ? inicial.valores.join(', ') : '3, 8, 1');
	const letra = cuenta?.letra ?? 'n';
	let formula = $state(cuenta?.formula ?? 'n**2');
	let desde = $state(Number(cuenta?.desde ?? 1));
	let paso = $state(Number(cuenta?.paso ?? 1));
	/** El último que entra. En `range` se escribe el siguiente, que ya no entra. */
	let hasta = $state(cuenta ? Number(cuenta.hasta) - Math.sign(Number(cuenta.paso)) : 10);
	let si = $state(cuenta?.si ?? '');

	const TIPOS = [
		{ id: 'seguidos', texto: 'Seguidos', formula: 'n', si: '' },
		{ id: 'cuadrados', texto: 'Cuadrados', formula: 'n**2', si: '' },
		{ id: 'pares', texto: 'Solo los pares', formula: 'n', si: 'n % 2 == 0' },
		{ id: 'primos', texto: 'Solo los primos', formula: 'n', si: 'es_primo(n)' },
		{ id: 'azar', texto: 'Al azar', formula: 'random.randint(1, 6)', si: '' }
	];
	const opciones = [
		{ id: 'mano', texto: 'A mano', hacer: () => (modo = 'mano') },
		...TIPOS.map((tipo) => ({
			...tipo,
			hacer: () => ([modo, formula, si] = ['formula', tipo.formula, tipo.si])
		})),
		{
			id: 'otra',
			texto: 'Por fórmula',
			hacer: () => ([modo, formula, si] = ['formula', '2*n + 1', ''])
		}
	];
	const elegido = $derived(
		modo === 'mano'
			? modo
			: (TIPOS.find((tipo) => tipo.formula === formula && tipo.si === si)?.id ?? 'otra')
	);

	/** Los elementos: tal como los lee Python o, si no, separados como en un texto. */
	const valores = $derived.by(() => {
		const [leida] = hallar(`v = [${escrita}]`);
		if (leida?.que === 'lista' && 'valores' in leida) return leida.valores;
		return (repartir(escrita) ?? [[escrita.trim()]]).flat().filter(Boolean);
	});
	const limites = $derived([desde, hasta, paso].every(Number.isInteger) && paso !== 0);
	const cuantos = $derived(limites ? Math.max(0, Math.floor((hasta - desde) / paso) + 1) : 0);
	const fallo = $derived.by(() => {
		if (modo === 'mano') {
			const mal = valores.find((valor) => falloDe(valor, sabidos));
			return mal
				? `«${mal}» no es un número. Si es un texto, va entre comillas: "${mal.replaceAll('"', '')}".`
				: '';
		}
		if (!limites) return 'Desde, hasta y de cuánto en cuánto son números enteros.';
		if (!cuantos) return `Yendo de ${paso} en ${paso} no se llega de ${desde} a ${hasta}.`;
		return falloDe(formula, [...sabidos, letra]) || (si.trim() && falloDe(si, [...sabidos, letra]));
	});

	const fin = $derived(hasta + Math.sign(paso));
	const rango = $derived(
		`range(${paso !== 1 ? `${desde}, ${fin}, ${paso}` : desde ? `${desde}, ${fin}` : fin})`
	);
	const expresion = $derived.by(() => {
		if (modo === 'mano') return `[${valores.join(', ')}]`;
		if (formula.trim() === letra && !si.trim()) return `list(${rango})`;
		return `[${formula.trim()} for ${letra} in ${rango}${si.trim() ? ` if ${si.trim()}` : ''}]`;
	});
	const importa = $derived(
		importes(modo === 'mano' ? valores : [formula, si || '0'], cuaderno.definido.nombres)
	);
	const obra = $derived(fallo ? null : { importa, codigo: `${nombre} = ${expresion}` });

	const MUCHOS = 5000;
	const calculada = vista(() => {
		if (fallo || (modo === 'formula' && cuantos > MUCHOS)) return null;
		const [antes, suya] = [importa.join('\n'), expresion];
		return () => cuaderno.python.pedir('mirar', antes, suya);
	});
	const numeros = $derived(
		calculada.dato?.forma === 'lista' ? lista(calculada.dato.valor ?? '').map(Number) : []
	);
	const primeros = $derived(
		lista(calculada.dato?.valor ?? '')
			.slice(0, 12)
			.join(', ') + (numeros.length > 12 ? ', …' : '')
	);
</script>

<Creador
	titulo={inicial ? `Editar la lista ${inicial.nombre}` : 'Crear una lista'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.lista}
>
	<Elegir titulo="Tipo" {opciones} valor={elegido} />
	{#if modo === 'mano'}
		<Formula bind:valor={escrita} etiqueta="Los números" primero />
		<p class="nota">Separados por comas o por espacios. También se puede pegar una columna.</p>
	{:else}
		<div class="fila">
			<label>{letra} desde <input type="number" step="1" bind:value={desde} /></label>
			<label>hasta <input type="number" step="1" bind:value={hasta} /></label>
			<label>de <input type="number" step="1" bind:value={paso} /> en {paso ?? '…'}</label>
		</div>
		<div class="fila formulas">
			<Formula bind:valor={formula} etiqueta="Cada número" primero />
			<Formula bind:valor={si} etiqueta="Solo si" />
		</div>
		{#if limites && cuantos}
			<p class="nota">
				<code>{rango}</code> empieza en {desde} y para antes de llegar a {fin}.
			</p>
		{/if}
	{/if}
	<div class="vista">
		{#if modo === 'formula' && cuantos > MUCHOS}
			<p class="nota">Son {cifras(cuantos)} números: demasiados para dibujarlos aquí.</p>
		{:else if calculada.dato?.error}
			<p class="nota">
				{calculada.dato.error.tipo === 'NameError'
					? 'Para ver los números, ejecuta antes el bloque que define lo que usa.'
					: 'Con esa fórmula no salen números.'}
			</p>
		{:else if numeros.length && numeros.every(Number.isFinite)}
			<p class="nota">{cifras(numeros.length)} números: <code>{primeros}</code></p>
			{#if numeros.length > 1}<Barras {nombre} {numeros} />{/if}
		{/if}
	</div>
</Creador>

<style>
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.formulas {
		gap: 0.5rem 1.25rem;
		align-items: flex-start;
		margin-top: 0.5rem;
	}
	.vista {
		min-height: 150px;
	}
</style>
