/**
 * Lo que sale al azar: cuánto de probable es cada cosa. Cada variable se escribe como una función de
 * Python: `P(k)`, si se pueden contar los valores, o `F(x)`, lo que hay hasta x, si no.
 */
import { aNumero, enPython } from './datos.ts';
import { Escritor, latex } from './escribir.ts';
import {
	conSusNombres,
	parte,
	textoDe,
	trozos,
	funcion,
	type Campo,
	type Datos,
	type Lectura,
	type Operacion,
	type Propio,
	type Respuesta
} from './operacion.ts';
import { valor, type Fraccion } from './numeros.ts';
import { Ilegible, leer, partir, type Nodo } from './papel.ts';

export interface Azar extends Propio {
	/** Cuál de las de la lista es: `Normal`, o `Tabla`. */
	clase: string;
	/** La letra que llevan sus nombres en Python, si hay otra: `_X`. */
	marca: string;
	/** Sus valores se pueden contar: 0, 1, 2… */
	contada: boolean;
	/** El primero que puede salir y, si se acaban, el último. */
	desde: number;
	hasta: number;
	/** Los valores de una tabla. Los demás van de uno en uno. */
	tabla?: number[];
	/** Por dónde anda lo que sale, y cuánto se suele apartar: lo que proponen los botones. */
	centro: number;
	aparta: number;
	/** El ancho de sus barras, si sus valores no van de uno en uno. */
	ancho?: number;
	/** Entre dónde se dibuja, si no se pueden contar. */
	tramo?: [desde: number, hasta: number];
	/** Es una normal: la lleva `statistics`. */
	normal?: boolean;
	/** Su media y su varianza, si hay una fórmula más corta que sumar todo. */
	media?: string;
	varianza?: string;
	/** Cómo se saca al azar con numpy. */
	sorteo: (veces: string) => string;
	/** El valor que deja por debajo una parte, si hay una fórmula. */
	percentil?: (parte: string) => string;
	/** Cómo se escribe un número en sus cuentas. */
	numero: (nodo: Nodo) => string;
}

/* ---------- Cómo se escribe cada una ---------- */

interface Leido {
	nodo: Nodo;
	fraccion: Fraccion;
	n: number;
	/** En Python, sin `sympy`, y en LaTeX. */
	python: string;
	latex: string;
	/** Tal como se escribió: 1/2 se sigue leyendo 1/2. */
	texto: string;
}
type Hecha = Omit<Azar, 'nombre' | 'clase' | 'marca' | 'latex' | 'numero'> & {
	numero?: Azar['numero'];
};
interface Clase {
	nombre: string;
	/** Lo que se elige en la lista de la pantalla. */
	elegir: string;
	ejemplo: string;
	otros?: string;
	/** Lo que va entre los paréntesis, y lo que lleva si no se pone. */
	lleva: string[];
	sin?: string[];
	hacer: (datos: Leido[], m: string, escribir: (nodo: Nodo) => string, nombre: string) => Hecha;
}
const exige = (bien: boolean, dice: string) => {
	if (!bien) throw new Ilegible(dice);
};
const esEntero = ({ fraccion }: Leido) => fraccion[1] === 1n;
/** Más valores no caben en un dibujo ni se suman al momento. */
const TOPE = 1000;
const cuantos = (dato: Leido, que: string, minimo = 1) =>
	exige(
		esEntero(dato) && dato.n >= minimo && dato.n <= TOPE,
		`${que} es un entero entre ${minimo} y ${TOPE}.`
	);
const probable = ({ n }: Leido, desde0 = true) =>
	exige(
		n <= 1 && (desde0 ? n >= 0 : n > 0),
		'Una probabilidad va de 0 a 1. Por ejemplo, 1/2, 0,3 o 30%.'
	);
/** `def P(k):`, con las dos líneas en blanco de siempre. */
const CASI = '  # puede salir más, pero casi nunca';

