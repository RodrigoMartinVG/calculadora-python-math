/** Lo que se hace con una ecuación, una desigualdad o varias a la vez. */
import {
	dibujarDiferencial,
	esDiferencial,
	fallaDiferencial,
	leerDiferencial,
	noSeDibuja,
	resolverDiferencial
} from './diferenciales.ts';
import { Escritor, latex, latexDe, variable } from './escribir.ts';
import { enTexto } from './formulas.ts';
import {
	frase,
	parte,
	sola,
	textoDe,
	trozos,
	type Codigo,
	type Datos,
	type Ecuacion,
	type Lectura,
	type Operacion,
	type Respuesta
} from './operacion.ts';
import { ladosDe, laFuncion, letras, todos, type Nodo, type Relacion } from './papel.ts';
import {
	codigoDeCeros,
	conSenos,
	enSuelto,
	leerJuntas,
	leerSoluciones,
	otrosCeros,
	preguntaDominio,
	puedeFaltar,
	tramosCon,
	type Busca
} from './resolver.ts';

const todas = (d: Datos) => d.ecuaciones.flatMap(({ relaciones }) => relaciones);
const lados = (d: Datos) => ladosDe(todas(d));
const suyas = (d: Datos) => letras(...lados(d));
/** Las letras que se buscan. Las demás son números que no se saben. */
const buscadas = (d: Datos) => d.x.split(' ');
const conOtras = (d: Datos) => suyas(d).length > buscadas(d).length;
const igualdades = (d: Datos) => todas(d).every(({ signo }) => signo === '=');
/** «la ecuación 1», o «las dos». */
const cual = (d: Datos) =>
	d.ecuaciones.length > 1 ? 'las dos' : d.ecuaciones[0]!.nombre.replace('ecuacion_', 'ecuación ');
/** Todas en una lista, que es como las pide `sympy`. */
const enLista = (d: Datos) =>
	d.ecuaciones.length === 1
		? d.ecuaciones[0]!.relaciones.length > 1
			? d.ecuaciones[0]!.nombre
			: `[${d.ecuaciones[0]!.nombre}]`
		: `[${d.ecuaciones.map(({ nombre, relaciones }) => (relaciones.length > 1 ? `*${nombre}` : nombre)).join(', ')}]`;
const buscaDe = (d: Datos): Busca => {
	const { nombre } = d.ecuaciones[0]!;
	return { nombre, resta: `${nombre}.lhs - ${nombre}.rhs`, nodos: lados(d), x: d.x };
};

/* ---------- Qué letras se buscan ---------- */

/** Las que se suelen buscar, en este orden. Las demás suelen ser números que no se saben. */
const CORRIENTES = ['x', 'y', 'z', 'u', 'v', 'w', 't', 'n'];
const lugar = (letra: string) => {
	const i = CORRIENTES.indexOf(letra.split('_')[0]!);
	return i < 0 ? CORRIENTES.length : i;
};
/** Tantas letras como igualdades haya, y una por lo menos. */
export function loQueSeBusca(ecuaciones: Ecuacion[], elegidas: string[] = []) {
	const relaciones = ecuaciones.flatMap((una) => una.relaciones);
	const funcion = laFuncion(relaciones);
	if (funcion) return [funcion.nombre];
	const hay = letras(...ladosDe(relaciones));
	const valen = elegidas.filter((letra) => hay.includes(letra));
	if (valen.length) return valen.sort();
	const cuantas = Math.max(1, relaciones.filter(({ signo }) => signo === '=').length);
	return hay
		.toSorted((a, b) => lugar(a) - lugar(b))
		.slice(0, cuantas)
		.sort();
}

/* ---------- Resolver ---------- */

const SIN_LETRAS = 'No hay ninguna letra que buscar.';
const SIN_DERIVADAS = 'Aquí se busca un número, y con derivadas se busca una función: «Resolver».';
const esVerdad = (d: Datos) => !suyas(d).length;
/** Si se resuelve una sola, con su propia forma. */
const esUna = (d: Datos) => todas(d).length === 1;

