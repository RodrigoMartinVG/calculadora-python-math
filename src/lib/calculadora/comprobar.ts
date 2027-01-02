/**
 * La misma cuenta por otro camino. Lo que se puede deshacer, se deshace; lo que no, se mide con
 * decimales. Donde el otro camino no dice nada nuevo, no hay.
 */
import type { Area } from './calcular.ts';
import type { Conjunto } from './conjuntos.ts';
import { enPython } from './datos.ts';
import { Escritor, latex, variable } from './escribir.ts';
import { enSympy, type FraseLogica } from './logica.ts';
import { enumerar, esCuadrada, type Codigo, type Datos, type Respuesta } from './operacion.ts';
import { ladosDe, laFuncion, letras, todos, type Nodo } from './papel.ts';
import { valor } from './numeros.ts';
import { conSenos } from './resolver.ts';

export interface Prueba {
	/** Lo que se dice si sale bien. */
	dice: string;
	/** Cómo se llama lo que dio la cuenta. */
	nombre?: string;
	/** Las líneas que lo comprueban. La última es una pregunta de sí o no, o lo que hay que leer. */
	codigo: Pick<Codigo, 'de' | 'trae' | 'lineas'>;
	/** Lo que se dice a partir de lo que da, si no es un sí o un no. */
	leer?: (texto: string) => string;
}
/** La cuenta que se comprueba: con qué se hizo, lo que dio y las líneas que lo calcularon. */
interface Hecha {
	datos: Datos;
	respuesta: Respuesta;
	lineas: string;
}
type Comprobar = (hecha: Hecha) => Prueba | null;

const escribir = (nodo: Nodo) => new Escritor().escribir(nodo);
/** `0.99983341664682815` pasa a 0.99983. */
const corto = (texto: string) => {
	const numero = Number(texto);
	if (!Number.isFinite(numero)) return texto;
	if (numero && Math.abs(numero) < 1e-10) return 'menos de 0.0000000001';
	const suyo = Math.abs(numero) < 1e-4 ? numero.toFixed(11) : String(Number(numero.toPrecision(7)));
	return suyo
		.replace(/(\.\d*?)0+$/, '$1')
		.replace(/\.$/, '')
		.replace('-', '−');
};
const enLista = (texto: string) =>
	enumerar(
		texto
			.replace(/[[\]()\s]/g, '')
			.split(',')
			.map(corto)
	);

/* ---------- Fórmulas ---------- */

const suyasDe = (d: Datos) => letras(...d.formulas.map(({ nodo }) => nodo));
const f = (d: Datos) => d.formulas[0]!.nombre;
const conUnaLetra = (d: Datos) => suyasDe(d).length === 1;
const esInfinito = (nodo: Nodo) =>
	[...todos(nodo)].some((uno) => uno.que === 'constante' && uno.nombre === 'oo');
const esFinita = ({ respuesta }: Hecha) =>
	respuesta.partes.length > 0 &&
	!respuesta.sin &&
	respuesta.partes.every(({ texto }) => !/\b(oo|zoo|nan)\b/.test(texto ?? ''));

/** La fórmula nueva y la de antes dan lo mismo con cualquier número. */
const daLoMismo =
	(dice = 'Con números elegidos al azar, las dos dan lo mismo.'): Comprobar =>
	({ datos }) =>
		suyasDe(datos).length ? { dice, codigo: { lineas: [`${f(datos)}.equals(resultado)`] } } : null;
const PUNTOS = [0.37, 1.21, 2.83];

