/** Lo que se hace con una lista de datos o con dos. Con `statistics`, que viene con Python. */
import {
	conSusNombres,
	frase,
	parte,
	sola,
	textoDe,
	trozos,
	type Campo,
	type Datos,
	type Lectura,
	type Operacion,
	type Parte,
	type Propio
} from './operacion.ts';
import { valor, type Fraccion } from './numeros.ts';
import { Ilegible, leer } from './papel.ts';

/* ---------- Leerlos ---------- */

export interface Lista extends Propio {
	valores: number[];
}
/** Con más, el cuaderno va mejor. */
const TOPE = 1000;
/** Un número como lo escribe Python, sin `sympy`: `8`, `0.5` o `1/3`. */
export function enPython([arriba, abajo]: Fraccion) {
	if (abajo === 1n) return String(arriba);
	const escrito = String(Number(arriba) / Number(abajo));
	const [, decimales = ''] = escrito.split('.');
	const justo = !/e/.test(escrito) && (10n ** BigInt(decimales.length) * arriba) % abajo === 0n;
	return justo ? escrito : `${arriba}/${abajo}`;
}
export const aNumero = ([arriba, abajo]: Fraccion) => Number(arriba) / Number(abajo);
/** Cada número de la lista, tal como se escribió. */
export function enPartes(texto: string) {
	const limpio = texto
		.trim()
		.replace(/^\p{L}\s*=\s*/u, '')
		.replace(/^[[({]|[\])}]$/g, '')
		.replace(/\s*([/^])\s*/g, '$1')
		.replace(/\s+[ye]\s+/g, '; ');
	const partes = limpio.split(/[;\t\n]+|,\s+|\s+/).filter((parte) => parte.trim());
	// 4,8,6: con varias comas pegadas no es un decimal.
	return partes.flatMap((parte) => (/,.*,/.test(parte) ? parte.split(',') : [parte]));
}
export function leerLista(nombre: string, texto: string): Lista {
	const partes = enPartes(texto);
	if (!partes.length) throw new Ilegible('Faltan los datos. Por ejemplo: 4; 8; 6.');
	if (partes.length > TOPE)
		throw new Ilegible(
			`Aquí caben ${TOPE} datos, y hay ${partes.length}. Con tantos, mejor en el cuaderno.`
		);
	const suyos = partes.map((parte) => {
		const suyo = valor(leer(parte));
		if (!suyo) throw new Ilegible(`En una lista de datos van números, y «${parte}» no lo es.`);
		return suyo;
	});
	const escritos = suyos.map(enPython);
	const entera = `${nombre} = [${escritos.join(', ')}]`;
	// Muchos datos, diez en cada línea.
	const renglones = Array.from({ length: Math.ceil(escritos.length / 10) }, (_, i) =>
		escritos.slice(i * 10, i * 10 + 10).join(', ')
	);
	return {
		nombre,
		valores: suyos.map(aNumero),
		latex:
			escritos.length > 8
				? [...escritos.slice(0, 5), '\\ldots', escritos.at(-1)].join(',\\; ')
				: escritos.join(',\\; '),
		dice: escritos.length === 1 ? 'Un solo dato' : `${escritos.length} datos`,
		lineas: [entera.length < 90 ? entera : `${nombre} = [\n    ${renglones.join(',\n    ')},\n]`]
	};
}

/* ---------- Ayudas ---------- */

const una = ({ listas }: Datos) => listas[0]!;
const n = (d: Datos) => una(d).nombre;
const dos = ({ listas }: Datos) => [listas[0]!, listas[1]!] as const;
const de = (...nombres: string[]) => [`from statistics import ${nombres.toSorted().join(', ')}`];
const DIBUJA = 'import matplotlib.pyplot as plt';
const pedir = (que: string) => (d: Datos) => `\\text{${que} de } ${una(d).latex}`;
/** Un número corto, para empezar: 5.875 pasa a 5.9. */
export const redondo = (n: number) => String(Number(n.toPrecision(Math.abs(n) >= 100 ? 3 : 2)));
/** `0.3333333333` pasa a 0.333333, y `2.000000000` a 2. */
export const seis = (texto: string) =>
	/\./.test(texto) ? String(Number(Number(texto).toPrecision(6))) : texto;