const restaDe = ({ a, b }: Relacion): Nodo => ({ que: 'resta', a, b });
const esPolinomio = (nodo: Nodo) =>
	[...todos(nodo)].every((uno) => {
		if (!letras(uno).length) return true;
		if (uno.que === 'entre') return !letras(uno.b).length;
		if (uno.que === 'elevado') return uno.b.que === 'numero' && /^\d+$/.test(uno.b.texto);
		return /^(letra|menos|mas|resta|por)$/.test(uno.que);
	});

/** Cuánto tarda en repetirse lo que lleva senos y cosenos: de eso, `sympy` da solo una vuelta. */
const preguntaVuelta = (d: Datos) =>
	conSenos(lados(d)) && suyas(d).length === 1 && esUna(d)
		? {
				de: ['periodicity'],
				expresion: `str(periodicity(${buscaDe(d).resta}, ${variable(d.x)}))`
			}
		: null;
const vuelta = (respuesta: string | null) => /^'(.*pi.*)'$/.exec(respuesta ?? '')?.[1] ?? '';

function resolver(d: Datos, respuesta: string | null): Codigo {
	if (esVerdad(d))
		return esUna(d)
			? { de: ['simplify'], lineas: [`simplify(${d.ecuaciones[0]!.nombre})`] }
			: { de: ['simplify'], lineas: [`all(simplify(una) for una in ${enLista(d)})`] };
	const x = variable(d.x);
	if (esUna(d) && igualdades(d)) return codigoDeCeros(buscaDe(d), respuesta);
	if (igualdades(d)) {
		const busca = buscadas(d).map(variable);
		const fila =
			busca.length > 1
				? `[[una.get(letra, letra) for letra in (${busca.join(', ')})] for una in soluciones]`
				: `[[una.get(${busca[0]}, ${busca[0]})] for una in soluciones]`;
		return {
			de: ['solve'],
			lineas: [`soluciones = solve(${enLista(d)}, [${busca.join(', ')}], dict=True)`, fila]
		};
	}
	if (esUna(d)) {
		const suya = vuelta(respuesta);
		return {
			de: ['S', 'solveset'],
			lineas: [
				...(suya ? [`# Solo una vuelta: se repite cada ${enSuelto(suya)}.`] : []),
				`solveset(${d.ecuaciones[0]!.nombre}, ${x}, S.Reals)`
			]
		};
	}
	return {
		de: ['Intersection', 'S', 'solveset'],
		lineas: [`Intersection(*[solveset(una, ${x}, S.Reals) for una in ${enLista(d)}])`]
	};
}

const siempre = (d: Datos) =>
	puedeFaltar(lados(d))
		? 'Se cumple siempre que los dos lados tengan valor.'
		: 'Se cumple siempre, con cualquier número real.';
/** Sin ninguna solución a la vista, puede ser que lo cumplan todos los números: `x + y = y + x`. */
const siSonIguales = (d: Datos): Codigo => ({
	de: ['simplify'],
	lineas: [
		'# No da ninguna. Si los dos lados son lo mismo, es que valen todas.',
		`all(simplify(una) == True for una in ${enLista(d)})`
	],
	leer: (lectura) =>
		frase(
			textoDe(lectura) === 'True'
				? siempre(d)
				: esUna(d)
					? 'No tiene solución con números reales.'
					: 'No tienen ninguna solución a la vez, con números reales.'
		)
});
/** Si se cumple siempre o nunca, sympy no guarda la ecuación: pone `True` o `False`. */
const SIN_LADOS = ({ mensaje }: { mensaje: string }) =>
	/BooleanTrue/.test(mensaje)
		? 'Se cumple siempre, con cualquier número real.'
		: /BooleanFalse/.test(mensaje)
			? 'No se cumple nunca, con números reales.'
			: '';