const DE_FORMULAS: Record<string, Comprobar> = {
	simplificar(hecha) {
		const { datos, respuesta } = hecha;
		// De un valor absoluto, `equals` no sabe decir nada.
		if (!conUnaLetra(datos) || !/\bAbs\(/.test(respuesta.partes[0]?.texto ?? ''))
			return daLoMismo()(hecha);
		const x = variable(datos.x);
		return {
			dice: 'En −2.83, −0.37 y 1.21, las dos dan lo mismo.',
			codigo: {
				de: ['N'],
				lineas: [
					`restas = [N((${f(datos)} - resultado).subs(${x}, a)) for a in (-2.83, -0.37, 1.21)]`,
					'all(abs(resta) < 1e-9 for resta in restas)'
				]
			}
		};
	},
	desarrollar: daLoMismo(),
	factorizar: ({ datos }) => ({
		dice: `Al multiplicar los factores vuelve a salir ${f(datos)}.`,
		codigo: { de: ['expand'], lineas: [`expand(resultado - ${f(datos)}) == 0`] }
	}),
	fracciones: ({ datos }) => ({
		dice: `Al sumar las fracciones vuelve a salir ${f(datos)}.`,
		codigo: { de: ['simplify'], lineas: [`simplify(resultado - ${f(datos)}) == 0`] }
	}),
	derivar({ datos }) {
		if (!conUnaLetra(datos)) return null;
		const x = variable(datos.x);
		return {
			dice: `La pendiente entre dos puntos muy juntos da lo mismo, en ${enumerar(PUNTOS)}.`,
			nombre: '',
			codigo: {
				de: ['N'],
				lineas: [
					'h = 1e-6',
					'',
					'',
					'def pendiente(a):',
					`    return N((${f(datos)}.subs(${x}, a + h) - ${f(datos)}.subs(${x}, a - h)) / (2*h))`,
					'',
					'',
					`valores = [(pendiente(a), N(derivada.subs(${x}, a))) for a in (${PUNTOS.join(', ')})]`,
					'all(abs(medida - exacta) < 1e-3 * (1 + abs(exacta)) for medida, exacta in valores)'
				]
			}
		};
	},
	integrar: ({ datos }) => ({
		dice: `Al derivarla vuelve a salir ${f(datos)}.`,
		codigo: {
			de: ['diff'],
			lineas: [`diff(resultado, ${variable(datos.x)}).equals(${f(datos)})`]
		}
	}),
	integral(hecha) {
		const { datos, lineas } = hecha;
		if (!conUnaLetra(datos) || !esFinita(hecha) || !hecha.respuesta.partes[0]!.texto) return null;
		const limites = /, \((\S+, .+)\)\)$/.exec(lineas)?.[1];
		const { a, b } = datos.campos;
		// Hasta el infinito, unas ondas no se pueden medir con decimales.
		if ([a!, b!].some(esInfinito) && conSenos([datos.formulas[0]!.nodo])) return null;
		// Con una letra en los límites, se le pone un número.
		const sueltas = letras(a!, b!).map((una, i) => `${variable(una)}: ${1.37 + i}`);
		const pone = sueltas.length ? `.subs({${sueltas.join(', ')}})` : '';
		return {
			dice: 'Calculada con decimales, sin buscar ninguna fórmula, da lo mismo.',
			codigo: {
				de: ['Integral', 'N'],
				lineas: [
					`con_decimales = Integral(${f(datos)}, (${limites}))${pone}.evalf()`,
					`abs(con_decimales - N(resultado${pone})) < 1e-6 * (1 + abs(con_decimales))`
				]
			}
		};
	},
	limite(hecha) {
		const { datos } = hecha;
		if (!conUnaLetra(datos) || hecha.respuesta.sin) return null;
		const [x, a] = [variable(datos.x), datos.campos.a!];
		const lejos = esInfinito(a);
		const signo = lejos && a.que === 'menos' ? '-' : '';
		const puntos = lejos
			? `(${signo}10, ${signo}1001, ${signo}100000)`
			: `[${escribir(a)} + h for h in (Rational(1, 10), Rational(1, 10**3), Rational(1, 10**5))]`;
		return {
			dice: '',
			nombre: '',
			codigo: {
				de: ['N', 'Rational'],
				lineas: [`[N(${f(datos)}.subs(${x}, punto)) for punto in ${puntos}]`]
			},
			leer: (texto) =>
				lejos
					? `En ${enumerar(['10', '1001', '100000'].map((uno) => (signo ? '−' : '') + uno))} vale ${enLista(texto)}.`
					: `A 0.1, 0.001 y 0.00001 de ahí vale ${enLista(texto)}.`
		};
	},
	taylor({ datos, lineas, respuesta }) {
		// Sin lo que falta, es la misma fórmula.
		if (!conUnaLetra(datos) || !/^O\(/.test(respuesta.notas[0] ?? '')) return null;
		const [x, a] = [variable(datos.x), escribir(datos.campos.a!)];
		// Lejos de 0, el desarrollo va con la letra que mide desde ese punto.
		const h = /\), (\w+), 0, \d+\)$/.exec(lineas)?.[1] ?? x;
		return {
			dice: '',
			codigo: {
				de: ['N'],
				lineas: [
					`float(abs(N(resultado.removeO().subs(${h}, 0.1) - ${f(datos)}.subs(${x}, ${a} + 0.1))))`
				]
			},
			leer: (texto) => `A 0.1 de ese punto se separa de ${f(datos)} en ${corto(texto)}.`
		};
	},
	sumar(hecha) {
		const { datos } = hecha;
		const [a, b] = [valor(datos.campos.a!), datos.campos.b!];
		if (!conUnaLetra(datos) || !esFinita(hecha) || a?.[1] !== 1n) return null;
		const x = variable(datos.x);
		if (esInfinito(b))
			return {
				dice: '',
				nombre: '',
				codigo: {
					de: ['lambdify'],
					lineas: [
						`sumando = lambdify(${x}, ${f(datos)})`,
						`[float(sum(sumando(n) for n in range(${a[0]}, ${a[0]} + cuantos))) for cuantos in (10, 100, 1000)]`
					]
				},
				leer: (texto) => `Los primeros 10, 100 y 1000 suman ${enLista(texto)}.`
			};
		const ultimo = valor(b);
		if (ultimo?.[1] !== 1n || ultimo[0] - a[0] > 2000n) return null;
		return {
			dice: 'Sumándolos uno a uno da lo mismo.',
			codigo: {
				de: ['simplify'],
				lineas: [
					`de_uno_en_uno = sum(${f(datos)}.subs(${x}, cada) for cada in range(${a[0]}, ${ultimo[0]} + 1))`,
					'simplify(de_uno_en_uno - resultado) == 0'
				]
			}
		};
	},
	multiplicar({ datos, respuesta }) {
		const [a, b] = [valor(datos.campos.a!), valor(datos.campos.b!)];
		if (!conUnaLetra(datos) || respuesta.sin || a?.[1] !== 1n) return null;
		const x = variable(datos.x);
		if (esInfinito(datos.campos.b!))
			return {
				dice: '',
				nombre: '',
				codigo: {
					de: ['lambdify'],
					trae: ['from math import prod'],
					lineas: [
						`factor = lambdify(${x}, ${f(datos)})`,
						`[float(prod(factor(n) for n in range(${a[0]}, ${a[0]} + cuantos))) for cuantos in (10, 100, 1000)]`
					]
				},
				leer: (texto) => `Los primeros 10, 100 y 1000 dan ${enLista(texto)}.`
			};
		if (b?.[1] !== 1n || b[0] - a[0] > 2000n) return null;
		return {
			dice: 'Multiplicándolos uno a uno da lo mismo.',
			codigo: {
				de: ['prod', 'simplify'],
				lineas: [
					`de_uno_en_uno = prod(${f(datos)}.subs(${x}, cada) for cada in range(${a[0]}, ${b[0]} + 1))`,
					'simplify(de_uno_en_uno - resultado) == 0'
				]
			}
		};
	},
	ceros(hecha) {
		if (!hecha.respuesta.partes.some(({ signo }) => !signo)) return null;
		const { datos } = hecha;
		return {
			dice: `Al poner cada una en ${f(datos)}, da 0.`,
			codigo: esCeroEn(
				(cero) => `${f(datos)}.subs(${variable(datos.x)}, ${cero})`,
				'cero',
				conUnaLetra(datos)
			)
		};
	}
};
/** Que algo dé 0 en cada resultado. Con letras tiene que ser justo; con números, casi. */
const esCeroEn = (resta: (cada: string) => string, cada: string, conNumeros: boolean) =>
	conNumeros
		? {
				de: ['N'],
				lineas: [
					`sobran = [abs(${resta(`N(${cada}, 30)`)}.evalf()) for ${cada} in resultado]`,
					'max(sobran) < 1e-6'
				]
			}
		: { de: ['simplify'], lineas: [`all(simplify(${resta(cada)}) == 0 for ${cada} in resultado)`] };

/* ---------- Ecuaciones ---------- */