const hacenFalta =
	(cuantos: number) =>
	(d: Datos): string =>
		una(d).valores.length < cuantos ? `Hacen falta al menos ${cuantos} datos.` : '';
/** Los que más salen, y cuántas veces. */
function repetidos({ valores }: Lista) {
	const veces = new Map<number, number>();
	for (const uno of valores) veces.set(uno, (veces.get(uno) ?? 0) + 1);
	return Math.max(...veces.values());
}
const sinDibujo = { leer: () => ({ partes: [], notas: [] }) };

/* ---------- Con una ---------- */

const CUANTOS: Operacion = {
	id: 'cuantos',
	texto: 'Cuántos y cuánto suman',
	busca: ['Contar y sumar unos datos', 'suma, total, cuántos hay'],
	mas: true,
	titulo: (d) => `Cuántos hay en ${n(d)}, y su suma`,
	codigo: (d) => ({ lineas: [`len(${n(d)}), sum(${n(d)})`] }),
	enunciado: (d) => una(d).latex,
	leer(lectura) {
		const [cuantos, suma] = trozos(lectura) as [Lectura, Lectura];
		return {
			partes: [parte(cuantos, '\\text{Son}'), parte(suma, '\\text{Suman}')].map(seguido),
			notas: []
		};
	}
};
const seguido = (una: Parte): Parte => ({ ...una, signo: '\\;' });
const MEDIA: Operacion = {
	id: 'media',
	texto: 'Media',
	busca: ['Media de unos datos', 'promedio'],
	titulo: (d) => `Media de ${n(d)}`,
	codigo: (d) => ({ trae: de('mean'), lineas: [`mean(${n(d)})`] }),
	enunciado: pedir('media')
};
const MEDIANA: Operacion = {
	id: 'mediana',
	texto: 'Mediana',
	busca: ['Mediana de unos datos', 'el de en medio'],
	titulo: (d) => `Mediana de ${n(d)}`,
	codigo: (d) => ({ trae: de('median'), lineas: [`median(${n(d)})`] }),
	enunciado: pedir('mediana'),
	leer: (lectura, d) =>
		sola(
			lectura,
			una(d).valores.length % 2
				? 'Es el de en medio, al ponerlos en orden.'
				: 'Son pares: es la media de los dos de en medio, al ponerlos en orden.'
		)
};
const MODA: Operacion = {
	id: 'moda',
	texto: 'Moda',
	busca: ['Moda de unos datos', 'el que más se repite'],
	mas: true,
	titulo: (d) => `Moda de ${n(d)}`,
	codigo: (d) => ({ trae: de('multimode'), lineas: [`multimode(${n(d)})`] }),
	enunciado: pedir('moda'),
	leer(lectura, d) {
		const veces = repetidos(una(d));
		if (veces === 1) return frase('No tiene: ninguno se repite.');
		const suyas = trozos(lectura);
		if (suyas.length > 5)
			return frase(`Ninguno destaca: hay ${suyas.length} que salen ${veces} veces.`);
		return {
			partes: [{ formula: suyas.map((uno) => parte(uno).formula).join(',\\; ') }],
			notas: [`${suyas.length > 1 ? 'Cada uno sale' : 'Sale'} ${veces} veces.`]
		};
	}
};
const CUAL =
	's, si los datos son una muestra: divide entre n − 1. σ, si son todos los que hay: divide entre n.';
