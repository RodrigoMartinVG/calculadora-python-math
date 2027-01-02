/** Lo que se hace con una matriz o con dos. Con `sympy`, que da la cuenta exacta. */
import { esMatriz, ladoDe, latex, medir, type Escritor, type Medidas } from './escribir.ts';
import {
	enLatex,
	enumerar,
	conSusNombres,
	esCuadrada,
	frase,
	hundido,
	medidas,
	parte,
	sola,
	textoDe,
	trozos,
	type Codigo,
	type Datos,
	type Lectura,
	type Operacion,
	type Parte,
	type Respuesta
} from './operacion.ts';
import { letras, todos, type Nodo } from './papel.ts';
import { DE_DOS_VECTORES, DE_UN_VECTOR, esVector } from './vectores.ts';

const una = ({ matrices }: Datos) => matrices[0]!;
const dos = ({ matrices }: Datos) => [matrices[0]!, matrices[1]!] as const;
const casillas = ({ matrices }: Datos) => matrices.flatMap(({ filas }) => filas.flat());
const conLetras = (datos: Datos) => letras(...casillas(datos)).length > 0;
/** Con raíces o con letras, el resultado sale sin ordenar. */
const conMas = (datos: Datos) =>
	casillas(datos).some((nodo) =>
		[...todos(nodo)].some(({ que }) => /^(letra|constante|funcion)$/.test(que))
	);

const porQueNo = (datos: Datos) => {
	const [filas, columnas] = medidas(una(datos));
	return filas === columnas
		? ''
		: `Hace falta una matriz cuadrada, y ${una(datos).nombre} es de ${filas} × ${columnas}.`;
};
/** Con un vector, lo que pide una cuadrada no dice nada. */
const SIN_VECTOR = { cuando: ([a]: Medidas[]) => !esVector(a!) };
const SINGULAR = 'No tiene inversa: su determinante es 0.';
const CON_LETRAS = 'Con letras: vale mientras no se divida entre 0.';

/** Si los autovalores se pueden escribir con raíces cuadradas. Si no, buscarlos puede no acabar. */
const seEscriben = (datos: Datos) => ({
	expresion: `all(p.degree() <= 2 for p, _ in ${una(datos).nombre}.charpoly().factor_list()[1])`
});
/** Con numpy, para cuando la forma exacta no se puede leer. */
const CON_NUMPY = ['import numpy as np'];
const enNumpy = (nombre: string) => `np.array(${nombre}, dtype=float)`;
const POLINOMIO =
	'Con decimales: la forma exacta son raíces de un polinomio que no se puede resolver con raíces cuadradas.';
const SIN_FORMA = (que: string) =>
	frase(
		`No hay una forma de ${que} que se pueda leer.`,
		'Con letras hay que resolver un polinomio de grado 3 o más. Prueba el polinomio característico.'
	);

const numero = (texto: string) => Number(texto);
/** De menor a mayor, si se sabe. */
const vectores = (lecturas: Lectura[], letra: string): Parte[] =>
	lecturas.map((vector, i) => parte(vector, hundido(letra, i, lecturas.length)));

/** Las columnas de una matriz leída. */
const columnas = (lectura: Lectura): Lectura[] => {
	if (lectura.varios || !lectura.casillas) return [];
	return lectura.casillas[0]!.map((_, j) => {
		const suya = lectura.casillas!.map((fila) => [fila[j]!]);
		const formula = `\\left[\\begin{matrix}${suya.map(([x]) => cifrasLatex(x!)).join(' \\\\ ')}\\end{matrix}\\right]`;
		return {
			texto: `Matrix([${suya.map(([x]) => `[${x}]`).join(', ')}])`,
			formula,
			casillas: suya
		};
	});
};
/** `0.816497000000000` y `1.5e-8`, como los escribe sympy, para leerlos. */
function cifrasLatex(texto: string) {
	if (!/^-?[\d.]+(e[+-]?\d+)?$/.test(texto))
		return texto.replaceAll('*', ' ').replace(/\bI\b/, 'i');
	const [cifras, lugar] = String(Number(texto)).split('e');
	return lugar ? `${cifras} \\cdot 10^{${Number(lugar)}}` : cifras!;
}