const resolver: Comprobar = (hecha) => {
	const { datos, respuesta, lineas } = hecha;
	const relaciones = datos.ecuaciones.flatMap((una) => una.relaciones);
	const hay = letras(...ladosDe(relaciones));
	if (laFuncion(relaciones) && respuesta.partes.length)
		return {
			dice: 'Al derivarla y ponerla en la ecuación, se cumple.',
			codigo: {
				de: ['checkodesol'],
				lineas: [
					'soluciones = resultado if isinstance(resultado, list) else [resultado]',
					`all(checkodesol(${datos.ecuaciones[0]!.nombre}, una)[0] for una in soluciones)`
				]
			}
		};
	if (!hay.length || respuesta.sin || !respuesta.partes.length) return null;
	const [primera] = datos.ecuaciones as [Datos['ecuaciones'][0]];
	const sola = relaciones.length === 1;
	const buscadas = datos.x.split(' ').map(variable);
	const resta = (una: string, pone: string) => `(${una}.lhs - ${una}.rhs).subs(${pone})`;
	if (relaciones.every(({ signo }) => signo === '=')) {
		const dice = 'Al poner cada una en su sitio, los dos lados dan lo mismo.';
		// Un conjunto infinito no se puede recorrer.
		if (sola && respuesta.partes.some(({ signo }) => signo)) return null;
		const conNumeros = hay.length === buscadas.length && !/infinitas/.test(respuesta.frase ?? '');
		if (sola && !/dict=True/.test(lineas))
			return {
				dice,
				codigo: esCeroEn(
					(una) => resta(primera.nombre, `${buscadas[0]}, ${una}`),
					'una',
					conNumeros
				)
			};
		const todas =
			datos.ecuaciones.length > 1
				? `[${datos.ecuaciones.map(({ nombre, relaciones: suyas }) => (suyas.length > 1 ? `*${nombre}` : nombre)).join(', ')}]`
				: primera.nombre;
		const cada = resta('una', `list(zip((${buscadas.join(', ')},), solucion))`);
		return {
			dice,
			codigo: {
				de: [conNumeros ? 'N' : 'simplify'],
				lineas: [
					conNumeros
						? `all(abs(N(${cada})) < 1e-6 for solucion in resultado for una in ${todas})`
						: `all(simplify(${cada}) == 0 for solucion in resultado for una in ${todas})`
				]
			}
		};
	}
	if (!sola || hay.length > 1 || /vuelta/.test(lineas)) return null;
	return {
		dice: 'En 20 números repartidos entre −10 y 10 se cumple justo cuando dice.',
		codigo: {
			lineas: [
				'puntos = [n + 0.37 for n in range(-10, 10)]',
				`all((punto in resultado) == bool(${primera.nombre}.subs(${variable(datos.x)}, punto)) for punto in puntos)`
			]
		}
	};
};
const cerca: Comprobar = ({ datos }) => {
	const relaciones = datos.ecuaciones.flatMap((una) => una.relaciones);
	if (relaciones.length > 1) return null;
	const { nombre } = datos.ecuaciones[0]!;
	return {
		dice: 'Al ponerla en su sitio, los dos lados dan lo mismo.',
		codigo: {
			de: ['N'],
			lineas: [
				`abs(N((${nombre}.lhs - ${nombre}.rhs).subs(${variable(datos.x)}, resultado))) < 1e-9`
			]
		}
	};
};
const DE_ECUACIONES: Record<string, Comprobar> = {
	resolver,
	juntas: resolver,
	complejas: resolver,
	cerca,
	implicita({ datos }) {
		const { nombre, relaciones } = datos.ecuaciones[0]!;
		const [x, y] = letras(...ladosDe(relaciones)).map(variable);
		return {
			dice: 'Sale lo mismo dividiendo sus dos derivadas parciales: la de x entre la de y, con el signo cambiado.',
			codigo: {
				de: ['diff', 'simplify'],
				lineas: [
					`F = ${nombre}.lhs - ${nombre}.rhs`,
					`simplify(-diff(F, ${x})/diff(F, ${y}) - resultado) == 0`
				]
			}
		};
	}
};

/* ---------- Matrices ---------- */

const A = ({ matrices }: Datos) => matrices[0]!.nombre;
const sinLetras = (d: Datos) => !letras(...d.matrices.flatMap(({ filas }) => filas.flat())).length;
const esReal = (d: Datos) =>
	!d.matrices
		.flatMap(({ filas }) => filas.flat())
		.some((nodo) => [...todos(nodo)].some((n) => n.que === 'constante' && n.nombre === 'I'));
const enNumpy = (nombre: string) => `np.array(${nombre}, dtype=float)`;
const TRAE_NUMPY = ['import numpy as np'];
/** Que dos matrices sean iguales. Con números, casi: las raíces no siempre se simplifican. */
const iguales = (d: Datos, una: string, otra: string): Pick<Codigo, 'de' | 'lineas'> =>
	sinLetras(d)
		? { lineas: [`(${una} - ${otra}).evalf().norm() < 1e-9`] }
		: { de: ['simplify'], lineas: [`simplify(${una} - ${otra}).is_zero_matrix`] };
/** Lo mismo, con matrices de numpy. */
const casiIguales = (d: Datos, una: string, otra: string) => ({
	lineas: [`np.allclose(${una}, ${otra})`]
});
const conDecimales = (lineas: string) => /np\.linalg/.test(lineas);
const rehacer =
	(dice: string, exacta: (d: Datos) => string, conNumpy: (d: Datos) => string): Comprobar =>
	({ datos, lineas, respuesta }) =>
		respuesta.sin || /charpoly/.test(lineas)
			? null
			: {
					dice,
					nombre: '',
					codigo: conDecimales(lineas)
						? casiIguales(datos, conNumpy(datos), enNumpy(A(datos)))
						: iguales(datos, exacta(datos), A(datos))
				};