/** La de una muestra y la de todos: se dan las dos, y se dice cuál es cada una. */
const lasDos = (lectura: Lectura, cuadrado = '') => {
	const [muestra, todos] = trozos(lectura) as [Lectura, Lectura];
	return {
		partes: [parte(muestra, `s${cuadrado}`), parte(todos, `\\sigma${cuadrado}`)],
		notas: [CUAL]
	};
};
const DESVIACION: Operacion = {
	id: 'desviacion',
	texto: 'Desviación',
	busca: ['Desviación típica de unos datos', 'desviación estándar, dispersión'],
	titulo: (d) => `Desviación típica de ${n(d)}`,
	no: hacenFalta(2),
	codigo: (d) => ({ trae: de('pstdev', 'stdev'), lineas: [`stdev(${n(d)}), pstdev(${n(d)})`] }),
	enunciado: pedir('desviación'),
	leer: (lectura) => lasDos(lectura)
};
const CUARTILES: Operacion = {
	id: 'cuartiles',
	texto: 'Cuartiles',
	busca: ['Cuartiles de unos datos', 'mínimo, máximo, rango'],
	titulo: (d) => `Cuartiles de ${n(d)}`,
	no: hacenFalta(2),
	codigo: (d) => ({
		trae: de('quantiles'),
		lineas: [`min(${n(d)}), *quantiles(${n(d)}, n=4, method="inclusive"), max(${n(d)})`]
	}),
	enunciado: pedir('cuartiles'),
	leer(lectura) {
		const nombres = ['\\text{Mínimo}', 'Q_1', 'Q_2', 'Q_3', '\\text{Máximo}'];
		return {
			partes: trozos(lectura).map((uno, i) => parte(uno, nombres[i])),
			notas: [
				'Entre cada dos seguidos hay una cuarta parte de los datos.',
				'Hay varias formas de calcularlos. Estos son los de las hojas de cálculo.'
			]
		};
	}
};
/** Un punto por dato, apilados. Con muchos, un histograma. */
const puntos = ({ nombre, valores }: Lista) => {
	const pocos = valores.length <= 30;
	return {
		trae: [...(pocos ? ['from collections import Counter'] : []), ...de('mean', 'median'), DIBUJA],
		lineas: [
			...(pocos
				? [
						'# Un punto por dato. Los repetidos, uno encima de otro.',
						'pila = Counter()',
						`for dato in sorted(${nombre}):`,
						'    pila[dato] += 1',
						'    plt.plot(dato, pila[dato], "o", markersize=10, color="C0")',
						'plt.ylim(0, max(pila.values()) + 1)',
						'plt.yticks(range(1, max(pila.values()) + 1))'
					]
				: [
						'# Cuántos datos caen en cada tramo.',
						`plt.hist(${nombre}, bins="auto", edgecolor="white")`
					]),
			`plt.axvline(mean(${nombre}), color="C1", label="media")`,
			`plt.axvline(median(${nombre}), color="C2", linestyle="--", label="mediana")`,
			'plt.legend()'
		]
	};
};
const TODO: Operacion = {
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Resumen de unos datos', 'analizar, ver todo, estadística, describir'],
	titulo: (d) => `Todo sobre ${n(d)}`,
	junta: () => [
		{ que: 'Cuántos', nombre: 'cuantos, suma', operacion: CUANTOS },
		{ nombre: 'media', operacion: MEDIA },
		{ nombre: 'mediana', operacion: MEDIANA },
		{ nombre: 'moda', operacion: MODA, sobra: ({ sin }) => !!sin },
		{ nombre: 'muestra, todos', operacion: DESVIACION },
		{ nombre: 'minimo, q1, q2, q3, maximo', operacion: CUARTILES }
	],
	remate(dieron, d) {
		const suyo = puntos(una(d));
		return { ...suyo, lineas: [...suyo.lineas, conSusNombres(dieron)] };
	},
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => `${n(d)} = ${una(d).latex}`
};

