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
import { valor } from './numeros.ts';
import { letras, todos, type Nodo } from './papel.ts';
import {
	aTrozos,
	ASINTOTAS,
	dibujo,
	dibujoMarcado,
	EN_LA_JUNTA,
	enPapel,
	EXISTE,
	EXTREMOS,
	f,
	LOS_TROZOS,
	noEsDeUna,
	sinLetras,
	solaDeUnTrozo,
	suyas,
	trozoDe,
	una
} from './funcion.ts';
import {
	codigoDeCeros,
	divisores,
	leerSoluciones,
	otrosCeros,
	preguntaDominio,
	type Busca
} from './resolver.ts';

/** Las que pueden tener una esquina o un salto. `sympy` las deriva igual, también ahí. */
const CON_PICOS = /\b(Abs|sign|floor|ceiling|Max|Min)\b/;
const entreParentesis = (d: Datos) =>
	/^(mas|resta|menos)$/.test(una(d).nodo.que) ? `\\left(${enPapel(d)}\\right)` : enPapel(d);
const esInfinito = (nodo: Nodo): boolean =>
	nodo.que === 'menos' ? esInfinito(nodo.de) : nodo.que === 'constante' && nodo.nombre === 'oo';

/** Puede tener una esquina en el punto, y por cada lado salir otro desarrollo. */
const conEsquina = (d: Datos) => {
	const escrita = new Escritor().escribir(una(d).nodo);
	return CON_PICOS.test(escrita) || /sqrt\([^()]*\*\*2\)/.test(escrita);
};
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
const seQuedaIgual = (d: Datos, lectura: Lectura) =>
	latex(una(d).nodo).replaceAll(/\s|\\left|\\right/g, '') ===
	(parte(lectura).formula ?? '').replaceAll(/\s|\\left|\\right|\{(?=\\left)|(?<=\))\}/g, '');
const igual = (d: Datos, lectura: Lectura, dicho: string) =>
	seQuedaIgual(d, lectura) ? [dicho] : [];
/** Con una división o una raíz, `simplify` a veces no ve que se puede quitar. */
const SE_PUEDE_MAS = /\/|sqrt/;

const LOGARITMO = 'Donde lo de dentro de un logaritmo es negativo, vale con su valor absoluto.';
const CONSTANTE = 'Más una constante: si le sumas cualquier número, también vale.';
/** La letra de lo que hay desde un punto. Casi siempre, h. */
const pasoDe = (d: Datos) => (suyas(d).includes('h') ? 't' : 'h');
/** Lleva un número negativo elevado a la letra: `(-1)^n`. */
const cambiaDeSigno = (d: Datos) =>
	[...todos(una(d).nodo)].some(
		(nodo) =>
			nodo.que === 'elevado' && (valor(nodo.a)?.[0] ?? 0n) < 0n && letras(nodo.b).includes(d.x)
	);
/** Si el primero es mayor que el último. Con letras o con ∞ no se sabe, y no se dice nada. */
const alReves = ({ campos: { a, b } }: Datos) => {
	const [desde, hasta] = [a && valor(a), b && valor(b)];
	return desde && hasta && desde[0] * hasta[1] > hasta[0] * desde[1]
		? 'Va de menor a mayor: el primer número es mayor que el segundo.'
		: '';
};
/** De una gráfica no hay nada que leer. */
const sinMas = (): Respuesta => ({ partes: [], notas: [] });

