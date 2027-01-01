/** Lo que se hace con una fórmula o con dos, con `sympy`. */
import { Escritor, latex, variable } from './escribir.ts';
import {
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
import { letras, type Nodo } from './papel.ts';

const una = ({ formulas }: Datos) => formulas[0]!;
const f = (d: Datos) => una(d).nombre;
const enPapel = (d: Datos) => latex(una(d).nodo);
const entreParentesis = (d: Datos) =>
	/^(mas|resta|menos)$/.test(una(d).nodo.que) ? `\\left(${enPapel(d)}\\right)` : enPapel(d);
const suyas = (d: Datos) => letras(...d.formulas.map(({ nodo }) => nodo));
const sinLetras = (d: Datos) => (suyas(d).length ? '' : `${f(d)} no tiene ninguna letra.`);
const esInfinito = (nodo: Nodo): boolean =>
	nodo.que === 'menos' ? esInfinito(nodo.de) : nodo.que === 'constante' && nodo.nombre === 'oo';

/** Una cuenta y, si cambia, la misma ya simplificada. */
const ySimple = (cuenta: string, nombre: string) => ({
	de: ['simplify'],
	lineas: [`${nombre} = ${cuenta}`, `${nombre}, simplify(${nombre})`]
});
function conSimple(lectura: Lectura, ...notas: string[]): Respuesta {
	const [primera, simple] = trozos(lectura) as [Lectura, Lectura];
	// La simplificada, solo si es otra y no es más larga.
	const [antes, despues] = [textoDe(primera), textoDe(simple)];
	const vale = antes !== despues && despues.length <= antes.length;
	return { partes: [parte(primera), ...(vale ? [parte(simple)] : [])], notas };
}
const sinResolver = (lectura: Lectura, que: string) =>
	new RegExp(`\\b${que}\\(`).test(textoDe(lectura));
/** Lo que no da un número: se divide entre 0, o va dando vueltas. */
const sinNumero = (lectura: Lectura) => /\b(zoo|nan)\b/.test(textoDe(lectura));
/** La que se escribe igual que entró. */
const igual = (d: Datos, lectura: Lectura, dicho: string) =>
	latex(una(d).nodo).replaceAll(/\s|\\left|\\right/g, '') ===
	(parte(lectura).formula ?? '').replaceAll(/\s|\\left|\\right|\{(?=\\left)|(?<=\))\}/g, '')
		? [dicho]
		: [];

const LOGARITMO = 'Donde lo de dentro de un logaritmo es negativo, vale con su valor absoluto.';
const CONSTANTE = 'Más una constante: si le sumas cualquier número, también vale.';
const DESDE = [-10, 10] as const;
/** La letra de lo que hay desde un punto. Casi siempre, h. */
const pasoDe = (d: Datos) => (suyas(d).includes('h') ? 't' : 'h');
/** De una gráfica no hay nada que leer. */
const sinMas = (): Respuesta => ({ partes: [], notas: [] });

/** Busca dónde cruza el cero, con decimales: para lo que no se sabe despejar. */
const ceroACero = (d: Datos) => {
	const x = variable(d.x);
	const [a, b] = DESDE;
	return {
		de: ['lambdify', 'nsolve'],
		trae: ['from itertools import pairwise', 'from numpy import linspace'],
		lineas: [
			`altura = lambdify(${x}, ${f(d)})`,
			'# Entre dos puntos seguidos en los que cambia de signo hay un cero.',
			`puntos = linspace(${a}, ${b}, 2000)`,
			'cruces = [(a, b) for a, b in pairwise(puntos) if altura(a) * altura(b) < 0]',
			`ceros = [nsolve(${f(d)}, ${x}, cruce, solver="bisect", verify=False) for cruce in cruces]`,
			'# También cambia de signo al saltar de −∞ a ∞, y eso no es un cero.',
			`[cero for cero in ceros if abs(${f(d)}.subs(${x}, cero)) < 1e-6]`
		]
	};
};