const AUTOVALORES: Operacion = {
	id: 'autovalores',
	texto: 'Autovalores',
	busca: [
		'Autovalores de una matriz',
		'autovectores, valores propios, vectores propios, eigenvalores'
	],
	titulo: (d) => `Autovalores y autovectores de ${una(d).nombre}`,
	...SIN_VECTOR,
	no: porQueNo,
	pregunta: seEscriben,
	codigo(datos, _, respuesta) {
		const { nombre } = una(datos);
		if (respuesta === 'True') return { lineas: [`${nombre}.eigenvects()`] };
		if (conLetras(datos)) return { lineas: [`${nombre}.charpoly().as_expr()`] };
		return {
			trae: CON_NUMPY,
			lineas: [`valores, vectores = np.linalg.eig(${enNumpy(nombre)})`, 'valores, vectores']
		};
	},
	enunciado: (d) => enLatex(una(d)),
	leer(lectura, datos, respuesta) {
		if (respuesta !== 'True' && conLetras(datos)) {
			return {
				partes: [parte(lectura, '\\det(λI - A)')],
				notas: [
					'Los autovalores son los λ en los que este polinomio vale 0. Con letras y de grado 3 o más, no hay una forma que se pueda leer.'
				]
			};
		}
		if (respuesta !== 'True') {
			const [valores, vectoresJuntos] = trozos(lectura);
			const suyos = trozos(valores!);
			const suyas = columnas(vectoresJuntos!);
			const partes = suyos.flatMap((valor, i) => [
				parte(valor, hundido('λ', i, suyos.length)),
				parte(suyas[i]!, hundido('v', i, suyos.length))
			]);
			return { partes, notas: [POLINOMIO, 'Cada vector mide 1.'] };
		}
		const grupos = trozos(lectura);
		let puesto = 0;
		const cuantos = grupos.reduce((suma, grupo) => suma + trozos(trozos(grupo)[2]!).length, 0);
		const notas: string[] = [];
		const partes = grupos.flatMap((grupo, i) => {
			const [valor, veces, suyos] = trozos(grupo) as [Lectura, Lectura, Lectura];
			const repetido = numero(textoDe(veces));
			const base = trozos(suyos);
			const nombre = hundido('λ', i, grupos.length);
			if (repetido > 1)
				notas.push(
					`${grupos.length > 1 ? `El λ número ${i + 1}` : 'λ'} sale ${repetido} veces y tiene ${base.length === 1 ? 'un solo vector' : `${base.length} vectores`}${base.length < repetido ? ': la matriz no se puede diagonalizar' : ''}.`
				);
			return [
				parte(valor, nombre),
				...base.map((vector) => parte(vector, hundido('v', puesto++, cuantos)))
			];
		});
		if (/\bI\b/.test(textoDe(lectura)))
			notas.push('Hay autovalores complejos: la matriz también gira.');
		notas.push('Cualquier múltiplo de un autovector también lo es.');
		return { partes, notas };
	}
};

const INVERSA: Operacion = {
	id: 'inversa',
	texto: 'Inversa',
	busca: ['Invertir una matriz', 'inversa'],
	titulo: (d) => `Inversa de ${una(d).nombre}`,
	...SIN_VECTOR,
	no: porQueNo,
	codigo: (d) =>
		conMas(d)
			? { de: ['simplify'], lineas: [`simplify(${una(d).nombre}.inv())`] }
			: { lineas: [`${una(d).nombre}.inv()`] },
	enunciado: (d) => `${enLatex(una(d))}^{-1}`,
	leer: (lectura, d) => sola(lectura, ...(conLetras(d) ? [CON_LETRAS] : [])),
	falla: ({ tipo }) => (tipo === 'NonInvertibleMatrixError' ? SINGULAR : '')
};
const DETERMINANTE: Operacion = {
	id: 'determinante',
	texto: 'Determinante',
	busca: ['Determinante de una matriz'],
	titulo: (d) => `Determinante de ${una(d).nombre}`,
	...SIN_VECTOR,
	no: porQueNo,
	codigo: (d) =>
		conMas(d)
			? { de: ['simplify'], lineas: [`simplify(${una(d).nombre}.det())`] }
			: { lineas: [`${una(d).nombre}.det()`] },
	enunciado: (d) => `\\det ${enLatex(una(d))}`,
	leer: (lectura) =>
		sola(lectura, ...(textoDe(lectura) === '0' ? ['Es 0: la matriz no tiene inversa.'] : []))
};
const RANGO: Operacion = {
	id: 'rango',
	texto: 'Rango',
	busca: ['Rango de una matriz'],
	titulo: (d) => `Rango de ${una(d).nombre}`,
	codigo: (d) => ({ lineas: [`${una(d).nombre}.rank()`] }),
	enunciado: (d) => `\\operatorname{rango} ${enLatex(una(d))}`,
	leer(lectura, d) {
		const lleno = numero(textoDe(lectura)) === Math.min(...medidas(una(d)));
		return sola(
			lectura,
			lleno ? 'Es el mayor que puede tener.' : 'Alguna fila sale de sumar y multiplicar las otras.',
			...(conLetras(d) ? ['Con letras: para algunos valores puede ser menor.'] : [])
		);
	}
};
const NUCLEO: Operacion = {
	id: 'nucleo',
	texto: 'Núcleo',
	busca: ['Núcleo de una matriz', 'kernel, espacio nulo, sistema homogéneo'],
	titulo: (d) => `Núcleo de ${una(d).nombre}`,
	codigo: (d) => ({ lineas: [`${una(d).nombre}.nullspace()`] }),
	enunciado: (d) => `\\ker ${enLatex(una(d))}`,
	leer: (lectura, d) => {
		const suyos = trozos(lectura);
		if (!suyos.length)
			return {
				partes: [{ formula: '\\left\\{0\\right\\}' }],
				notas: [`Solo el vector de ceros cumple ${una(d).nombre} x = 0.`]
			};
		return base(suyos, `Todas las x con ${una(d).nombre} x = 0`);
	}
};

