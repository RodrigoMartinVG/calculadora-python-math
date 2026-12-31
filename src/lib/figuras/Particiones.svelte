<script lang="ts">
	import Cuadricula, { type Celda, type Lugar } from './Cuadricula.svelte';
	import type { PropsFigura } from './figuras.ts';
	import Tamano from './Tamano.svelte';

	/** particiones: el cuaderno como una tabla. Una mesa mueve a la izquierda; ninguna, hacia arriba. */
	let { recorrido, actual, alCambiar }: PropsFigura = $props();

	let ancho = $state(0);
	const paso = $derived(recorrido.pasos[actual]!);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const [n, mayor] = $derived.by(() => {
		const { n, mayor } = recorrido.pasos[0]!.variables;
		return [Number(n), Number(mayor)] as const;
	});
	const fin = $derived(actual === recorrido.pasos.length - 1);

	/** La primera columna es la de quien ha sentado a más gente de la que había. */
	const lugar = (datos: Record<string, string>): Lugar => [
		Number(datos.mayor),
		Math.max(-1, Number(datos.n)) + 1
	];
	const abiertas = $derived(
		llamadas.filter(({ entra, sale }) => entra <= actual && (sale === null || sale > actual))
	);
	const ahora = $derived(lugar(paso.variables));
	const celdas = $derived.by(() => {
		const tabla = Array.from({ length: mayor + 1 }, () =>
			Array.from({ length: n + 2 }, (): Celda => ({}))
		);
		const poner = ([f, c]: Lugar, celda: Celda) => {
			tabla[f]![c] = { ...tabla[f]![c], ...celda };
		};
		for (const { datos, sale, devuelve } of llamadas)
			if (sale !== null && sale <= actual)
				poner(lugar(datos), { texto: devuelve ?? '', estado: 'hecha' });
		for (const { datos } of abiertas) poner(lugar(datos), { estado: 'espera' });
		const { linea, variables } = paso;
		if (linea === 9) {
			const [quedan, tope] = [Number(variables.n), Number(variables.mayor)];
			poner(lugar({ n: `${quedan - tope}`, mayor: `${tope}` }), { estado: 'usada' });
			poner(lugar({ n: `${quedan}`, mayor: `${tope - 1}` }), { estado: 'usada' });
		}
		const contesta = [3, 5, 10].includes(linea);
		poner(ahora, { estado: contesta ? 'resultado' : 'ahora' });
		if (linea === 3) poner(ahora, { texto: '1' });
		if (linea === 5) poner(ahora, { texto: '0' });
		if (linea === 10) poner(ahora, { texto: `${apuntado(variables)}` });
		return tabla;
	});
	/** Lo que hay en el cuaderno para esos datos. */
	function apuntado({ vistos = '', n, mayor }: Record<string, string>) {
		return vistos.split(`(${n}, ${mayor}): `)[1]?.match(/^\d+/)?.[0] ?? '';
	}
	const camino = $derived(abiertas.map(({ datos }) => lugar(datos)));
	const llenas = $derived(celdas.flat().filter(({ texto }) => texto).length);
</script>

<div
	bind:clientWidth={ancho}
	role="img"
	aria-label="Cuaderno con una fila por tamaño de mesa y una columna por gente. Pregunta por {paso
		.variables.n} personas en mesas de {paso.variables
		.mayor} o menos. Casillas con respuesta: {llenas}."
>
	<Cuadricula
		filas={Array.from({ length: mayor + 1 }, (_, i) => `${i}`)}
		columnas={['<0', ...Array.from({ length: n + 1 }, (_, i) => `${i}`)]}
		{celdas}
		deFilas="mesa"
		deColumnas="gente"
		{camino}
		{ancho}
	/>
</div>
{#if alCambiar}
	<Tamano
		que="Personas"
		tamanos={[4, 5, 6, 7]}
		elegido={n}
		alElegir={(cual) => alCambiar([`${cual}`, `${cual}`, '{}'], fin)}
	/>
{/if}
