import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { hacer, si, type Accion, type Contexto } from './escribir.ts';

/** La letra con la que se hace la cuenta, y de dónde sale si en el cuaderno no tiene nombre. */
function letraDe({ nombre, es }: Nombre, { memoria }: Contexto) {
	const letras = Object.entries(es?.letras ?? {});
	// La x es la que se suele buscar. Si no está, la primera.
	const [letra, suyo] = letras.find(([una]) => una === 'x') ?? letras[0]!;
	// Sin pisar lo que ya se llame así.
	const otra = memoria.some((uno) => uno.nombre === letra) ? `${nombre}_${letra}` : letra;
	const x = suyo ?? otra;
	return {
		x,
		antes: suyo ? '' : `${x} = next(s for s in ${nombre}.free_symbols if s.name == "${letra}")`,
		sola: letras.length === 1,
		todas: letras.map(([una, otro]) => otro ?? (una === letra ? x : null))
	};
}
const de = (...nombres: string[]) => `from sympy import ${nombres.join(', ')}`;

export function conFormula(una: Nombre, contexto: Contexto): Accion[] {
	const f = una.nombre;
	const { x, antes, sola, todas } = letraDe(una, contexto);
	return [
		hacer('Derivarla', `diff(${f}, ${x})`, { trae: de('diff'), antes, da: `${f}_derivada` }),
		hacer('Integrarla', `integrate(${f}, ${x})`, {
			trae: de('integrate'),
			nota: 'Falta una constante: si le sumas cualquier número, también vale.',
			antes,
			da: `${f}_integral`
		}),
		sola
			? hacer('Dónde vale cero', `solveset(${f}, ${x}, S.Reals)`, {
					trae: de('S', 'solveset'),
					nota: 'Solo los números reales. Si no sabe despejarlo, lo deja dicho sin resolver.',
					antes,
					da: `${f}_ceros`
				})
			: hacer(`Despejar ${x} cuando vale cero`, `solve(${f}, ${x})`, {
					trae: de('solve'),
					antes,
					da: `${f}_${x}`
				}),
		hacer('Su valor en un punto', `${f}.subs(${x}, 2)`, { antes }),
		...si(
			sola,
			hacer('Dibujarla', `plot(${f}, (${x}, -5, 5))`, {
				trae: `import matplotlib\n${de('plot')}`,
				nota: 'sympy dibuja con matplotlib, si alguien lo ha traído.',
				antes
			}),
			hacer('A qué se acerca', `limit(${f}, ${x}, 0, "+")`, {
				trae: de('limit'),
				nota: `Cuando ${x} se acerca a 0 desde arriba. Con "-", desde abajo.`,
				antes
			})
		),
		hacer('Simplificarla', `simplify(${f})`, { trae: de('simplify'), da: `${f}_simple` }),
		hacer('Quitar los paréntesis', `expand(${f})`, { trae: de('expand'), da: `${f}_abierta` }),
		hacer('Ponerla como un producto', `factor(${f})`, {
			trae: de('factor'),
			da: `${f}_en_factores`
		}),
		...si(
			todas.every(Boolean),
			hacer(
				'Convertirla en función',
				`lambdify(${sola ? x : `(${todas.join(', ')})`}, ${f}, "math")`,
				{
					trae: de('lambdify'),
					nota: 'Una función corriente, que calcula con decimales.',
					antes,
					da: `${f}_funcion`
				}
			)
		)
	];
}

/** `Eq(x**2, 4)`: lo que vale un lado es lo que vale el otro. */
export function conEcuacion(una: Nombre, contexto: Contexto): Accion[] {
	const e = una.nombre;
	const { x, antes, sola } = letraDe(una, contexto);
	return [
		sola
			? hacer(`Despejar ${x}`, `solveset(${e}, ${x}, S.Reals)`, {
					trae: de('S', 'solveset'),
					nota: 'Solo los números reales. Si no sabe despejarlo, lo deja dicho sin resolver.',
					antes,
					da: `${e}_soluciones`
				})
			: hacer(`Despejar ${x}`, `solve(${e}, ${x})`, {
					trae: de('solve'),
					antes,
					da: `${e}_soluciones`
				}),
		hacer('Pasarlo todo a un lado', `${e}.lhs - ${e}.rhs`, { da: `${e}_a_un_lado` })
	];
}

/** Lo que da `linsolve` o `solveset`: cada solución es un número, o uno por incógnita. */
export const conSoluciones = ({ nombre: s, es }: Nombre): Accion[] => [
	es?.juntas
		? hacer('Sus números, en una lista', `list(next(iter(${s})))`, { da: `${s}_lista` })
		: hacer('En una lista', `list(${s})`, { da: `${s}_lista` })
];