/** Cómo puede ser una matriz, y qué quiere decir. */
const CLASES: [nombre: string, pregunta: (a: string) => string, quiere: string][] = [
	['diagonal', (a) => `${a}.is_diagonal()`, 'fuera de la diagonal, todo es 0'],
	['triangular superior', (a) => `${a}.is_upper`, 'debajo de la diagonal, todo es 0'],
	['triangular inferior', (a) => `${a}.is_lower`, 'encima de la diagonal, todo es 0'],
	['simétrica', (a) => `${a}.is_symmetric()`, 'es igual a su traspuesta'],
	[
		'antisimétrica',
		(a) => `${a}.is_anti_symmetric()`,
		'su traspuesta es ella con el signo cambiado'
	],
	[
		'ortogonal',
		(a) => `simplify(${a}*${a}.T) == eye(${a}.rows)`,
		'su inversa es su traspuesta: gira o refleja, sin deformar'
	],
	[
		'definida positiva',
		// sympy la daría por buena sin ser simétrica.
		(a) => `${a}.is_symmetric() and ${a}.is_positive_definite`,
		'es simétrica y sus autovalores son positivos'
	],
	[
		'una proyección',
		(a) => `simplify(${a}**2 - ${a}).is_zero_matrix`,
		'aplicarla dos veces es como aplicarla una'
	]
];
const CLASE: Operacion = {
	id: 'clase',
	texto: 'Cómo es',
	busca: [
		'Saber cómo es una matriz',
		'simétrica, ortogonal, diagonal, triangular, definida positiva, antisimétrica'
	],
	mas: true,
	titulo: (d) => `Cómo es ${una(d).nombre}`,
	codigo(d) {
		const { nombre } = una(d);
		if (!esCuadrada(una(d))) return { lineas: [`${nombre}.shape`] };
		return {
			de: ['eye', 'simplify'],
			lineas: [
				'preguntas = {',
				...CLASES.map(([clase, pregunta]) => `    "${clase}": ${pregunta(nombre)},`),
				'}',
				'[clase for clase, respuesta in preguntas.items() if respuesta]'
			]
		};
	},
	enunciado: (d) => enLatex(una(d)),
	leer(lectura, d) {
		const medida = `De ${medidas(una(d)).join(' × ')}`;
		if (!esCuadrada(una(d))) return frase(`${medida}: no es cuadrada.`);
		const suyas = trozos(lectura).map(textoDe);
		if (
			suyas.includes('diagonal') &&
			suyas.includes('una proyección') &&
			suyas.includes('ortogonal')
		)
			return {
				frase: `${medida}. Es la identidad.`,
				partes: [],
				notas: ['Multiplicar por ella no cambia nada.']
			};
		// Una diagonal es las tres cosas: basta con decir la primera.
		const sobran = suyas.includes('diagonal')
			? ['triangular superior', 'triangular inferior', 'simétrica']
			: [];
		const dichas = CLASES.filter(([clase]) => suyas.includes(clase) && !sobran.includes(clase));
		return {
			frase:
				[`${medida}, cuadrada`, ...dichas.map(([clase]) => clase)]
					.join(', ')
					.replace(/, ([^,]+)$/, ' y $1') + '.',
			partes: [],
			notas: dichas.map(
				([clase, , quiere]) => `${clase[0]!.toUpperCase()}${clase.slice(1)}: ${quiere}.`
			)
		};
	}
};