const DE_MATRICES: Record<string, Comprobar> = {
	inversa: ({ datos }) => ({
		dice: `${A(datos)} por su inversa da la identidad.`,
		codigo: {
			...iguales(datos, `${A(datos)}*resultado`, `eye(${A(datos)}.rows)`),
			de: ['eye', ...(sinLetras(datos) ? [] : ['simplify'])]
		}
	}),
	determinante: ({ datos }) =>
		sinLetras(datos) && esReal(datos)
			? {
					dice: 'numpy, que lo hace con decimales, da lo mismo.',
					codigo: {
						trae: TRAE_NUMPY,
						lineas: [`bool(np.isclose(np.linalg.det(${enNumpy(A(datos))}), float(resultado)))`]
					}
				}
			: null,
	rango: ({ datos }) =>
		sinLetras(datos) && esReal(datos)
			? {
					dice: 'numpy, que lo hace con decimales, da lo mismo.',
					codigo: {
						trae: TRAE_NUMPY,
						lineas: [`bool(np.linalg.matrix_rank(${enNumpy(A(datos))}) == resultado)`]
					}
				}
			: null,
	autovalores({ datos, lineas }) {
		if (/charpoly/.test(lineas)) return null;
		const a = A(datos);
		const dice = `${a} por cada vector da ese vector multiplicado por su autovalor.`;
		if (conDecimales(lineas))
			return {
				dice,
				nombre: '',
				codigo: casiIguales(datos, `${enNumpy(a)} @ vectores`, 'vectores * valores')
			};
		const { de, lineas: suyas } = iguales(datos, `${a}*v`, 'valor*v');
		return {
			dice,
			codigo: {
				de,
				lineas: [`all(${suyas[0]} for valor, _, vectores in resultado for v in vectores)`]
			}
		};
	},
	nucleo: ({ datos, respuesta }) =>
		respuesta.partes[0]?.casillas
			? {
					dice: `${A(datos)} por cada uno da el vector de ceros.`,
					codigo: {
						de: ['simplify'],
						lineas: [`all(simplify(${A(datos)}*v).is_zero_matrix for v in resultado)`]
					}
				}
			: null,
	potencia({ datos }) {
		const veces = Number(latex(datos.campos.n!));
		if (!(veces >= 2 && veces <= 50)) return null;
		const a = A(datos);
		return {
			dice: `Multiplicando ${a} por sí misma, de una en una, da lo mismo.`,
			codigo: {
				...iguales(datos, 'producto', 'resultado'),
				lineas: [
					`producto = ${a}`,
					`for _ in range(${veces - 1}):`,
					`    producto = producto*${a}`,
					...iguales(datos, 'producto', 'resultado').lineas
				]
			}
		};
	},
	caracteristico: ({ datos }) => ({
		dice: `Al poner ${A(datos)} en lugar de λ sale la matriz de ceros. Les pasa a todas: es el teorema de Cayley-Hamilton.`,
		nombre: '',
		codigo: {
			de: ['simplify', 'zeros'],
			lineas: [
				`numeros = ${A(datos)}.charpoly().all_coeffs()[::-1]`,
				`total = zeros(${A(datos)}.rows)`,
				'for i, numero in enumerate(numeros):',
				`    total += numero*${A(datos)}**i`,
				'simplify(total).is_zero_matrix'
			]
		}
	}),
	diagonalizar: rehacer(
		'Al multiplicar P por D y por la inversa de P vuelve a salir la matriz.',
		() => 'P*D*P.inv()',
		() => 'P @ np.diag(valores) @ np.linalg.inv(P)'
	),
	lu: rehacer(
		'Al multiplicarlas vuelve a salir la matriz.',
		() => 'P.T*L*U',
		() => ''
	),
	qr: rehacer(
		'Al multiplicar Q por R vuelve a salir la matriz.',
		() => 'Q*R',
		() => 'Q @ R'
	),
	jordan: rehacer(
		'Al multiplicar P por J y por la inversa de P vuelve a salir la matriz.',
		() => 'P*J*P.inv()',
		() => ''
	),
	traza: ({ datos }) =>
		sinLetras(datos) && esReal(datos) && esCuadrada(datos.matrices[0]!)
			? {
					dice: 'Es lo que suman sus autovalores.',
					codigo: {
						trae: TRAE_NUMPY,
						lineas: [
							`autovalores = np.linalg.eigvals(${enNumpy(A(datos))})`,
							'bool(np.isclose(autovalores.sum(), float(resultado)))'
						]
					}
				}
			: null,
	norma: ({ datos }) =>
		sinLetras(datos) && esReal(datos)
			? {
					dice: 'numpy, que lo hace con decimales, da lo mismo.',
					codigo: {
						trae: TRAE_NUMPY,
						lineas: [`bool(np.isclose(np.linalg.norm(${enNumpy(A(datos))}), float(resultado)))`]
					}
				}
			: null,
	unitario: () => ({
		dice: 'Su longitud es 1.',
		codigo: { de: ['simplify'], lineas: ['simplify(resultado.norm()) == 1'] }
	}),
	vectorial: () => ({
		dice: 'Su producto escalar con cada uno de los dos es 0: es perpendicular a ambos.',
		codigo: {
			de: ['simplify'],
			lineas: ['simplify(resultado.dot(A)) == 0 and simplify(resultado.dot(B)) == 0']
		}
	}),
	angulo: ({ datos }) =>
		sinLetras(datos)
			? {
					dice: 'Con el teorema del coseno sale lo mismo: los dos vectores y su diferencia forman un triángulo.',
					codigo: {
						de: ['cos', 'N'],
						lineas: [
							'a, b, c = A.norm(), B.norm(), (A - B.reshape(*A.shape)).norm()',
							'abs(N(c**2 - (a**2 + b**2 - 2*a*b*cos(resultado[0])))) < 1e-9'
						]
					}
				}
			: null,
	proyeccion: () => ({
		dice: 'Lo que queda de A al quitársela es perpendicular a B.',
		codigo: {
			de: ['simplify'],
			lineas: ['simplify(A.dot(B) - resultado.dot(B)) == 0']
		}
	}),
	sistema: ({ datos }) => ({
		dice: 'A por x da B.',
		nombre: '',
		codigo: { de: ['simplify'], lineas: ['simplify(A*x - B).is_zero_matrix'] }
	})
};

/* ---------- Números ---------- */

/** Si es un entero que no pasa de un tope, para probar uno por uno. */
const hasta = (d: Datos, tope: bigint, i = 0) => {
	const suyo = valor(d.formulas[i]!.nodo);
	return !!suyo && suyo[1] === 1n && suyo[0] <= tope && suyo[0] >= -tope;
};
const n = f;

