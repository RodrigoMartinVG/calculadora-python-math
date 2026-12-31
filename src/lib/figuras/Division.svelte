<script lang="ts">
	import Columnas, { comoEnUnLibro, type Fila, type Hueco } from './Columnas.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** dividir: la división larga, con una columna por potencia y dos filas por vuelta. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const p = $derived(lista(primero.p));
	const q = $derived(lista(primero.q));
	const fin = $derived(paso.devuelve !== undefined);
	const vueltas = $derived(Math.max(0, p.length - q.length + 1));

	/** Todas las cuentas, desde el principio: qué se resta y qué queda en cada vuelta. */
	const cuentas = $derived.by(() => {
		let resto = p.map(Number);
		return Array.from({ length: Number(q[0]) ? vueltas : 0 }, (_, i) => {
			const factor = resto[i]! / Number(q[0]);
			const quita = q.map((c) => factor * Number(c));
			resto = resto.map((r, c) => r - (quita[c - i] ?? 0));
			return { factor, quita, queda: resto };
		});
	});
	const antes = $derived(recorrido.pasos.slice(0, actual));
	const cuantas = (linea: number) => antes.filter((uno) => uno.linea === linea).length;
	const factores = $derived(cuantas(5));
	const apuntados = $derived(cuantas(6));
	const restas = $derived(cuantas(8));
	/** La vuelta en la que está, y por qué número del divisor va. */
	const i = $derived([5, 6, 7, 8].includes(paso.linea) ? Number(paso.variables.i) : null);
	const j = $derived(paso.linea === 8 ? Number(paso.variables.j) : null);
	/** El que coge del divisor. Al acabar la vuelta ya no coge ninguno. */
	const coge = $derived.by(() => {
		const acaba = paso.linea === 7 && antes.at(-1)?.linea === 8 && restas % q.length === 0;
		return i !== null && paso.linea >= 7 && !acaba ? restas % q.length : null;
	});

	/** Con dos decimales caben. Y lo que tendría que ser 0 y no lo es, se dice. */
	const escribir = (n: number) =>
		n !== 0 && Math.abs(n) < 0.005 ? '≈0' : `${Number(n.toFixed(2))}`;

	/** Restar un negativo se escribe con paréntesis, como en papel. */
	const conSigno = (n: number) => (n < 0 ? `(${escribir(n)})` : escribir(n));

	const cambiar = (cual: number, sitio: number) =>
		alCambiar?.(
			[p, q].map((suya, k) => {
				const nueva = suya.map((c, n) =>
					k === cual && n === sitio ? `${Number(c) >= 9 ? 0 : Number(c) + 1}` : c
				);
				return `[${nueva.join(', ')}]`;
			}),
			fin
		);
	const suya = (
		nombre: string,
		cual: number,
		datos: string[],
		ahora: number | null,
		raya = false
	): Fila => ({
		id: nombre,
		nombre,
		raya,
		huecos: [
			...Array<null>(Math.max(0, p.length - datos.length)).fill(null),
			...datos.map((texto, posicion): Hueco => ({
				texto,
				posicion,
				estado: posicion === ahora ? 'ahora' : 'hecho',
				nombre: `${nombre}, posición ${posicion}: ${texto}`,
				alPulsar: alCambiar && !alElegir ? () => cambiar(cual, posicion) : undefined
			}))
		]
	});

	const arriba = $derived<Fila[]>([
		{
			id: 'cociente',
			nombre: 'cociente',
			huecos: p.map((_, c): Hueco | null => {
				const k = c - (q.length - 1);
				if (k < 0 || !cuentas[k]) return null;
				const visto = k < apuntados || (k < factores && paso.linea === 6);
				return {
					texto: visto ? escribir(cuentas[k].factor) : undefined,
					posicion: k,
					estado: fin
						? 'resultado'
						: k === i && paso.linea >= 6
							? 'ahora'
							: visto
								? 'hecho'
								: undefined
				};
			})
		}
	]);
	const filas = $derived<Fila[]>([
		...(cuentas.length ? arriba : []),
		suya('q', 1, q, paso.linea === 5 ? 0 : coge),
		suya('p', 0, p, i === 0 && paso.linea === 5 ? 0 : null, true),
		...cuentas.flatMap(({ factor, quita, queda }, k): Fila[] => {
			const hechas = restas - k * q.length;
			return [
				{
					id: `quita ${k}`,
					nombre: k < factores ? `− ${conSigno(factor)} ×` : '−',
					huecos: p.map((_, c): Hueco | null => {
						const n = c - k;
						if (n < 0 || n >= q.length) return null;
						const esta = k === i && n === j;
						if (n >= hechas && !esta) return {};
						return { texto: escribir(quita[n]!), estado: esta ? 'ahora' : 'hecho' };
					})
				},
				{
					id: `queda ${k}`,
					nombre: 'queda',
					raya: true,
					huecos: p.map((_, c): Hueco | null => {
						const n = c - k;
						if (n < 0) return null;
						const visto = n < q.length ? n < hechas : hechas >= q.length;
						if (!visto) return n ? {} : null;
						const sobra = fin && k === cuentas.length - 1 && n > 0;
						// La primera columna queda a 0, y ya no se mira más.
						if (!n) return { texto: escribir(queda[c]!), estado: 'tachado' };
						const mira = paso.linea === 5 && k + 1 === i && n === 1;
						return {
							texto: escribir(queda[c]!),
							estado: sobra ? 'resultado' : mira ? 'ahora' : 'hecho'
						};
					})
				}
			];
		})
	]);
	const sobra = $derived((cuentas.at(-1)?.queda ?? p.map(Number)).slice(vueltas));
	const parentesis = (datos: string[]) => `(${comoEnUnLibro(datos)})`;
	const resto = $derived(
		sobra.every((n) => Math.abs(n) < 0.005)
			? 'casi 0'
			: sobra.length > 1
				? parentesis(sobra.map(escribir))
				: conSigno(sobra[0]!)
	);
</script>

<Columnas grado={p.length - 1} {filas} />
<p>
	{#if fin && cuentas.length}
		<b>
			{parentesis(q)} · {parentesis(cuentas.map(({ factor }) => escribir(factor)))}{sobra.some(
				Boolean
			)
				? ` + ${resto}`
				: ''}
		</b>
	{:else if alCambiar && !alElegir}
		Toca un número de <code>p</code> o de <code>q</code> para subirlo.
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
		font: 500 0.9375rem var(--mono);
		color: var(--texto);
	}
</style>
