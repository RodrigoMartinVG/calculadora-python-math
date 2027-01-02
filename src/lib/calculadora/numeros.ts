/** Lo que se hace con un número o con dos: enteros, fracciones, raíces y complejos. */
import { latex } from './escribir.ts';
import { enTexto } from './formulas.ts';
import {
	conSusNombres,
	enumerar,
	frase,
	parte,
	sola,
	textoDe,
	trozos,
	type Datos,
	type Lectura,
	type Operacion,
	type Respuesta
} from './operacion.ts';
import { todos, type Nodo } from './papel.ts';

const nodoDe = (d: Datos, i = 0) => d.formulas[i]!.nodo;
const n = (d: Datos) => d.formulas[0]!.nombre;
const enPapel = (d: Datos) => latex(nodoDe(d));
const losDos = (d: Datos) =>
	d.formulas.map(({ nombre, nodo }) => `${nombre} = ${latex(nodo)}`).join(',\\quad ');
const menos = (texto: string) => texto.replace(/-/g, '−');

/* ---------- Cuánto vale, sin preguntar a Python ---------- */

export type Fraccion = [arriba: bigint, abajo: bigint];
/** El número, si sale con las cuatro cuentas y no es enorme. Si no, lo dirá Python. */
export function valor(nodo: Nodo): Fraccion | null {
	const reducir = ([a, b]: Fraccion): Fraccion | null => {
		if (!b) return null;
		let [x, y] = [a < 0n ? -a : a, b < 0n ? -b : b];
		while (y) [x, y] = [y, x % y];
		const signo = b < 0n ? -1n : 1n;
		return [(signo * a) / (x || 1n), (signo * b) / (x || 1n)];
	};
	const dos = (hacer: (a: Fraccion, b: Fraccion) => Fraccion | null) => {
		if (!('a' in nodo)) return null;
		const [a, b] = [valor(nodo.a), valor(nodo.b)];
		const suyo = a && b && hacer(a, b);
		return suyo && reducir(suyo);
	};
	switch (nodo.que) {
		case 'numero': {
			const [cifras, lugar = '0'] = nodo.texto.split('e');
			const [entera, decimales = ''] = cifras!.split('.');
			const exponente = Number(lugar) - decimales.length;
			if (Math.abs(exponente) > 400) return null;
			const potencia = 10n ** BigInt(Math.abs(exponente));
			const suyo = BigInt(entera! + decimales);
			return reducir(exponente < 0 ? [suyo, potencia] : [suyo * potencia, 1n]);
		}
		case 'menos': {
			const suyo = valor(nodo.de);
			return suyo && [-suyo[0], suyo[1]];
		}
		case 'mas':
			return dos(([a, b], [c, d]) => [a * d + c * b, b * d]);
		case 'resta':
			return dos(([a, b], [c, d]) => [a * d - c * b, b * d]);
		case 'por':
			return dos(([a, b], [c, d]) => [a * c, b * d]);
		case 'entre':
			return dos(([a, b], [c, d]) => [a * d, b * c]);
		case 'elevado':
			return dos(([a, b], [c, d]) => {
				if (d !== 1n || c > 400n || c < -400n || `${a}${b}`.length > 30) return null;
				return c < 0n ? [b ** -c, a ** -c] : [a ** c, b ** c];
			});
		default:
			return null;
	}
}

/** Por qué no vale, si hace falta un entero. Si no se sabe, lo dirá Python. */
function noEntero(d: Datos, desde?: bigint) {
	for (const { nombre, nodo } of d.formulas) {
		const suyo = valor(nodo);
		const complejo = [...todos(nodo)].some((uno) => uno.que === 'constante');
		if ((suyo && suyo[1] !== 1n) || (!suyo && complejo))
			return `Hace falta un entero, y ${nombre} no lo es.`;
		if (suyo && desde !== undefined && suyo[0] < desde)
			return `Hace falta un entero desde ${desde}, y ${nombre} es ${menos(`${suyo[0]}`)}.`;
	}
	return '';
}
const esCero = (nodo: Nodo) => valor(nodo)?.[0] === 0n;
/** Lo que dice Python cuando pedía un entero y no lo era. */
const SIN_ENTERO = (error: { tipo: string; mensaje: string }) =>
	/TypeError|ValueError/.test(error.tipo) ? 'Hacen falta enteros para esto.' : '';