const DE_NUMEROS: Record<string, Comprobar> = {
	factores: ({ datos }) => ({
		dice: `Al multiplicarlos vuelve a salir ${n(datos)}.`,
		codigo: {
			trae: ['from math import prod'],
			lineas: [`prod(primo**veces for primo, veces in resultado.items()) == ${n(datos)}`]
		}
	}),
	divisores: ({ datos }) =>
		hasta(datos, 1_000_000n)
			? {
					dice: `Probando uno por uno todos los números hasta ${n(datos)}, salen los mismos.`,
					codigo: {
						lineas: [
							`[d for d in range(1, abs(${n(datos)}) + 1) if ${n(datos)} % d == 0] == resultado`
						]
					}
				}
			: null,
	primo: ({ datos }) =>
		hasta(datos, 10n ** 12n)
			? {
					dice: 'Dividiéndolo entre todos los números hasta su raíz se llega a lo mismo.',
					codigo: {
						trae: ['from math import isqrt'],
						lineas: [
							`ninguno = ${n(datos)} > 1 and all(${n(datos)} % d for d in range(2, isqrt(${n(datos)}) + 1))`,
							'ninguno == resultado[0]'
						]
					}
				}
			: null,
	base: ({ datos }) => ({
		dice: `Al leerlo en esa base vuelve a salir ${n(datos)}.`,
		codigo: { lineas: [`int(resultado, ${escribir(datos.campos.b!)}) == ${n(datos)}`] }
	}),
	complejo: () => ({
		dice: 'Con el módulo y el ángulo vuelve a salir el número.',
		nombre: '',
		codigo: { de: ['exp', 'I', 'N'], lineas: ['abs(N(Abs(z)*exp(I*arg(z)) - z)) < 1e-9'] }
	}),
	raices: ({ datos }) => ({
		dice: `Al elevar cada una vuelve a salir ${n(datos)}.`,
		codigo: {
			de: ['N'],
			lineas: [
				`all(abs(N(raiz**${escribir(datos.campos.k!)} - ${n(datos)})) < 1e-9 * (1 + abs(N(${n(datos)}))) for raiz in resultado)`
			]
		}
	}),
	phi: ({ datos }) =>
		hasta(datos, 100_000n)
			? {
					dice: 'Contándolos uno por uno da lo mismo.',
					codigo: {
						trae: ['from math import gcd'],
						lineas: [
							`sum(gcd(${n(datos)}, otro) == 1 for otro in range(1, ${n(datos)} + 1)) == resultado`
						]
					}
				}
			: null,
	mcd: () => ({
		dice: 'El mcd por el mcm da a por b, como tiene que ser.',
		codigo: { lineas: ['resultado[0]*resultado[1] == abs(a*b)'] }
	}),
	resto: () => ({
		dice: 'b por el cociente, más el resto, da a.',
		codigo: { de: ['simplify'], lineas: ['simplify(b*resultado[0] + resultado[1] - a) == 0'] }
	}),
	inverso: () => ({
		dice: 'Al multiplicarlo por a y dividir entre b, el resto es 1.',
		codigo: { lineas: ['(a*resultado - 1) % b == 0'] }
	}),
	potencia: ({ datos }) =>
		Number(latex(datos.campos.n!)) <= 100_000
			? {
					dice: 'Multiplicando por a una vez tras otra, y quedándose con el resto, da lo mismo.',
					codigo: {
						lineas: [
							'resto = 1 % b',
							`for _ in range(${escribir(datos.campos.n!)}):`,
							'    resto = resto*a % b',
							'resto == resultado'
						]
					}
				}
			: null,
	elegir: () => ({
		dice: 'Cada grupo de b cosas se puede ordenar de b! formas: sin orden, por b!, da con orden.',
		codigo: {
			trae: ['from math import factorial'],
			lineas: ['resultado[0]*factorial(b) == resultado[1]']
		}
	}),
	bezout: () => ({
		dice: 'Al hacer la suma sale el mcd.',
		codigo: { lineas: ['resultado[0]*a + resultado[1]*b == resultado[2]'] }
	}),
	chino({ datos }) {
		const [m, k] = [escribir(datos.campos.m!), escribir(datos.campos.n!)];
		return {
			dice: 'Al dividirlo entre cada uno salen esos restos.',
			codigo: { lineas: [`(resultado[0] - a) % ${m} == 0 and (resultado[0] - b) % ${k} == 0`] }
		};
	}
};

/* ---------- Datos ---------- */

const ISCLOSE = ['from math import isclose'];
const lista = (d: Datos) => d.listas[0]!.nombre;
const conNumpy =
	(dice: string, da: (d: Datos) => string): Comprobar =>
	({ datos }) => ({
		dice,
		codigo: { trae: TRAE_NUMPY, lineas: [`np.allclose(${da(datos)}, resultado)`] }
	});
const NUMPY_LO_MISMO = 'numpy, que lo hace a su manera, da lo mismo.';
/** La fórmula, escrita entera. */
const aMano =
	(elevado: string): Comprobar =>
	({ datos }) => {
		const x = lista(datos);
		return {
			dice: 'Con la fórmula, paso a paso, sale lo mismo.',
			codigo: {
				trae: TRAE_NUMPY,
				lineas: [
					`media = sum(${x})/len(${x})`,
					`total = sum((dato - media)**2 for dato in ${x})`,
					`np.allclose([(total/(len(${x}) - 1))${elevado}, (total/len(${x}))${elevado}], resultado)`
				]
			}
		};
	};
const DE_DATOS: Record<string, Comprobar> = {
	media: ({ datos }) => ({
		dice: 'Al sumarlos y dividir entre cuántos son sale lo mismo.',
		codigo: {
			trae: ISCLOSE,
			lineas: [`isclose(sum(${lista(datos)})/len(${lista(datos)}), resultado, abs_tol=1e-9)`]
		}
	}),
	mediana: ({ datos }) => ({
		dice: 'Como mucho la mitad queda por debajo, y como mucho la mitad por encima.',
		codigo: {
			lineas: [
				`debajo = sum(dato < resultado for dato in ${lista(datos)})`,
				`encima = sum(dato > resultado for dato in ${lista(datos)})`,
				`max(debajo, encima) <= len(${lista(datos)})/2`
			]
		}
	}),
	desviacion: aMano('**0.5'),
	varianza: aMano(''),
	cuartiles: conNumpy(NUMPY_LO_MISMO, (d) => `np.percentile(${lista(d)}, [0, 25, 50, 75, 100])`),
	percentil: conNumpy(
		NUMPY_LO_MISMO,
		(d) => `np.percentile(${lista(d)}, ${escribir(d.campos.p!)})`
	),
	ordenar: ({ datos }) => ({
		dice: 'Ninguno es mayor que el siguiente, y están todos.',
		codigo: {
			trae: ['from collections import Counter'],
			lineas: [
				'en_orden = all(a <= b for a, b in zip(resultado, resultado[1:]))',
				`en_orden and Counter(resultado) == Counter(${lista(datos)})`
			]
		}
	}),
	recta: ({ lineas }) => ({
		dice: 'numpy, que lo hace como un sistema de ecuaciones, da la misma recta.',
		codigo: {
			trae: TRAE_NUMPY,
			lineas: [
				`np.allclose(np.polyfit(x, y, 1), resultado${/correlation/.test(lineas) ? '[:2]' : ''})`
			]
		}
	}),
	predecir: conNumpy(
		'numpy, que lo hace como un sistema de ecuaciones, da lo mismo.',
		(d) => `np.polyval(np.polyfit(x, y, 1), ${enPython(valor(d.campos.a!)!)})`
	),
	correlacion: conNumpy(NUMPY_LO_MISMO, () => 'np.corrcoef(x, y)[0, 1]'),
	covarianza: conNumpy(NUMPY_LO_MISMO, () => 'np.cov(x, y)[0, 1]')
};

