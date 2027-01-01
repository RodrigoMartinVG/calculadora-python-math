import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { hacer, losOtros, si, type Accion, type Contexto } from './escribir.ts';

export function conEntero({ nombre: n, texto }: Nombre): Accion[] {
	const valor = Number(texto);
	// Más grande, sacar los factores puede tardar demasiado.
	if (!Number.isInteger(valor) || valor < 2 || valor > 1e18) return [];
	return [
		hacer('Factores primos', `factorint(${n}, multiple=True)`, {
			trae: 'from sympy import factorint',
			da: `${n}_factores`
		}),
		hacer('Si es primo', `isprime(${n})`, { trae: 'from sympy import isprime' }),
		hacer('Divisores', `divisors(${n})`, {
			trae: 'from sympy import divisors',
			da: `${n}_divisores`
		}),
		hacer('En base 2', `f"{${n}:b}"`, { da: `${n}_en_base_2` })
	];
}

export const conDecimal = ({ nombre: x }: Nombre): Accion[] => [
	hacer('Redondearlo a dos decimales', `round(${x}, 2)`, { da: `${x}_redondo` }),
	hacer('La fracción que más se le parece', `Fraction(${x}).limit_denominator(1000)`, {
		trae: 'from fractions import Fraction',
		nota: 'De las que tienen abajo un número hasta 1000.',
		da: `${x}_fraccion`
	})
];

export const conFraccion = ({ nombre: q }: Nombre): Accion[] => [
	hacer('Con decimales', `float(${q})`, { da: `${q}_decimal` }),
	hacer('La parte entera y lo que sobra', `divmod(${q}, 1)`),
	hacer('Lo de arriba y lo de abajo', `${q}.numerator, ${q}.denominator`),
	hacer('Una parecida y más sencilla', `${q}.limit_denominator(10)`, {
		nota: 'De las que tienen abajo un número hasta 10.',
		da: `${q}_sencilla`
	})
];

/** Un número de sympy sin letras, como √2 o 3/5. */
export const conExacto = ({ nombre: r, es }: Nombre): Accion[] => [
	...si(es?.entero, hacer('Como entero de Python', `int(${r})`, { da: `${r}_entero` })),
	...si(
		!es?.entero,
		hacer('Con decimales', `float(${r})`, { da: `${r}_decimal` }),
		hacer('Con treinta cifras', `${r}.evalf(30)`)
	)
];

export const conComplejo = ({ nombre: z, es }: Nombre): Accion[] => {
	// Los de sympy no los entiende cmath.
	const suyo = es?.clase === 'exacto_complejo' ? `complex(${z})` : z;
	return [
		...si(suyo !== z, hacer('Con decimales', suyo, { da: `${z}_decimal` })),
		hacer('Módulo y argumento', `cmath.polar(${suyo})`, {
			trae: 'import cmath',
			nota: 'La distancia al cero y el ángulo, en radianes.'
		}),
		hacer('El ángulo, en grados', `math.degrees(cmath.phase(${suyo}))`, {
			trae: 'import cmath\nimport math',
			da: `${z}_grados`
		}),
		...si(
			suyo === z,
			hacer('Sus dos partes', `${z}.real, ${z}.imag`),
			hacer('Su conjugado', `${z}.conjugate()`, { da: `${z}_conjugado` })
		),
		...si(es?.partes?.flat().some(Boolean), hacer('Su inverso', `1 / ${z}`, { da: `${z}_inverso` }))
	];
};

export const conComplejos = ({ nombre: v }: Nombre): Accion[] => [
	hacer('Sus módulos', `[abs(z) for z in ${v}]`, { da: `${v}_modulos` }),
	hacer('Sus ángulos, en radianes', `[cmath.phase(z) for z in ${v}]`, {
		trae: 'import cmath',
		da: `${v}_angulos`
	}),
	hacer('Los que no tienen parte imaginaria', `[z.real for z in ${v} if abs(z.imag) < 1e-9]`, {
		nota: 'Casi cero cuenta como cero: las cuentas con decimales no son justas.',
		da: `${v}_reales`
	})
];

export function conConjunto(uno: Nombre, { memoria }: Contexto): Accion[] {
	const { nombre: s, es } = uno;
	const t = losOtros(uno, memoria).find(({ es }) => es?.clase === 'conjunto')?.nombre;
	const pocos = (es?.cuantos ?? 0) <= 12;
	return [
		...(t
			? [
					hacer(`Lo que comparte con ${t}`, `${s} & ${t}`, { da: `${s}_y_${t}` }),
					hacer(`Juntarlo con ${t}`, `${s} | ${t}`, { da: `${s}_o_${t}` }),
					hacer(`Lo que no está en ${t}`, `${s} - ${t}`, { da: `${s}_sin_${t}` })
				]
			: []),
		hacer('En una lista, en orden', `sorted(${s})`, { da: `${s}_en_orden` }),
		hacer('Cuántos tiene', `len(${s})`),
		...si(
			pocos,
			hacer('Todas las parejas', `list(combinations(${s}, 2))`, {
				trae: 'from itertools import combinations',
				da: `${s}_parejas`
			}),
			hacer(
				'Todos sus subconjuntos',
				`[set(c) for k in range(len(${s}) + 1) for c in combinations(${s}, k)]`,
				{
					trae: 'from itertools import combinations',
					nota: 'Del vacío al entero, por tamaños.',
					da: `${s}_subconjuntos`
				}
			)
		)
	];
}