/* ---------- Leer ---------- */

/** `{2: 3, 3: 2, 5: 1}` pasa a 2³ · 3² · 5. */
function factores(lectura: Lectura) {
	const suyos = [...textoDe(lectura).matchAll(/(-?\d+): (\d+)/g)].map(
		([, primo, veces]) => [primo!, Number(veces)] as const
	);
	// El −1 va delante.
	suyos.sort(([a], [b]) => (a === '-1' ? -1 : b === '-1' ? 1 : 0));
	return {
		suyos,
		formula: suyos
			.map(([primo, veces]) => (veces > 1 ? `${primo}^{${veces}}` : primo))
			.join(' \\cdot '),
		texto: suyos.map(([primo, veces]) => (veces > 1 ? `${primo}**${veces}` : primo)).join('*')
	};
}
/** Un texto que Python da entre comillas o sin ellas, como número. */
const cifras = (lectura: Lectura) => textoDe(lectura).replace(/^'|'$/g, '');
/** Por qué una cuenta no da ningún número. */
function sinValor(d: Datos) {
	const suyos = d.formulas.flatMap(({ nodo }) => [...todos(nodo)]);
	const con = (que: (uno: Nodo) => boolean) => suyos.some(que);
	if (con((uno) => uno.que === 'constante' && uno.nombre === 'oo'))
		return frase(
			'No tiene un valor: con ∞ depende de cómo se llegue.',
			'Para eso están los límites: «límite de … en ∞».'
		);
	// En tan(π/2) se divide, pero no entre 0.
	const entreCero = (uno: Nodo) =>
		uno.que === 'entre'
			? !valor(uno.b)?.[0]
			: uno.que === 'elevado' && uno.b.que === 'menos' && !valor(uno.a)?.[0];
	if (con(entreCero)) return frase('No tiene valor: se divide entre 0.');
	if (con((uno) => uno.que === 'funcion' && uno.nombre === 'log'))
		return frase('No tiene valor: el 0 no tiene logaritmo.');
	return frase('No tiene valor: ahí se va al infinito.');
}
/** Más cifras de las que Python escribe. */
const MUY_LARGO = /Exceeds the limit \(\d+ digits\)/;
const conNombre = (lectura: Lectura, ...nombres: string[]): Respuesta => ({
	partes: trozos(lectura).map((suya, i) => parte(suya, nombres[i])),
	notas: []
});
const t = (texto: string) => `\\text{${texto}}`;

const esComplejo = (d: Datos) =>
	d.formulas.some(({ nodo }) =>
		[...todos(nodo)].some((uno) => uno.que === 'constante' && uno.nombre === 'I')
	);