export const CLASES: Clase[] = [
	{
		nombre: 'Binomial',
		elegir: 'Binomial: cuántas veces sale algo',
		ejemplo: 'Binomial(10, 1/2)',
		otros: 'bin b',
		lleva: ['cuántos intentos', 'la probabilidad en cada uno'],
		hacer([n, p], m, escribir) {
			cuantos(n!, 'Cuántos intentos son');
			probable(p!);
			return {
				dice: `Cuántas veces sale algo en ${n!.python} ${n!.n === 1 ? 'intento' : 'intentos'}, con probabilidad ${p!.texto} en cada uno`,
				contada: true,
				centro: n!.n * p!.n,
				aparta: Math.sqrt(n!.n * p!.n * (1 - p!.n)),
				desde: 0,
				hasta: n!.n,
				trae: ['from math import comb'],
				lineas: [
					`n${m}, p${m} = ${n!.python}, ${escribir(p!.nodo)}`,
					`valores${m} = range(0, n${m} + 1)`,
					funcion(`P${m}(k)`, `comb(n${m}, k) * p${m}**k * (1 - p${m})**(n${m} - k)`)
				],
				media: `n${m}*p${m}`,
				varianza: `n${m}*p${m}*(1 - p${m})`,
				sorteo: (veces) => `azar.binomial(${n!.python}, ${p!.python}, ${veces})`
			};
		}
	},
	{
		nombre: 'Dado',
		elegir: 'Dado: todos salen igual',
		ejemplo: 'Dado(6)',
		lleva: ['cuántas caras'],
		sin: ['6'],
		hacer([caras], m) {
			cuantos(caras!, 'Cuántas caras tiene', 2);
			return {
				dice: `Un dado de ${caras!.python} caras: todas salen igual`,
				contada: true,
				centro: (caras!.n + 1) / 2,
				aparta: Math.sqrt((caras!.n ** 2 - 1) / 12),
				desde: 1,
				hasta: caras!.n,
				de: ['Rational'],
				lineas: [
					`caras${m} = ${caras!.python}`,
					`valores${m} = range(1, caras${m} + 1)`,
					funcion(`P${m}(k)`, `Rational(1, caras${m})`)
				],
				sorteo: (veces) => `azar.integers(1, ${caras!.n + 1}, ${veces})`
			};
		}
	},
	{
		nombre: 'Poisson',
		elegir: 'Poisson: cuántas veces pasa algo',
		ejemplo: 'Poisson(3)',
		otros: 'po pois',
		lleva: ['cuántas veces pasa de media'],
		hacer([media], m, escribir) {
			exige(
				media!.n > 0 && media!.n <= 200,
				'La media de una Poisson es mayor que 0, y aquí llega hasta 200.'
			);
			return {
				dice: `Cuántas veces pasa algo que de media pasa ${media!.texto}`,
				contada: true,
				centro: media!.n,
				aparta: Math.sqrt(media!.n),
				desde: 0,
				hasta: Infinity,
				de: ['exp', 'factorial'],
				lineas: [
					`lam${m} = ${escribir(media!.nodo)}  # las veces que pasa de media`,
					`valores${m} = range(0, ${Math.ceil(media!.n + 4 * Math.sqrt(media!.n) + 3)})${CASI}`,
					funcion(`P${m}(k)`, `lam${m}**k * exp(-lam${m}) / factorial(k)`)
				],
				media: `lam${m}`,
				varianza: `lam${m}`,
				sorteo: (veces) => `azar.poisson(${media!.python}, ${veces})`
			};
		}
	},
	{
		nombre: 'Geométrica',
		elegir: 'Geométrica: cuántos intentos hasta que sale',
		ejemplo: 'Geométrica(1/6)',
		otros: 'geo geom',
		lleva: ['la probabilidad en cada intento'],
		hacer([p], m, escribir) {
			probable(p!, false);
			exige(p!.n >= 0.005, 'Con una probabilidad tan pequeña hay demasiados valores.');
			const ultimo = p!.n === 1 ? 1 : Math.ceil(Math.log(0.002) / Math.log(1 - p!.n));
			return {
				dice: `Cuántos intentos hacen falta hasta que sale, contando el bueno, con probabilidad ${p!.texto} en cada uno`,
				contada: true,
				centro: 1 / p!.n,
				aparta: Math.sqrt(1 - p!.n) / p!.n,
				desde: 1,
				hasta: Infinity,
				lineas: [
					`p${m} = ${escribir(p!.nodo)}`,
					`valores${m} = range(1, ${ultimo + 1})${CASI}`,
					funcion(`P${m}(k)`, `(1 - p${m})**(k - 1) * p${m}`)
				],
				media: `1/p${m}`,
				varianza: `(1 - p${m})/p${m}**2`,
				sorteo: (veces) => `azar.geometric(${p!.python}, ${veces})`
			};
		}
	},
	{
		nombre: 'Hipergeométrica',
		elegir: 'Hipergeométrica: sacar sin devolver',
		ejemplo: 'Hipergeométrica(50, 5, 10)',
		otros: 'hiper',
		lleva: ['cuántos hay', 'cuántos son buenos', 'cuántos se sacan'],
		hacer([total, buenos, sacas], m) {
			cuantos(total!, 'Cuántos hay');
			cuantos(buenos!, 'Cuántos son buenos', 0);
			cuantos(sacas!, 'Cuántos se sacan', 0);
			exige(
				buenos!.n <= total!.n && sacas!.n <= total!.n,
				'No puede haber más buenos, ni sacar más, de los que hay.'
			);
			const desde = Math.max(0, sacas!.n - (total!.n - buenos!.n));
			const hasta = Math.min(buenos!.n, sacas!.n);
			return {
				dice: `Cuántos salen de los ${buenos!.n} buenos, al sacar ${sacas!.n} de ${total!.n} sin devolverlos`,
				contada: true,
				centro: (sacas!.n * buenos!.n) / total!.n,
				aparta: (hasta - desde) / 4,
				desde,
				hasta,
				trae: ['from math import comb'],
				de: ['Rational'],
				lineas: [
					`total${m}, buenos${m}, sacas${m} = ${total!.n}, ${buenos!.n}, ${sacas!.n}`,
					`valores${m} = range(${desde}, ${hasta + 1})`,
					`\n\ndef P${m}(k):\n` +
						`    formas = comb(buenos${m}, k) * comb(total${m} - buenos${m}, sacas${m} - k)\n` +
						`    return Rational(formas, comb(total${m}, sacas${m}))\n\n`
				],
				sorteo: (veces) =>
					`azar.hypergeometric(${buenos!.n}, ${total!.n - buenos!.n}, ${sacas!.n}, ${veces})`
			};
		}
	},
	{
		nombre: 'Normal',
		elegir: 'Normal: la campana',
		ejemplo: 'Normal(170, 8)',
		otros: 'n gauss gaussiana',
		lleva: ['la media', 'la desviación'],
		sin: ['0', '1'],
		hacer([media, desviacion], m, _, nombre) {
			exige(desviacion!.n > 0, 'La desviación tiene que ser mayor que 0.');
			return {
				dice: `La campana, con media ${media!.texto} y desviación ${desviacion!.texto}`,
				contada: false,
				normal: true,
				centro: media!.n,
				aparta: desviacion!.n,
				desde: -Infinity,
				hasta: Infinity,
				tramo: [media!.n - 4 * desviacion!.n, media!.n + 4 * desviacion!.n],
				trae: ['from statistics import NormalDist'],
				lineas: [`${nombre} = NormalDist(${media!.python}, ${desviacion!.python})`],
				media: `${nombre}.mean`,
				varianza: `${nombre}.variance`,
				sorteo: (veces) => `azar.normal(${media!.python}, ${desviacion!.python}, ${veces})`,
				percentil: (parte) => `${nombre}.inv_cdf(${parte})`,
				numero: enNumero
			};
		}
	},
	{
		nombre: 'Uniforme',
		elegir: 'Uniforme: cualquiera de un tramo',
		ejemplo: 'Uniforme(0, 1)',
		otros: 'u unif',
		lleva: ['dónde empieza', 'dónde acaba'],
		sin: ['0', '1'],
		hacer([a, b], m, escribir) {
			exige(a!.n < b!.n, 'El primero tiene que ser menor que el segundo.');
			return {
				dice: `Cualquier número entre ${a!.texto} y ${b!.texto}, todos por igual`,
				contada: false,
				centro: (a!.n + b!.n) / 2,
				aparta: (b!.n - a!.n) / 4,
				desde: a!.n,
				hasta: b!.n,
				tramo: [a!.n - (b!.n - a!.n) / 5, b!.n + (b!.n - a!.n) / 5],
				de: ['Rational'],
				lineas: [
					`a${m}, b${m} = ${escribir(a!.nodo)}, ${escribir(b!.nodo)}`,
					funcion(`f${m}(x)`, `1/(b${m} - a${m}) if a${m} <= x <= b${m} else 0`),
					funcion(`F${m}(x)`, `Rational(min(max(x, a${m}), b${m}) - a${m}, b${m} - a${m})`)
				],
				media: `Rational(a${m} + b${m}, 2)`,
				varianza: `Rational((b${m} - a${m})**2, 12)`,
				sorteo: (veces) => `azar.uniform(${a!.python}, ${b!.python}, ${veces})`,
				percentil: (parte) => `a${m} + ${parte}*(b${m} - a${m})`
			};
		}
	},
	{
		nombre: 'Exponencial',
		elegir: 'Exponencial: cuánto hay que esperar',
		ejemplo: 'Exponencial(2)',
		otros: 'expo',
		lleva: ['cuántas veces pasa por unidad de tiempo'],
		hacer([ritmo], m, escribir) {
			exige(ritmo!.n > 0, 'Cuántas veces pasa tiene que ser mayor que 0.');
			const suyo = escribir(ritmo!.nodo);
			return {
				dice: `Cuánto hay que esperar, si pasa ${ritmo!.texto} ${ritmo!.n === 1 ? 'vez' : 'veces'} por unidad de tiempo`,
				contada: false,
				centro: 1 / ritmo!.n,
				aparta: 1 / ritmo!.n / 2,
				desde: 0,
				hasta: Infinity,
				tramo: [0, 5 / ritmo!.n],
				de: ['exp', 'log', 'S'],
				lineas: [
					`ritmo${m} = S(${suyo})`,
					funcion(`f${m}(x)`, `ritmo${m} * exp(-ritmo${m}*x) if x >= 0 else 0`),
					funcion(`F${m}(x)`, `1 - exp(-ritmo${m}*x) if x > 0 else S(0)`)
				],
				media: `1/ritmo${m}`,
				varianza: `1/ritmo${m}**2`,
				sorteo: (veces) =>
					`azar.exponential(${ritmo!.python === '1' ? 1 : `1/${entre(ritmo!.python)}`}, ${veces})`,
				percentil: (parte) => `-log(1 - ${parte})/ritmo${m}`
			};
		}
	}
];
export const TABLA = {
	nombre: 'Tabla',
	elegir: 'Una tabla: cada valor y su probabilidad',
	ejemplo: '1: 0,2; 2: 0,5; 3: 0,3'
};
const entre = (texto: string) => (/\//.test(texto) ? `(${texto})` : texto);
const enNumero = (nodo: Nodo) => enPython(valor(nodo)!);

/* ---------- Leerla ---------- */

const sinTildes = (texto: string) =>
	texto
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');
const claseDe = (nombre: string) =>
	CLASES.find((una) =>
		[sinTildes(una.nombre), ...(una.otros?.split(' ') ?? [])].includes(sinTildes(nombre))
	);
/** «X ~ », «X sigue una»: el nombre se sabe por dónde está. */
const DELANTE = /^\s*\p{L}\s*(?:~|∼|=|sigue(?:\s+una)?|es(?:\s+una)?)\s*/u;
const CON_NOMBRE = /^(\p{L}+)\s*(?:\((.*)\))?$/u;
const esTabla = (texto: string) => /^[^:()]+:[^:]+/.test(texto);

/** Si está escrita como algo que sale al azar, aunque le falte algo. */
export function pareceAzar(texto: string) {
	const limpio = texto.trim().replace(DELANTE, '');
	const [, nombre, dentro] = CON_NOMBRE.exec(limpio) ?? [];
	if (nombre && /^(dado|moneda|bernoulli)$/i.test(nombre)) return true;
	const clase = nombre && claseDe(nombre);
	if (!clase) return esTabla(limpio) && /:.+[;,\n].*:/s.test(limpio) && /\d/.test(limpio);
	// binomial(10, 3) es contar de cuántas formas se eligen 3 de 10.
	if (/^binomial$/i.test(nombre) && /^\s*\d+\s*[,;]\s*\d+\s*$/.test(dentro ?? '')) return false;
	if (sinTildes(nombre) === sinTildes(clase.nombre)) return true;
	// «n(3)» y «b(2)» son productos. Con todos sus números, N(0, 1) es una normal.
	return (
		(nombre.length > 1 || nombre === nombre.toUpperCase()) &&
		!!dentro &&
		dentroDe(dentro, clase.lleva.length).length === clase.lleva.length
	);
}
/** El número siguiente, o el de antes, de los que pueden salir: «X < 2» es «X ≤ 1». */
export function alLado({ tabla }: Azar, n: number, hacia: 1 | -1) {
	if (!tabla) return hacia < 0 ? Math.ceil(n) - 1 : Math.floor(n) + 1;
	const suyos = tabla.filter((uno) => (hacia < 0 ? uno < n : uno > n));
	return (hacia < 0 ? suyos.at(-1) : suyos[0]) ?? n + hacia;
}
function unNumero(texto: string): Leido {
	const nodo = leer(texto);
	const fraccion = valor(nodo);
	if (!fraccion) throw new Ilegible(`Ahí van números, y «${texto.trim()}» no lo es.`);
	return {
		nodo,
		fraccion,
		n: aNumero(fraccion),
		python: enPython(fraccion),
		latex: latex(nodo),
		texto: texto.trim()
	};
}
/** Lo que hay entre los paréntesis. En `Normal(0,1)` son dos números; en `Poisson(2,5)`, uno. */
function dentroDe(texto: string, cuantosLleva: number) {
	const formas = [/;/, /;|,\s/, /;|,/].map((separa) =>
		partir(texto, separa).trozos.filter((uno) => uno.trim())
	);
	return formas.find((forma) => forma.length === cuantosLleva) ?? formas[1]!;
}
export function leerAzar(nombre: string, texto: string, varias = false): Azar {
	let limpio = texto
		.trim()
		.replace(DELANTE, '')
		.replace(/^\{(.*)\}$/s, '$1');
	if (!limpio) throw new Ilegible('Falta decir cómo sale. Por ejemplo: Normal(0, 1).');
	const marca = varias ? `_${nombre}` : '';
	if (esTabla(limpio)) return deTabla(nombre, limpio, marca);
	// Una moneda es una binomial de un solo intento.
	limpio = limpio
		.replace(/^moneda$/i, 'Binomial(1; 1/2)')
		.replace(/^(?:bernoulli|moneda)\s*\((.*)\)$/i, 'Binomial(1; $1)');
	const [, suyo = '', dentro = ''] = CON_NOMBRE.exec(limpio) ?? [];
	const clase = claseDe(suyo);
	if (!clase)
		throw new Ilegible(
			'No sé cómo sale eso. Elige en la lista, o escribe una tabla: 1: 0,2; 2: 0,8.'
		);
	const escritos = dentro.trim() ? dentroDe(dentro, clase.lleva.length) : (clase.sin ?? []);
	if (escritos.length !== clase.lleva.length)
		throw new Ilegible(
			`Entre los paréntesis va ${clase.lleva.join(' y ')}. Por ejemplo: ${clase.ejemplo}.`
		);
	const escritor = new Escritor();
	const numeros = escritos.map(unNumero);
	const hecha = clase.hacer(numeros, marca, (nodo) => escritor.escribir(nodo), nombre);
	return {
		numero: (nodo) => new Escritor().escribir(nodo),
		...hecha,
		nombre,
		clase: clase.nombre,
		marca,
		latex: `${nombre} \\sim \\text{${clase.nombre}}(${numeros.map((uno) => uno.latex).join(',\\; ')})`,
		de: [...(hecha.de ?? []), ...escritor.usa]
	};
}
function deTabla(nombre: string, texto: string, marca: string): Azar {
	const filas = partir(texto, /;|\n|,\s+|,(?=[^,:;]*:)/).trozos.filter((fila) => fila.trim());
	const pares = filas.map((fila) => {
		const [k, p, ...mas] = fila.split(':');
		if (!k?.trim() || !p?.trim() || mas.length)
			throw new Ilegible('Cada valor va con su probabilidad: 1: 0,2; 2: 0,5; 3: 0,3.');
		return [unNumero(k), unNumero(p)] as const;
	});
	exige(pares.length <= 50, 'En una tabla caben 50 valores.');
	for (const [, p] of pares) probable(p);
	const valores = pares.map(([k]) => k.n);
	const repetido = pares.find(([k], i) => valores.indexOf(k.n) !== i);
	exige(!repetido, `El ${repetido?.[0].python} está dos veces.`);
	const [arriba, abajo] = pares.reduce<Fraccion>(
		(
			[a, b],
			[
				,
				{
					fraccion: [c, d]
				}
			]
		) => [a * d + c * b, b * d],
		[0n, 1n]
	);
	exige(
		arriba === abajo,
		`Las probabilidades tienen que sumar 1, y suman ${Number(aNumero([arriba, abajo]).toPrecision(6))}.`
	);
	pares.sort(([a], [b]) => a.n - b.n);
	const juntos = Math.min(...pares.slice(1).map(([k], i) => k.n - pares[i]![0].n));
	const escritor = new Escritor();
	const casillas = pares.map(([k, p]) => `${k.python}: ${escritor.escribir(p.nodo)}`);
	const entera = `tabla${marca} = {${casillas.join(', ')}}`;
	return {
		nombre,
		clase: TABLA.nombre,
		marca,
		numero: enNumero,
		latex: `\\begin{array}{c|${'c'.repeat(Math.min(pares.length, 8))}} ${nombre} & ${enFila(pares.map(([k]) => k.latex))} \\\\ \\hline P & ${enFila(pares.map(([, p]) => p.latex))} \\end{array}`,
		dice: `${pares.length} valores, cada uno con su probabilidad`,
		contada: true,
		...(juntos !== 1 && Number.isFinite(juntos)
			? { ancho: Number((0.8 * juntos).toPrecision(3)) }
			: {}),
		centro: pares.reduce((suma, [k, p]) => suma + k.n * p.n, 0),
		aparta: (Math.max(...valores) - Math.min(...valores)) / 4,
		desde: Math.min(...valores),
		hasta: Math.max(...valores),
		tabla: valores.toSorted((a, b) => a - b),
		de: [...escritor.usa],
		lineas: [
			entera.length < 90 ? entera : `tabla${marca} = {\n    ${casillas.join(',\n    ')},\n}`,
			`valores${marca} = list(tabla${marca})`,
			funcion(`P${marca}(k)`, `tabla${marca}[k]`)
		],
		sorteo: (veces) =>
			`azar.choice([${pares.map(([k]) => k.python).join(', ')}], ${veces}, p=[${pares.map(([, p]) => p.python).join(', ')}])`
	};
}
const enFila = (celdas: string[]) =>
	(celdas.length > 8 ? [...celdas.slice(0, 6), '\\cdots', celdas.at(-1)!] : celdas).join(' & ');

/* ---------- Ayudas ---------- */

const X = ({ azares }: Datos) => azares[0]!;
const dos = ({ azares }: Datos) => [azares[0]!, azares[1]!] as const;
const deX = (d: Datos, i = 0) => d.azares[i]!.nombre;
const seAcaba = ({ contada, hasta }: Azar) => contada && Number.isFinite(hasta);
const DIBUJA = 'import matplotlib.pyplot as plt';
const NUMPY = 'import numpy as np';
const SORTEA = 'azar = np.random.default_rng()';

/** Un número de un resultado, también `1.2 \cdot 10^{-9}`. */
const cuanto = ({ texto = '', decimal = '' }: { texto?: string; decimal?: string }) =>
	Number.isFinite(Number(texto))
		? Number(texto)
		: Number(decimal.replace(/ *\\(?:cdot|times) *10\^\{(-?\d+)\}/, 'e$1'));
const conPuntos = (n: number) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u202f');
/** «Unas 17 de cada 100 veces». */
export function enVeces(p: number) {
	if (p <= 0) return 'Nunca.';
	if (p >= 1) return 'Siempre.';
	const deCada = (raro: number) => {
		const cada = Number((1 / raro).toPrecision(2));
		return cada > 1e12 ? '' : `una de cada ${conPuntos(cada)} veces`;
	};
	if (p < 0.01) return deCada(p) ? `Más o menos, ${deCada(p)}.` : 'Casi nunca.';
	if (p > 0.99) return deCada(1 - p) ? `Casi siempre: falla ${deCada(1 - p)}.` : 'Casi siempre.';
	const veces = Math.round(p * 100);
	return `${veces === 1 ? 'Una' : `Unas ${veces}`} de cada 100 veces.`;
}
/** `seguro`: si es justo 0 o justo 1, y no un número que se les acerca y al redondear lo parece. */
const probabilidad = (lectura: Lectura, seguro: '0' | '1' | null): Respuesta => {
	const p = cuanto(lectura.varios ? {} : lectura);
	const casi = (p <= 0 && seguro !== '0') || (p >= 1 && seguro !== '1');
	if (!casi) return { partes: [parte(lectura)], frase: enVeces(p), notas: [] };
	return {
		partes: [parte(lectura)],
		frase: p <= 0 ? 'Casi nunca.' : 'Casi siempre.',
		notas: [p <= 0 ? 'Está redondeado: es un poco más que 0.' : 'Está redondeado: no llega a 1.']
	};
};

/** Los puntos en los que se dibuja la curva de una que no se puede contar. */
const puntos = ({ marca, tramo }: Azar, conEstos: number[] = []) => {
	const [a, b] = tramo!;
	// Lo que se pide se ve, si no está tan lejos que aplaste la curva.
	const cerca = conEstos.filter((uno) => uno > 2 * a - b && uno < 2 * b - a);
	const lados = [Math.min(a, ...cerca), Math.max(b, ...cerca)];
	return `puntos${marca} = np.linspace(${lados.map((lado) => Number(lado.toPrecision(6))).join(', ')}, 201)`;
};
/** Cómo se llama a su curva, y a lo que hay hasta cada x. La normal de `statistics` ya las trae. */
const curva = ({ marca, normal, nombre }: Azar) => (normal ? `${nombre}.pdf` : `f${marca}`);
const hasta = ({ marca, normal, nombre }: Azar) => (normal ? `${nombre}.cdf` : `F${marca}`);
const ancho = ({ ancho: suyo }: Azar) => (suyo ? `, width=${suyo}` : '');
/** Lo que se pide, pintado. Lo demás, más claro. */
function pintar(suya: Azar, condicion: (letra: string) => string, conEstos: number[]): string[] {
	const { marca, contada } = suya;
	return contada
		? [
				`pintados = [k for k in valores${marca} if ${condicion('k')}]`,
				`plt.bar(valores${marca}, [float(P${marca}(k)) for k in valores${marca}], color="C0", alpha=0.3${ancho(suya)})`,
				`plt.bar(pintados, [float(P${marca}(k)) for k in pintados], color="C0"${ancho(suya)})`
			]
		: [
				puntos(suya, conEstos),
				`plt.plot(puntos${marca}, [${curva(suya)}(x) for x in puntos${marca}])`,
				`pintados = [x for x in puntos${marca} if ${condicion('x')}]`,
				`plt.fill_between(pintados, [float(${curva(suya)}(x)) for x in pintados], alpha=0.5)`
			];
}
const traePintar = ({ contada }: Azar) => [DIBUJA, ...(contada ? [] : [NUMPY])];

/* ---------- Cuánto de probable es ---------- */

const numeroDe = (d: Datos, id: string) => aNumero(valor(d.campos[id]!)!);
const noNumero = (d: Datos, ...ids: string[]) =>
	ids.every((id) => valor(d.campos[id]!)) ? '' : 'Ahí va un número.';
const muyLejos = (d: Datos, ...ids: string[]) =>
	X(d).contada && !seAcaba(X(d)) && ids.some((id) => numeroDe(d, id) > TOPE)
		? `Aquí caben números hasta ${TOPE}.`
		: '';
/** Un valor corriente, `veces` desviaciones más allá del centro. */
const porAhi = (veces: number) => (d: Datos) => {
	const { centro, aparta, contada, desde, hasta, tabla } = X(d);
	const suyo = Math.min(hasta, Math.max(desde, centro + veces * aparta));
	if (tabla) return String(tabla.toSorted((a, b) => Math.abs(a - suyo) - Math.abs(b - suyo))[0]);
	// Con una desviación de 8, 178 y no 180. Con una de 0.1, 0.35.
	const cifras = Math.max(0, 1 - Math.floor(Math.log10(aparta || 1)));
	return String(Number(contada ? Math.round(suyo) : suyo.toFixed(cifras)));
};
interface Pregunta {
	id: string;
	texto: string;
	busca: [string, string];
	campos: Campo[];
	/** Cómo se escribe, en papel y en Python. */
	signo: (nombre: string, ...campos: string[]) => string;
	condicion: (letra: string, ...campos: string[]) => string;
	/** Si no se acaban o no se pueden contar. */
	suma: (suya: Azar, ...campos: number[]) => string;
	/** Con `F`, lo que hay hasta cada número. */
	resta: (F: string, ...campos: string[]) => string;
	/** Entre qué números se pide. */
	tramo: (...campos: number[]) => [desde: number, hasta: number];
	no?: (d: Datos) => string;
}
const rango = ({ marca, desde }: Azar, a: number, b: number) =>
	`sum(P${marca}(k) for k in range(${Math.max(desde, Math.ceil(a))}, ${Math.max(desde, Math.floor(b) + 1)}))`;
function preguntar({
	id,
	texto,
	busca,
	campos,
	signo,
	condicion,
	suma,
	resta,
	tramo,
	no
}: Pregunta): Operacion {
	/** Si no cae nada en el tramo, o cae todo. */
	const seguro = (d: Datos) => {
		const { desde, hasta, tabla, contada } = X(d);
		const [a, b] = tramo(...ids.map((campo) => numeroDe(d, campo)));
		if (a <= desde && b >= hasta) return '1';
		const dentro = tabla
			? tabla.some((uno) => uno >= a && uno <= b)
			: contada
				? Math.max(Math.ceil(a), desde) <= Math.min(Math.floor(b), hasta)
				: Math.max(a, desde) < Math.min(b, hasta);
		return dentro ? null : '0';
	};
	const ids = campos.map((campo) => campo.id);
	const enTexto = (d: Datos) => ids.map((campo) => enNumero(d.campos[campo]!));
	return {
		id,
		texto,
		busca,
		campos,
		titulo: (d) =>
			`P(${signo(deX(d), ...enTexto(d))
				.replaceAll('\\le', '≤')
				.replaceAll('\\ge', '≥')})`,
		no: (d) => noNumero(d, ...ids) || muyLejos(d, ...ids) || (no?.(d) ?? ''),
		codigo(d) {
			const suya = X(d);
			const escritos = ids.map((campo) => suya.numero(d.campos[campo]!));
			const usa = escritos.some((uno) => uno.includes('Rational')) ? ['Rational'] : [];
			const [a, b] = tramo(...ids.map((campo) => numeroDe(d, campo)));
			// Muy a la derecha, `1 - X.cdf(…)` es 1 menos casi 1, y se pierden las cifras.
			const lejos = suya.normal && a > suya.centro + 5 * suya.aparta;
			if (lejos) {
				const { nombre: x } = suya;
				const alOtroLado = (k: string) => `${x}.cdf(2*${x}.mean - ${k})`;
				return {
					trae: traePintar(suya),
					lineas: [
						...pintar(
							suya,
							(letra) => condicion(letra, ...escritos),
							ids.map((campo) => numeroDe(d, campo))
						),
						'# La campana es simétrica: se mira al otro lado, donde no se pierden cifras.',
						Number.isFinite(b)
							? `${alOtroLado(escritos[0]!)} - ${alOtroLado(escritos[1]!)}`
							: alOtroLado(escritos[0]!)
					]
				};
			}
			const cuenta = !suya.contada
				? resta(hasta(suya), ...escritos)
				: seAcaba(suya)
					? `sum(P${suya.marca}(k) for k in pintados)`
					: suma(suya, ...ids.map((campo) => numeroDe(d, campo)));
			return {
				trae: traePintar(suya),
				de: usa,
				lineas: [
					...pintar(
						suya,
						(letra) => condicion(letra, ...escritos),
						ids.map((campo) => numeroDe(d, campo))
					),
					cuenta
				]
			};
		},
		enunciado: (d) => `P(${signo(deX(d), ...ids.map((campo) => latex(d.campos[campo]!)))})`,
		leer: (lectura, d) => probabilidad(lectura, seguro(d))
	};
}
const JUSTO = preguntar({
	id: 'justo',
	texto: 'Justo',
	busca: ['Probabilidad de que salga justo un número', 'igual, exactamente'],
	campos: [{ id: 'k', antes: '', de: '3', segun: porAhi(1) }],
	signo: (x, k) => `${x} = ${k}`,
	condicion: (letra, k) => `${letra} == ${k}`,
	suma: (suya, k) => (Number.isInteger(k) && k >= suya.desde ? `P${suya.marca}(${k})` : '0'),
	resta: () => '0',
	tramo: (k) => [k!, k!],
	no: (d) =>
		X(d).contada
			? ''
			: 'Entre tantos números seguidos, justo uno no sale nunca: su probabilidad es 0. Pide un tramo.'
});
const COMO_MUCHO = preguntar({
	id: 'como_mucho',
	texto: 'Como mucho',
	busca: ['Probabilidad de que salga como mucho un número', 'menor o igual, acumulada, hasta'],
	campos: [{ id: 'k', antes: '', de: '3', segun: porAhi(1) }],
	signo: (x, k) => `${x} \\le ${k}`,
	condicion: (letra, k) => `${letra} <= ${k}`,
	suma: (suya, k) => rango(suya, suya.desde, k),
	resta: (F, k) => `${F}(${k})`,
	tramo: (k) => [-Infinity, k!]
});
const AL_MENOS = preguntar({
	id: 'al_menos',
	texto: 'Al menos',
	busca: ['Probabilidad de que salga al menos un número', 'mayor o igual, más de'],
	campos: [{ id: 'k', antes: '', de: '3', segun: porAhi(1) }],
	signo: (x, k) => `${x} \\ge ${k}`,
	condicion: (letra, k) => `${letra} >= ${k}`,
	// No se acaban: se suma lo que no cuenta, y se quita de 1.
	suma: (suya, k) => `1 - ${rango(suya, suya.desde, Math.ceil(k) - 1)}`,
	resta: (F, k) => `1 - ${F}(${k})`,
	tramo: (k) => [k!, Infinity]
});
const ENTRE = preguntar({
	id: 'entre',
	texto: 'Entre',
	busca: ['Probabilidad de que salga entre dos números', 'tramo, intervalo'],
	campos: [
		{ id: 'a', antes: '', de: '2', segun: porAhi(-1) },
		{ id: 'b', antes: 'y', de: '4', segun: porAhi(1) }
	],
	signo: (x, a, b) => `${a} \\le ${x} \\le ${b}`,
	condicion: (letra, a, b) => `${a} <= ${letra} <= ${b}`,
	suma: (suya, a, b) => rango(suya, a!, b!),
	resta: (F, a, b) => `${F}(${b}) - ${F}(${a})`,
	tramo: (a, b) => [a!, b!],
	no: (d) => (numeroDe(d, 'a') > numeroDe(d, 'b') ? 'El primero tiene que ser el menor.' : '')
});

/* ---------- Con una ---------- */

const MEDIA: Operacion = {
	id: 'media',
	texto: 'Media',
	busca: ['Media de una variable al azar', 'esperanza, valor esperado'],
	mas: true,
	titulo: (d) => `Media de ${deX(d)}`,
	codigo(d) {
		const { marca: m, media } = X(d);
		return { lineas: [media ?? `sum(k * P${m}(k) for k in valores${m})`] };
	},
	enunciado: (d) => `E(${deX(d)})`,
	leer: (lectura) => ({
		partes: [parte(lectura)],
		notas: ['Lo que sale de media, si se repite muchas veces.']
	})
};
const VARIANZA: Operacion = {
	id: 'varianza',
	texto: 'Varianza y desviación',
	busca: ['Varianza de una variable al azar', 'desviación típica'],
	mas: true,
	titulo: (d) => `Varianza y desviación de ${deX(d)}`,
	codigo(d) {
		const { marca: m, normal, varianza, nombre, media } = X(d);
		if (normal) return { lineas: [`${nombre}.variance, ${nombre}.stdev`] };
		if (varianza) return { de: ['sqrt'], lineas: [`${varianza}, sqrt(${varianza})`] };
		return {
			de: ['sqrt'],
			lineas: [
				`media${m} = ${media ?? `sum(k * P${m}(k) for k in valores${m})`}`,
				`varianza${m} = sum((k - media${m})**2 * P${m}(k) for k in valores${m})`,
				`varianza${m}, sqrt(varianza${m})`
			]
		};
	},
	enunciado: (d) => `\\text{Var}(${deX(d)})`,
	leer(lectura) {
		const [varianza, desviacion] = trozos(lectura) as [Lectura, Lectura];
		return {
			partes: [parte(varianza, '\\sigma^2'), parte(desviacion, '\\sigma')],
			notas: ['σ es lo que se suele apartar de la media.']
		};
	}
};
/** La curva o las barras, sin nada señalado. */
const dibujarla = (suya: Azar, conLabel = ''): string[] => {
	const { marca: m, contada } = suya;
	const mas = conLabel && `, ${conLabel}`;
	return contada
		? [`plt.bar(valores${m}, [float(P${m}(k)) for k in valores${m}]${ancho(suya)}${mas})`]
		: [puntos(suya), `plt.plot(puntos${m}, [float(${curva(suya)}(x)) for x in puntos${m}]${mas})`];
};
const TODO: Operacion = {
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Ver cómo sale una variable al azar', 'distribución, dibujar, ver todo'],
	titulo: (d) => `Todo sobre ${deX(d)}`,
	junta: () => [
		{ nombre: 'media', operacion: MEDIA },
		{ nombre: 'varianza, desviacion', operacion: VARIANZA }
	],
	remate: (dieron, d) => ({
		trae: traePintar(X(d)),
		lineas: [
			...dibujarla(X(d)),
			'plt.axvline(float(media), color="C1", label="media")',
			'plt.legend()',
			conSusNombres(dieron)
		]
	}),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => X(d).latex
};
/** El número del que se parte, en tanto por ciento. */
const enTanto = (d: Datos) => enNumero(d.campos.p!);

export const CON_UNA: Operacion[] = [
	TODO,
	JUSTO,
	COMO_MUCHO,
	AL_MENOS,
	ENTRE,
	{
		id: 'percentil',
		texto: 'Percentil',
		busca: ['Percentil de una variable al azar', 'cuantil, valor crítico, por debajo'],
		campos: [{ id: 'p', antes: '', de: '95' }],
		titulo: (d) => `Percentil ${enTanto(d)} de ${deX(d)}`,
		no: (d) =>
			noNumero(d, 'p') ||
			(numeroDe(d, 'p') > 0 && numeroDe(d, 'p') < 100 ? '' : 'Va entre 0 y 100, sin llegar.'),
		codigo(d) {
			const suya = X(d);
			const { marca: m, percentil, normal } = suya;
			const [a, b] = valor(d.campos.p!)!;
			if (percentil)
				return normal
					? { lineas: [percentil(enPython([a, b * 100n]))] }
					: { de: ['Rational'], lineas: [percentil(`Rational(${enTanto(d)}, 100)`)] };
			const sin = seAcaba(suya);
			return {
				...(sin ? {} : { trae: ['from itertools import count'] }),
				de: ['Rational'],
				lineas: [
					'hasta = 0',
					`for k in ${sin ? `valores${m}` : `count(${suya.desde})`}:`,
					`    hasta += P${m}(k)`,
					`    if hasta >= Rational(${/\./.test(enTanto(d)) ? `"${enTanto(d)}"` : enTanto(d)}, 100):`,
					'        break',
					'k'
				]
			};
		},
		enunciado: (d) =>
			`P(${deX(d)} \\le \\;?\\,) ${X(d).contada ? '\\ge' : '='} ${latex(d.campos.p!)}\\,\\%`,
		leer: (lectura, d) => ({
			partes: [parte(lectura, deX(d))],
			notas: [
				X(d).contada
					? `Es el primero que llega: el ${enTanto(d)} % de las veces sale ese o uno menor.`
					: `El ${enTanto(d)} % de las veces sale menos.`
			]
		})
	},
	{
		id: 'simular',
		texto: 'Simular',
		busca: ['Simular una variable al azar', 'sortear, tirar, números al azar, Monte Carlo'],
		campos: [{ id: 'n', antes: '', de: '1000', entero: [1, 100000] }],
		titulo: (d) => `${deX(d)}, ${enNumero(d.campos.n!)} veces`,
		codigo(d) {
			const suya = X(d);
			const { marca: m, contada } = suya;
			const veces = enNumero(d.campos.n!);
			return {
				trae: [...(contada ? ['from collections import Counter'] : []), DIBUJA, NUMPY],
				lineas: [
					SORTEA,
					`veces = ${veces}`,
					`salen = ${suya.sorteo('veces')}`,
					...(contada
						? [
								'cuenta = Counter(salen.tolist())',
								`plt.bar(cuenta.keys(), [n / veces for n in cuenta.values()]${ancho(suya)}, label="lo que salió")`,
								`plt.plot(valores${m}, [float(P${m}(k)) for k in valores${m}], "o", color="C1", label="lo que se espera")`
							]
						: [
								'plt.hist(salen, bins=40, density=True, label="lo que salió")',
								...dibujarla(suya, 'color="C1", label="lo que se espera"')
							]),
					'plt.legend()',
					'salen[:10].tolist(), salen.mean(), salen.std()'
				]
			};
		},
		enunciado: (d) => X(d).latex,
		leer(lectura) {
			const [primeros, media, desviacion] = trozos(lectura) as [Lectura, Lectura, Lectura];
			return {
				partes: [parte(media, '\\text{Media}'), parte(desviacion, '\\text{Desviación}')],
				lista: trozos(primeros).map((uno) => String(Number(Number(textoDe(uno)).toPrecision(5)))),
				notas: ['Esos son los diez primeros que salieron. Cada vez que lo pidas saldrán otros.']
			};
		}
	},
	MEDIA,
	VARIANZA,
	{
		id: 'tabla',
		texto: 'Tabla',
		busca: ['Tabla de probabilidades', 'cada valor, todas'],
		mas: true,
		titulo: (d) => `Cada valor de ${deX(d)} y su probabilidad`,
		no: (d) =>
			!X(d).contada
				? 'Hay infinitos valores seguidos: no caben en una tabla.'
				: X(d).hasta - X(d).desde > 100 && seAcaba(X(d))
					? 'Hay más de 100 valores: no caben en una tabla.'
					: '',
		codigo: (d) => ({
			lineas: [`[(k, P(k)) for k in valores]`.replace(/P|valores/g, `$&${X(d).marca}`)]
		}),
		enunciado: (d) => X(d).latex,
		leer: (lectura, d) => ({
			partes: [],
			lista: enTabla(lectura),
			notas: seAcaba(X(d)) ? [] : ['Puede salir más, pero casi nunca.']
		})
	}
];
/** `[(2, 1/36), (3, 1/18)]`, como se lee: «2: 1/36». */
const enTabla = (lectura: Lectura) =>
	trozos(lectura).map((uno) => {
		const [k, p] = trozos(uno) as [Lectura, Lectura];
		const texto = textoDe(p);
		const corto = /^\d+(\/\d{1,6})?$/.test(texto)
			? texto
			: String(Number(cuanto(p as never).toPrecision(4)));
		return `${textoDe(k)}: ${corto}`;
	});

/* ---------- Con las dos ---------- */

const SUELTAS = 'Como si lo que sale en una no influyera en la otra.';
const SIMULADO = 'Sale de tirar 100 000 veces: cambia un poco cada vez.';
const losDos = (d: Datos) =>
	dos(d)
		.map(({ latex: suyo }) => suyo)
		.join(',\\quad ');
const normales = (d: Datos) => dos(d).every(({ normal }) => normal);
/** Se pueden recorrer todas las parejas. */
const exactas = (d: Datos) =>
	dos(d).every(seAcaba) &&
	dos(d).reduce(
		(total, { desde, hasta, tabla }) => total * (tabla?.length ?? hasta - desde + 1),
		1
	) <= 10_000;
const sortear = (d: Datos) => [
	SORTEA,
	...dos(d).map(({ nombre, sorteo }) => `salen_${nombre} = ${sorteo('100_000')}`)
];

export const CON_DOS: Operacion[] = [
	{
		id: 'dibujar',
		texto: 'Dibujarlas',
		busca: ['Dibujar dos variables al azar', 'comparar distribuciones'],
		titulo: () => 'Las dos, en el mismo dibujo',
		codigo: (d) => ({
			trae: [DIBUJA, ...(dos(d).every(({ contada }) => contada) ? [] : [NUMPY])],
			lineas: [
				// Las barras y las líneas no comparten los colores: hay que decirlos.
				...dos(d).flatMap((una, i) =>
					dibujarla(una, `color="C${i}", label="${una.nombre}"${una.contada ? ', alpha=0.6' : ''}`)
				),
				'plt.legend()',
				'plt.show()'
			]
		}),
		enunciado: losDos,
		leer: () => ({ partes: [], notas: [] })
	},
	{
		id: 'suma',
		texto: 'X + Y',
		busca: ['Sumar dos variables al azar', 'dos dados, convolución'],
		titulo: () => 'X + Y: cuánto suman',
		codigo(d) {
			if (normales(d))
				return {
					trae: [DIBUJA, NUMPY],
					lineas: [
						'suma = X + Y  # la suma de dos normales es otra normal',
						'puntos = np.linspace(suma.mean - 4*suma.stdev, suma.mean + 4*suma.stdev, 201)',
						'plt.plot(puntos, [suma.pdf(x) for x in puntos])',
						'suma.mean, suma.stdev'
					]
				};
			if (exactas(d))
				return {
					trae: ['from collections import defaultdict', DIBUJA],
					de: ['sqrt'],
					lineas: [
						'suma = defaultdict(int)  # cada suma, y cuánto de probable es',
						'for a in valores_X:',
						'    for b in valores_Y:',
						'        suma[a + b] += P_X(a) * P_Y(b)',
						'plt.bar(suma.keys(), [float(p) for p in suma.values()])',
						'media = sum(k * p for k, p in suma.items())',
						'varianza = sum((k - media)**2 * p for k, p in suma.items())',
						'media, sqrt(varianza), sorted(suma.items())'
					]
				};
			return {
				trae: [DIBUJA, NUMPY],
				lineas: [
					...sortear(d),
					'suma = salen_X + salen_Y',
					...(dos(d).every(({ contada, ancho }) => contada && !ancho)
						? [
								'cuales, veces = np.unique(suma, return_counts=True)',
								'plt.bar(cuales, veces/100_000)'
							]
						: ['plt.hist(suma, bins=60, density=True)']),
					'suma.mean(), suma.std()'
				],
				nota: SIMULADO
			};
		},
		enunciado: (d) => `${losDos(d)},\\quad X + Y`,
		leer(lectura, d) {
			const [media, desviacion, tabla] = trozos(lectura) as [Lectura, Lectura, Lectura?];
			const suya = tabla && trozos(tabla).length <= 24 ? enTabla(tabla) : undefined;
			return {
				partes: [parte(media, '\\text{Media}'), parte(desviacion, '\\text{Desviación}')],
				...(suya ? { lista: suya } : {}),
				notas: [...(normales(d) ? ['Es otra normal.'] : exactas(d) ? [] : [SIMULADO]), SUELTAS]
			};
		}
	},
	{
		id: 'mayor',
		texto: '¿Cuál sale mayor?',
		busca: ['Cuál de dos variables al azar sale mayor', 'comparar, ganar, X < Y'],
		titulo: () => '¿Cuál sale mayor, X o Y?',
		codigo(d) {
			if (normales(d))
				return {
					lineas: [
						'resta = X - Y  # X es mayor cuando la resta pasa de 0',
						'1 - resta.cdf(0), 0, resta.cdf(0)'
					]
				};
			if (exactas(d))
				return {
					lineas: [
						'parejas = [(a, b) for a in valores_X for b in valores_Y]',
						'mayor = sum(P_X(a) * P_Y(b) for a, b in parejas if a > b)',
						'igual = sum(P_X(a) * P_Y(b) for a, b in parejas if a == b)',
						'mayor, igual, 1 - mayor - igual'
					]
				};
			return {
				trae: [NUMPY],
				lineas: [
					...sortear(d),
					'[(salen_X > salen_Y).mean(), (salen_X == salen_Y).mean(), (salen_X < salen_Y).mean()]'
				]
			};
		},
		enunciado: losDos,
		leer(lectura, d) {
			const suyas = trozos(lectura);
			const nombres = ['P(X > Y)', 'P(X = Y)', 'P(X < Y)'];
			const [mayor, , menor] = suyas.map((una) => cuanto(una as never)) as [number, number, number];
			const gana = Math.abs(mayor - menor) < 0.01 ? 'Ninguna' : mayor > menor ? 'X' : 'Y';
			return {
				frase: gana === 'Ninguna' ? 'Casi empatan.' : `Suele salir mayor ${gana}.`,
				partes: suyas.map((una, i) => parte(una, nombres[i])),
				notas: [...(normales(d) || exactas(d) ? [] : [SIMULADO]), SUELTAS]
			};
		}
	}
];
