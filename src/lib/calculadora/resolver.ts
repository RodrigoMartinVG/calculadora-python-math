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
const PERIODICAS = /^(sin|cos|tan|cot|sec|csc)$/;
const tiene = (nodos: Nodo[], funciones: RegExp) =>
	nodos.some((nodo) =>
		[...todos(nodo)].some((n) => n.que === 'funcion' && funciones.test(n.nombre))
	);
export const conSenos = (nodos: Nodo[]) => tiene(nodos, PERIODICAS);
/** Hasta dónde se busca con decimales, a cada lado del 0. Con senos sale una cada poco. */
export const hastaDonde = (nodos: Nodo[]) => (conSenos(nodos) ? 10 : 100);
const entre = (nodos: Nodo[]) => `entre −${hastaDonde(nodos)} y ${hastaDonde(nodos)}`;
const conDecimales = (nodos: Nodo[]) =>
	`Con decimales, porque no se sabe despejar. Solo ${entre(nodos)}`;
/** Lo que puede no tener valor con algún número: dividir, un logaritmo, una raíz, una tangente. */
export const puedeFaltar = (nodos: Nodo[]) =>
	nodos.some((nodo) =>
		[...todos(nodo)].some(
			(n) =>
				letras(n).length > 0 &&
				((n.que === 'entre' && letras(n.b).length > 0) ||
					(n.que === 'elevado' && n.b.que !== 'numero' && letras(n.a).length > 0) ||
					(n.que === 'funcion' &&
						/^(log|sqrt|tan|cot|sec|csc|a(sin|cos)|acosh|atanh|factorial|gamma|Mod)$/.test(
							n.nombre
						)))
		)
	);
const conFactorial = (nodos: Nodo[]) =>
	nodos.some((nodo) =>
		[...todos(nodo)].some(
			(n) => n.que === 'funcion' && n.nombre === 'factorial' && letras(n).length > 0
		)
	);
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
	if (letras(...nodos).length > 1) return sinComplejas(busca, lectura);
	if (conFactorial(nodos)) return deUnoEnUno(busca);
	if (error) return null;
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
/** Con letras, `solve` da también las complejas: de r³ = V, una sin i y dos con ella. */
function sinComplejas({ nombre, x }: Busca, lectura: Dado['lectura']): Codigo | null {
	const todas = lectura?.varios?.map(textoDe) ?? [];
	const conI = todas.filter((una) => /\bI\b/.test(una)).length;
	if (!conI || conI === todas.length) return null;
	return {
		de: ['I', 'solve'],
		lineas: [
			'# Las que llevan i suelen ser números complejos.',
			`[una for una in solve(${nombre}, ${variable(x)}) if not una.has(I)]`
		],
		nota:
			conI > 1
				? `Hay otras ${conI} que llevan i: suelen ser números complejos.`
				: 'Hay otra que lleva i: suele ser un número complejo.'
	};
}
const HASTA_NATURAL = 100;
function deUnoEnUno({ resta, x }: Busca): Codigo {
	return {
		de: ['simplify'],
		lineas: [
			'# Un factorial se hace con números naturales: se prueban de uno en uno.',
			`[cada for cada in range(${HASTA_NATURAL + 1}) if simplify((${resta}).subs(${variable(x)}, cada)) == 0]`
		],
		leer: (lectura) =>
			leerSoluciones(lectura, x, {
				siempre: '',
				nunca: `Ningún número natural lo cumple, hasta ${HASTA_NATURAL}.`,
				varias: false
			}),
		nota: `Se ha probado con los números naturales, de 0 a ${HASTA_NATURAL}.`
	};
}
/** Busca los cambios de signo, con decimales: para lo que no se sabe despejar. */
const cambios = ({ nombre, resta, x, nodos }: Busca) => {
	const suya = resta === nombre ? nombre : 'resta';
	const fin = hastaDonde(nodos);
	return {
		suya,
		de: ['lambdify', 'nsolve'],
		trae: ['from itertools import pairwise', 'from numpy import linspace'],
		lineas: [
			...(suya === nombre ? [] : [`resta = ${resta}`]),
			`altura = lambdify(${variable(x)}, ${suya})`,
			'# Entre dos puntos seguidos en los que cambia de signo hay un cero.',
			// Un poco más por un lado: con dos puntos a la misma distancia de 0, al buscar en medio se dividiría entre 0.
			`puntos = linspace(-${fin}, ${fin}.01, ${fin * 200})`,
			'cruces = [(antes, sigue) for antes, sigue in pairwise(puntos) if altura(antes) * altura(sigue) < 0]',
			`ceros = [nsolve(${suya}, ${variable(x)}, cruce, solver="bisect", verify=False) for cruce in cruces]`
		]
	};
};
/** Los ceros, con decimales. La última línea da la lista. */
export function porDecimales(busca: Busca): Codigo {
	const { suya, lineas, ...resto } = cambios(busca);
	return {
		...resto,
		lineas: [
			...lineas,
			'# También cambia de signo al dar un salto. Solo es un cero si ahí está más cerca de 0 que a los lados.',
			`[cero for cero, lados in zip(ceros, cruces) if abs(${suya}.subs(${variable(busca.x)}, cero)) < min(abs(altura(lado)) for lado in lados)]`
		],
		leer: (lectura) =>
			lectura.varios?.length
				? leerSoluciones(lectura, busca.x, { siempre: '', nunca: '', varias: false })
				: frase(
						`No se ha encontrado ninguna ${entre(busca.nodos)}.`,
						'Dibújala: se ve si llega a 0 más lejos, o si lo toca sin cruzarlo.'
					),
		nota: `${conDecimales(busca.nodos)}, y solo donde la curva cruza el cero.`
	};
}
/** Los tramos en los que se cumple una desigualdad, mirando un punto de cada uno. */
export function tramosCon(busca: Busca, cerrados: boolean): Codigo {
	const { lineas, ...resto } = cambios(busca);
	const fin = hastaDonde(busca.nodos);
	return {
		...resto,
		de: [...resto.de, 'Interval', 'Union'],
		lineas: [
			...lineas,
			'# Entre dos ceros seguidos no cambia: basta con mirar en medio.',
			`tramos = pairwise([-${fin}, *ceros, ${fin}])`,
			`Union(*[Interval${cerrados ? '' : '.open'}(antes, sigue) for antes, sigue in tramos if ${busca.nombre}.subs(${variable(busca.x)}, (antes + sigue) / 2)])`
		],
		nota: `${conDecimales(busca.nodos)}.`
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
			...(varias && distintas.every((una) => /\bI\b/.test(textoDe(una)))
				? ['Llevan i: no son números reales, salvo que den 0.']
				: []),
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