export const CON_UNA: Operacion[] = [
	TODO,
	MEDIA,
	MEDIANA,
	DESVIACION,
	CUARTILES,
	{
		id: 'ordenar',
		texto: 'Ordenar',
		busca: ['Ordenar unos datos', 'de menor a mayor'],
		titulo: (d) => `${n(d)}, en orden`,
		codigo: (d) => ({ lineas: [`sorted(${n(d)})`] }),
		enunciado: (d) => una(d).latex,
		leer: (lectura) => ({ partes: [], lista: trozos(lectura).map(textoDe).map(seis), notas: [] })
	},
	{
		id: 'dibujar',
		texto: 'Dibujar',
		busca: ['Dibujar unos datos', 'histograma, puntos, gráfica'],
		titulo: (d) => `Gráfica de ${n(d)}`,
		codigo: (d) => puntos(una(d)),
		enunciado: (d) => una(d).latex,
		...sinDibujo
	},
	CUANTOS,
	MODA,
	{
		id: 'varianza',
		texto: 'Varianza',
		busca: ['Varianza de unos datos', 'dispersión'],
		mas: true,
		titulo: (d) => `Varianza de ${n(d)}`,
		no: hacenFalta(2),
		codigo: (d) => ({
			trae: de('pvariance', 'variance'),
			lineas: [`variance(${n(d)}), pvariance(${n(d)})`]
		}),
		enunciado: pedir('varianza'),
		leer: (lectura) => lasDos(lectura, '^2')
	},
	{
		id: 'percentil',
		texto: 'Percentil',
		busca: ['Percentil de unos datos', 'cuantil, por debajo'],
		mas: true,
		campos: [{ id: 'p', antes: '', de: '90', entero: [1, 99] }],
		titulo: (d) => `Percentil ${cual(d)} de ${n(d)}`,
		no: hacenFalta(2),
		codigo: (d) => ({
			trae: de('quantiles'),
			lineas: [
				`percentiles = quantiles(${n(d)}, n=100, method="inclusive")  # del 1 al 99`,
				`percentiles[${cual(d)} - 1]`
			]
		}),
		enunciado: (d) => `\\text{percentil ${cual(d)} de } ${una(d).latex}`,
		leer: (lectura, d) =>
			sola(lectura, `El ${cual(d)} % de los datos queda por debajo, más o menos.`)
	},
	{
		id: 'frecuencias',
		texto: 'Cuántas veces sale cada uno',
		busca: ['Cuántas veces sale cada dato', 'frecuencias, tabla, contar repetidos'],
		mas: true,
		titulo: (d) => `Cuántas veces sale cada uno en ${n(d)}`,
		codigo: (d) => ({
			trae: ['from collections import Counter'],
			lineas: [`sorted(Counter(${n(d)}).items())`]
		}),
		enunciado: (d) => una(d).latex,
		leer: (lectura) => ({
			partes: [],
			lista: trozos(lectura).map((uno) => {
				const [dato, veces] = trozos(uno).map(textoDe);
				return `${seis(dato!)}: ${veces} ${veces === '1' ? 'vez' : 'veces'}`;
			}),
			notas: []
		})
	},
	{
		id: 'tipificar',
		texto: 'Tipificar',
		busca: ['Tipificar unos datos', 'estandarizar, z, puntuación'],
		mas: true,
		titulo: (d) => `${n(d)}, en desviaciones`,
		no: (d) =>
			hacenFalta(2)(d) ||
			(new Set(una(d).valores).size < 2 ? 'Todos son iguales: no se apartan nada.' : ''),
		codigo: (d) => ({
			trae: de('mean', 'stdev'),
			lineas: [
				`media, desviacion = mean(${n(d)}), stdev(${n(d)})`,
				`[(dato - media)/desviacion for dato in ${n(d)}]`
			]
		}),
		enunciado: (d) => una(d).latex,
		leer: (lectura) => ({
			partes: [],
			lista: trozos(lectura).map((uno) => seis(textoDe(uno))),
			notas: ['Cuántas desviaciones se aparta cada uno de la media. Más de 2 o de 3 es raro.']
		})
	},
	{
		id: 'acumuladas',
		texto: 'Sumas acumuladas',
		busca: ['Sumas acumuladas de unos datos', 'acumular, saldo'],
		mas: true,
		titulo: (d) => `Sumas acumuladas de ${n(d)}`,
		codigo: (d) => ({
			trae: ['from itertools import accumulate'],
			lineas: [`list(accumulate(${n(d)}))`]
		}),
		enunciado: (d) => una(d).latex,
		leer: (lectura) => ({ partes: [], lista: trozos(lectura).map(textoDe).map(seis), notas: [] })
	},
	{
		id: 'caja',
		texto: 'Diagrama de caja',
		busca: ['Diagrama de caja de unos datos', 'boxplot, bigotes, cuartiles'],
		mas: true,
		titulo: (d) => `Diagrama de caja de ${n(d)}`,
		codigo: (d) => ({
			trae: [DIBUJA],
			lineas: [
				`plt.boxplot(${n(d)}, orientation="horizontal", tick_labels=["${n(d)}"])`,
				'plt.show()'
			]
		}),
		enunciado: (d) => una(d).latex,
		leer: () => ({ partes: [], notas: [CAJA] })
	}
];
const CAJA =
	'En la caja está la mitad de los datos, y la raya es la mediana. Los puntos sueltos se apartan mucho del resto.';