function leerResuelto(lectura: Lectura, d: Datos, respuesta: string | null): Respuesta {
	const texto = textoDe(lectura);
	if (esVerdad(d)) {
		if (!/^(True|False)$/.test(texto)) return frase('sympy no lo sabe con seguridad.');
		return { frase: texto === 'True' ? 'Es verdad.' : 'Es falso.', partes: [], notas: [] };
	}
	const nunca = igualdades(d)
		? 'No tiene solución con números reales.'
		: 'No se cumple nunca, con números reales.';
	if (igualdades(d) && !esUna(d)) {
		const leida = leerJuntas(lectura, buscadas(d), conOtras(d));
		// Con ecuaciones corrientes las encuentra todas. Con senos o exponenciales, no siempre.
		if (!lados(d).every(esPolinomio))
			leida.notas.push(
				'Puede haber más: con estas funciones, sympy no siempre las encuentra todas.'
			);
		return leida;
	}
	if (/ConditionSet|Intersection/.test(texto))
		return frase(
			'sympy no sabe resolverla.',
			'Dibújala: se ve dónde se cumple, y de ahí sale por dónde buscar.'
		);
	const leida = leerSoluciones(lectura, d.x, { siempre: siempre(d), nunca, varias: conOtras(d) });
	const suya = igualdades(d) ? '' : vuelta(respuesta);
	if (suya && leida.partes.length)
		leida.notas.push(`Esto es una sola vuelta. Se repite cada ${enSuelto(suya)}.`);
	if (conOtras(d) && conSenos(lados(d)))
		leida.notas.push('Con senos y cosenos hay más: estas son las de una vuelta.');
	return leida;
}
/** Lo que impide resolverlas, antes de pulsar. */
function noSeResuelve(d: Datos) {
	if (esDiferencial(d))
		return d.ecuaciones.length > 1 ? 'Con derivadas se resuelven de una en una.' : '';
	if (esVerdad(d) || igualdades(d)) return '';
	if (suyas(d).length === 1) return '';
	return 'Una desigualdad solo se resuelve si hay una sola letra. Con dos, se dibuja.';
}

const RESOLVER = {
	no: noSeResuelve,
	pregunta: (d: Datos) => {
		if (esVerdad(d) || esDiferencial(d)) return null;
		return esUna(d) && igualdades(d) ? preguntaDominio(buscaDe(d)) : preguntaVuelta(d);
	},
	codigo: (d: Datos, escritor: Escritor, respuesta: string | null) =>
		esDiferencial(d) ? resolverDiferencial(d, escritor) : resolver(d, respuesta),
	otra(dado, d) {
		if (esVerdad(d) || esDiferencial(d)) return null;
		if (igualdades(d)) {
			const ninguna = !dado.error && dado.lectura?.varios?.length === 0;
			if (ninguna && (conOtras(d) || !esUna(d))) return siSonIguales(d);
			if (esUna(d)) return otrosCeros(buscaDe(d), dado);
			if (dado.error?.tipo !== 'NotImplementedError' || conOtras(d)) return null;
			const busca = buscadas(d).map(variable);
			if (busca.length !== todas(d).length) return null;
			return {
				de: ['nsolve'],
				lineas: [
					`cerca = nsolve(${enLista(d)}, [${busca.join(', ')}], [${busca.map(() => 1).join(', ')}])`,
					'[list(cerca)]'
				],
				nota: 'Con decimales, porque no se sabe despejar. Es la que hay más a mano desde 1.'
			};
		}
		if (!esUna(d) || !/ConditionSet|Intersection/.test(dado.texto)) return null;
		const [suya] = todas(d) as [Relacion];
		const busca = buscaDe(d);
		if (esPolinomio(restaDe(suya)) && suya.signo !== '=')
			return {
				de: ['Poly', 'solve_poly_inequality', 'Union'],
				lineas: [
					`polinomio = Poly(${busca.resta}, ${variable(d.x)})`,
					`Union(*solve_poly_inequality(polinomio, "${suya.signo}"))`
				]
			};
		return tramosCon(busca, suya.signo.length > 1);
	},
	enunciado: (d: Datos) => latexDe(todas(d)),
	leer: (lectura: Lectura, d: Datos, respuesta: string | null) =>
		esDiferencial(d) ? leerDiferencial(lectura, d) : leerResuelto(lectura, d, respuesta),
	falla(error: { tipo: string; mensaje: string }, d: Datos) {
		if (esDiferencial(d)) return fallaDiferencial();
		return error.tipo === 'NotImplementedError'
			? 'sympy no sabe resolverlo. Dibújalo: se ve más o menos dónde están.'
			: '';
	}
} satisfies Partial<Operacion>;