/* ---------- Probabilidad ---------- */

/** Tirar muchas veces, y ver en cuántas pasa. */
const tirando =
	(
		lineas: (campo: (id: string) => string, resultado: string) => string[],
		dice = 'Al tirar 100 000 veces al azar sale casi lo mismo.'
	): Comprobar =>
	({ datos }) => ({
		dice,
		codigo: {
			trae: TRAE_NUMPY,
			lineas: [
				'azar = np.random.default_rng()',
				`salen = ${datos.azares[0]!.sorteo('100_000')}`,
				...lineas((id) => enPython(valor(datos.campos[id]!)!), 'float(resultado)')
			]
		}
	});
const casi = (condicion: (campo: (id: string) => string) => string) =>
	tirando((campo, da) => [
		`veces = (${condicion(campo)}).mean()`,
		`bool(abs(veces - ${da}) < 0.01)`
	]);
/** Con dos, si no salió ya de tirar muchas veces. */
const tirandoLasDos =
	(pregunta: string): Comprobar =>
	({ datos, lineas }) =>
		/salen_X/.test(lineas)
			? null
			: {
					dice: 'Al tirar las dos 100 000 veces al azar sale casi lo mismo.',
					codigo: {
						trae: TRAE_NUMPY,
						lineas: [
							'azar = np.random.default_rng()',
							...datos.azares.map(({ nombre, sorteo }) => `salen_${nombre} = ${sorteo('100_000')}`),
							pregunta
						]
					}
				};
const DE_PROBABILIDAD: Record<string, Comprobar> = {
	justo: casi((campo) => `salen == ${campo('k')}`),
	como_mucho: casi((campo) => `salen <= ${campo('k')}`),
	al_menos: casi((campo) => `salen >= ${campo('k')}`),
	entre: casi((campo) => `(${campo('a')} <= salen) & (salen <= ${campo('b')})`),
	percentil: tirando(
		(campo, da) => [
			`parte = ${campo('p')}/100`,
			`bool((salen < ${da}).mean() - 0.01 < parte < (salen <= ${da}).mean() + 0.01)`
		],
		'Al tirar 100 000 veces al azar queda por debajo casi esa parte.'
	),
	media: tirando((_, da) => [`bool(abs(salen.mean() - ${da}) < salen.std()/50 + 0.001)`]),
	varianza(hecha) {
		const [suya] = hecha.datos.azares;
		const { marca: m, varianza, lineas, de, trae } = suya!;
		if (!suya!.contada || !Number.isFinite(suya!.hasta))
			return tirando(() => ['bool(abs(salen.var()/float(resultado[0]) - 1) < 0.1)'])(hecha);
		return {
			dice: 'La media de los cuadrados menos el cuadrado de la media da lo mismo.',
			codigo: {
				// Si salió con una fórmula, falta decir cuánto de probable es cada valor.
				...(varianza ? { de, trae } : {}),
				lineas: [
					...(varianza ? lineas : []),
					`media = sum(k * P${m}(k) for k in valores${m})`,
					`cuadrados = sum(k**2 * P${m}(k) for k in valores${m})`,
					'bool(cuadrados - media**2 == resultado[0])'
				]
			}
		};
	},
	suma: tirandoLasDos(
		'bool(abs((salen_X + salen_Y).mean() - float(resultado[0])) < float(resultado[1])/50)'
	),
	mayor: tirandoLasDos('bool(abs((salen_X > salen_Y).mean() - float(resultado[0])) < 0.01)')
};

/* ---------- Conjuntos ---------- */

const diciendo =
	(dice: string, linea: string, trae: string[] = [], antes: string[] = []): Comprobar =>
	() => ({ dice, codigo: { trae, lineas: [...antes, linea] } });
const PERMUTACION = ['from sympy.combinatorics import Permutation'];
const DESDE_0 = (nombre: string) => `Permutation([${nombre}[x] - 1 for x in sorted(${nombre})])`;
const CON_SYMPY = 'sympy, que las escribe desde el 0, da lo mismo.';
/** Las dos dicen lo mismo, o lo contrario, caso por caso. */
const casoPorCaso =
	(signo: '==' | '!=', dice: string): Comprobar =>
	({ datos }) => {
		const { letras: suyas } = datos.conjuntos[0] as FraseLogica;
		const nombres = suyas.map((letra) => letra.toLowerCase());
		return {
			dice,
			codigo: {
				trae: ['from itertools import product'],
				lineas: [
					`letras = [${nombres.join(', ')}]`,
					`casos = [dict(zip(letras, caso)) for caso in product([True, False], repeat=${nombres.length})]`,
					`all(formula.subs(caso) ${signo} resultado.subs(caso) for caso in casos)`
				]
			}
		};
	};
/** `sympy` busca un caso que falle sin probarlos todos. */
const sinProbarlos =
	(une: 'Equivalent' | 'Implies'): Comprobar =>
	({ datos }) => {
		const usa = new Set(['satisfiable', 'symbols', une]);
		const suyas = datos.conjuntos as FraseLogica[];
		const letrasDeTodas = [...new Set(suyas.flatMap((una) => una.letras))]
			.map((letra) => letra.toLowerCase())
			.sort();
		const [a, b] = suyas.map(({ nodo }) => enSympy(nodo, usa)) as [string, string];
		return {
			dice: 'sympy, que busca un fallo sin probar todos los casos, llega a lo mismo.',
			codigo: {
				de: [...usa],
				lineas: [
					`${letrasDeTodas.join(', ')} = symbols("${letrasDeTodas.join(' ')}")`,
					`falla = satisfiable(~${une}(${a}, ${b}))`,
					'bool(falla) == bool(resultado)'
				]
			}
		};
	};