/** Los puntos donde se dividía entre 0 y que al simplificar ya no se ven: el 1 de (x² − 1)/(x − 1). */
function perdidos(d: Datos) {
	const suyos = (divisores(una(d).nodo) ?? []).filter((nodo) => letras(nodo).length);
	if (!suyos.length || suyas(d).length > 1) return null;
	const x = variable(suyas(d)[0]!);
	const entre = suyos.map((nodo) => new Escritor().escribir(nodo)).join(', ');
	const ceros = `{r for uno in [${entre}] for p in [numer(together(uno))] if p.has(${x}) for r in real_roots(p)}`;
	const sigue = `abs(denom(cancel(simplify(${f(d)}))).subs(${x}, r).evalf()) > 1e-9`;
	const escrito = 'str(r) if r.is_rational else f"≈ {float(r):.6g}"';
	return {
		de: ['cancel', 'denom', 'numer', 'real_roots', 'simplify', 'together'],
		expresion: `" y ".join(${escrito} for r in sorted(${ceros}) if ${sigue})`
	};
}
const ceroDe = (d: Datos): Busca => ({
	nombre: f(d),
	resta: f(d),
	nodos: [una(d).nodo],
	x: d.x
});
const sinEsos = (d: Datos, puntos: string | null) => {
	const suyos = /^'(.+)'$/.exec(puntos ?? '')?.[1]?.replaceAll('-', '−');
	return suyos
		? [`En ${suyas(d)[0]} = ${suyos}, ${f(d)} no tiene valor: se divide entre 0. Aquí ya no se ve.`]
		: [];
};

const YA_ESTABA = 'sympy no la deja más corta.';
const SIMPLIFICAR: Operacion = {
	id: 'simplificar',
	texto: 'Simplificar',
	busca: ['Simplificar una fórmula', 'hacer una cuenta con fracciones'],
	titulo: (d) => (suyas(d).length ? `${f(d)} simplificada` : 'Cuenta'),
	codigo: (d) => ({ de: ['simplify'], lineas: [`simplify(${f(d)})`] }),
	enunciado: enPapel,
	pregunta: perdidos,
	otra: ({ lectura }, d) =>
		lectura && SE_PUEDE_MAS.test(new Escritor().escribir(una(d).nodo)) && seQuedaIgual(d, lectura)
			? {
					de: ['cancel', 'factor'],
					lineas: [
						'# simplify la deja igual. Se prueba a dividir y a sacar factores, y vale la más corta.',
						`formas = [${f(d)}, cancel(${f(d)}), factor(${f(d)}, deep=True)]`,
						'min(formas, key=lambda una: len(str(una)))'
					]
				}
			: null,
	leer: (lectura, d, puntos) =>
		sinNumero(lectura)
			? frase('No tiene valor: se divide entre 0.')
			: sola(
					lectura,
					...(suyas(d).length ? igual(d, lectura, YA_ESTABA) : []),
					...sinEsos(d, puntos)
				)
};

const CEROS: Operacion = {
	id: 'ceros',
	texto: 'Dónde vale cero',
	busca: ['Dónde vale cero una función', 'raíces de un polinomio'],
	titulo: (d) => `Dónde vale cero ${f(d)}`,
	no: sinLetras,
	pregunta: (d) => preguntaDominio(ceroDe(d)),
	codigo: (d, _, dominio) => codigoDeCeros(ceroDe(d), dominio),
	otra: (dado, d) => otrosCeros(ceroDe(d), dado),
	enunciado: (d) => `${enPapel(d)} = 0`,
	leer: (lectura, d) =>
		leerSoluciones(lectura, d.x, {
			siempre: 'Vale cero siempre.',
			nunca: 'Nunca vale cero, con números reales.',
			varias: suyas(d).length > 1
		})
};

const TODO: Operacion = {
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Estudiar una función', 'analizar, ver todo, dominio, ceros, asíntotas'],
	titulo: (d) => `Todo sobre ${f(d)}`,
	no: noEsDeUna,
	junta: (d) => [
		{
			que: 'Simplificada',
			nombre: 'simple',
			operacion: SIMPLIFICAR,
			sobra: ({ notas }) => notas.includes(YA_ESTABA)
		},
		{ nombre: 'existe', operacion: EXISTE },
		{ nombre: 'donde_es_cero', operacion: CEROS },
		{ que: 'Sube y baja', nombre: 'extremos', operacion: EXTREMOS },
		...(aTrozos(d) ? [] : [{ nombre: 'verticales, rectas', operacion: ASINTOTAS }])
	],
	remate: (dieron, d) => dibujoMarcado(d, dieron),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => `${f(d)} = ${enPapel(d)}`
};