const cual = (d: Datos) => {
	const nodo = d.campos.p!;
	return nodo.que === 'numero' ? nodo.texto : '';
};

/* ---------- Con las dos ---------- */

const enParejas = (d: Datos) => {
	const [a, b] = dos(d).map(({ valores }) => valores.length) as [number, number];
	return a === b
		? hacenFalta(2)(d)
		: `Van por parejas, y x tiene ${a} ${a === 1 ? 'dato' : 'datos'} e y, ${b}.`;
};
const iguales = ({ valores }: Lista) => new Set(valores).size < 2;
const conRecta = (d: Datos) =>
	enParejas(d) || (iguales(una(d)) ? 'Todos los de x son iguales: la recta sería vertical.' : '');
const losDos = (d: Datos) =>
	dos(d)
		.map(({ nombre, latex }) => `${nombre} = ${latex}`)
		.join(',\\quad ');
const RECTA = 'pendiente, corte = linear_regression(x, y)';
/** Al empezar, uno de en medio: ahí la recta sirve. */
const A_OJO: Campo = {
	id: 'a',
	antes: 'con x =',
	de: '10',
	segun: (d) => redondo(una(d).valores.reduce((a, b) => a + b, 0) / una(d).valores.length)
};

export const CON_DOS: Operacion[] = [
	{
		id: 'recta',
		texto: 'Ajustar una recta',
		busca: ['Recta de regresión de unos datos', 'mínimos cuadrados, ajustar, lineal, tendencia'],
		titulo: () => 'La recta que más se acerca a los puntos',
		no: conRecta,
		codigo: (d) =>
			iguales(dos(d)[1])
				? { trae: de('linear_regression'), lineas: [RECTA, 'pendiente, corte'] }
				: {
						trae: de('correlation', 'linear_regression'),
						lineas: [RECTA, 'pendiente, corte, correlation(x, y)**2']
					},
		enunciado: losDos,
		leer(lectura, d) {
			const [pendiente, corte, r2] = trozos(lectura).map(textoDe).map(seis) as [
				string,
				string,
				string?
			];
			const numero = Number(corte);
			const conX = { '0': '', '1': 'x', '-1': '-x' }[pendiente] ?? `${pendiente}*x`;
			const texto = !conX
				? corte
				: numero
					? `${conX} ${numero < 0 ? '-' : '+'} ${Math.abs(numero)}`
					: conX;
			const { valores } = una(d);
			return {
				partes: [
					{ nombre: 'y', formula: texto.replace('*', ' '), texto },
					...(r2 ? [{ nombre: 'r^2', formula: r2 }] : [])
				],
				notas: [
					...(r2
						? ['r² va de 0 a 1. Cuanto más cerca de 1, más pegados están los puntos a la recta.']
						: []),
					`Sirve entre x = ${Math.min(...valores)} y x = ${Math.max(...valores)}. Más lejos es adivinar.`
				]
			};
		}
	},
	{
		id: 'correlacion',
		texto: 'Correlación',
		busca: ['Correlación entre dos listas de datos', 'pearson, relación'],
		titulo: () => 'Correlación entre x e y',
		no: (d) =>
			enParejas(d) ||
			(dos(d).some(iguales) ? 'En una de las dos todos son iguales: no cambia con la otra.' : ''),
		codigo: () => ({ trae: de('correlation'), lineas: ['correlation(x, y)'] }),
		enunciado: losDos,
		leer(lectura) {
			const r = Number(textoDe(lectura));
			const fuerza =
				Math.abs(r) < 0.3
					? 'Casi no van juntas'
					: Math.abs(r) < 0.7
						? 'Van algo juntas'
						: 'Van muy juntas';
			const sentido =
				Math.abs(r) < 0.3
					? 'en una línea recta'
					: r > 0
						? 'cuando una sube, la otra suele subir'
						: 'cuando una sube, la otra suele bajar';
			return {
				partes: [parte(lectura, 'r')],
				notas: [
					`Va de −1 a 1. ${fuerza}${Math.abs(r) < 0.3 ? ' ' : ': '}${sentido}.`,
					'No dice que una sea la causa de la otra.'
				]
			};
		}
	},
	{
		id: 'predecir',
		texto: 'Predecir y',
		busca: ['Predecir un dato con la recta', 'estimar, extrapolar'],
		campos: [A_OJO],
		titulo: (d) => `La y que se espera con x = ${numeroDe(d)}`,
		no: (d) => conRecta(d) || (valor(d.campos.a!) ? '' : 'Ahí va un número.'),
		codigo: (d) => ({
			trae: de('linear_regression'),
			lineas: [RECTA, `pendiente*${entre(numeroDe(d))} + corte`]
		}),
		enunciado: (d) => `${losDos(d)},\\quad y(${numeroDe(d)})`,
		leer(lectura, d) {
			const { valores } = una(d);
			const suya = aNumero(valor(d.campos.a!)!);
			const [bajo, alto] = [Math.min(...valores), Math.max(...valores)];
			return sola(
				lectura,
				suya < bajo || suya > alto
					? `Cuidado: tus datos van de x = ${bajo} a x = ${alto}. Más lejos es adivinar.`
					: 'Es lo que dice la recta. Cuánto fiarse lo dice la correlación.'
			);
		}
	},
	{
		id: 'dibujar_recta',
		texto: 'Dibujarlas con su recta',
		busca: ['Dibujar dos listas de datos', 'nube de puntos, dispersión, recta'],
		titulo: () => 'Gráfica de los puntos y su recta',
		no: conRecta,
		codigo: () => ({
			trae: [...de('linear_regression'), DIBUJA],
			lineas: [
				RECTA,
				'lados = [min(x), max(x)]',
				'plt.scatter(x, y)',
				'plt.plot(lados, [pendiente*lado + corte for lado in lados], color="C1")',
				'plt.xlabel("x")',
				'plt.ylabel("y")',
				'plt.show()'
			]
		}),
		enunciado: losDos,
		...sinDibujo
	},
	{
		id: 'comparar',
		texto: 'Compararlas',
		busca: ['Comparar dos listas de datos', 'cajas, grupos'],
		titulo: () => 'Las dos listas, una al lado de otra',
		codigo: () => ({
			trae: [DIBUJA],
			lineas: ['plt.boxplot([x, y], tick_labels=["x", "y"], showmeans=True)', 'plt.show()']
		}),
		enunciado: losDos,
		leer: () => ({ partes: [], notas: [CAJA, 'El triángulo es la media.'] })
	},
	{
		id: 'covarianza',
		texto: 'Covarianza',
		busca: ['Covarianza de dos listas de datos', 'relación'],
		mas: true,
		titulo: () => 'Covarianza de x e y',
		no: enParejas,
		codigo: () => ({ trae: de('covariance'), lineas: ['covariance(x, y)'] }),
		enunciado: losDos,
		leer: (lectura) =>
			sola(
				lectura,
				'De una muestra: divide entre n − 1. Para saber si es mucho, mira la correlación.'
			)
	}
];
const numeroDe = (d: Datos) => enPython(valor(d.campos.a!)!);
const entre = (texto: string) => (/^-|\//.test(texto) ? `(${texto})` : texto);