const sonConjuntos = ({ datos }: Hecha) =>
	(datos.conjuntos as Conjunto[]).some(({ elementos }) => elementos.length > 0);
const conAlgo =
	(comprobar: Comprobar): Comprobar =>
	(hecha) =>
		sonConjuntos(hecha) ? comprobar(hecha) : null;
const DE_CONJUNTOS: Record<string, Comprobar> = {
	union: conAlgo(
		diciendo(
			'Las de A, más las de B, menos las que se contaron dos veces: salen las mismas.',
			'len(resultado) == len(A) + len(B) - len(A & B)'
		)
	),
	interseccion: conAlgo(
		diciendo(
			'Las de A, más las de B, menos las que hay en total: salen las mismas.',
			'len(resultado) == len(A) + len(B) - len(A | B)'
		)
	),
	diferencia: conAlgo(
		diciendo(
			'Con lo que comparten vuelve a salir A, y ninguna está en B.',
			'resultado | (A & B) == A and not resultado & B'
		)
	),
	simetrica: conAlgo(
		diciendo('Es lo que hay en total menos lo que comparten.', 'resultado == (A | B) - (A & B)')
	),
	producto: conAlgo(
		diciendo('Son tantas como las de A por las de B.', 'len(resultado) == len(A) * len(B)')
	),
	subconjuntos: ({ datos, respuesta }) =>
		respuesta.lista
			? {
					dice: 'No hay ninguno repetido, y son 2 multiplicado por sí mismo tantas veces como cosas hay.',
					codigo: {
						lineas: [
							'distintos = {frozenset(uno) for uno in resultado}',
							`len(distintos) == len(resultado) == 2**len(${datos.conjuntos[0]!.nombre})`
						]
					}
				}
			: null,
	de_k: ({ datos, respuesta }) =>
		respuesta.lista
			? {
					dice: 'No hay ninguno repetido, y son los que da el número combinatorio.',
					codigo: {
						trae: ['from math import comb'],
						lineas: [
							'distintos = {frozenset(uno) for uno in resultado}',
							`len(distintos) == len(resultado) == comb(len(${datos.conjuntos[0]!.nombre}), ${escribir(datos.campos.k!)})`
						]
					}
				}
			: null,
	ordenaciones: ({ datos, respuesta }) =>
		respuesta.lista
			? {
					dice: 'No hay ninguna repetida, y son las que da el factorial.',
					codigo: {
						trae: ['from math import factorial'],
						lineas: [
							`len(set(resultado)) == len(resultado) == factorial(len(${datos.conjuntos[0]!.nombre}))`
						]
					}
				}
			: null,
	particiones: ({ datos, respuesta }) =>
		respuesta.lista
			? {
					dice: 'En todas está cada cosa una sola vez, y son las que da el número de Bell.',
					codigo: {
						de: ['bell'],
						lineas: [
							`n = len(${datos.conjuntos[0]!.nombre})`,
							`enteras = all(sum(map(len, grupos)) == n and set().union(*grupos) == ${datos.conjuntos[0]!.nombre} for grupos in resultado)`,
							'enteras and len(resultado) == bell(n)'
						]
					}
				}
			: null,
	inversa: ({ datos }) => ({
		dice: 'Al hacer una y después la otra, todo vuelve a su sitio.',
		codigo: {
			lineas: [
				`all(resultado[${datos.conjuntos[0]!.nombre}[x]] == x for x in ${datos.conjuntos[0]!.nombre})`
			]
		}
	}),
	orden: ({ datos }) => ({
		dice: CON_SYMPY,
		codigo: {
			trae: PERMUTACION,
			lineas: [`${DESDE_0(datos.conjuntos[0]!.nombre)}.order() == resultado`]
		}
	}),
	signo: ({ datos }) => ({
		dice: CON_SYMPY,
		codigo: {
			trae: PERMUTACION,
			lineas: [`${DESDE_0(datos.conjuntos[0]!.nombre)}.signature() == resultado`]
		}
	}),
	repetir: ({ datos }) => ({
		dice: CON_SYMPY,
		codigo: {
			trae: PERMUTACION,
			lineas: [
				`${DESDE_0(datos.conjuntos[0]!.nombre)}**${escribir(datos.campos.k!)} == ${DESDE_0('resultado')}`
			]
		}
	}),
	componer: () => ({
		dice: 'sympy, que las escribe desde el 0 y al revés, da lo mismo.',
		codigo: {
			trae: PERMUTACION,
			lineas: [`${DESDE_0('B')} * ${DESDE_0('A')} == ${DESDE_0('resultado')}`]
		}
	}),
	simplificar: casoPorCaso('==', 'Dicen lo mismo en todos los casos.'),
	negar: casoPorCaso('!=', 'En todos los casos, una es verdad y la otra no.'),
	conjuntiva: casoPorCaso('==', 'Dicen lo mismo en todos los casos.'),
	disyuntiva: casoPorCaso('==', 'Dicen lo mismo en todos los casos.'),
	equivalen: sinProbarlos('Equivalent'),
	implica: sinProbarlos('Implies')
};

/* ---------- Redes ---------- */