/* ---------- Dibujar ---------- */

const CAMPOS = [
	{ id: 'a', antes: 'de', de: '-5' },
	{ id: 'b', antes: 'a', de: '5' }
];
function dibujar(d: Datos, escritor: Escritor): Codigo {
	if (esDiferencial(d)) return dibujarDiferencial(d, escritor);
	const [a, b] = [escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)];
	const suyos = suyas(d).map(variable);
	const { nombre } = d.ecuaciones[0]!;
	if (suyos.length === 1)
		return {
			de: ['plot'],
			lineas: [
				`plot(${nombre}.lhs, ${nombre}.rhs, (${suyos[0]}, ${a}, ${b}), ylabel="", legend=True)`
			]
		};
	const [x, y] = suyos;
	return {
		de: ['lambdify', ...(igualdades(d) ? [] : ['Eq'])],
		trae: ['import matplotlib.pyplot as plt', 'from numpy import linspace, meshgrid'],
		lineas: [
			`lado = linspace(float(${a}), float(${b}), 400)`,
			'rejilla = meshgrid(lado, lado)',
			`for una, color in zip(${enLista(d)}, ["C0", "C1", "C2", "C3", "C4", "C5"]):`,
			'    # Se cumple donde lo de la izquierda menos lo de la derecha es 0.',
			`    resta = lambdify((${x}, ${y}), una.lhs - una.rhs)(*rejilla)`,
			'    plt.contour(*rejilla, resta, [0], colors=color)',
			...(igualdades(d)
				? []
				: [
						'    if una.func != Eq:',
						`        cumple = lambdify((${x}, ${y}), una)(*rejilla)`,
						'        plt.contourf(*rejilla, cumple, [0.5, 1], colors=color, alpha=0.25)'
					]),
			`plt.xlabel("${suyas(d)[0]}")`,
			`plt.ylabel("${suyas(d)[1]}")`,
			'plt.axis("scaled")',
			'plt.grid()'
		]
	};
}
const DIBUJAR = {
	texto: 'Dibujar',
	campos: CAMPOS,
	codigo: dibujar,
	falla: SIN_LADOS,
	enunciado: (d: Datos) => latexDe(todas(d)),
	leer: (_: Lectura, d: Datos): Respuesta => ({
		partes: [],
		notas: suyas(d).length === 1 ? ['Se cumple donde las dos curvas se cortan.'] : []
	})
} satisfies Partial<Operacion>;

