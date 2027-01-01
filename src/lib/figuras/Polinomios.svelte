<script lang="ts">
	import Columnas, { comoEnUnLibro, type Fila, type Hueco } from './Columnas.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** Polinomio * Polinomio: cada producto cae en la columna de su potencia, y ahí se suma. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const p = $derived(lista(primero['self.coeficientes']));
	const q = $derived(lista(primero['otro.coeficientes']));
	const largo = $derived(p.length + q.length - 1);
	const fin = $derived(paso.devuelve !== undefined);

	/** Los pasos de multiplicar, sin los de crear el resultado. */
	const suyos = $derived(
		recorrido.pasos.slice(0, actual + 1).filter(({ dentro }) => dentro === undefined)
	);
	const ultimo = $derived(suyos.at(-1)!);
	const hechas = $derived(
		suyos.filter((uno) => uno.linea === 13).length - Number(ultimo.linea === 13)
	);
	const total = $derived(lista(ultimo.variables.total));
	/** Por qué fila y qué columna va. Al acabar una fila todavía no ha cogido la siguiente. */
	const va = $derived.by(() => {
		if (paso.dentro !== undefined || ![11, 12, 13].includes(paso.linea)) return null;
		const acaba = paso.linea === 12 && recorrido.pasos[actual - 1]?.linea === 13;
		const cierra = acaba && hechas % q.length === 0;
		const i = Math.floor(hechas / q.length) - Number(cierra);
		if (i >= p.length) return null;
		return { i, j: cierra || paso.linea === 11 ? null : hechas % q.length };
	});
	const multiplica = $derived(paso.linea === 13 && paso.dentro === undefined && !!va);

	const cambiar = (cual: number, sitio: number) =>
		alCambiar?.(
			[p, q].map((suya, k) => {
				const nueva = suya.map((c, i) =>
					k === cual && i === sitio ? `${Number(c) >= 9 ? 0 : Number(c) + 1}` : c
				);
				return `[${nueva.join(', ')}]`;
			}),
			fin
		);
	/** Los coeficientes de uno, cada uno debajo de su potencia. */
	const suya = (nombre: string, cual: number, datos: string[], ahora: number | null): Fila => ({
		id: nombre,
		nombre,
		huecos: [
			...Array<null>(largo - datos.length).fill(null),
			...datos.map((texto, posicion): Hueco => ({
				texto,
				posicion,
				estado: posicion === ahora ? 'ahora' : 'hecho',
				nombre: `${nombre}, posición ${posicion}: ${texto}`,
				alPulsar: alCambiar && !alElegir ? () => cambiar(cual, posicion) : undefined
			}))
		]
	});
	const filas = $derived<Fila[]>([
		suya('self', 0, p, va?.i ?? null),
		suya('otro', 1, q, va?.j ?? null),
		...p.map((a, i): Fila => ({
			id: `${i}`,
			nombre: `${a} ×`,
			raya: i === 0,
			huecos: Array.from({ length: largo }, (_, c): Hueco | null => {
				const j = c - i;
				if (j < 0 || j >= q.length) return null;
				const turno = i * q.length + j;
				const esta = multiplica && turno === hechas && !alElegir;
				if (turno >= hechas && !esta) return {};
				return { texto: `${Number(a) * Number(q[j])}`, estado: esta ? 'ahora' : 'hecho' };
			})
		})),
		{
			id: 'total',
			nombre: 'total',
			raya: true,
			huecos: Array.from({ length: largo }, (_, posicion): Hueco => ({
				texto: total[posicion],
				posicion,
				estado: fin
					? 'resultado'
					: multiplica && !alElegir && posicion === va!.i + va!.j!
						? 'usado'
						: total.length
							? 'hecho'
							: undefined,
				nombre: `Casilla ${posicion}: ${total[posicion] ?? 'vacía'}`,
				alPulsar: alElegir && (() => alElegir(`${posicion}`)),
				dicho: !!alElegir && dicha === `${posicion}`
			}))
		}
	]);
</script>

<Columnas grado={largo - 1} {filas} />
<p>
	{#if fin}
		<b>{comoEnUnLibro(total)}</b>
	{:else if alElegir}
		Señala una casilla de <code>total</code>.
	{:else if alCambiar}
		Toca un número de <code>self</code> o de <code>otro</code> para subirlo.
	{/if}
</p>

<style>
	p {
		min-height: 1.5rem;
		margin: 0.75rem 0 0;
		font-size: 0.8125rem;
		text-align: center;
		color: var(--gris);
	}
	b {
		font: 500 1rem var(--mono);
		color: var(--texto);
	}
</style>