const FACTORES: Operacion = {
	id: 'factores',
	texto: 'Factores',
	busca: ['Factorizar un número', 'descomponer en primos, factores primos'],
	titulo: (d) => `${n(d)} como producto de primos`,
	no: (d) => noEntero(d) || (esCero(nodoDe(d)) ? 'El 0 no es un producto de primos.' : ''),
	codigo: (d) => ({ enteros: true, de: ['factorint'], lineas: [`factorint(${n(d)})`] }),
	enunciado: enPapel,
	leer(lectura) {
		const { suyos, formula, texto } = factores(lectura);
		if (!suyos.length) return frase('El 1 no tiene ningún factor primo.');
		const esPrimo = suyos.length === 1 && suyos[0]![1] === 1 && suyos[0]![0] !== '-1';
		return { partes: [{ formula, texto }], notas: esPrimo ? ['Es primo.'] : [] };
	},
	falla: SIN_ENTERO
};
const DIVISORES: Operacion = {
	id: 'divisores',
	texto: 'Divisores',
	busca: ['Divisores de un número', 'divide, múltiplo'],
	titulo: (d) => `Divisores de ${n(d)}`,
	no: (d) => noEntero(d) || (esCero(nodoDe(d)) ? 'Al 0 lo dividen todos los números.' : ''),
	codigo: (d) => ({ enteros: true, de: ['divisors'], lineas: [`divisors(${n(d)})`] }),
	enunciado: enPapel,
	leer(lectura) {
		const lista = trozos(lectura).map(textoDe);
		const suma = lista.reduce((total, uno) => total + BigInt(uno), 0n);
		return {
			partes: [],
			lista,
			notas: [lista.length === 1 ? 'Solo él.' : `Son ${lista.length}, y suman ${suma}.`]
		};
	},
	falla: SIN_ENTERO
};
const PRIMO: Operacion = {
	id: 'primo',
	texto: '¿Es primo?',
	busca: ['Saber si un número es primo', 'siguiente primo'],
	titulo: (d) => `¿Es primo ${n(d)}?`,
	no: (d) => noEntero(d),
	codigo: (d) => ({
		enteros: true,
		de: ['isprime', 'nextprime', 'prevprime'],
		lineas: [`isprime(${n(d)}), prevprime(${n(d)}) if ${n(d)} > 2 else None, nextprime(${n(d)})`]
	}),
	enunciado: enPapel,
	leer(lectura) {
		const [es, antes, despues] = trozos(lectura) as [Lectura, Lectura, Lectura];
		const hay = textoDe(antes) !== 'None';
		return {
			frase: textoDe(es) === 'True' ? 'Sí, es primo.' : 'No es primo.',
			partes: [...(hay ? [parte(antes, t('El anterior'))] : []), parte(despues, t('El siguiente'))],
			notas: []
		};
	},
	falla: SIN_ENTERO
};
const BASE: Operacion = {
	id: 'base',
	texto: 'En base',
	busca: ['Cambiar un número de base', 'binario, hexadecimal, octal'],
	campos: [{ id: 'b', antes: '', de: '2', entero: [2, 36] }],
	titulo: (d) => `${n(d)} en base ${enTexto(d, 'b')}`,
	no: (d) => noEntero(d),
	codigo: (d, escritor) => ({
		enteros: true,
		trae: ['from numpy import base_repr'],
		lineas: [`base_repr(${n(d)}, ${escritor.escribir(d.campos.b!)})`]
	}),
	enunciado: enPapel,
	leer: (lectura, d) => ({
		partes: [{ formula: `${t(cifras(lectura))}_{${latex(d.campos.b!)}}` }],
		notas: Number(latex(d.campos.b!)) > 10 ? ['Después del 9 van las letras: A es 10.'] : []
	}),
	falla: SIN_ENTERO
};

const TODO: Operacion = {
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Analizar un número entero', 'estudiar, ver todo'],
	titulo: (d) => `Todo sobre ${n(d)}`,
	no: (d) => noEntero(d),
	junta: () => [
		{ nombre: 'primo', operacion: PRIMO },
		{ nombre: 'factores', operacion: FACTORES },
		{ nombre: 'sus_divisores', operacion: DIVISORES },
		{ que: 'En base 2', nombre: 'en_base_2', operacion: BASE }
	],
	remate: (dieron) => ({ lineas: [conSusNombres(dieron)] }),
	codigo: () => ({ lineas: [] }),
	enunciado: enPapel
};

/** `1/3 mod 7` o `3^-1 mod 7`. */
const conInverso = (d: Datos) =>
	d.formulas.some(({ nodo }) =>
		[...todos(nodo)].some(
			(uno) =>
				uno.que === 'funcion' &&
				uno.nombre === 'Mod' &&
				(uno.datos[0]!.que === 'entre' ||
					(uno.datos[0]!.que === 'elevado' && uno.datos[0]!.b.que === 'menos'))
		)
	);
const INVERSO =
	'Con restos, dividir entre un número es multiplicar por el que, con él, da resto 1.';
const conHuecos = (numero: string) => numero.replace(/\B(?=(\d{3})+$)/g, '\u202f');