/** Por lo que se divide en un cociente de polinomios. Nada, si hay algo más que polinomios. */
function divisores(nodo: Nodo): Nodo[] | null {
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
/** Los puntos donde se dividía entre 0 y que al simplificar ya no se ven: el 1 de (x² − 1)/(x − 1). */
function perdidos(d: Datos) {
	const suyos = (divisores(una(d).nodo) ?? []).filter((nodo) => letras(nodo).length);
	if (!suyos.length || suyas(d).length > 1) return null;
	const x = variable(suyas(d)[0]!);
	const entre = suyos.map((nodo) => new Escritor().escribir(nodo)).join(', ');
	const ceros = `{r for uno in [${entre}] for p in [numer(together(uno))] if p.has(${x}) for r in real_roots(p)}`;
	const sigue = `abs(denom(together(simplify(${f(d)}))).subs(${x}, r).evalf()) > 1e-9`;
	const escrito = 'str(r) if r.is_rational else f"≈ {float(r):.6g}"';
	return {
		de: ['denom', 'numer', 'real_roots', 'simplify', 'together'],
		expresion: `" y ".join(${escrito} for r in sorted(${ceros}) if ${sigue})`
	};
}
const sinEsos = (d: Datos, puntos: string | null) => {
	const suyos = /^'(.+)'$/.exec(puntos ?? '')?.[1]?.replaceAll('-', '−');
	return suyos
		? [`En ${suyas(d)[0]} = ${suyos}, ${f(d)} no tiene valor: se divide entre 0. Aquí ya no se ve.`]
		: [];
};

const SIMPLIFICAR: Operacion = {
	id: 'simplificar',
	texto: 'Simplificar',
	busca: ['Simplificar una fórmula', 'hacer una cuenta con fracciones'],
	titulo: (d) => (suyas(d).length ? `${f(d)} simplificada` : 'Cuenta'),
	codigo: (d) => ({ de: ['simplify'], lineas: [`simplify(${f(d)})`] }),
	enunciado: enPapel,
	pregunta: perdidos,
	leer: (lectura, d, puntos) =>
		sinNumero(lectura)
			? frase('No tiene valor: se divide entre 0.')
			: sola(
					lectura,
					...(suyas(d).length ? igual(d, lectura, 'Ya estaba simplificada.') : []),
					...sinEsos(d, puntos)
				)
};

export const CON_UNA: Operacion[] = [
	SIMPLIFICAR,
	{
		id: 'desarrollar',
		texto: 'Desarrollar',
		busca: ['Desarrollar una fórmula', 'quitar paréntesis, expandir'],
		titulo: (d) => `${f(d)} sin paréntesis`,
		no: sinLetras,
		codigo: (d) => ({ de: ['expand'], lineas: [`expand(${f(d)})`] }),
		enunciado: enPapel,
		leer: (lectura, d) => sola(lectura, ...igual(d, lectura, 'No hay nada que desarrollar.'))
	},
	{
		id: 'factorizar',
		texto: 'Factorizar',
		busca: ['Factorizar un polinomio', 'fórmula, descomponer'],
		titulo: (d) => `${f(d)} como un producto`,
		no: sinLetras,
		codigo: (d) => ({ de: ['factor'], lineas: [`factor(${f(d)})`] }),
		enunciado: enPapel,
		leer: (lectura, d) =>
			sola(lectura, ...igual(d, lectura, 'No se puede con números enteros o fracciones.'))
	},
	{
		id: 'derivar',
		texto: 'Derivar',
		busca: ['Derivar una función', 'derivada'],
		titulo: (d) => `Derivada de ${f(d)}`,
		no: sinLetras,
		codigo: (d) => ({
			de: ['diff', 'simplify'],
			lineas: ySimple(`diff(${f(d)}, ${variable(d.x)})`, 'derivada').lineas
		}),
		enunciado: (d) => `\\frac{d}{d${d.x}} ${entreParentesis(d)}`,
		leer: (lectura) => conSimple(lectura)
	},
	{
		id: 'integrar',
		texto: 'Integrar',
		busca: ['Integrar una función', 'integral, primitiva, antiderivada'],
		titulo: (d) => `Integral de ${f(d)}`,
		no: sinLetras,
		codigo: (d) => ({ de: ['integrate'], lineas: [`integrate(${f(d)}, ${variable(d.x)})`] }),
		enunciado: (d) => `\\int ${entreParentesis(d)}\\, d${d.x}`,
		leer(lectura) {
			if (sinResolver(lectura, 'Integral'))
				return frase(
					'sympy no encuentra una fórmula para esta integral.',
					'Puede que no exista con las funciones corrientes. Entre dos números sí se calcula: prueba «Integrar de… a…».'
				);
			const texto = textoDe(lectura);
			return sola(
				lectura,
				CONSTANTE,
				...(/\blog\((?!\w*\*\*2)/.test(texto) && !/log\(Abs/.test(texto) ? [LOGARITMO] : [])
			);
		}
	},
	{
		id: 'integral',
		texto: 'Integrar',
		busca: ['Área debajo de una función', 'integral definida'],
		campos: [
			{ id: 'a', antes: 'de', de: '0' },
			{ id: 'b', antes: 'a', de: '1' }
		],
		titulo: (d) => `Integral de ${f(d)}, de ${enTexto(d, 'a')} a ${enTexto(d, 'b')}`,
		no: sinLetras,
		codigo: (d, escritor) => {
			const [a, b] = [escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)];
			return { de: ['integrate'], lineas: [`integrate(${f(d)}, (${variable(d.x)}, ${a}, ${b}))`] };
		},
		enunciado: (d) =>
			`\\int_{${latex(d.campos.a!)}}^{${latex(d.campos.b!)}} ${entreParentesis(d)}\\, d${d.x}`,
		leer(lectura) {
			if (sinNumero(lectura))
				return frase(
					'No tiene un valor.',
					'En algún punto de ese intervalo la fórmula se va a infinito, y las dos mitades no se compensan.'
				);
			if (sinResolver(lectura, 'Integral')) {
				const suya = parte(lectura);
				return suya.decimal
					? {
							partes: [{ formula: suya.decimal }],
							notas: ['Con decimales: sympy no encuentra su valor exacto.']
						}
					: frase('sympy no encuentra su valor.');
			}
			return sola(lectura, ...(/^-?oo$/.test(textoDe(lectura)) ? ['El área no tiene fin.'] : []));
		}
	},
	{
		id: 'limite',
		texto: 'Límite',
		busca: ['Límite de una función', 'tiende a infinito'],
		campos: [{ id: 'a', antes: 'en', de: '0' }],
		titulo: (d) => `Límite de ${f(d)} en ${enTexto(d, 'a')}`,
		no: sinLetras,
		codigo(d, escritor) {
			const [x, a] = [variable(d.x), escritor.escribir(d.campos.a!)];
			return {
				de: ['limit'],
				lineas: esInfinito(d.campos.a!)
					? [`limit(${f(d)}, ${x}, ${a})`]
					: [`limit(${f(d)}, ${x}, ${a}, "-"), limit(${f(d)}, ${x}, ${a}, "+")`]
			};
		},
		enunciado: (d) => `\\lim_{${d.x} \\to ${latex(d.campos.a!)}} ${entreParentesis(d)}`,
		leer(lectura, d) {
			const [izquierda, derecha = izquierda] = trozos(lectura) as [Lectura, Lectura?];
			if (/AccumBounds/.test(textoDe(lectura)))
				return frase(
					'No tiene límite: da vueltas sin parar.',
					'Nunca se queda cerca de un solo número.'
				);
			if (sinResolver(lectura, 'Limit')) return frase('sympy no sabe calcular este límite.');
			if (textoDe(izquierda) === textoDe(derecha!)) return sola(izquierda);
			const a = latex(d.campos.a!);
			return {
				frase: 'No tiene límite: por cada lado va a un sitio.',
				sin: true,
				partes: [
					parte(izquierda, `\\lim_{${d.x} \\to ${a}^{-}}`),
					parte(derecha!, `\\lim_{${d.x} \\to ${a}^{+}}`)
				],
				notas: []
			};
		}
	},
	{
		id: 'taylor',
		texto: 'Taylor',
		busca: ['Desarrollo de Taylor de una función', 'maclaurin, serie, aproximar'],
		campos: [
			{ id: 'a', antes: 'en', de: '0' },
			{ id: 'n', antes: 'grado', de: '5', entero: [0, 30] }
		],
		titulo: (d) => `Taylor de ${f(d)} en ${enTexto(d, 'a')}, hasta el grado ${enTexto(d, 'n')}`,
		no: sinLetras,
		codigo(d, escritor) {
			const [x, a] = [variable(d.x), escritor.escribir(d.campos.a!)];
			// A sympy se le dice dónde parar, y no el último grado que se quiere.
			const hasta = Number(latex(d.campos.n!)) + 1;
			if (a === '0') return { de: ['series'], lineas: [`series(${f(d)}, ${x}, 0, ${hasta})`] };
			// Con x, sympy separa el −1 de x − 1, y las potencias no se reconocen.
			const h = pasoDe(d);
			return {
				de: ['series'],
				letras: [h],
				lineas: [
					`# ${h} es lo que hay desde ese punto hasta ${x}.`,
					`series(${f(d)}.subs(${x}, ${a} + ${h}), ${h}, 0, ${hasta})`
				]
			};
		},
		enunciado: enPapel,
		leer(lectura, d) {
			const a = d.campos.a!;
			const suya = parte(lectura);
			if (new Escritor().escribir(a) !== '0') {
				const h = new RegExp(`\\b${pasoDe(d)}\\b`, 'g');
				const resta: Nodo = { que: 'resta', a: { que: 'letra', nombre: d.x }, b: a };
				suya.formula = suya.formula.replace(h, () => `\\left(${latex(resta)}\\right)`);
				suya.texto = suya.texto?.replace(h, () => `(${new Escritor().escribir(resta)})`);
			}
			return {
				partes: [suya],
				notas: /\bO\(/.test(textoDe(lectura))
					? ['O(…) es lo que falta. Cerca de ese punto, casi nada.']
					: igual(d, lectura, 'Se queda igual: o ya es un polinomio, o ahí no tiene desarrollo.')
			};
		},
		falla: () => 'sympy no encuentra su desarrollo en ese punto.'
	},
	{
		id: 'sumar',
		texto: 'Sumar',
		busca: ['Sumar una serie', 'sumatorio, suma infinita'],
		campos: [
			{ id: 'a', antes: 'de', de: '1' },
			{ id: 'b', antes: 'a', de: '∞' }
		],
		titulo: (d) => `Suma de ${f(d)}, de ${enTexto(d, 'a')} a ${enTexto(d, 'b')}`,
		no: sinLetras,
		codigo(d, escritor) {
			const [a, b] = [escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)];
			return { de: ['summation'], lineas: [`summation(${f(d)}, (${variable(d.x)}, ${a}, ${b}))`] };
		},
		enunciado: (d) =>
			`\\sum_{${d.x}=${latex(d.campos.a!)}}^{${latex(d.campos.b!)}} ${entreParentesis(d)}`,
		leer(lectura) {
			if (sinNumero(lectura)) return frase('No tiene valor: algún sumando divide entre 0.');
			if (sinResolver(lectura, 'Sum'))
				return frase(
					'sympy no encuentra cuánto da esta suma.',
					'Puede que no se acerque a ningún número. Prueba con un final, como 1000.'
				);
			return sola(
				lectura,
				...(/^-?oo$/.test(textoDe(lectura))
					? ['Crece sin límite: no se acerca a ningún número.']
					: [])
			);
		}
	},
	{
		id: 'valor',
		texto: 'Valor',
		busca: ['Valor de una función en un punto', 'evaluar, sustituir'],
		campos: [{ id: 'a', antes: 'en', de: '2' }],
		titulo: (d) => `${f(d)} en ${d.x} = ${enTexto(d, 'a')}`,
		no: sinLetras,
		codigo: (d, escritor) => ({
			de: ['simplify'],
			lineas: [`simplify(${f(d)}.subs(${variable(d.x)}, ${escritor.escribir(d.campos.a!)}))`]
		}),
		enunciado: (d) => `${f(d)}\\left(${latex(d.campos.a!)}\\right)`,
		leer: (lectura, d) =>
			sinNumero(lectura)
				? frase(
						'Ahí no tiene valor: se divide entre 0.',
						`Mira a qué se acerca con «Límite en ${enTexto(d, 'a')}».`
					)
				: sola(
						lectura,
						...(/\bI\b/.test(textoDe(lectura)) ? ['Ahí da un número complejo, y no uno real.'] : [])
					)
	},
	{
		id: 'ceros',
		texto: 'Dónde vale cero',
		busca: ['Dónde vale cero una función', 'raíces, resolver una ecuación, despejar'],
		titulo: (d) => `Dónde vale cero ${f(d)}`,
		no: sinLetras,
		pregunta: (d) => ({
			de: ['Poly'],
			expresion: `str(Poly(${f(d)}, ${variable(d.x)}).domain) if ${f(d)}.is_polynomial(${variable(d.x)}) and ${f(d)}.has(${variable(d.x)}) else ""`
		}),
		codigo(d, _, dominio) {
			const x = variable(d.x);
			if (/^'(ZZ|QQ)'$/.test(dominio ?? ''))
				return { de: ['real_roots'], lineas: [`real_roots(${f(d)})`] };
			if (suyas(d).length > 1) return { de: ['solve'], lineas: [`solve(${f(d)}, ${x})`] };
			return { de: ['S', 'solveset'], lineas: [`solveset(${f(d)}, ${x}, S.Reals)`] };
		},
		otra: (texto, d) =>
			suyas(d).length === 1 && /ConditionSet|Intersection|Complement|CRootOf.*Union/.test(texto)
				? ceroACero(d)
				: null,
		enunciado: (d) => `${enPapel(d)} = 0`,
		leer(lectura, d) {
			const texto = textoDe(lectura);
			if (texto === 'Reals') return frase('Vale cero siempre.');
			if (texto === 'EmptySet' || (lectura.varios && !lectura.varios.length))
				return frase('Nunca vale cero, con números reales.');
			if (!lectura.varios)
				return {
					partes: [{ ...parte(lectura, d.x), signo: '\\in' }],
					notas: /\bn\b|_n|ImageSet/.test(texto) ? ['Hay infinitos: uno por cada entero n.'] : []
				};
			// Los repetidos, una vez, y se dice cuántas salen.
			const textos = lectura.varios.map(textoDe);
			const distintos = lectura.varios.filter((_, i) => textos.indexOf(textos[i]!) === i);
			const veces = (uno: Lectura) => textos.filter((t) => t === textoDe(uno)).length;
			const repetidos = distintos.filter((uno) => veces(uno) > 1);
			return {
				partes: distintos.map((uno, i) =>
					parte(uno, distintos.length > 1 ? `${d.x}_{${i + 1}}` : d.x)
				),
				notas: [
					...repetidos.map(
						(uno) =>
							`El ${textoDe(uno)} sale ${veces(uno)} veces${veces(uno) % 2 ? '' : ': ahí la curva toca el cero sin cruzarlo'}.`
					),
					...(suyas(d).length > 1 ? ['Con letras: vale mientras no se divida entre 0.'] : [])
				]
			};
		}
	},
	{
		id: 'dibujar',
		texto: 'Dibujar',
		busca: ['Dibujar una función', 'gráfica, curva'],
		campos: [
			{ id: 'a', antes: 'de', de: '-5' },
			{ id: 'b', antes: 'a', de: '5' }
		],
		titulo: (d) => `Gráfica de ${f(d)}`,
		no: (d) =>
			sinLetras(d) ||
			(suyas(d).length > 1 ? `${f(d)} tiene varias letras: solo se dibuja con una.` : ''),
		codigo: (d, escritor) =>
			dibujo([f(d)], d, escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)),
		enunciado: enPapel,
		leer: sinMas
	},
	{
		id: 'derivar_n',
		texto: 'Derivar',
		busca: ['Derivar varias veces una función', 'segunda derivada'],
		mas: true,
		campos: [{ id: 'n', antes: 'veces', de: '2', entero: [1, 30] }],
		titulo: (d) => `Derivada número ${enTexto(d, 'n')} de ${f(d)}`,
		no: sinLetras,
		codigo: (d, escritor) => ({
			de: ['diff', 'simplify'],
			lineas: ySimple(
				`diff(${f(d)}, ${variable(d.x)}, ${escritor.escribir(d.campos.n!)})`,
				'derivada'
			).lineas
		}),
		enunciado: (d) =>
			`\\frac{d^{${latex(d.campos.n!)}}}{d${d.x}^{${latex(d.campos.n!)}}} ${entreParentesis(d)}`,
		leer: (lectura) => conSimple(lectura)
	},
	{
		id: 'fracciones',
		texto: 'Fracciones simples',
		busca: ['Separar en fracciones simples', 'fracciones parciales'],
		mas: true,
		titulo: (d) => `${f(d)} en fracciones simples`,
		no: sinLetras,
		codigo: (d) => ({ de: ['apart'], lineas: [`apart(${f(d)}, ${variable(d.x)})`] }),
		enunciado: enPapel,
		leer: (lectura, d) => sola(lectura, ...igual(d, lectura, 'No se puede separar más.')),
		falla: () => 'Solo se puede con una división de polinomios.'
	},
	{
		id: 'gradiente',
		texto: 'Gradiente y hessiana',
		busca: ['Gradiente y hessiana de una función', 'derivadas parciales, varias variables'],
		mas: true,
		titulo: (d) => `Gradiente y hessiana de ${f(d)}`,
		no: (d) =>
			suyas(d).length > 1
				? ''
				: `Hacen falta varias letras, y ${f(d)} tiene ${suyas(d).length || 'ninguna'}.`.replace(
						'tiene 1',
						'tiene una'
					),
		codigo(d) {
			const todas = suyas(d).map(variable).join(', ');
			return {
				de: ['diff', 'hessian', 'Matrix'],
				lineas: [
					`gradiente = Matrix([diff(${f(d)}, letra) for letra in (${todas})])`,
					`gradiente, hessian(${f(d)}, (${todas}))`
				]
			};
		},
		enunciado: (d) => `${f(d)} = ${enPapel(d)}`,
		leer(lectura, d) {
			const [gradiente, hessiana] = trozos(lectura) as [Lectura, Lectura];
			return {
				partes: [parte(gradiente, `\\nabla ${f(d)}`), parte(hessiana, `H`)],
				notas: [`Las derivadas van en este orden: ${suyas(d).join(', ')}.`]
			};
		}
	},
	{
		id: 'diferencial',
		texto: 'Resolver y′ = f',
		busca: ['Resolver una ecuación diferencial', 'edo'],
		mas: true,
		titulo: (d) => `Las funciones y(x) con y′ = ${f(d)}`,
		no: (d) =>
			suyas(d).every((letra) => 'xy'.includes(letra))
				? ''
				: `Aquí ${f(d)} solo puede llevar x, y la y que se busca.`,
		codigo: (d) => ({
			de: ['dsolve', 'Eq', 'Function', 'symbols'],
			letras: ['x'],
			lineas: [
				'Y = Function("y")(x)  # la que se busca',
				suyas(d).includes('y')
					? `dsolve(Eq(Y.diff(x), ${f(d)}.subs(y, Y)), Y)`
					: `dsolve(Eq(Y.diff(x), ${f(d)}), Y)`
			]
		}),
		enunciado: (d) => `y' = ${enPapel(d)}`,
		leer: (lectura) =>
			lectura.varios
				? {
						partes: lectura.varios.map((uno) => parte(uno)),
						notas: ['C₁ puede ser cualquier número: cada uno da una función.']
					}
				: sola(lectura, 'C₁ puede ser cualquier número: cada uno da una función.'),
		falla: () => 'sympy no sabe resolverla. Con decimales se puede: mira la ficha de Runge-Kutta 4.'
	}
];

/** Con sus ejes, y sin que un infinito aplaste lo demás. */
function dibujo(cuales: string[], d: Datos, a: string, b: string) {
	return {
		de: ['plot'],
		lineas: [
			`plot(${cuales.join(', ')}, (${variable(d.x)}, ${a}, ${b}), ylabel=""${cuales.length > 1 ? ', legend=True' : ''})`
		]
	};
}
function enTexto(d: Datos, campo: string) {
	return latex(d.campos[campo]!)
		.replace(/\\frac\{(.+?)\}\{(.+?)\}/g, '$1/$2')
		.replace(/\\sqrt\{(.+?)\}/g, '√$1')
		.replaceAll('\\infty', '∞')
		.replaceAll('\\pi', 'π')
		.replace(/\\(left|right)/g, '')
		.replace(/^-/, '−');
}

const cuentaDeDos = (
	id: string,
	signo: string,
	titulo: string,
	enunciado: (a: string, b: string) => string,
	cuenta: string
): Operacion => ({
	id,
	texto: signo,
	titulo: () => titulo,
	no: (d) => (id === 'compuesta' ? sinLetras(d) : ''),
	codigo: (d) => ySimple(cuenta.replace('x', variable(d.x)), 'h'),
	enunciado: (d) => enunciado(...(d.formulas.map(({ nodo }) => latex(nodo)) as [string, string])),
	leer: (lectura) =>
		sinNumero(lectura) ? frase('No tiene valor: se divide entre 0.') : conSimple(lectura)
});
const pone = (texto: string) => `\\left(${texto}\\right)`;

export const CON_DOS: Operacion[] = [
	cuentaDeDos('suma', 'f + g', 'f más g', (a, b) => `${pone(a)} + ${pone(b)}`, 'f + g'),
	cuentaDeDos('resta', 'f − g', 'f menos g', (a, b) => `${pone(a)} - ${pone(b)}`, 'f - g'),
	cuentaDeDos('producto', 'f · g', 'f por g', (a, b) => `${pone(a)} \\cdot ${pone(b)}`, 'f*g'),
	cuentaDeDos('division', 'f / g', 'f entre g', (a, b) => `\\frac{${a}}{${b}}`, 'f/g'),
	{
		...cuentaDeDos(
			'compuesta',
			'f(g(x))',
			'f de g',
			(a, b) => `f\\left(g\\right),\\; f = ${a},\\; g = ${b}`,
			'f.subs(x, g)'
		),
		busca: ['Componer dos funciones', 'composición']
	},
	{
		id: 'iguales',
		texto: '¿f = g?',
		busca: ['Saber si dos fórmulas son iguales', 'identidad'],
		titulo: () => '¿Son iguales f y g?',
		codigo(d) {
			const resta = 'resta = simplify(f - g)';
			// Con varias letras no se prueba: serían demasiadas combinaciones.
			if (suyas(d).length !== 1)
				return { de: ['simplify'], lineas: [resta, 'resta == 0 or f.equals(g), resta'] };
			const x = variable(d.x);
			return {
				de: ['simplify'],
				lineas: [
					resta,
					'# Un número en el que no dan lo mismo, si lo hay entre estos.',
					'pruebas = (0, 1, -1, 2, -2, 3, -3)',
					`distinto = next((n for n in pruebas if resta.subs(${x}, n).is_nonzero), None)`,
					'resta == 0 or f.equals(g), resta, distinto'
				]
			};
		},
		enunciado: (d) => d.formulas.map(({ nodo }) => latex(nodo)).join(' \\overset{?}{=} '),
		leer(lectura, d) {
			const [respuesta, resta, distinto] = trozos(lectura) as [Lectura, Lectura, Lectura?];
			if (textoDe(respuesta) === 'True')
				return { frase: 'Sí, son iguales.', partes: [], notas: ['Donde existen las dos.'] };
			const donde = distinto && textoDe(distinto) !== 'None' ? textoDe(distinto) : '';
			return {
				frase:
					donde || textoDe(respuesta) === 'False'
						? 'No son iguales.'
						: 'sympy no lo sabe con seguridad.',
				partes: [parte(resta, 'f - g')],
				notas: donde ? [`Por ejemplo, en ${d.x} = ${donde.replace('-', '−')} no dan lo mismo.`] : []
			};
		}
	},
	{
		id: 'dibujar_las_dos',
		texto: 'Dibujar',
		campos: [
			{ id: 'a', antes: 'de', de: '-5' },
			{ id: 'b', antes: 'a', de: '5' }
		],
		titulo: () => 'Gráfica de f y g',
		no: (d) =>
			suyas(d).length === 1
				? ''
				: suyas(d).length
					? 'Entre las dos tienen varias letras: solo se dibuja con una.'
					: 'Ninguna tiene letras.',
		codigo: (d, escritor) =>
			dibujo(['f', 'g'], d, escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)),
		enunciado: (d) =>
			d.formulas.map(({ nombre, nodo }) => `${nombre} = ${latex(nodo)}`).join(',\\; '),
		leer: sinMas
	}
];
