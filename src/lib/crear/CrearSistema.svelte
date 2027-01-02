<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Rectas from '#lib/figuras/Rectas.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import { escribirSistema, leerSistema } from './ecuaciones.ts';
	import { libre, malNombre } from './python.ts';
	import { escribirNumero, leerNumero } from './racional.ts';
	import { vista } from './vista.svelte.ts';

	/** Varias ecuaciones escritas como en papel. En el código, una matriz y una lista. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'sistema' ? hallada : null;
	const MAXIMO = 8;

	const cuaderno = $derived(enCurso());
	const usados = conocidos();
	let nombre = $state(inicial?.nombre ?? libre([...'ABCDEFGHJKLM'], usados));
	let resultados = $state(
		inicial?.nombreResultados ?? libre(['b', 'c', 'd', 'resultados'], usados)
	);
	let escrito = $state(inicial ? escribirSistema(inicial).join('\n') : '2x + y = 5\nx + 3y = 10');

	const leido = $derived(leerSistema(escrito));
	const sistema = $derived('incognitas' in leido ? leido : null);
	const fallo = $derived.by(() => {
		if ('fallo' in leido) return leido.fallo;
		if (Math.max(leido.incognitas.length, leido.filas.length) > MAXIMO)
			return `Caben hasta ${MAXIMO} ecuaciones y ${MAXIMO} incógnitas.`;
		const malo = malNombre(resultados);
		if (malo) return `Resultados. ${malo}`;
		return resultados === nombre ? 'La matriz y los resultados llevan nombres distintos.' : '';
	});
	const obra = $derived(
		fallo || !sistema
			? null
			: {
					importa: [],
					codigo: [
						...escribirSistema(sistema).map((ecuacion) => `# ${ecuacion}`),
						`${nombre} = [${sistema.filas.map((fila) => `[${fila.join(', ')}]`).join(', ')}]`,
						`${resultados} = [${sistema.resultados.join(', ')}]`
					].join('\n')
				}
	);

	const resuelto = vista(() => {
		if (!obra || !sistema) return null;
		const suyo = sistema;
		return async () => ({
			sistema: suyo,
			...(await cuaderno.python.pedir('resolver', suyo.filas, suyo.resultados))
		});
	});
	const numero = (texto: string) => {
		const { n, d } = leerNumero(texto)!;
		return Number(n) / Number(d);
	};
	const dato = $derived(resuelto.dato);
	const juntos = (partes: string[]) =>
		new Intl.ListFormat('es').format(partes).replace(/ y (?=[yi]$)/, ' e ');
	const dos = $derived(dato?.sistema.incognitas.length === 2 && dato.sistema.filas.length < 7);
</script>

<Creador
	titulo={inicial ? `Editar el sistema ${inicial.nombre}` : 'Crear un sistema de ecuaciones'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.sistema}
>
	{#snippet medidas()}
		<label>
			Resultados
			<input
				class="corto"
				bind:value={resultados}
				autocomplete="off"
				autocapitalize="off"
				spellcheck="false"
			/>
		</label>
	{/snippet}
	<label class="ecuaciones">
		<span>Ecuaciones, una en cada línea</span>
		<textarea
			bind:value={escrito}
			rows={Math.max(3, escrito.split('\n').length)}
			data-primero
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"></textarea>
	</label>
	<p class="nota">
		Como en papel: <code>3x - y/2 = 4</code>. Puede haber letras y números a los dos lados. Cada
		fila de la matriz es una ecuación, y cada columna, una incógnita.
	</p>
	<div class={['vista', { vieja: resuelto.vieja }]}>
		{#if dato}
			<p class="solucion">
				{#if dato.cuantas === 'una'}
					Tiene una solución:
					{#each dato.sistema.incognitas as letra, i (letra)}
						{i ? ', ' : ''}<code>
							{letra} = {escribirNumero(leerNumero(dato.valores[i]!)!)}
						</code>{/each}.
				{:else if dato.cuantas === 'ninguna'}
					No tiene solución: no hay números que cumplan todas a la vez.
				{:else}
					Tiene infinitas soluciones: con estas ecuaciones no basta para saber
					{juntos(dato.sistema.incognitas)}.
				{/if}
			</p>
			{#if dos}
				<Rectas
					rectas={dato.sistema.filas.map((fila, i) => [
						numero(fila[0]!),
						numero(fila[1]!),
						numero(dato.sistema.resultados[i]!)
					])}
					incognitas={dato.sistema.incognitas as [string, string]}
					solucion={dato.cuantas === 'una' ? (dato.valores.map(numero) as [number, number]) : null}
				/>
				<p class="nota">
					Cada ecuación es una recta: todos los puntos que la cumplen.
					{dato.cuantas === 'una'
						? 'Donde se cruzan se cumplen todas.'
						: dato.cuantas === 'ninguna'
							? 'No hay ningún punto que esté en todas.'
							: dato.sistema.filas.length > 1
								? 'Aquí son la misma, y vale cualquiera de sus puntos.'
								: 'Con una sola, vale cualquiera de sus puntos.'}
				</p>
			{/if}
		{/if}
	</div>
</Creador>

<style>
	.corto {
		width: 6rem;
	}
	.ecuaciones {
		display: grid;
		gap: 0.35rem;
		max-width: 26rem;
		margin-top: 0.75rem;
	}
	textarea {
		width: 100%;
		padding: 0.5rem 0.75rem;
		font: 0.9375rem / 1.6 var(--mono);
		color: inherit;
		background: var(--pieza);
		border: 1px solid var(--tenue);
		border-radius: 7px;
		resize: vertical;
	}
	.nota,
	.solucion {
		margin: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.vista {
		min-height: 290px;
	}
</style>