export const CON_UNA: Operacion[] = [
	{
		id: 'calcular',
		texto: 'Calcular',
		busca: ['Hacer una cuenta con números', 'sumar fracciones, potencia, porcentaje'],
		titulo: () => 'Cuenta',
		codigo: (d) =>
			esComplejo(d)
				? { de: ['expand_complex'], lineas: [`expand_complex(${n(d)})`] }
				: { de: ['simplify'], lineas: [`simplify(${n(d)})`] },
		// 3000! tiene más de 9000 cifras, y Python no las escribe.
		otra: ({ error }, d) =>
			MUY_LARGO.test(error?.mensaje ?? '')
				? {
						de: ['floor', 'log', 'N'],
						lineas: [
							'# Tiene demasiadas cifras para escribirlas: se cuentan.',
							`cifras = floor(N(log(abs(${n(d)}), 10), 30)) + 1`,
							`N(${n(d)}, 10), cifras`
						],
						leer: (lectura) => {
							const [cerca, cifras] = trozos(lectura) as [Lectura, Lectura];
							return {
								partes: [{ ...parte(cerca), signo: '\\approx' }],
								notas: [`Tiene ${conHuecos(textoDe(cifras))} cifras: son demasiadas para verlas.`]
							};
						}
					}
				: null,
		enunciado: enPapel,
		leer: (lectura, d) =>
			/\b(zoo|nan)\b/.test(textoDe(lectura))
				? sinValor(d)
				: sola(lectura, ...(conInverso(d) ? [INVERSO] : [])),
		falla: ({ tipo, mensaje }) =>
			/not invertible/.test(mensaje)
				? 'No tiene: los dos números tienen algún divisor común, además del 1.'
				: tipo === 'ZeroDivisionError' || /cannot be 0/.test(mensaje)
					? 'No tiene valor: se divide entre 0.'
					: ''
	},
	TODO,
	FACTORES,
	DIVISORES,
	PRIMO,
	BASE,
	{
		id: 'decimales',
		texto: 'Decimales',
		busca: ['Un número con muchos decimales', 'cifras de pi, precisión'],
		campos: [{ id: 'c', antes: 'con', de: '30', entero: [1, 1000] }],
		titulo: (d) => `${n(d)} con ${enTexto(d, 'c')} cifras`,
		codigo: (d, escritor) => ({
			de: ['N'],
			lineas: [`str(N(${n(d)}, ${escritor.escribir(d.campos.c!)}))`]
		}),
		enunciado: enPapel,
		leer: (lectura, d) =>
			/zoo|nan/.test(cifras(lectura))
				? sinValor(d)
				: { partes: [], lista: [cifras(lectura)], notas: ['La última está redondeada.'] }
	},
	{
		id: 'complejo',
		texto: 'Como complejo',
		busca: [
			'Módulo y ángulo de un número complejo',
			'argumento, forma polar, conjugado, parte real, imaginaria'
		],
		titulo: (d) => `${n(d)} como número complejo`,
		codigo: (d) => ({
			de: ['Abs', 'arg', 'conjugate', 'deg', 'expand_complex', 'im', 're'],
			lineas: [
				`z = expand_complex(${n(d)})`,
				're(z), im(z), Abs(z), arg(z), deg(arg(z)).evalf(), conjugate(z)'
			]
		}),
		enunciado: enPapel,
		leer(lectura, d) {
			const [real, imaginaria, modulo, angulo, grados, conjugado] = trozos(lectura) as Lectura[];
			if (/\b(zoo|nan)\b/.test(textoDe(lectura)))
				return frase(
					/\bnan\b/.test(textoDe(angulo!)) && textoDe(modulo!) === '0'
						? 'El 0 no tiene ángulo.'
						: sinValor(d).frase!
				);
			return {
				partes: [
					parte(real!, t('Parte real')),
					parte(imaginaria!, t('Parte imaginaria')),
					parte(modulo!, t('Módulo')),
					parte(angulo!, t('Ángulo')),
					parte(conjugado!, t('Conjugado'))
				],
				notas: [
					`El ángulo va en radianes. Son ${menos(String(Number(Number(textoDe(grados!)).toFixed(4))))}°.`
				]
			};
		}
	},
	{
		id: 'continua',
		texto: 'Fracción continua',
		busca: ['Fracción continua de un número', 'fracciones que se acercan, convergentes'],
		mas: true,
		titulo: (d) => `${n(d)} como fracción continua`,
		no: (d) => (esComplejo(d) ? 'Solo con números reales.' : ''),
		codigo: (d) => ({
			trae: [
				'from itertools import islice',
				// En una sola cadena: las líneas se ordenan, y esta no se puede partir.
				`from sympy.ntheory.continued_fraction import (
    continued_fraction_convergents,
    continued_fraction_iterator,
)`
			],
			lineas: [
				`cifras = list(islice(continued_fraction_iterator(${n(d)}), 10))`,
				'cifras, list(continued_fraction_convergents(cifras))'
			]
		}),
		enunciado: enPapel,
		leer(lectura) {
			const [suyas, cercanas] = trozos(lectura) as [Lectura, Lectura];
			const textos = trozos(suyas).map(textoDe);
			const acaba = textos.length < 10;
			const ultimas = trozos(cercanas);
			return {
				partes: [
					{
						formula: `\\left[${textos[0]}${textos.length > 1 ? `;\\, ${textos.slice(1).join(',\\, ')}` : ''}${acaba ? '' : ',\\, \\ldots'}\\right]`
					}
				],
				lista: ultimas.map(textoDe),
				notas: [
					acaba
						? 'Abajo, las fracciones que salen al cortarla. La última es él.'
						: 'Abajo, las fracciones que salen al cortarla, cada una más cerca que la anterior.'
				]
			};
		}
	},
	{
		id: 'raices',
		texto: 'Raíces de orden',
		busca: ['Todas las raíces de un número', 'raíz cúbica, raíces complejas'],
		mas: true,
		campos: [{ id: 'k', antes: '', de: '3', entero: [2, 24] }],
		titulo: (d) => `Los números que elevados a ${enTexto(d, 'k')} dan ${n(d)}`,
		no: (d) => (esCero(nodoDe(d)) ? 'Del 0 solo hay una, el 0.' : ''),
		codigo(d, escritor) {
			const k = escritor.escribir(d.campos.k!);
			return {
				de: ['Abs', 'arg', 'exp', 'expand_complex', 'I', 'pi', 'root'],
				lineas: [
					'# Todas miden lo mismo, y se reparten la vuelta a partes iguales.',
					`giros = [(arg(${n(d)}) + 2*pi*vuelta) / ${k} for vuelta in range(${k})]`,
					`[expand_complex(root(Abs(${n(d)}), ${k}) * exp(I*giro)) for giro in giros]`
				]
			};
		},
		enunciado: (d) => `z^{${latex(d.campos.k!)}} = ${enPapel(d)}`,
		leer: (lectura) => ({
			partes: trozos(lectura).map((una, i) => parte(una, `z_{${i + 1}}`)),
			notas: []
		})
	},
	{
		id: 'phi',
		texto: 'φ de Euler',
		busca: ['Función φ de Euler', 'phi, totiente, primos con él'],
		mas: true,
		titulo: (d) => `φ de ${n(d)}`,
		no: (d) => noEntero(d, 1n),
		codigo: (d) => ({ enteros: true, de: ['totient'], lineas: [`totient(${n(d)})`] }),
		enunciado: (d) => `\\varphi\\left(${enPapel(d)}\\right)`,
		leer: (lectura, d) =>
			sola(lectura, `Cuántos números, del 1 a ${n(d)}, no tienen ningún divisor común con él.`),
		falla: SIN_ENTERO
	},
	{
		id: 'primos',
		texto: 'Primos hasta él',
		busca: ['Lista de números primos', 'criba'],
		mas: true,
		titulo: (d) => `Primos hasta ${n(d)}`,
		no: (d) => {
			const suyo = valor(nodoDe(d));
			return (
				noEntero(d) ||
				(suyo && suyo[0] <= 10_000n ? '' : 'Son demasiados para verlos: hasta 10000.')
			);
		},
		codigo: (d) => ({
			enteros: true,
			de: ['primerange'],
			lineas: [`list(primerange(${n(d)} + 1))`]
		}),
		enunciado: enPapel,
		leer(lectura) {
			const lista = trozos(lectura).map(textoDe);
			return lista.length
				? {
						partes: [],
						lista,
						notas: lista.length > 1 ? [`Son ${lista.length}.`] : ['Solo hay uno.']
					}
				: frase('No hay ninguno: el primero es el 2.');
		}
	}
];