const red = (d: Datos) => d.redes[0]!;
const DE_REDES: Record<string, Comprobar> = {
	camino({ datos }) {
		const { nombre, numeros, uniones } = red(datos);
		// Mirar todos los caminos solo se puede si son pocos.
		if (uniones.length > 20) return null;
		const [a, b] = [datos.campos.a!, datos.campos.b!].map((uno) =>
			uno.que === 'letra' && red(datos).puntos.every((suyo) => /^\d+$/.test(suyo))
				? uno.nombre
				: JSON.stringify(uno.que === 'letra' ? uno.nombre : '')
		);
		return {
			dice: 'Mirando todos los caminos, uno por uno, no hay ninguno más corto.',
			codigo: {
				lineas: [
					`todos = nx.all_simple_paths(${nombre}, ${a}, ${b})`,
					...(numeros
						? [
								`miden = [nx.path_weight(${nombre}, uno, "weight") for uno in todos]`,
								'abs(min(miden) - resultado[1]) < 1e-9'
							]
						: ['min(map(len, todos)) == len(resultado)'])
				]
			}
		};
	},
	trozos: ({ datos }) => ({
		dice: 'Está cada punto una vez, y ninguna línea va de un trozo a otro.',
		codigo: {
			lineas: [
				'de = {punto: i for i, trozo in enumerate(resultado) for punto in trozo}',
				`len(de) == sum(map(len, resultado)) == len(${red(datos).nombre}) and all(de[a] == de[b] for a, b in ${red(datos).nombre}.edges)`
			]
		}
	}),
	colores: ({ datos }) => ({
		dice: 'Línea por línea, los dos puntos que une tienen colores distintos.',
		codigo: {
			lineas: [
				'suyo = dict(resultado[0])',
				`all(suyo[a] != suyo[b] for a, b in ${red(datos).nombre}.edges)`
			]
		}
	}),
	arbol: ({ datos }) => ({
		dice: 'Con el otro algoritmo, el de Prim, mide lo mismo.',
		codigo: {
			lineas: [
				`otro = nx.minimum_spanning_tree(${red(datos).nombre}, algorithm="prim")`,
				`abs(otro.size(${red(datos).numeros ? '"weight"' : ''}) - resultado[1]) < 1e-9`
			]
		}
	}),
	euler: ({ datos }) => ({
		dice: 'Al contar las líneas por las que pasa, están todas y cada una una vez.',
		codigo: {
			trae: ['from itertools import pairwise'],
			lineas: [
				red(datos).flechas
					? 'pasa = list(pairwise(resultado))'
					: 'pasa = [tuple(sorted(linea)) for linea in pairwise(resultado)]',
				red(datos).flechas
					? `sorted(pasa) == sorted(${red(datos).nombre}.edges)`
					: `sorted(pasa) == sorted(tuple(sorted(linea)) for linea in ${red(datos).nombre}.edges)`
			]
		}
	}),
	parten: ({ datos }) => ({
		dice: 'Al quitar cada uno y contar los trozos, hay más que antes. Con los demás, no.',
		codigo: {
			lineas: [
				`antes = nx.number_connected_components(${red(datos).nombre})`,
				'',
				'',
				'def parte(quitar, cual):',
				`    resto = ${red(datos).nombre}.copy()`,
				'    getattr(resto, quitar)(*cual)',
				'    return nx.number_connected_components(resto) > antes',
				'',
				'',
				`lineas = [uno for uno in ${red(datos).nombre}.edges if parte("remove_edge", uno)]`,
				`puntos = [uno for uno in ${red(datos).nombre} if parte("remove_node", [uno])]`,
				'len(lineas) == len(resultado[0]) and sorted(puntos) == resultado[1]'
			]
		}
	}),
	en_orden: ({ datos }) => ({
		dice: 'Flecha por flecha, el primero va siempre antes que el segundo.',
		codigo: {
			lineas: [
				`all(resultado.index(a) < resultado.index(b) for a, b in ${red(datos).nombre}.edges)`
			]
		}
	}),
	iguales: (hecha) =>
		hecha.respuesta.tabla
			? {
					dice: 'Al cambiar los nombres de G salen las líneas de H, una por una.',
					codigo: {
						lineas: [
							'otra = nx.relabel_nodes(G, dict(resultado))',
							'nx.utils.edges_equal([(a, b) for a, b in otra.edges], [(a, b) for a, b in H.edges], directed=H.is_directed())'
						]
					}
				}
			: null
};

const COMPROBAR: Partial<Record<Area, Record<string, Comprobar>>> = {
	formulas: DE_FORMULAS,
	ecuaciones: DE_ECUACIONES,
	matrices: DE_MATRICES,
	numeros: DE_NUMEROS,
	datos: DE_DATOS,
	probabilidad: DE_PROBABILIDAD,
	conjuntos: DE_CONJUNTOS,
	redes: DE_REDES
};

/* ---------- El programa que lo comprueba ---------- */

/** Cómo se comprueba una cuenta, o null si no hay otro camino que diga algo nuevo. */
export function pruebaDe(area: Area, operacion: string, hecha: Hecha): Prueba | null {
	const { respuesta } = hecha;
	if (![respuesta.partes.length, respuesta.lista, respuesta.frase, respuesta.tabla].some(Boolean))
		return null;
	return respuesta.sin ? null : (COMPROBAR[area]?.[operacion]?.(hecha) ?? null);
}
/** El código de la cuenta, con lo que da guardado en una variable, y detrás las líneas que lo prueban. */
export function codigoDePrueba(codigo: string, { codigo: suyo, nombre = 'resultado' }: Prueba) {
	const lineas = codigo.split('\n');
	// Lo que da puede ocupar varias líneas, y entonces la última solo cierra.
	const ultima = lineas.findLastIndex((linea) => /^[^\s\])}]/.test(linea));
	if (nombre) lineas[ultima] = `${nombre} = ${lineas[ultima]}`;
	else lineas.splice(ultima);
	lineas[0] = lineas[0]!.replace('# ', '# Comprobar: ');
	const faltan = (suyo.trae ?? []).filter((una) => !lineas.includes(una));
	const i = lineas.findIndex((linea) => linea.startsWith('from sympy import '));
	if (i < 0) lineas.splice(1, 0, `from sympy import ${(suyo.de ?? []).join(', ')}`);
	else if (suyo.de?.length) {
		const hay = lineas[i]!.slice('from sympy import '.length).split(', ');
		const todos = [...new Set([...hay, ...suyo.de])].sort((a, b) =>
			a.localeCompare(b, 'en', { sensitivity: 'base' })
		);
		lineas[i] = `from sympy import ${todos.join(', ')}`;
	}
	lineas.splice(1, 0, ...faltan);
	return [...lineas.filter((linea) => linea !== 'from sympy import '), ...suyo.lineas].join('\n');
}
/** Lo que se cuenta de lo que dio. Sin respuesta, no se ha podido. */
export function leerPrueba({ dice, leer }: Prueba, texto: string | null) {
	if (texto === null || texto === 'None')
		return { bien: null, texto: 'Por este camino Python no ha podido saberlo.' };
	if (leer) return { bien: true, texto: leer(texto) };
	return texto === 'True'
		? { bien: true, texto: dice }
		: {
				bien: false,
				texto: 'Por este camino sale otra cosa. Mira las dos antes de fiarte del resultado.'
			};
}