export const CON_UNA: Operacion[] = [
	SIMPLIFICAR,
	TODO,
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
		leer: (lectura, d) =>
			/\b(Derivative|Subs)\(/.test(textoDe(lectura))
				? frase(
						'sympy no sabe derivarla.',
						...(/\b(floor|ceiling|sign|Mod)\b/.test(new Escritor().escribir(una(d).nodo))
							? ['Va a saltos: en cada salto no tiene derivada.']
							: [])
					)
				: conSimple(lectura, ...(aTrozos(d) ? [EN_LA_JUNTA] : []))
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
		falla: () => 'sympy no sabe integrarla.',
		leer(lectura) {
			if (/AccumBounds/.test(textoDe(lectura)))
				return frase('No tiene un valor: al alargarla, el área va y viene sin parar.');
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
		no: (d) =>
			sinLetras(d) ||
			(aTrozos(d) && letras(una(d).nodo, d.campos.a!).length > 1
				? 'A trozos, solo con una letra, y hacia un número.'
				: ''),
		codigo(d, escritor) {
			const [x, a] = [variable(d.x), escritor.escribir(d.campos.a!)];
			if (aTrozos(d)) {
				const fin = esInfinito(d.campos.a!);
				return {
					de: ['limit', 'nan', ...(fin ? ['oo'] : ['Interval', 'oo'])],
					lineas: [
						'# Cuenta el trozo que llega hasta ahí, por cada lado.',
						LOS_TROZOS(d),
						...(fin
							? [`lejos = ${trozoDe(d, a, '-')}`, `limit(lejos, ${x}, ${a})`]
							: [
									`izquierda = ${trozoDe(d, a, '-')}`,
									`derecha = ${trozoDe(d, a, '+')}`,
									`limit(izquierda, ${x}, ${a}, "-"), limit(derecha, ${x}, ${a}, "+")`
								])
					]
				};
			}
			return {
				de: ['limit'],
				lineas: esInfinito(d.campos.a!)
					? [`limit(${f(d)}, ${x}, ${a})`]
					: [`limit(${f(d)}, ${x}, ${a}, "-"), limit(${f(d)}, ${x}, ${a}, "+")`]
			};
		},
		enunciado: (d) => `\\lim_{${d.x} \\to ${latex(d.campos.a!)}} ${entreParentesis(d)}`,
		otra(dado, d) {
			const fuera = dado.error || /\bnan\b|AccumBounds|Limit/.test(dado.texto);
			if (!fuera || !esInfinito(d.campos.a!) || !cambiaDeSigno(d)) return null;
			const [x, a] = [variable(d.x), latex(d.campos.a!).startsWith('-') ? '-oo' : 'oo'];
			return {
				de: ['limit', 'oo', 'Symbol'],
				lineas: [
					'# Un número negativo elevado a n: los pares y los impares van cada uno por su lado.',
					'k = Symbol("k", integer=True)',
					`limit(${f(d)}.subs(${x}, 2*k), k, ${a}), limit(${f(d)}.subs(${x}, 2*k + 1), k, ${a})`
				],
				leer(lectura) {
					const [pares, impares] = trozos(lectura) as [Lectura, Lectura];
					if (sinNumero(lectura)) return frase('sympy no encuentra este límite.');
					if (textoDe(pares) === textoDe(impares))
						return sola(pares, `Con ${d.x} natural. Los pares y los impares van al mismo sitio.`);
					return {
						frase: 'No tiene límite: va y viene.',
						sin: true,
						partes: [parte(pares, '\\text{Los pares}'), parte(impares, '\\text{Los impares}')],
						notas: []
					};
				}
			};
		},
		falla: () => 'sympy no encuentra este límite.',
		leer(lectura, d) {
			const [izquierda, derecha = izquierda] = trozos(lectura) as [Lectura, Lectura?];
			if (/AccumBounds/.test(textoDe(lectura)))
				return frase(
					'No tiene límite: da vueltas sin parar.',
					'Nunca se queda cerca de un solo número.'
				);
			if (sinResolver(lectura, 'Limit')) return frase('sympy no sabe calcular este límite.');
			if (aTrozos(d)) {
				const hay = [izquierda, derecha!].filter((una) => textoDe(una) !== 'nan');
				if (!hay.length) return frase(`Cerca de ahí, ${f(d)} no vale nada.`);
				if (hay.length === 1 && !esInfinito(d.campos.a!))
					return sola(hay[0]!, `Solo se llega por un lado: por el otro, ${f(d)} no vale nada.`);
			}
			if (/\bnan\b/.test(textoDe(lectura))) return frase('sympy no encuentra este límite.');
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
		no: (d) => sinLetras(d) || solaDeUnTrozo(d),
		codigo(d, escritor) {
			const [x, a] = [variable(d.x), escritor.escribir(d.campos.a!)];
			// A sympy se le dice dónde parar, y no el último grado que se quiere.
			const hasta = Number(latex(d.campos.n!)) + 1;
			if (a === '0')
				return conEsquina(d)
					? {
							de: ['series'],
							lineas: [
								'# Con un valor absoluto, por cada lado puede salir uno.',
								`izquierda = series(${f(d)}, ${x}, 0, ${hasta}, "-")`,
								`derecha = series(${f(d)}, ${x}, 0, ${hasta}, "+")`,
								'derecha if izquierda == derecha else (izquierda, derecha)'
							]
						}
					: { de: ['series'], lineas: [`series(${f(d)}, ${x}, 0, ${hasta})`] };
			// Con x, sympy separa el −1 de x − 1, y las potencias no se reconocen.
			const h = pasoDe(d);
			return {
				de: ['series'],
				letras: [h],
				lineas: [
					`# ${h} es lo que hay desde ese punto hasta ${x}.`,
					...(conEsquina(d)
						? [
								`izquierda = series(${f(d)}.subs(${x}, ${a} + ${h}), ${h}, 0, ${hasta}, "-")`,
								`derecha = series(${f(d)}.subs(${x}, ${a} + ${h}), ${h}, 0, ${hasta}, "+")`,
								'derecha if izquierda == derecha else (izquierda, derecha)'
							]
						: [`series(${f(d)}.subs(${x}, ${a} + ${h}), ${h}, 0, ${hasta})`])
				]
			};
		},
		enunciado: enPapel,
		leer(lectura, d) {
			const a = d.campos.a!;
			const leerla = (una: Lectura, nombre?: string) => {
				const suya = parte(una, nombre);
				if (new Escritor().escribir(a) === '0') return suya;
				const h = new RegExp(`\\b${pasoDe(d)}\\b`, 'g');
				const resta: Nodo = { que: 'resta', a: { que: 'letra', nombre: d.x }, b: a };
				suya.formula = suya.formula.replace(h, () => `\\left(${latex(resta)}\\right)`);
				suya.texto = suya.texto?.replace(h, () => `(${new Escritor().escribir(resta)})`);
				return suya;
			};
			if (lectura.varios) {
				const [izquierda, derecha] = trozos(lectura) as [Lectura, Lectura];
				return {
					frase: 'Por cada lado sale uno: ahí no hay un desarrollo que valga por los dos.',
					sin: true,
					partes: [
						leerla(izquierda, '\\text{Por la izquierda}'),
						leerla(derecha, '\\text{Por la derecha}')
					],
					notas: []
				};
			}
			const suya = leerla(lectura);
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
		no: (d) => sinLetras(d) || alReves(d),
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
	CEROS,
	EXTREMOS,
	{
		id: 'dibujar',
		texto: 'Dibujar',
		busca: ['Dibujar una función', 'gráfica, curva'],
		campos: [
			{ id: 'a', antes: 'de', de: '-5' },
			{ id: 'b', antes: 'a', de: '5' }
		],
		titulo: (d) => `Gráfica de ${f(d)}`,
		no: noEsDeUna,
		codigo: (d, escritor) =>
			dibujo([f(d)], d, escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)),
		enunciado: enPapel,
		leer: sinMas,
		falla: (_, d) =>
			aTrozos(d) ? 'sympy no sabe decir dónde empieza y dónde acaba cada trozo.' : ''
	},
	EXISTE,
	ASINTOTAS,
	{
		id: 'multiplicar',
		texto: 'Multiplicar',
		busca: ['Multiplicar muchos términos', 'productorio, producto'],
		mas: true,
		campos: [
			{ id: 'a', antes: 'de', de: '1' },
			{ id: 'b', antes: 'a', de: '5' }
		],
		titulo: (d) => `Producto de ${f(d)}, de ${enTexto(d, 'a')} a ${enTexto(d, 'b')}`,
		no: (d) => sinLetras(d) || alReves(d),
		codigo(d, escritor) {
			const [a, b] = [escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)];
			const hasta = (donde: string) => `product(${f(d)}, (${variable(d.x)}, ${a}, ${donde}))`;
			if (esInfinito(d.campos.b!))
				return {
					de: ['Symbol', 'limit', 'product', 'simplify'],
					lineas: [
						'# Cuánto da hasta un número cualquiera, y a dónde va cuando crece.',
						'n = Symbol("n", integer=True, positive=True)',
						`hasta_n = simplify(${hasta('n')})`,
						`limit(hasta_n, n, ${b})`
					]
				};
			// Con un final, multiplica. Con una letra, sale con factoriales, y se pueden quitar.
			return letras(d.campos.a!, d.campos.b!).length
				? { de: ['product', 'simplify'], lineas: [`simplify(${hasta(b)})`] }
				: { de: ['product'], lineas: [hasta(b)] };
		},
		enunciado: (d) =>
			`\\prod_{${d.x}=${latex(d.campos.a!)}}^{${latex(d.campos.b!)}} ${entreParentesis(d)}`,
		leer(lectura) {
			if (sinNumero(lectura)) return frase('No tiene valor: algún factor divide entre 0.');
			if (sinResolver(lectura, 'Product'))
				return frase(
					'sympy no encuentra cuánto da este producto.',
					'Prueba con un final, como 100.'
				);
			return sola(lectura);
		},
		falla: () => 'sympy no encuentra cuánto da este producto. Prueba con un final, como 100.'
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
		id: 'tangente',
		texto: 'Tangente',
		busca: ['Recta tangente a una función en un punto', 'pendiente, derivada en un punto'],
		mas: true,
		campos: [{ id: 'a', antes: 'en', de: '1' }],
		titulo: (d) => `Tangente a ${f(d)} en ${d.x} = ${enTexto(d, 'a')}`,
		no: sinLetras,
		codigo(d, escritor) {
			const [x, a] = [variable(d.x), escritor.escribir(d.campos.a!)];
			/** Lo que se avanza desde el punto. */
			const paso = `(${x} - ${/^[\w.]+$/.test(a) ? a : `(${a})`})`;
			const aTodos = aTrozos(d);
			if (!aTodos && !CON_PICOS.test(new Escritor().escribir(una(d).nodo)))
				return {
					de: ['diff', 'expand', 'simplify'],
					lineas: [
						`pendiente = simplify(diff(${f(d)}, ${x}).subs(${x}, ${a}))`,
						`pendiente, expand(pendiente*${paso} + ${f(d)}.subs(${x}, ${a}))`
					]
				};
			const [antes, despues] = aTodos ? [trozoDe(d, a, '-'), trozoDe(d, a, '+')] : [f(d), f(d)];
			const lado = (suya: string, signo: string) =>
				`limit((${suya} - alto)/${paso}, ${x}, ${a}, "${signo}")`;
			return {
				de: ['expand', 'limit', ...(aTodos ? ['nan', 'Interval', 'oo'] : [])],
				lineas: [
					'# Lo que sube entre lo que avanza, acercándose por cada lado.',
					...(aTodos ? [LOS_TROZOS(d)] : []),
					`alto = ${f(d)}.subs(${x}, ${a})`,
					`izquierda = ${lado(antes, '-')}`,
					`derecha = ${lado(despues, '+')}`,
					`izquierda, expand(derecha*${paso} + alto), derecha`
				]
			};
		},
		enunciado: (d) => `y = ${enPapel(d)},\\quad ${d.x} = ${latex(d.campos.a!)}`,
		leer(lectura) {
			const [pendiente, recta, derecha = pendiente] = trozos(lectura) as [
				Lectura,
				Lectura,
				Lectura?
			];
			if (textoDe(pendiente) !== textoDe(derecha!))
				return {
					frase: 'No tiene tangente: por cada lado sale una pendiente.',
					sin: true,
					partes: [
						parte(pendiente, '\\text{Por la izquierda}'),
						parte(derecha!, '\\text{Por la derecha}')
					],
					notas: []
				};
			if (sinNumero(lectura) || /\boo\b/.test(textoDe(pendiente)))
				return frase(
					'Ahí no hay pendiente.',
					'O la función no tiene valor en ese punto, o la tangente es vertical.'
				);
			return { partes: [parte(pendiente, '\\text{Pendiente}'), parte(recta, 'y')], notas: [] };
		}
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
	}
];

export function enTexto(d: Datos, campo: string) {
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
	cuenta: string,
	busca: string
): Operacion => ({
	id,
	texto: signo,
	busca: [`${busca} dos funciones`],
	titulo: () => titulo,
	no: (d) => (id === 'compuesta' ? sinLetras(d) : ''),
	codigo: (d) => ySimple(cuenta.replace('x', variable(d.x)), 'h'),
	enunciado: (d) => enunciado(...(d.formulas.map(({ nodo }) => latex(nodo)) as [string, string])),
	leer: (lectura) =>
		sinNumero(lectura) ? frase('No tiene valor: se divide entre 0.') : conSimple(lectura)
});
const pone = (texto: string) => `\\left(${texto}\\right)`;

export const CON_DOS: Operacion[] = [
	cuentaDeDos('suma', 'f + g', 'f más g', (a, b) => `${pone(a)} + ${pone(b)}`, 'f + g', 'Sumar'),
	cuentaDeDos(
		'resta',
		'f − g',
		'f menos g',
		(a, b) => `${pone(a)} - ${pone(b)}`,
		'f - g',
		'Restar'
	),
	cuentaDeDos(
		'producto',
		'f · g',
		'f por g',
		(a, b) => `${pone(a)} \\cdot ${pone(b)}`,
		'f*g',
		'Multiplicar'
	),
	cuentaDeDos('division', 'f / g', 'f entre g', (a, b) => `\\frac{${a}}{${b}}`, 'f/g', 'Dividir'),
	{
		...cuentaDeDos(
			'compuesta',
			'f(g(x))',
			'f de g',
			(a, b) => `f\\left(g\\right),\\; f = ${a},\\; g = ${b}`,
			'f.subs(x, g)',
			'Componer'
		),
		busca: ['Componer dos funciones', 'composición']
	},
	{
		id: 'iguales',
		texto: '¿f = g?',
		busca: ['Saber si dos fórmulas son iguales', 'identidad, comparar'],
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
		busca: ['Dibujar dos funciones', 'gráfica, juntas'],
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