const sinCero = (d: Datos) => (esCero(nodoDe(d, 1)) ? 'No se puede dividir entre 0.' : '');

export const CON_DOS: Operacion[] = [
	{
		id: 'mcd',
		texto: 'mcd y mcm',
		busca: ['Máximo común divisor y mínimo común múltiplo', 'mcd, mcm, gcd, lcm, divisor común'],
		titulo: () => 'mcd y mcm de a y b',
		no: (d) => noEntero(d),
		codigo: () => ({ enteros: true, de: ['gcd', 'lcm'], lineas: ['gcd(a, b), lcm(a, b)'] }),
		enunciado: losDos,
		leer(lectura) {
			const leida = conNombre(lectura, t('mcd'), t('mcm'));
			if (textoDe(trozos(lectura)[0]!) === '1')
				leida.notas.push('No tienen ningún divisor común, aparte del 1.');
			return leida;
		},
		falla: SIN_ENTERO
	},
	{
		id: 'resto',
		texto: 'Cociente y resto',
		busca: ['Dividir con resto', 'módulo, mod, división entera'],
		titulo: () => 'a entre b, con resto',
		no: (d) => (esComplejo(d) ? 'Solo con números reales.' : sinCero(d)),
		codigo: () => ({ enteros: true, lineas: ['divmod(a, b)'] }),
		enunciado: losDos,
		leer(lectura, d) {
			const negativo = d.formulas.some(({ nodo }) => (valor(nodo)?.[0] ?? 0n) < 0n);
			return {
				...conNombre(lectura, t('Cociente'), t('Resto')),
				notas: negativo ? ['Como en Python: el resto lleva el signo de b.'] : []
			};
		}
	},
	{
		id: 'inverso',
		texto: 'a⁻¹ mod b',
		busca: ['Inverso de un número módulo otro', 'inverso modular'],
		titulo: () => 'Inverso de a módulo b',
		no: (d) => noEntero(d) || sinCero(d),
		codigo: () => ({ enteros: true, lineas: ['pow(a, -1, b)'] }),
		enunciado: (d) => `${latex(nodoDe(d))}^{-1} \\bmod ${latex(nodoDe(d, 1))}`,
		falla: ({ tipo }) =>
			tipo === 'ValueError' ? 'No tiene: a y b tienen algún divisor común, además del 1.' : ''
	},
	{
		id: 'potencia',
		texto: 'aⁿ mod b',
		busca: ['Potencia módulo otro número', 'potencia modular'],
		campos: [{ id: 'n', antes: 'n =', de: '10', entero: [0, Number.MAX_SAFE_INTEGER] }],
		titulo: (d) => `a elevado a ${enTexto(d, 'n')}, módulo b`,
		no: (d) => noEntero(d) || sinCero(d),
		codigo: (d, escritor) => ({
			enteros: true,
			lineas: [`pow(a, ${escritor.escribir(d.campos.n!)}, b)`]
		}),
		enunciado: (d) => `${latex(nodoDe(d))}^{${latex(d.campos.n!)}} \\bmod ${latex(nodoDe(d, 1))}`
	},
	{
		id: 'elegir',
		texto: 'Elegir b de a',
		busca: ['Combinaciones y variaciones', 'combinatoria, permutaciones, binomial, elegir'],
		titulo: () => 'De cuántas formas se eligen b cosas entre a',
		no: (d) => noEntero(d, 0n),
		codigo: () => ({
			enteros: true,
			de: ['binomial', 'ff'],
			lineas: ['binomial(a, b), ff(a, b), binomial(a + b - 1, b), a**b']
		}),
		enunciado: losDos,
		leer: (lectura) => ({
			...conNombre(
				lectura,
				t('Sin orden'),
				t('Con orden'),
				t('Sin orden, repitiendo'),
				t('Con orden, repitiendo')
			),
			notas: ['Con orden, AB y BA son dos. Repitiendo, AA también vale.']
		}),
		falla: SIN_ENTERO
	},
	{
		id: 'mayor',
		texto: '¿Cuál es mayor?',
		busca: ['Comparar dos números', 'mayor, menor'],
		titulo: () => '¿Cuál es mayor, a o b?',
		no: (d) => (esComplejo(d) ? 'Los complejos no se ordenan.' : ''),
		codigo: () => ({
			de: ['N', 'sign', 'simplify'],
			lineas: ['sign(simplify(a - b)), N(a), N(b)']
		}),
		enunciado: losDos,
		leer(lectura) {
			const [signo, a, b] = trozos(lectura) as [Lectura, Lectura, Lectura];
			const dicho = { '1': 'El mayor es a.', '-1': 'El mayor es b.', '0': 'Son iguales.' }[
				textoDe(signo)
			];
			return {
				frase: dicho ?? 'sympy no lo sabe con seguridad.',
				partes: [parte(a, 'a'), parte(b, 'b')].map((una) => ({ ...una, signo: '\\approx' })),
				notas: []
			};
		}
	},
	{
		id: 'bezout',
		texto: 'Bézout',
		busca: ['Coeficientes de Bézout', 'euclides extendido'],
		mas: true,
		titulo: () => 'El mcd de a y b, sumando múltiplos suyos',
		no: (d) => noEntero(d),
		codigo: () => ({ de: ['gcdex'], lineas: ['gcdex(a, b)'] }),
		enunciado: losDos,
		leer(lectura, d) {
			const [s, r, mcd] = trozos(lectura).map(textoDe) as [string, string, string];
			const [a, b] = d.formulas.map(({ nodo }) => latex(nodo)) as [string, string];
			const suma = (uno: string, otro: string) =>
				`${s} \\cdot ${/^-/.test(uno) ? `\\left(${uno}\\right)` : uno} ${/^-/.test(r) ? '-' : '+'} ${r.replace('-', '')} \\cdot ${/^-/.test(otro) ? `\\left(${otro}\\right)` : otro}`;
			return {
				partes: [{ nombre: mcd, formula: suma(a, b) }],
				notas: [`El mcd es ${mcd}.`]
			};
		},
		falla: SIN_ENTERO
	},
	{
		id: 'chino',
		texto: 'Resto chino',
		busca: ['Teorema chino del resto', 'congruencias, restos'],
		mas: true,
		campos: [
			{ id: 'm', antes: 'mod', de: '3', entero: [1, Number.MAX_SAFE_INTEGER] },
			{ id: 'n', antes: 'y', de: '5', entero: [1, Number.MAX_SAFE_INTEGER] }
		],
		titulo: (d) =>
			`El que da a al dividirlo entre ${enTexto(d, 'm')}, y b entre ${enTexto(d, 'n')}`,
		no: (d) => noEntero(d),
		codigo: (d, escritor) => ({
			enteros: true,
			trae: ['from sympy.ntheory.modular import crt'],
			lineas: [
				`crt([${escritor.escribir(d.campos.m!)}, ${escritor.escribir(d.campos.n!)}], [a, b])`
			]
		}),
		enunciado: (d) =>
			`x \\equiv ${latex(nodoDe(d))} \\pmod{${latex(d.campos.m!)}},\\quad x \\equiv ${latex(nodoDe(d, 1))} \\pmod{${latex(d.campos.n!)}}`,
		leer(lectura) {
			if (textoDe(lectura) === 'None')
				return frase('No hay ninguno: los dos restos se contradicen.');
			const [x, modulo] = trozos(lectura) as [Lectura, Lectura];
			return {
				partes: [parte(x, 'x')],
				notas: [`Y todos los que salen al sumarle o restarle ${textoDe(modulo)}.`]
			};
		},
		falla: SIN_ENTERO
	}
];

/** Un número de verdad: con letras, es una fórmula. */
export const sinLetras = (letras: string[]) =>
	letras.length
		? `Aquí van números, y ${enumerar(letras)} ${letras.length > 1 ? 'son letras' : 'es una letra'}. ${letras.includes('I') ? 'La unidad imaginaria es i, en minúscula.' : letras.includes('E') ? 'El número e va en minúscula.' : 'Con letras, en Fórmulas.'}`
		: '';