const TODO: Operacion = {
	...SIN_VECTOR,
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Analizar una matriz', 'estudiar, ver todo'],
	titulo: (d) => `Todo sobre ${una(d).nombre}`,
	junta: (d) => [
		{ nombre: 'clases', operacion: CLASE },
		{ nombre: 'rango', operacion: RANGO },
		...(esCuadrada(una(d))
			? [
					{ nombre: 'determinante', operacion: DETERMINANTE },
					{ nombre: 'inversa', operacion: INVERSA },
					{ nombre: 'autovalores', operacion: AUTOVALORES }
				]
			: [{ nombre: 'nucleo', operacion: NUCLEO }])
	],
	remate: (dieron) => ({ lineas: [conSusNombres(dieron)] }),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => enLatex(una(d))
};

export const CON_UNA: Operacion[] = [
	...DE_UN_VECTOR,
	TODO,
	INVERSA,
	DETERMINANTE,
	RANGO,
	AUTOVALORES,
	NUCLEO,
	{
		id: 'traspuesta',
		texto: 'Trasponer',
		busca: ['Trasponer una matriz', 'transpuesta'],
		titulo: (d) => `Traspuesta de ${una(d).nombre}`,
		codigo: (d) => ({ lineas: [`${una(d).nombre}.T`] }),
		enunciado: (d) => `${enLatex(una(d))}^{T}`
	},
	{
		id: 'potencia',
		texto: 'Potencia',
		busca: ['Elevar una matriz a un número', 'potencia'],
		campos: [{ id: 'n', antes: '', de: '2', entero: [-999, 999] }],
		titulo: (d) => `${una(d).nombre} elevada a ${latex(d.campos.n!)}`,
		...SIN_VECTOR,
		no: porQueNo,
		codigo: (d, escritor) => {
			const cuenta = `${una(d).nombre}**${escritor.escribir(d.campos.n!)}`;
			return conMas(d)
				? { de: ['simplify'], lineas: [`simplify(${cuenta})`] }
				: { lineas: [cuenta] };
		},
		enunciado: (d) => `${enLatex(una(d))}^{${latex(d.campos.n!)}}`,
		falla: ({ tipo }) =>
			tipo === 'NonInvertibleMatrixError'
				? 'No se puede: elevar a un número negativo usa la inversa, y su determinante es 0.'
				: ''
	},
	CLASE,
	{
		id: 'escalonada',
		texto: 'Forma escalonada',
		busca: ['Forma escalonada de una matriz', 'gauss, gauss-jordan, reducida, pivotes'],
		mas: true,
		titulo: (d) => `Forma escalonada reducida de ${una(d).nombre}`,
		codigo: (d) => ({ lineas: [`${una(d).nombre}.rref()`] }),
		enunciado: (d) => `\\operatorname{rref} ${enLatex(una(d))}`,
		leer: (lectura) => {
			const [matriz, pivotes] = trozos(lectura);
			const suyos = trozos(pivotes!).map((uno) => numero(textoDe(uno)) + 1);
			return {
				partes: [parte(matriz!)],
				notas: [
					suyos.length
						? `Con pivote, ${suyos.length > 1 ? 'las columnas' : 'la columna'} ${enumerar(suyos)}. Python las cuenta desde 0.`
						: 'No hay pivotes: todo es 0.'
				]
			};
		}
	},
	{
		id: 'caracteristico',
		texto: 'Polinomio característico',
		busca: ['Polinomio característico de una matriz'],
		mas: true,
		titulo: (d) => `Polinomio característico de ${una(d).nombre}`,
		...SIN_VECTOR,
		no: porQueNo,
		codigo: (d) => ({
			de: ['factor'],
			lineas: [`p = ${una(d).nombre}.charpoly().as_expr()`, 'p, factor(p)']
		}),
		enunciado: (d) =>
			`\\det\\left(λI - ${una(d).nombre}\\right),\\; ${una(d).nombre} = ${enLatex(una(d))}`,
		leer: (lectura) => conOtra(lectura, 'Vale 0 en los autovalores.')
	},
	{
		id: 'diagonalizar',
		texto: 'Diagonalizar',
		busca: ['Diagonalizar una matriz'],
		mas: true,
		titulo: (d) => `Diagonalizar ${una(d).nombre}`,
		...SIN_VECTOR,
		no: porQueNo,
		pregunta: seEscriben,
		codigo(d, _, respuesta) {
			const { nombre } = una(d);
			if (respuesta === 'True') return { lineas: [`P, D = ${nombre}.diagonalize()`, 'P, D'] };
			if (conLetras(d)) return { lineas: [`${nombre}.charpoly().as_expr()`] };
			return {
				trae: CON_NUMPY,
				lineas: [`valores, P = np.linalg.eig(${enNumpy(nombre)})`, 'P, np.diag(valores)']
			};
		},
		enunciado: (d) => `P D P^{-1} = ${enLatex(una(d))}`,
		leer: (lectura, d, respuesta) =>
			respuesta !== 'True' && conLetras(d)
				? SIN_FORMA('diagonalizarla')
				: {
						partes: conNombres(lectura, ['P', 'D']),
						notas: [
							...(respuesta === 'True' ? [] : [POLINOMIO]),
							'En la diagonal de D van los autovalores, y en las columnas de P, sus vectores.'
						]
					},
		falla: ({ mensaje }) =>
			/not diagonalizable/.test(mensaje)
				? 'No se puede diagonalizar: le faltan autovectores. La forma de Jordan sí existe.'
				: ''
	},
	{
		id: 'traza',
		texto: 'Traza',
		busca: ['Traza de una matriz'],
		mas: true,
		titulo: (d) => `Traza de ${una(d).nombre}`,
		...SIN_VECTOR,
		no: porQueNo,
		codigo: (d) => ({ lineas: [`${una(d).nombre}.trace()`] }),
		enunciado: (d) => `\\operatorname{tr} ${enLatex(una(d))}`
	},
	{
		id: 'imagen',
		texto: 'Imagen',
		busca: ['Imagen de una matriz', 'espacio columna, base'],
		mas: true,
		titulo: (d) => `Imagen de ${una(d).nombre}`,
		codigo: (d) => ({ lineas: [`${una(d).nombre}.columnspace()`] }),
		enunciado: (d) => `\\operatorname{Im} ${enLatex(una(d))}`,
		leer: (lectura, d) => {
			const suyos = trozos(lectura);
			return suyos.length
				? base(suyos, `Todo lo que puede dar ${una(d).nombre} x`)
				: {
						partes: [{ formula: '\\left\\{0\\right\\}' }],
						notas: ['Siempre da el vector de ceros.']
					};
		}
	},
	{
		id: 'lu',
		texto: 'LU',
		busca: ['Descomposición LU de una matriz', 'factorizar'],
		mas: true,
		titulo: (d) => `Descomposición LU de ${una(d).nombre}`,
		codigo: (d) => ({
			de: ['eye'],
			lineas: [
				`L, U, cambios = ${una(d).nombre}.LUdecomposition()`,
				`P = eye(${una(d).filas.length}).permute_rows(cambios)`,
				'P, L, U'
			]
		}),
		enunciado: (d) => `P^{T} L U = ${enLatex(una(d))}`,
		leer: (lectura) => ({
			partes: conNombres(lectura, ['P', 'L', 'U']),
			notas: ['P solo cambia filas de sitio. Si es la identidad, no hizo falta.']
		})
	},
	{
		id: 'qr',
		texto: 'QR',
		busca: ['Descomposición QR de una matriz', 'factorizar, gram-schmidt, ortogonal'],
		mas: true,
		titulo: (d) => `Descomposición QR de ${una(d).nombre}`,
		no: (d) => {
			const [filas, columnas] = medidas(una(d));
			return filas < columnas ? 'Hacen falta tantas filas como columnas, o más.' : '';
		},
		codigo(d) {
			const { nombre } = una(d);
			// Con raíces dentro de raíces, la exacta no hay quien la lea.
			return Math.max(...medidas(una(d))) > 3 && !conLetras(d)
				? {
						trae: CON_NUMPY,
						lineas: [`Q, R = np.linalg.qr(${enNumpy(nombre)})`, 'Q, R']
					}
				: { lineas: [`Q, R = ${nombre}.QRdecomposition()`, 'Q, R'] };
		},
		enunciado: (d) => `Q R = ${enLatex(una(d))}`,
		leer: (lectura) => ({
			partes: conNombres(lectura, ['Q', 'R']),
			notas: ['Las columnas de Q miden 1 y son perpendiculares entre sí. R es triangular.']
		})
	},
	{
		id: 'jordan',
		texto: 'Forma de Jordan',
		busca: ['Forma de Jordan de una matriz'],
		mas: true,
		titulo: (d) => `Forma de Jordan de ${una(d).nombre}`,
		...SIN_VECTOR,
		no: porQueNo,
		pregunta: seEscriben,
		codigo: (d, _, respuesta) =>
			respuesta === 'True'
				? { lineas: [`P, J = ${una(d).nombre}.jordan_form()`, 'P, J'] }
				: { lineas: [`${una(d).nombre}.charpoly().as_expr()`] },
		enunciado: (d) => `P J P^{-1} = ${enLatex(una(d))}`,
		leer: (lectura, _, respuesta) =>
			respuesta === 'True'
				? { partes: conNombres(lectura, ['P', 'J']), notas: [] }
				: frase(
						'Sus autovalores no se pueden escribir con raíces cuadradas.',
						'Con decimales esta forma no es de fiar: un error pequeño la cambia entera. Prueba Diagonalizar.'
					)
	}
];

