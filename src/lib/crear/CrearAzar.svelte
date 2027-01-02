<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Frecuencias from '#lib/figuras/Frecuencias.svelte';
	import { cifras as conEspacios, lista } from '#lib/figuras/numeros.ts';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { mostrarOpciones, leerOpciones, repartirEnBarras } from './azar.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import Elegir from './Elegir.svelte';
	import type { Sorteo } from './leerDatos.ts';
	import { libre } from './python.ts';
	import { vista } from './vista.svelte.ts';

	/** Números o cosas que salen al azar, y cuántas veces sale cada una. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'azar' ? hallada : null;
	const cuaderno = $derived(enCurso());

	const de = <T extends Sorteo['tipo']>(tipo: T) =>
		inicial?.tipo === tipo ? (inicial as Sorteo as Extract<Sorteo, { tipo: T }>) : null;

	let nombre = $state(inicial?.nombre ?? libre(['muestra', 'tiradas', 'azar'], conocidos()));
	let tipo = $state<Sorteo['tipo']>(inicial?.tipo ?? 'dados');
	let caras = $state(Number(de('dados')?.caras ?? 6));
	let dados = $state(Number(de('dados')?.dados ?? 1));
	let entre = $state(mostrarOpciones(de('elegir')?.entre ?? '"cara", "cruz"'));
	let desde = $state(Number((de('enteros') ?? de('decimales') ?? de('sorteo'))?.desde ?? 1));
	let hasta = $state(Number((de('enteros') ?? de('decimales') ?? de('sorteo'))?.hasta ?? 100));
	let centro = $state(Number(de('campana')?.centro ?? 170));
	let ancho = $state(Number(de('campana')?.ancho ?? 10));
	const suyas = (de('decimales') ?? de('campana'))?.cifras;
	let decimales = $state<number | null>(suyas ? Number(suyas) : suyas === '' ? null : 1);
	let cuantos = $state(Number(inicial?.cuantos ?? 100));
	let conSemilla = $state(inicial ? inicial.semilla !== '' : true);
	let semilla = $state(Number(inicial?.semilla || 1));

	/** Al cambiar de tipo, unos números que tengan sentido en él. */
	function elegir(nuevo: Sorteo['tipo']) {
		if (nuevo === tipo) return;
		if (nuevo === 'sorteo') [desde, hasta, cuantos] = [1, 49, 6];
		else if (tipo === 'sorteo') cuantos = 100;
		if (nuevo === 'enteros') [desde, hasta] = [1, 100];
		if (nuevo === 'decimales') [desde, hasta, decimales] = [0, 1, 2];
		if (nuevo === 'campana') decimales = 1;
		tipo = nuevo;
	}

	const enteros = (...valores: (number | null)[]) => valores.every((n) => Number.isInteger(n));
	const MAXIMO = 1_000_000;
	const opciones = $derived(leerOpciones(entre));
	const fallo = $derived.by(() => {
		if (!enteros(cuantos) || cuantos < 1 || cuantos > MAXIMO)
			return `Cuántos es un número entero, del 1 al ${conEspacios(MAXIMO)}.`;
		if (conSemilla && (!enteros(semilla) || semilla < 0))
			return 'La semilla es un número entero, de 0 en adelante.';
		if (tipo === 'dados') {
			if (!enteros(caras) || caras < 2 || caras > 1000) return 'Un dado tiene de 2 a 1000 caras.';
			return enteros(dados) && dados >= 1 && dados <= 20 ? '' : 'Se pueden tirar de 1 a 20 dados.';
		}
		if (tipo === 'elegir') return opciones.length ? '' : 'Falta escribir entre qué se elige.';
		if (tipo !== 'enteros' && tipo !== 'sorteo') {
			if (decimales !== null && (!enteros(decimales) || decimales < 0 || decimales > 15))
				return 'Las cifras decimales van de 0 a 15. Si lo dejas vacío, salen todas.';
		}
		if (tipo === 'campana') {
			if (!Number.isFinite(centro) || centro === null) return 'Falta el centro.';
			return ancho > 0 ? '' : 'La anchura es un número mayor que 0.';
		}
		if (tipo === 'decimales' ? desde === null || hasta === null : !enteros(desde, hasta))
			return `Desde y hasta son números${tipo === 'decimales' ? '' : ' enteros'}.`;
		if (desde >= hasta) return 'El primer número tiene que ser menor que el segundo.';
		return tipo === 'sorteo' && cuantos > hasta - desde + 1
			? `Sin repetir, de ${desde} a ${hasta} solo hay ${hasta - desde + 1}.`
			: '';
	});

	const sorteo = $derived<Sorteo>(
		{
			dados: { tipo: 'dados' as const, caras: `${caras}`, dados: `${dados}` },
			elegir: { tipo: 'elegir' as const, entre: opciones.join(', ') },
			enteros: { tipo: 'enteros' as const, desde: `${desde}`, hasta: `${hasta}` },
			sorteo: { tipo: 'sorteo' as const, desde: `${desde}`, hasta: `${hasta}` },
			decimales: {
				tipo: 'decimales' as const,
				desde: `${desde}`,
				hasta: `${hasta}`,
				cifras: `${decimales ?? ''}`
			},
			campana: {
				tipo: 'campana' as const,
				centro: `${centro}`,
				ancho: `${ancho}`,
				cifras: `${decimales ?? ''}`
			}
		}[tipo]
	);
	const redondeado = (valor: string) =>
		decimales === null ? valor : `round(${valor}, ${decimales})`;
	const expresion = $derived.by(() => {
		if (tipo === 'sorteo') return `random.sample(range(${desde}, ${hasta + 1}), ${cuantos})`;
		const uno = {
			dados:
				dados > 1
					? `sum(random.randint(1, ${caras}) for _ in range(${dados}))`
					: `random.randint(1, ${caras})`,
			elegir: `random.choice([${opciones.join(', ')}])`,
			enteros: `random.randint(${desde}, ${hasta})`,
			decimales: redondeado(`random.uniform(${desde}, ${hasta})`),
			campana: redondeado(`random.gauss(${centro}, ${ancho})`)
		}[tipo];
		return `[${uno} for _ in range(${cuantos})]`;
	});
	const siembra = $derived(conSemilla ? `random.seed(${semilla})\n` : '');
	const obra = $derived(
		fallo ? null : { importa: ['import random'], codigo: `${siembra}${nombre} = ${expresion}` }
	);

	const MUCHOS = 5000;
	const calculada = vista(() => {
		if (fallo || cuantos > MUCHOS) return null;
		const [antes, suyo, suSorteo] = [`import random\n${siembra}`, expresion, sorteo];
		// De los que se eligen se pide el lugar: un texto podría llevar una coma dentro.
		const lugares = `[[${opciones.join(', ')}].index(x) for x in ${suyo}]`;
		const pedido = tipo === 'elegir' ? lugares : suyo;
		return async () => {
			const { valor } = await cuaderno.python.pedir('mirar', antes, pedido);
			return { sorteo: suSorteo, numeros: lista(valor ?? '').map(Number) };
		};
	});
	const numeros = $derived(calculada.dato?.numeros ?? []);
	const barras = $derived.by(() => {
		const dato = calculada.dato;
		if (!dato?.numeros.length || dato.sorteo.tipo === 'sorteo') return [];
		const suyas = repartirEnBarras(dato.numeros, dato.sorteo);
		const nombres = dato.sorteo.tipo === 'elegir' ? leerOpciones(dato.sorteo.entre) : [];
		return nombres.length && nombres.length === suyas.length
			? suyas.map((barra, i) => ({ ...barra, texto: nombres[i]!.replace(/^(["'])(.*)\1$/, '$2') }))
			: suyas;
	});
	const primeros = $derived.by(() => {
		const dato = calculada.dato;
		const nombres = dato?.sorteo.tipo === 'elegir' ? leerOpciones(dato.sorteo.entre) : null;
		const vistos = numeros.slice(0, 10).map((n) => (nombres ? nombres[n] : n));
		return vistos.join(', ') + (numeros.length > 10 ? ', …' : '');
	});
</script>

<Creador
	titulo={inicial ? `Editar los datos al azar ${inicial.nombre}` : 'Crear datos al azar'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.azar}
>
	{#snippet medidas()}
		<label>
			Cuántos <input type="number" min="1" step="1" data-primero bind:value={cuantos} />
		</label>
	{/snippet}
	<Elegir
		titulo="Tipo"
		opciones={(
			[
				['dados', 'Dados'],
				['elegir', 'Elegir entre varios'],
				['enteros', 'Números enteros'],
				['decimales', 'Números con decimales'],
				['campana', 'Una campana'],
				['sorteo', 'Un sorteo, sin repetir']
			] as const
		).map(([id, texto]) => ({ id, texto, hacer: () => elegir(id) }))}
		valor={tipo}
	/>
	<div class="fila">
		{#if tipo === 'dados'}
			<label>Caras <input type="number" min="2" step="1" bind:value={caras} /></label>
			<label>
				Dados a la vez <input type="number" min="1" max="20" step="1" bind:value={dados} />
			</label>
		{:else if tipo === 'elegir'}
			<label class="entre">
				Entre
				<input bind:value={entre} autocomplete="off" autocapitalize="off" spellcheck="false" />
			</label>
		{:else if tipo === 'campana'}
			<label>Centro <input type="number" step="any" bind:value={centro} /></label>
			<label>Anchura <input type="number" min="0" step="any" bind:value={ancho} /></label>
		{:else}
			<label>Desde <input type="number" step="any" bind:value={desde} /></label>
			<label>hasta <input type="number" step="any" bind:value={hasta} /></label>
		{/if}
		{#if tipo === 'decimales' || tipo === 'campana'}
			<label>
				Cifras decimales <input type="number" min="0" max="15" step="1" bind:value={decimales} />
			</label>
		{/if}
	</div>
	<div class="fila semilla">
		<label><input type="checkbox" bind:checked={conSemilla} /> Que salgan siempre los mismos</label>
		{#if conSemilla}
			<label>Semilla <input type="number" min="0" step="1" bind:value={semilla} /></label>
		{/if}
	</div>
	<p class="nota">
		{#if tipo === 'elegir'}
			Separados por comas. Si uno se repite, sale más veces.
		{:else if tipo === 'campana'}
			Casi todos caen cerca del centro: dos de cada tres, entre {centro - ancho} y {centro + ancho}.
			Así se reparten las alturas de la gente o los errores al medir.
		{:else if tipo === 'dados' && dados > 1}
			De cada tirada se guarda la suma. Las del medio salen más, porque hay más maneras de llegar a
			ellas.
		{:else if conSemilla}
			Con la misma semilla salen siempre los mismos, y así se puede repetir un experimento. Con
			otra, otros.
		{:else}
			Cada vez que ejecutes el bloque saldrán otros. Estos son un ejemplo.
		{/if}
	</p>
	<div class={['vista', { vieja: calculada.vieja }]}>
		{#if cuantos > MUCHOS}
			<p class="nota">Son {conEspacios(cuantos)}: demasiados para dibujarlos aquí.</p>
		{:else if numeros.length}
			<p class="nota">Salen <code>{primeros}</code></p>
			{#if barras.length}
				<Frecuencias {nombre} {barras} />
				<p class="nota">
					Arriba, {tipo === 'decimales' || tipo === 'campana'
						? 'cuántos caen en cada tramo'
						: 'las veces que sale cada uno'}. La raya azul es lo que se espera.
				</p>
			{/if}
		{/if}
	</div>
</Creador>

<style>
	.nota {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.semilla {
		margin-top: 0.6rem;
	}
	.entre {
		flex: 1;
	}
	.entre input {
		flex: 1;
		min-width: 0;
		max-width: 24rem;
	}
	.vista {
		min-height: 230px;
	}
</style>
