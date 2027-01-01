import { leer, lista } from '#lib/figuras/numeros.ts';
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { libre } from '../python.ts';
import { hacer, si, type Accion, type Contexto } from './escribir.ts';

const contar = (v: string, datos = v) =>
	hacer('Cuántas veces sale cada uno', `Counter(${datos})`, {
		trae: 'from collections import Counter',
		da: `${v}_veces`
	});

export function conLista({ nombre: v, texto, es }: Nombre): Accion[] {
	const primero = lista(texto)[0];
	if (primero === undefined) return [];
	const exacta = es?.de === 'exacta';
	return [
		hacer('Ordenar', `sorted(${v})`, { da: `${v}_en_orden` }),
		hacer('Dónde está el mayor', `${v}.index(max(${v}))`),
		...si(
			!exacta,
			hacer(`Dónde aparece ${primero}`, `[i for i, x in enumerate(${v}) if x == ${primero}]`)
		),
		hacer('Sumas acumuladas', `list(accumulate(${v}))`, {
			trae: 'from itertools import accumulate',
			da: `${v}_acumulada`
		}),
		hacer(
			'Cuántos, mínimo, máximo y media',
			`len(${v}), min(${v}), max(${v}), sum(${v}) / len(${v})`
		),
		contar(v),
		...si(exacta, hacer('Con decimales', `[float(x) for x in ${v}]`, { da: `${v}_decimal` })),
		...si(
			!exacta && lista(texto).length > 1 && Number(primero),
			hacer('Usarla como polinomio', `list(${v})`, {
				nota: `Polinomio: los números de ${v}, desde la potencia más alta.`,
				da: `${v}_polinomio`
			})
		)
	];
}

/** Una lista de numpy: cada cosa es un método suyo. */
export const conArray = ({ nombre: v, es }: Nombre): Accion[] => [
	...si(
		!es?.compleja,
		hacer('Ordenar', `np.sort(${v})`, { trae: 'import numpy as np', da: `${v}_en_orden` }),
		hacer('Dónde está el mayor', `${v}.argmax()`),
		hacer('Sumas acumuladas', `${v}.cumsum()`, { da: `${v}_acumulada` }),
		hacer('Cuántos, mínimo, máximo y media', `len(${v}), ${v}.min(), ${v}.max(), ${v}.mean()`),
		contar(v, `${v}.tolist()`),
		hacer('Dibujarla', `plt.plot(${v})\nplt.show()`, { trae: 'import matplotlib.pyplot as plt' })
	),
	hacer('Pasarla a una lista de Python', `${v}.tolist()`, { da: `${v}_lista` })
];

export function conPolinomio({ nombre: p }: Nombre, { memoria }: Contexto): Accion[] {
	const f = libre(
		[...'fgh'],
		memoria.map(({ nombre }) => nombre)
	);
	// Del revés, el lugar de cada número es su potencia.
	const en = (x: string) => `sum(c * ${x}**i for i, c in enumerate(reversed(${p})))`;
	return [
		hacer('Su valor en un punto', en('2')),
		{
			texto: `Convertirlo en la función ${f}`,
			codigo: `def ${f}(x):\n    return ${en('x')}`,
			da: f
		},
		hacer('Derivarlo', `[c * (len(${p}) - 1 - i) for i, c in enumerate(${p}[:-1])]`, {
			nota: `Cada número se multiplica por su potencia, que baja uno. El suelto desaparece.\n# Polinomio: la derivada de ${p}`,
			da: `${p}_derivada`
		}),
		hacer('Raíces: dónde vale cero', `np.roots(${p})`, {
			trae: 'import numpy as np',
			da: `${p}_raices`
		})
	];
}