const conNombres = (lectura: Lectura, nombres: string[]) =>
	trozos(lectura).map((uno, i) => parte(uno, nombres[i]));
/** Unos vectores de los que sale todo lo demás. */
function base(suyos: Lectura[], que: string): Respuesta {
	return {
		partes: vectores(suyos, 'v'),
		notas: [
			suyos.length > 1
				? `${que}: las que salen de sumar y multiplicar estos ${suyos.length} vectores.`
				: `${que}: los múltiplos de este vector.`
		]
	};
}
/** Una cuenta y la misma escrita de otra forma, si cambia algo. */
export function conOtra(lectura: Lectura, ...notas: string[]): Respuesta {
	const [primera, otra] = trozos(lectura);
	const distinta = otra && textoDe(otra) !== textoDe(primera!);
	return { partes: [parte(primera!), ...(distinta ? [parte(otra)] : [])], notas };
}

const simple = (d: Datos, cuenta: string): Codigo =>
	conMas(d) ? { de: ['simplify'], lineas: [`simplify(${cuenta})`] } : { lineas: [cuenta] };
const juntas = (d: Datos, signo: string) => {
	const [a, b] = dos(d);
	return `${enLatex(a)} ${signo} ${enLatex(b)}`;
};
const deTamano = (d: Datos) =>
	dos(d)
		.map((m) => medidas(m).join(' × '))
		.join(' y ');
