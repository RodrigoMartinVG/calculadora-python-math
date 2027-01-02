/** Buscar las soluciones de algo con una letra. Lo usan «Dónde vale cero» y las ecuaciones. */
import { variable } from './escribir.ts';
import {
	enumerar,
	frase,
	parte,
	textoDe,
	type Codigo,
	type Dado,
	type Lectura,
	type Parte,
	type Respuesta
} from './operacion.ts';
import { letras, todos, type Nodo } from './papel.ts';

/** Por lo que se divide en un cociente de polinomios. Nada, si hay algo más que polinomios. */
export function divisores(nodo: Nodo): Nodo[] | null {
	const de = (...suyos: Nodo[]) => {
		const todos = suyos.map(divisores);
		return todos.every((uno) => uno !== null) ? todos.flat() : null;
	};
	switch (nodo.que) {
		case 'numero':
		case 'letra':
			return [];
		case 'menos':
			return de(nodo.de);
		case 'mas':
		case 'resta':
		case 'por':
			return de(nodo.a, nodo.b);
		case 'entre':
			return de(nodo.a, nodo.b)?.concat(nodo.b) ?? null;
		case 'elevado': {
			const suyos = divisores(nodo.a);
			if (nodo.b.que === 'numero' && /^\d+$/.test(nodo.b.texto)) return suyos;
			const alReves = nodo.b.que === 'menos' && nodo.b.de.que === 'numero';
			return alReves && suyos ? [...suyos, nodo.a] : null;
		}
		default:
			return null;
	}
}

/** Lo que se busca, y cómo se llama en el código. */
export interface Busca {
	/** Lo que se resuelve: `f` o `ecuacion_1`. */
	nombre: string;
	/** Lo que tiene que valer cero: `f` o `ecuacion_1.lhs - ecuacion_1.rhs`. */
	resta: string;
	nodos: Nodo[];
	x: string;
}
/** Entre qué números se busca con decimales. */
export const DESDE = [-10, 10] as const;
const ENTRE = 'Con decimales, porque no se sabe despejar. Solo entre −10 y 10';
const PERIODICAS = /^(sin|cos|tan|cot|sec|csc)$/;
const tiene = (nodos: Nodo[], funciones: RegExp) =>
	nodos.some((nodo) =>
		[...todos(nodo)].some((n) => n.que === 'funcion' && funciones.test(n.nombre))
	);
export const conSenos = (nodos: Nodo[]) => tiene(nodos, PERIODICAS);
/** Con estas se pueden colar soluciones que no valen: se quitan haciendo una cuenta que las añade. */
const conTrampa = (nodos: Nodo[]) =>
	tiene(nodos, /^(log|sqrt)$/) ||
	nodos.some((nodo) =>
		[...todos(nodo)].some(
			(n) => n.que === 'elevado' && letras(n.a).length > 0 && n.b.que === 'entre'
		)
	);

/** Qué números lleva, si es un polinomio. Con enteros y fracciones se saben todas las soluciones. */
export const preguntaDominio = ({ nombre, resta, x }: Busca) => {
	const [letra, suya] = [variable(x), `(${resta})`];
	// Una igualdad que se cumple siempre, o nunca, para sympy ya no es una ecuación.
	const sinLados = resta === nombre ? '' : `"" if ${nombre} in (True, False) else `;
	return {
		de: ['Poly'],
		expresion: `${sinLados}str(Poly(${resta}, ${letra}).domain) if ${suya}.is_polynomial(${letra}) and ${suya}.expand().has(${letra}) else ""`
	};
};
export function codigoDeCeros({ nombre, resta, x, nodos }: Busca, dominio: string | null): Codigo {
	const letra = variable(x);
	if (/^'(ZZ|QQ)'$/.test(dominio ?? ''))
		return { de: ['real_roots'], lineas: [`real_roots(${resta})`] };
	if (letras(...nodos).length > 1) return { de: ['solve'], lineas: [`solve(${nombre}, ${letra})`] };
	return { de: ['S', 'solveset'], lineas: [`solveset(${nombre}, ${letra}, S.Reals)`] };
}
const SIN_DESPEJAR = /ConditionSet|Intersection|Complement|CRootOf.*Union/;
/** Otra forma, si la primera se quedó sin resolver o pudo colar alguna que no vale. */
export function otrosCeros(busca: Busca, { texto, lectura, error }: Dado): Codigo | null {
	const { nombre, nodos } = busca;
	const x = variable(busca.x);
	if (error || letras(...nodos).length > 1) return null;
	if (SIN_DESPEJAR.test(texto)) return porDecimales(busca);
	if (!lectura?.varios?.length || !conTrampa(nodos)) return null;
	return {
		de: ['checksol', 'S', 'solveset'],
		lineas: [
			`soluciones = solveset(${nombre}, ${x}, S.Reals)`,
			'# Al quitar un logaritmo o una raíz se puede colar alguna que no vale.',
			`{una for una in soluciones if checksol(${nombre}, ${x}, una) is not False}`
		]
	};
}
/** Busca los cambios de signo, con decimales: para lo que no se sabe despejar. */
const cambios = ({ nombre, resta, x }: Busca) => {
	const suya = resta === nombre ? nombre : 'resta';
	const [a, b] = DESDE;
	return {
		suya,
		de: ['lambdify', 'nsolve'],
		trae: ['from itertools import pairwise', 'from numpy import linspace'],
		lineas: [
			...(suya === nombre ? [] : [`resta = ${resta}`]),
			`altura = lambdify(${variable(x)}, ${suya})`,
			'# Entre dos puntos seguidos en los que cambia de signo hay un cero.',
			`puntos = linspace(${a}, ${b}, 2000)`,
			'cruces = [(a, b) for a, b in pairwise(puntos) if altura(a) * altura(b) < 0]',
			`ceros = [nsolve(${suya}, ${variable(x)}, cruce, solver="bisect", verify=False) for cruce in cruces]`
		]
	};
};
/** Los ceros entre −10 y 10, con decimales. La última línea da la lista. */
export function porDecimales(busca: Busca): Codigo {
	const { suya, lineas, ...resto } = cambios(busca);
	return {
		...resto,
		lineas: [
			...lineas,
			'# También cambia de signo al saltar de −∞ a ∞, y eso no es un cero.',
			`[cero for cero in ceros if abs(${suya}.subs(${variable(busca.x)}, cero)) < 1e-6]`
		],
		nota: `${ENTRE}, y solo donde la curva cruza el cero.`
	};
}
/** Los tramos en los que se cumple una desigualdad, mirando un punto de cada uno. */
export function tramosCon(busca: Busca, cerrados: boolean): Codigo {
	const { lineas, ...resto } = cambios(busca);
	const [a, b] = DESDE;
	return {
		...resto,
		de: [...resto.de, 'Interval', 'Union'],
		lineas: [
			...lineas,
			'# Entre dos ceros seguidos no cambia: basta con mirar en medio.',
			`tramos = pairwise([${a}, *ceros, ${b}])`,
			`Union(*[Interval${cerrados ? '' : '.open'}(a, b) for a, b in tramos if ${busca.nombre}.subs(${variable(busca.x)}, (a + b) / 2)])`
		],
		nota: `${ENTRE}.`
	};
}