export const CON_UNA: Operacion[] = [
	{
		...RESOLVER,
		id: 'resolver',
		texto: 'Resolver',
		busca: [
			'Resolver una ecuación',
			'despejar, sistema, inecuación, desigualdad, segundo grado, incógnita, ecuación diferencial'
		],
		titulo: (d) =>
			esVerdad(d)
				? `¿Es verdad la ${cual(d)}?`
				: `${igualdades(d) ? 'Solución de' : 'Dónde se cumple'} la ${cual(d)}`
	},
	{
		...DIBUJAR,
		id: 'dibujar',
		busca: ['Dibujar una ecuación', 'curva, círculo, implícita, región'],
		titulo: (d) => `Gráfica de la ${cual(d)}`,
		falla: (error, d) => (esDiferencial(d) ? fallaDiferencial() : SIN_LADOS(error)),
		no: (d) => {
			if (esDiferencial(d)) return noSeDibuja(d);
			const cuantas = suyas(d).length;
			if (!cuantas) return SIN_LETRAS;
			if (cuantas > 2) return 'Se dibuja con una letra o con dos, y aquí hay más.';
			return cuantas === 1 && !esUna(d) ? 'Con varias a la vez hacen falta dos letras.' : '';
		},
		leer: (_, d) => ({
			partes: [],
			notas:
				suyas(d).length > 1 || esDiferencial(d)
					? []
					: [
							igualdades(d)
								? 'Se cumple donde se cortan las dos líneas.'
								: 'Se cumple donde una línea va por encima de la otra.'
						]
		})
	},
	{
		id: 'probar',
		texto: 'Probar con',
		busca: ['Probar si un número cumple una ecuación', 'comprobar, sustituir'],
		campos: [{ id: 'a', antes: '', de: '2' }],
		titulo: (d) => `¿Se cumple la ${cual(d)} con ${d.x} = ${enTexto(d, 'a')}?`,
		no: (d) =>
			esDiferencial(d)
				? SIN_DERIVADAS
				: !suyas(d).length
					? SIN_LETRAS
					: !esUna(d)
						? 'Se prueba de una en una.'
						: suyas(d).length > 1
							? 'Con varias letras no basta un número.'
							: '',
		codigo(d, escritor) {
			const { nombre } = d.ecuaciones[0]!;
			const pone = `.subs(${variable(d.x)}, ${escritor.escribir(d.campos.a!)})`;
			return {
				de: ['simplify'],
				lineas: [
					`izquierda, derecha = ${nombre}.lhs${pone}, ${nombre}.rhs${pone}`,
					`simplify(${nombre}${pone}), simplify(izquierda), simplify(derecha)`
				]
			};
		},
		enunciado: (d) => `${latexDe(todas(d))},\\quad ${d.x} = ${latex(d.campos.a!)}`,
		falla: SIN_LADOS,
		leer(lectura) {
			const [respuesta, izquierda, derecha] = trozos(lectura) as [Lectura, Lectura, Lectura];
			const dicho = { True: 'Sí, se cumple.', False: 'No se cumple.' }[textoDe(respuesta)];
			return {
				frase: dicho ?? 'sympy no lo sabe con seguridad.',
				partes: [
					parte(izquierda, '\\text{A la izquierda}'),
					parte(derecha, '\\text{A la derecha}')
				],
				notas: /\b(zoo|nan)\b/.test(textoDe(lectura)) ? ['Ahí se divide entre 0.'] : []
			};
		}
	},
	{
		id: 'complejas',
		texto: 'También con complejos',
		busca: ['Soluciones complejas de una ecuación', 'raíces complejas'],
		mas: true,
		titulo: (d) => `Solución de la ${cual(d)}, con números complejos`,
		no: (d) =>
			esDiferencial(d)
				? SIN_DERIVADAS
				: !suyas(d).length
					? SIN_LETRAS
					: esUna(d) && igualdades(d)
						? ''
						: 'Solo con una ecuación, y con su signo igual.',
		codigo: (d) => ({
			de: ['solve'],
			complejas: true,
			lineas: [`solve(${d.ecuaciones[0]!.nombre}, ${variable(d.x)})`]
		}),
		enunciado: (d) => latexDe(todas(d)),
		leer(lectura, d) {
			const leida = leerSoluciones(lectura, d.x, {
				siempre: 'Se cumple siempre.',
				nunca: 'sympy no encuentra ninguna, tampoco con complejos.',
				varias: conOtras(d)
			});
			if (leida.partes.length && !lados(d).every(esPolinomio))
				leida.notas.push('Puede haber más: con estas funciones, sympy no siempre las da todas.');
			return leida;
		},
		falla: () => 'sympy no sabe resolverla con complejos.'
	},
	{
		id: 'cerca',
		texto: 'Buscar cerca de',
		busca: ['Resolver una ecuación con decimales', 'aproximar, numérica, newton'],
		mas: true,
		campos: [{ id: 'a', antes: '', de: '1' }],
		titulo: (d) => `Solución de la ${cual(d)} cerca de ${enTexto(d, 'a')}`,
		no: (d) => {
			if (esDiferencial(d)) return SIN_DERIVADAS;
			if (!suyas(d).length) return SIN_LETRAS;
			if (!igualdades(d)) return 'Solo con ecuaciones, y no con desigualdades.';
			return suyas(d).length === todas(d).length
				? ''
				: `Hacen falta tantas ecuaciones como letras: hay ${todas(d).length} y ${suyas(d).length}.`;
		},
		codigo(d, escritor) {
			const a = escritor.escribir(d.campos.a!);
			const suyos = suyas(d).map(variable);
			return {
				de: ['nsolve'],
				lineas: esUna(d)
					? [`nsolve(${buscaDe(d).resta}, ${suyos[0]}, ${a})`]
					: [
							`list(nsolve(${enLista(d)}, [${suyos.join(', ')}], [${suyos.map(() => a).join(', ')}]))`
						]
			};
		},
		enunciado: (d) => latexDe(todas(d)),
		leer: (lectura, d) => ({
			partes: trozos(lectura).map((una, i) => parte(una, suyas(d)[i])),
			notas: ['Con decimales. Desde otro punto puede salir otra.']
		}),
		falla: (error) => SIN_LADOS(error) || 'Desde ahí no llega a ninguna. Prueba con otro número.'
	},
	{
		id: 'implicita',
		texto: 'Derivada implícita',
		busca: ['Derivada implícita de una curva', 'dy/dx, sin despejar, pendiente, tangente'],
		mas: true,
		titulo: (d) => `Pendiente de la curva de la ${cual(d)}`,
		no: (d) =>
			esDiferencial(d) || !esUna(d) || !igualdades(d)
				? 'Solo con una ecuación corriente, como x^2 + y^2 = 1.'
				: suyas(d).length === 2
					? ''
					: 'Tiene que tener dos letras, como x e y.',
		codigo(d) {
			const [x, y] = suyas(d).map(variable);
			return {
				de: ['idiff'],
				lineas: [`idiff(${buscaDe(d).resta}, ${y}, ${x})`]
			};
		},
		enunciado: (d) => `${latexDe(todas(d))},\\quad \\frac{d${suyas(d)[1]}}{d${suyas(d)[0]}}`,
		falla: SIN_LADOS,
		leer: (lectura, d) =>
			sola(
				lectura,
				`Es cuánto sube la curva en cada uno de sus puntos: pon su ${suyas(d)[0]} y su ${suyas(d)[1]}.`
			)
	}
];

export const CON_DOS: Operacion[] = [
	{
		...RESOLVER,
		id: 'juntas',
		texto: 'Resolverlas juntas',
		busca: ['Resolver un sistema de ecuaciones', 'dos ecuaciones a la vez'],
		titulo: (d) =>
			esVerdad(d) ? '¿Son verdad las dos?' : 'Lo que cumple las dos ecuaciones a la vez'
	},
	{
		...DIBUJAR,
		id: 'dibujar_juntas',
		texto: 'Dibujarlas',
		titulo: () => 'Gráfica de las dos ecuaciones',
		no: (d) =>
			esDiferencial(d)
				? 'Con derivadas se dibujan de una en una.'
				: suyas(d).length === 2
					? ''
					: 'Entre las dos tienen que tener dos letras, como x e y.',
		leer: (_, d) => ({
			partes: [],
			notas: igualdades(d) ? ['Se cumplen las dos donde se cortan.'] : []
		})
	}
];