const producto = (id: string, primero: 0 | 1): Operacion => {
	const orden = (d: Datos) => {
		const [a, b] = dos(d);
		return primero === 0 ? ([a, b] as const) : ([b, a] as const);
	};
	return {
		id,
		texto: primero === 0 ? 'A × B' : 'B × A',
		// Con dos columnas sería el producto vectorial, que tiene su botón.
		cuando: ([a, b]) => !(esVector(a!) && a!.join() === b!.join()),
		titulo: (d) =>
			orden(d)
				.map(({ nombre }) => nombre)
				.join(' por '),
		no(d) {
			const [a, b] = orden(d);
			const [columnas, filas] = [medidas(a)[1], medidas(b)[0]];
			return columnas === filas
				? ''
				: `${a.nombre} tiene ${cuantas(columnas, 'columna')} y ${b.nombre}, ${cuantas(filas, 'fila')}. Tienen que ser las mismas.`;
		},
		codigo: (d) =>
			simple(
				d,
				orden(d)
					.map(({ nombre }) => nombre)
					.join('*')
			),
		enunciado: (d) => orden(d).map(enLatex).join(' \\cdot ')
	};
};
const cuantas = (n: number, que: string) => `${n} ${que}${n === 1 ? '' : 's'}`;
const suma = (id: string, signo: '+' | '-', titulo: string): Operacion => ({
	id,
	texto: `A ${signo === '-' ? '−' : '+'} B`,
	titulo: () => titulo,
	no: (d) =>
		medidas(dos(d)[0]).join() === medidas(dos(d)[1]).join()
			? ''
			: `Tienen que medir lo mismo, y son de ${deTamano(d)}.`,
	codigo: (d) => simple(d, `A ${signo} B`),
	enunciado: (d) => juntas(d, signo)
});