/** Cada solución con su nombre, y cuántas veces sale. */
export function leerSoluciones(
	lectura: Lectura,
	x: string,
	{ siempre, nunca, varias }: { siempre: string; nunca: string; varias: boolean }
): Respuesta {
	const texto = textoDe(lectura);
	if (texto === 'Reals') return frase(siempre);
	if (texto === 'EmptySet' || (lectura.varios && !lectura.varios.length)) return frase(nunca);
	if (!lectura.varios)
		return {
			partes: [{ ...parte(lectura, x), signo: '\\in' }],
			notas: /\bn\b|_n|ImageSet/.test(texto) ? ['Hay infinitas: una por cada entero n.'] : []
		};
	// Las repetidas, una vez, y se dice cuántas salen.
	const textos = lectura.varios.map(textoDe);
	const distintas = lectura.varios.filter((_, i) => textos.indexOf(textos[i]!) === i);
	const veces = (una: Lectura) => textos.filter((t) => t === textoDe(una)).length;
	return {
		partes: distintas.map((una, i) => parte(una, distintas.length > 1 ? `${x}_{${i + 1}}` : x)),
		notas: [
			...distintas
				.filter((una) => veces(una) > 1)
				.map(
					(una) =>
						`El ${textoDe(una).replace('-', '−')} sale ${veces(una)} veces${veces(una) % 2 ? '' : ': ahí la curva toca sin cruzar'}.`
				),
			...(varias ? ['Con letras: vale mientras no se divida entre 0.'] : [])
		]
	};
}

/** `2*pi` pasa a 2π. */
export const enSuelto = (python: string) => python.replaceAll('*', '').replaceAll('pi', 'π');
/** Varias soluciones a la vez, cada una con un número por letra: `[[4/3, 1/3]]`. */
export function leerJuntas(lectura: Lectura, letrasSuyas: string[], varias: boolean): Respuesta {
	const soluciones = lectura.varios ?? [];
	if (!soluciones.length) return frase('No tienen ninguna solución a la vez, con números reales.');
	const libres = letrasSuyas.filter((letra, i) =>
		soluciones.some((una) => textoDe(una.varios![i]!) === variable(letra))
	);
	const notas = [
		...(libres.length
			? [`${enumerar(libres)} ${libres.length > 1 ? 'pueden' : 'puede'} ser cualquier número.`]
			: []),
		...(varias ? ['Con letras: vale mientras no se divida entre 0.'] : [])
	];
	const infinitas = libres.length ? { frase: 'Hay infinitas soluciones.' } : {};
	if (soluciones.length === 1)
		return {
			...infinitas,
			partes: soluciones[0]!
				.varios!.map((suya, i) => parte(suya, letrasSuyas[i]))
				.filter((_, i) => !libres.includes(letrasSuyas[i]!)),
			notas
		};
	const nombre = `\\left(${letrasSuyas.join(', ')}\\right)`;
	return {
		...infinitas,
		partes: soluciones.map((una): Parte => {
			const suyas = una.varios!.map((suya) => parte(suya));
			const juntas = (como: (suya: Parte) => string) =>
				`\\left(${suyas.map((suya) => `{${como(suya)}}`).join(',\\; ')}\\right)`;
			return {
				nombre,
				formula: juntas(({ formula }) => formula),
				...(suyas.some(({ decimal }) => decimal)
					? { decimal: juntas(({ decimal, formula }) => decimal ?? formula) }
					: {}),
				justo: suyas.every(({ decimal, justo }) => !decimal || justo),
				largo: suyas.some(({ largo }) => largo)
			};
		}),
		notas: [`Son ${soluciones.length} soluciones.`, ...notas]
	};
}