export function conPuntos({ nombre: p, texto }: Nombre): Accion[] {
	const puntos = leer(texto) as [number, number][] | null;
	// Con todos en la misma vertical no hay recta que valga.
	const recta = puntos && new Set(puntos.map(([x]) => x)).size > 1;
	const separados = `[x for x, y in ${p}], [y for x, y in ${p}]`;
	return [
		hacer('Dibujarlos', `plt.scatter(${separados})\nplt.show()`, {
			trae: 'import matplotlib.pyplot as plt'
		}),
		...si(
			recta,
			hacer('La recta que más se acerca', `linear_regression(${separados})`, {
				trae: 'from statistics import linear_regression',
				nota: 'Da la pendiente y la altura a la que corta el eje.',
				da: `${p}_recta`
			})
		),
		hacer('Los primeros números', `[x for x, y in ${p}]`, { da: `${p}_x` }),
		hacer('Los segundos números', `[y for x, y in ${p}]`, { da: `${p}_y` }),
		hacer('Ordenarlos por el segundo', `sorted(${p}, key=lambda par: par[1])`, {
			da: `${p}_en_orden`
		})
	];
}

export function conUniones({ nombre: p, es }: Nombre): Accion[] {
	const red = `${p}_red`;
	const codigo = es?.pesada
		? `${red} = {}
for uno, otro, cuanto in ${p}:
    ${red}.setdefault(uno, {})[otro] = cuanto
    ${red}.setdefault(otro, {})[uno] = cuanto
${red}`
		: `${red} = {}
for uno, otro in ${p}:
    ${red}.setdefault(uno, []).append(otro)
    ${red}.setdefault(otro, []).append(uno)
${red}`;
	const nota = '# Cada unión vale en los dos sentidos.';
	return [
		{ texto: 'Convertirlas en una red', codigo: `${nota}\n${codigo}`, da: red },
		hacer('Cuántas uniones hay', `len(${p})`)
	];
}

/** Un diccionario con un número para cada cosa, como el que da `Counter`. */
export const conCuentas = ({ nombre: c }: Nombre): Accion[] => [
	hacer('De mayor a menor', `sorted(${c}.items(), key=lambda par: par[1], reverse=True)`, {
		da: `${c}_en_orden`
	}),
	hacer('Cuánto suman', `sum(${c}.values())`, { da: `${c}_total` }),
	hacer('La que más', `max(${c}, key=${c}.get)`),
	hacer('Dibujarlas', `plt.bar([str(k) for k in ${c}], ${c}.values())\nplt.show()`, {
		trae: 'import matplotlib.pyplot as plt'
	})
];

/** Las mismas cuentas en una lista de parejas: `[("a", 3), ("b", 1)]`. */
export const conParejas = ({ nombre: p }: Nombre): Accion[] => [
	hacer('Las tres primeras', `${p}[:3]`, { da: `${p}_primeras` }),
	hacer('Pasarlas a un diccionario', `dict(${p})`, { da: `${p}_dict` }),
	hacer(
		'Dibujarlas',
		`plt.bar([nombre for nombre, n in ${p}], [n for nombre, n in ${p}])\nplt.show()`,
		{ trae: 'import matplotlib.pyplot as plt' }
	)
];

/** Una lista de otras cosas: fórmulas, conjuntos… Con cada una se puede seguir. */
export const conVarios = ({ nombre: v }: Nombre): Accion[] => [
	hacer('La primera', `${v}[0]`, { da: `${v}_primera` }),
	hacer('Cuántas cosas tiene', `len(${v})`)
];

export const conTexto = ({ nombre: t }: Nombre): Accion[] => [
	hacer('Cuántas veces sale cada letra', `Counter(${t})`, {
		trae: 'from collections import Counter',
		da: `${t}_letras`
	}),
	hacer('Separarlo en palabras', `${t}.split()`, { da: `${t}_palabras` }),
	hacer('Darle la vuelta', `${t}[::-1]`, { da: `${t}_al_reves` }),
	hacer('Cuántas letras tiene', `len(${t})`)
];

export const conTextos = ({ nombre: v }: Nombre): Accion[] => [
	contar(v),
	hacer('Ordenarlos', `sorted(${v})`, { da: `${v}_en_orden` }),
	hacer('Juntarlos en uno', `" ".join(${v})`, { da: `${v}_juntos` })
];