export const CON_DOS: Operacion[] = [
	...DE_DOS_VECTORES,
	{ ...producto('a_por_b', 0), busca: ['Multiplicar matrices', 'producto'] },
	producto('b_por_a', 1),
	{ ...suma('suma', '+', 'A más B'), busca: ['Sumar matrices', 'suma'] },
	{ ...suma('resta', '-', 'A menos B'), busca: ['Restar matrices', 'resta, diferencia'] },
	{
		id: 'sistema',
		texto: 'A x = B',
		busca: ['Resolver un sistema con matrices', 'Ax = b, ecuaciones lineales'],
		titulo: () => 'La x de A x = B',
		no(d) {
			const [a, b] = dos(d).map((m) => medidas(m)[0]);
			return a === b
				? ''
				: `A tiene ${cuantas(a!, 'fila')} y B, ${cuantas(b!, 'fila')}. Hace falta un resultado por cada ecuación.`;
		},
		codigo: () => ({ lineas: ['x, libres = A.gauss_jordan_solve(B)', 'x, libres'] }),
		enunciado: (d) => `${juntas(d, 'x =')} \\;\\Rightarrow\\; x`,
		leer(lectura, d) {
			const [x, libres] = trozos(lectura) as [Lectura, Lectura];
			const suyas = libres.varios ? [] : (libres.casillas?.flat() ?? []);
			const nombres = suyas.map((letra) =>
				letra.replace('tau', 'τ').replace(/\d/g, (cifra) => '₀₁₂₃₄₅₆₇₈₉'[Number(cifra)]!)
			);
			return {
				...(suyas.length ? { frase: 'Hay infinitas soluciones.' } : {}),
				partes: [parte(x)],
				notas: [
					suyas.length
						? `${enumerar(nombres)} ${nombres.length > 1 ? 'pueden ser cualquier número: cada elección' : 'puede ser cualquier número: cada uno'} da una solución.`
						: 'Es la única solución.',
					...(conLetras(d) ? [CON_LETRAS] : [])
				]
			};
		},
		falla: ({ mensaje }) =>
			/no solution/.test(mensaje)
				? 'No tiene solución: las ecuaciones se contradicen. La x que más se acerca sale con (A^T A)^-1 A^T B, si A^T A tiene inversa.'
				: ''
	}
];

/** La cuenta que se escribe con las dos, `2A + 3B`. */
export function cuentaLibre(texto: string, nodo: Nodo): Operacion {
	const suyas = (d: Datos) => Object.fromEntries(d.matrices.map((m) => [m.nombre, medidas(m)]));
	return {
		id: 'libre',
		texto: 'Calcular',
		titulo: () => texto,
		no(d) {
			try {
				const lado = ladoDe(nodo, suyas(d));
				medir(nodo, { ...suyas(d), I: [lado, lado] });
				return '';
			} catch (error) {
				return (error as Error).message;
			}
		},
		codigo(d, escritor: Escritor) {
			escritor.lado = ladoDe(nodo, suyas(d));
			const sinMatriz = !esMatriz(nodo) && ![...todos(nodo)].some(({ que }) => que === 'matriz');
			const cuenta = sinMatriz ? escritor.formula(nodo) : escritor.escribir(nodo);
			const ordenar = conMas(d) || letras(nodo).length || /\.exp\(\)/.test(cuenta);
			return ordenar
				? { de: ['simplify'], lineas: [`simplify(${cuenta})`], con: [nodo] }
				: { lineas: [cuenta], con: [nodo] };
		},
		enunciado(d) {
			const con = d.matrices.filter(({ nombre }) =>
				[...todos(nodo)].some((n) => n.que === 'matriz' && n.nombre === nombre)
			);
			const datos = con.map((m) => `${m.nombre} = ${enLatex(m)}`).filter((t) => t.length > 5);
			return `${datos.length ? `${datos.join(',\\; ')} \\;\\Rightarrow\\; ` : ''}${latex(nodo)}`;
		},
		falla: ({ tipo }) =>
			tipo === 'NonInvertibleMatrixError'
				? 'No se puede: hay que invertir una matriz cuyo determinante es 0.'
				: ''
	};
}
