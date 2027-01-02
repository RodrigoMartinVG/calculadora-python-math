/** Estudiar una función de una letra: dónde existe, dónde sube y baja, a qué se acerca y su dibujo. */
import { latex, variable } from './escribir.ts';
import {
	frase,
	parte,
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
import { conSenos, DESDE, enSuelto, porDecimales } from './resolver.ts';

export const una = ({ formulas }: Datos) => formulas[0]!;
/** Cómo se llama: `f`. */
export const f = (d: Datos) => una(d).nombre;
export const enPapel = (d: Datos) => latex(una(d).nodo);
export const suyas = (d: Datos) => letras(...d.formulas.map(({ nodo }) => nodo));
export const sinLetras = (d: Datos) => (suyas(d).length ? '' : `${f(d)} no tiene ninguna letra.`);
/** Solo se estudia si depende de una letra. */
export const noEsDeUna = (d: Datos) =>
	sinLetras(d) || (suyas(d).length > 1 ? `${f(d)} tiene varias letras: solo se hace con una.` : '');

/* ---------- A trozos ---------- */

export const aTrozos = (d: Datos) => una(d).nodo.que === 'trozos';
/** Con cada trozo por separado sale bien, y con todos a la vez, `sympy` se equivoca. */
export const solaDeUnTrozo = (d: Datos) =>
	aTrozos(d) ? 'Con una función a trozos no: escribe solo el trozo que quieras mirar.' : '';
export const EN_LA_JUNTA =
	'Justo donde cambia de trozo puede no haber derivada: si en el dibujo hay un pico o un salto, no la hay.';
/** El trozo que toca a un punto por un lado, o el que llega hasta el infinito. */
export function trozoDe(d: Datos, a: string, lado: '-' | '+') {
	const cerca = lado === '-' ? `Interval.open(-oo, ${a})` : `Interval.open(${a}, oo)`;
	const toca = a.includes('oo')
		? `donde.${a.startsWith('-') ? 'inf' : 'sup'} == ${a}`
		: `${a} in (donde & ${cerca}).closure`;
	return `next((vale for vale, donde in trozos if ${toca}), nan)`;
}
export const LOS_TROZOS = (d: Datos) => `trozos = ${f(d)}.as_expr_set_pairs()`;

/* ---------- Una vuelta ---------- */

/** Cada cuánto se repite lo que lleva senos y cosenos. Con una vuelta ya se sabe todo. */
const preguntaVuelta = (d: Datos) =>
	conSenos([una(d).nodo]) && !aTrozos(d)
		? { de: ['periodicity'], expresion: `str(periodicity(${f(d)}, ${variable(d.x)}))` }
		: null;
/** `2*pi`. Vacío, si no se repite. */
const vueltaDe = (respuesta: string | null) => /^'(.*pi.*)'$/.exec(respuesta ?? '')?.[1] ?? '';
const SOLO_CERCA = `Solo se ha mirado entre −${DESDE[1]} y ${DESDE[1]}.`;
/** Entre qué números se busca, y la línea que lo dice. */
function donde(d: Datos, respuesta: string | null) {
	const vuelta = vueltaDe(respuesta);
	if (vuelta)
		return {
			de: ['Interval', ...(/pi/.test(vuelta) ? ['pi'] : [])],
			lineas: [
				`# Se repite cada ${enSuelto(vuelta)}: basta con una vuelta.`,
				`vuelta = Interval.Ropen(0, ${vuelta})`
			],
			set: 'vuelta'
		};
	if (!conSenos([una(d).nodo])) return { de: ['S'], lineas: [], set: 'S.Reals' };
	return {
		de: ['Interval'],
		lineas: [
			'# Con senos y cosenos hay infinitos: se mira en un trozo.',
			`trozo = Interval(${DESDE.join(', ')})`
		],
		set: 'trozo'
	};
}

/* ---------- Dónde existe ---------- */

/** Las raíces de orden impar de un número negativo son, para `sympy`, números complejos. */
const conRaizImpar = (d: Datos) =>
	[...todos(una(d).nodo)].some(
		(n) =>
			n.que === 'elevado' &&
			letras(n.a).length > 0 &&
			n.b.que === 'entre' &&
			n.b.b.que === 'numero' &&
			Number(n.b.b.texto) % 2 === 1
	);

export const EXISTE: Operacion = {
	id: 'existe',
	texto: 'Dónde existe',
	busca: ['Dominio de una función', 'dónde existe, definida'],
	mas: true,
	titulo: (d) => `Dónde existe ${f(d)}`,
	no: noEsDeUna,
	codigo: (d) => ({
		de: [aTrozos(d) ? 'Union' : 'S'],
		trae: ['from sympy.calculus.util import continuous_domain'],
		lineas: aTrozos(d)
			? [
					'# Dónde existe cada trozo, mirando solo donde se usa.',
					LOS_TROZOS(d),
					`Union(*[continuous_domain(vale, ${variable(d.x)}, donde) for vale, donde in trozos])`
				]
			: [`continuous_domain(${f(d)}, ${variable(d.x)}, S.Reals)`]
	}),
	enunciado: (d) => `${f(d)} = ${enPapel(d)}`,
	leer(lectura, d) {
		const texto = textoDe(lectura);
		if (texto === 'Reals' || texto === 'Interval(-oo, oo)')
			return conRaizImpar(d)
				? {
						frase: 'Con cualquier número real.',
						partes: [],
						notas: [
							`Con ${d.x} negativo, sympy elige una raíz compleja: por eso ahí no la dibuja ni dice si sube.`
						]
					}
				: { frase: 'Con cualquier número real.', partes: [], notas: [] };
		if (texto === 'EmptySet') return frase('Con ningún número real.');
		return {
			partes: [{ ...parte(lectura, d.x), signo: '\\in', texto: undefined }],
			notas: /ImageSet/.test(texto) ? ['Se salta infinitos puntos: uno por cada entero n.'] : []
		};
	},
	falla: () => 'sympy no sabe decirlo.'
};

/* ---------- Dónde sube y dónde baja ---------- */

/** Las líneas que miran si sube o baja entre cada dos cortes seguidos. */
const mirarTramos = (d: Datos, lados: string) => {
	const [x, suya] = [variable(d.x), f(d)];
	return {
		trae: ['from itertools import pairwise'],
		de: ['N', 'sign'],
		lineas: [
			'# Entre dos cortes seguidos, o sube siempre o baja siempre: basta con mirar en un punto.',
			...(lados === 'fin'
				? [
						'fin = max((abs(corte) for corte in cortes), default=0) + 1',
						'lados = [-fin, *cortes, fin]'
					]
				: [`lados = ${lados}`]),
			'puntos = [N(a + (b - a) * 0.4) for a, b in pairwise(lados)]',
			`sentidos = [sign(derivada.subs(${x}, m)) if ${suya}.subs(${x}, m).is_real else None for m in puntos]`,
			`[(corte, ${suya}.subs(${x}, corte)) for corte in cortes], sentidos${aTrozos(d) ? ', saltos, [*planos]' : ''}`
		]
	};
};
/** Entre dos trozos también puede cambiar, aunque la derivada no valga 0. */
const juntas = (d: Datos) =>
	aTrozos(d)
		? {
				de: ['limit'],
				lineas: [
					'# También donde se juntan dos trozos. Si cada uno va a un sitio, ahí da un salto.',
					LOS_TROZOS(d),
					'juntas = {p for _, donde in trozos for p in donde.boundary}',
					`saltos = [p for p in juntas if len({limit(vale, ${variable(d.x)}, p) for vale, donde in trozos if p in donde.closure}) > 1]`
				],
				suyas: ', *juntas'
			}
		: { de: [], lineas: [], suyas: '' };
const DERIVADA = (d: Datos) => `derivada = simplify(diff(${f(d)}, ${variable(d.x)}))`;
function extremos(d: Datos, respuesta: string | null): Codigo {
	const x = variable(d.x);
	const { de, lineas, set } = donde(d, respuesta);
	const vuelta = vueltaDe(respuesta);
	const tramos = mirarTramos(
		d,
		vuelta
			? `[*cortes, cortes[0] + ${vuelta}]`
			: set === 'trozo'
				? `[${DESDE[0]}, *cortes, ${DESDE[1]}]`
				: 'fin'
	);
	const entre = juntas(d);
	return {
		de: [...de, ...entre.de, ...tramos.de, 'diff', 'simplify', 'solveset'],
		trae: [...tramos.trae, TRAE_HUECOS],
		lineas: [
			...lineas,
			DERIVADA(d),
			'# Solo pasa de subir a bajar donde la derivada vale 0, o donde no existe.',
			`planos = solveset(derivada, ${x}, ${set})`,
			...entre.lineas,
			`cortes = sorted({*planos.args, *singularities(derivada, ${x}, ${set}).args${entre.suyas}})`,
			...tramos.lineas
		]
	};
}
const TRAE_HUECOS = 'from sympy.calculus.singularities import singularities';
/** Con decimales, cuando no se sabe despejar. */
function extremosConDecimales(d: Datos): Codigo {
	const x = variable(d.x);
	const cerca = porDecimales({
		nombre: 'derivada',
		resta: 'derivada',
		nodos: [una(d).nodo],
		x: d.x
	});
	const tramos = mirarTramos(d, `[${DESDE[0]}, *cortes, ${DESDE[1]}]`);
	const entre = juntas(d);
	return {
		de: [...(cerca.de ?? []), ...entre.de, ...tramos.de, 'diff', 'Interval', 'simplify'],
		trae: ['from itertools import pairwise', TRAE_HUECOS, 'from numpy import linspace'],
		lineas: [
			DERIVADA(d),
			...cerca.lineas.slice(0, -1),
			`planos = ${cerca.lineas.at(-1)}`,
			`huecos = singularities(derivada, ${x}, Interval(${DESDE.join(', ')}))`,
			...entre.lineas,
			`exactos = {*huecos.args${entre.suyas}}`,
			'cortes = sorted({*exactos, *[p for p in planos if all(abs(p - q) > 1e-6 for q in exactos)]})',
			...tramos.lineas
		],
		nota: `Con decimales, porque no se sabe despejar. ${SOLO_CERCA}`,
		leer: (lectura, suyos) => leerExtremos(lectura, suyos, 'cerca')
	};
}

type Hasta = 'infinito' | 'vuelta' | 'cerca';
const t = (texto: string) => `\\text{${texto}}`;
/** Si el exacto es muy largo, con decimales, y con los justos para leerlos: van varios seguidos. */
const enCorto = (una: Lectura) => {
	const { formula, decimal, largo } = parte(una);
	return (largo && decimal ? decimal : formula).replace(/\d+\.\d{5,}/g, (numero) =>
		String(Number(Number(numero).toPrecision(6)))
	);
};
function leerExtremos(lectura: Lectura, d: Datos, hasta: Hasta): Respuesta {
	const [suyos, mirados, ...deTrozos] = trozos(lectura) as [Lectura, Lectura, ...Lectura[]];
	const [saltos, planos] = deTrozos.map((una) => trozos(una).map(textoDe));
	const puntos = trozos(suyos).map((punto) => trozos(punto) as [Lectura, Lectura]);
	const sentidos = trozos(mirados).map(textoDe);
	if (sentidos.every((uno) => uno === '0')) return frase('Ni sube ni baja: siempre vale lo mismo.');
	// En una vuelta, antes del primer corte va el último tramo.
	const antes = (i: number) => sentidos[hasta === 'vuelta' ? (i || sentidos.length) - 1 : i];
	const despues = (i: number) => sentidos[hasta === 'vuelta' ? i : i + 1];
	const fin = hasta === 'cerca' ? `${DESDE[1]}` : '\\infty';
	const lados = puntos.map(([x]) => enCorto(x));
	const clase = (i: number) => {
		const [sitio, altura] = puntos[i]!.map(textoDe) as [string, string];
		if (saltos?.includes(sitio)) return '';
		if (/zoo|nan|oo|AccumBounds/.test(altura) || /\bI\b/.test(altura)) return '';
		const [uno, otro] = [antes(i), despues(i)];
		const existe = [uno, otro].filter((lado) => lado === '1' || lado === '-1');
		if (!existe.length) return '';
		// En un borde, solo se mira el lado donde existe.
		const sube = uno === '1' || (uno === 'None' && otro === '-1');
		const baja = otro === '-1' || (otro === 'None' && uno === '1');
		if (sube && baja) return 'Máximo';
		const bajaAntes = uno === '-1' || (uno === 'None' && otro === '1');
		const subeDespues = otro === '1' || (otro === 'None' && uno === '-1');
		if (bajaAntes && subeDespues) return 'Mínimo';
		return planos && !planos.includes(sitio) ? 'Sigue' : 'Plana';
	};
	/** Los trozos en los que va en un sentido. Por donde está plana, sigue. */
	const tramos = (sentido: string) => {
		const suyos: [a: string, b: string][] = [];
		for (const [i, uno] of sentidos.entries()) {
			if (uno !== sentido) continue;
			const vuelta = hasta === 'vuelta';
			const a = vuelta ? lados[i]! : (lados[i - 1] ?? `-${fin}`);
			const b = vuelta ? (lados[i + 1] ?? `${lados[0]} + ${VUELTA}`) : (lados[i] ?? fin);
			const empieza = vuelta ? i : i - 1;
			const anterior = suyos.at(-1);
			if (anterior?.[1] === a && /^(Plana|Sigue)$/.test(clase(empieza))) anterior[1] = b;
			else suyos.push([a, b]);
		}
		return suyos.map(([a, b]) => `\\left(${a},\\, ${b}\\right)`);
	};
	const partes: Parte[] = [];
	for (const [sentido, que] of [
		['1', 'Sube'],
		['-1', 'Baja']
	] as const) {
		const suyas = tramos(sentido);
		if (suyas.length)
			partes.push({ nombre: t(que), signo: t(' en '), formula: suyas.join(' \\cup ') });
	}
	let hay = false;
	for (const buscada of ['Máximo', 'Mínimo', 'Plana'])
		for (const [i, [x, altura]] of puntos.entries()) {
			if (clase(i) !== buscada) continue;
			hay ||= buscada !== 'Plana';
			const { decimal, justo, largo } = parte(altura);
			partes.push({
				nombre: t(buscada),
				signo: ':',
				formula: `${f(d)}\\left(${enCorto(x)}\\right) = ${enCorto(altura)}`,
				...(largo ? {} : { decimal, justo })
			});
		}
	return {
		partes,
		notas: [
			...(hay
				? ['Un máximo está más alto que lo que tiene al lado. Más lejos puede haber otros mayores.']
				: ['No tiene máximos ni mínimos.']),
			...(saltos?.length
				? [
						`En ${d.x} = ${saltos.map(enSuelto).join(' y en ')} da un salto. Si ahí hay un máximo o un mínimo, se ve en el dibujo.`
					]
				: []),
			...(partes.some(({ nombre }) => nombre === t('Plana'))
				? ['Donde está plana, la derivada vale 0, pero sigue en el mismo sentido.']
				: [])
		]
	};
}
/** Se cambia por lo que mide la vuelta, que se sabe al leer. */
const VUELTA = '@';

export const EXTREMOS: Operacion = {
	id: 'extremos',
	texto: 'Máximos y mínimos',
	busca: ['Máximos y mínimos de una función', 'crece, decrece, sube, baja, extremo, optimizar'],
	titulo: (d) => `Dónde sube y dónde baja ${f(d)}`,
	no: noEsDeUna,
	pregunta: preguntaVuelta,
	codigo: (d, _, respuesta) => extremos(d, respuesta),
	otra: ({ error }, d) => (error ? extremosConDecimales(d) : null),
	enunciado: (d) => `${f(d)} = ${enPapel(d)}`,
	leer(lectura, d, respuesta) {
		const vuelta = vueltaDe(respuesta);
		const hasta = vuelta ? 'vuelta' : conSenos([una(d).nodo]) ? 'cerca' : 'infinito';
		const leida = leerExtremos(lectura, d, hasta);
		const enPi = vuelta.replaceAll('*', '').replaceAll('pi', '\\pi');
		for (const suya of leida.partes) suya.formula = suya.formula.replaceAll(VUELTA, enPi);
		if (vuelta) leida.notas.unshift(`Esto es una sola vuelta. Se repite cada ${enSuelto(vuelta)}.`);
		else if (hasta === 'cerca') leida.notas.unshift(SOLO_CERCA);
		return leida;
	},
	falla: () => 'sympy no sabe encontrarlos. Dibújala: se ve por dónde están.'
};

/* ---------- Asíntotas ---------- */

export const ASINTOTAS: Operacion = {
	id: 'asintotas',
	texto: 'Asíntotas',
	busca: ['Asíntotas de una función', 'vertical, horizontal, oblicua'],
	mas: true,
	titulo: (d) => `Las rectas a las que se acerca ${f(d)}`,
	no: (d) => noEsDeUna(d) || solaDeUnTrozo(d),
	pregunta: preguntaVuelta,
	codigo(d, _, respuesta) {
		const [x, suya] = [variable(d.x), f(d)];
		const { de, lineas, set } = donde(d, respuesta);
		const verticales = [
			...lineas,
			`huecos = singularities(${suya}, ${x}, ${set}).args`,
			`verticales = [p for p in huecos if any(abs(limit(${suya}, ${x}, p, lado)) == oo for lado in "+-")]`
		];
		if (vueltaDe(respuesta))
			return {
				de: [...de, 'limit', 'oo'],
				trae: [TRAE_HUECOS],
				lineas: [...verticales, 'verticales, []']
			};
		return {
			de: [...de, 'limit', 'oo', 'simplify'],
			trae: [TRAE_HUECOS],
			lineas: [
				...verticales,
				'',
				'',
				'def recta(lejos):',
				'    """La recta a la que se acerca muy lejos, hacia −∞ o hacia ∞. Si no hay, None."""',
				`    if not ${suya}.subs(${x}, lejos*1000.5).is_real:`,
				'        return None  # por ahí no existe',
				`    m = limit(${suya}/${x}, ${x}, lejos*oo)`,
				`    n = limit(${suya} - m*${x}, ${x}, lejos*oo) if m.is_number and m.is_real else m`,
				`    if n.is_number and n.is_real and simplify(${suya} - m*${x} - n) != 0:`,
				`        return m*${x} + n`,
				'',
				'',
				'rectas = [recta(-1), recta(1)]',
				'verticales, rectas'
			]
		};
	},
	enunciado: (d) => `${f(d)} = ${enPapel(d)}`,
	leer(lectura, d, respuesta) {
		const [verticales, rectas] = trozos(lectura) as [Lectura, Lectura];
		const partes: Parte[] = trozos(verticales).map((una) => ({
			nombre: t('Vertical'),
			signo: ':',
			formula: `${d.x} = ${enCorto(una)}`
		}));
		const [izquierda, derecha] = trozos(rectas).map((una) =>
			textoDe(una) === 'None' ? null : una
		);
		const recta = (una: Lectura) => `y = ${enCorto(una)}`;
		const clase = (una: Lectura) =>
			t(new RegExp(`\\b${variable(d.x)}\\b`).test(textoDe(una)) ? 'Oblicua' : 'Horizontal');
		const iguales = izquierda && derecha && textoDe(izquierda) === textoDe(derecha);
		if (iguales) partes.push({ nombre: clase(izquierda), signo: ':', formula: recta(izquierda) });
		else
			for (const [una, hacia] of [
				[izquierda, '-\\infty'],
				[derecha, '\\infty']
			] as const)
				if (una)
					partes.push({
						nombre: clase(una),
						signo: ':',
						formula: `${recta(una)} ${t(' hacia ')} ${hacia}`
					});
		const vuelta = vueltaDe(respuesta);
		if (!partes.length) return frase('No tiene ninguna.');
		return {
			partes,
			notas: vuelta
				? [`Las verticales se repiten cada ${enSuelto(vuelta)}.`]
				: partes.some(({ nombre }) => nombre !== t('Vertical'))
					? ['A las que no son verticales se acerca muy lejos.']
					: []
		};
	},
	falla: () => 'sympy no sabe encontrarlas.'
};

/* ---------- Dibujar ---------- */

/** Si puede irse a infinito en mitad del dibujo: divide entre algo con letras, o es una tangente. */
const seVa = (nodos: Nodo[]) =>
	nodos.some((nodo) =>
		[...todos(nodo)].some(
			(n) =>
				(n.que === 'entre' && letras(n.b).length > 0) ||
				(n.que === 'elevado' && n.b.que === 'menos' && letras(n.a).length > 0) ||
				(n.que === 'funcion' && /^(tan|cot|sec|csc)$/.test(n.nombre))
		)
	);
/** Con sus ejes, y sin que un infinito aplaste lo demás. */
export const dibujo = (cuales: string[], d: Datos, a: string, b: string, marcas = '') =>
	curvas(cuales, variable(d.x), a, b, {
		conVentana: seVa(d.formulas.map(({ nodo }) => nodo)),
		marcas,
		partida: cuales.length === 1 && aTrozos(d)
	});
/** `cuales` puede ser también el nombre de una lista que las lleva. */
export function curvas(
	cuales: string[] | string,
	x: string,
	a: string,
	b: string,
	{ conVentana = false, marcas = '', partida = false }
): Pick<Codigo, 'de' | 'trae' | 'lineas'> {
	const varias = cuales.length > 1;
	const [todas, lista] =
		typeof cuales === 'string'
			? [`*${cuales}`, cuales]
			: [cuales.join(', '), `(${cuales.join(', ')})`];
	const mas = [
		'ylabel=""',
		...(varias ? ['legend=True'] : []),
		...(marcas ? [marcas] : []),
		...(partida ? ['line_color="C0"'] : []),
		...(conVentana ? ['ylim=ventana', 'detect_poles=True'] : [])
	].join(', ');
	// Cada trozo por su lado: así no hay una raya que una los dos lados de un salto.
	const tramos = partida
		? [
				'# Cada trozo, dibujado solo donde se usa: si hay un salto, se ve.',
				`tramos = [(vale, (${x}, tramo.inf, tramo.sup)) for vale, donde in ${todas}.as_expr_set_pairs()`,
				`          for tramo in Union.make_args(donde & Interval(${a}, ${b})) if tramo.measure]`
			]
		: [];
	const de = partida ? ['Interval', 'Union', 'plot'] : ['plot'];
	const dibuja = partida ? `plot(*tramos, ${mas})` : `plot(${todas}, (${x}, ${a}, ${b}), ${mas})`;
	if (!conVentana) return { de, lineas: [...tramos, dibuja] };
	return {
		de: ['lambdify', ...de],
		trae: ['from numpy import linspace, nanpercentile'],
		lineas: [
			'# Se va a infinito: se dibuja solo por donde pasa casi siempre.',
			`puntos = linspace(float(${a}), float(${b}), 1000)`,
			varias
				? `alturas = [lambdify(${x}, una)(puntos) + 0*puntos for una in ${lista}]`
				: `alturas = lambdify(${x}, ${cuales[0]})(puntos)`,
			'bajo, alto = nanpercentile(alturas, [5, 95])',
			'ventana = (bajo - (alto - bajo) / 2, alto + (alto - bajo) / 2)',
			...tramos,
			dibuja
		]
	};
}
/** El dibujo con lo que se sabe de ella: los ceros, los máximos y mínimos, y dónde se va a infinito. */
export function dibujoMarcado(d: Datos, dieron: Map<string, Lectura | null | undefined>): Codigo {
	// Solo si son unos cuantos: de un seno hay infinitos, y no se pueden recorrer.
	const ceros = dieron.get('donde_es_cero')?.varios ? '[(x0, 0) for x0 in donde_es_cero]' : '';
	const altos = dieron.has('extremos') ? '[(x0, y0) for x0, y0 in extremos[0] if y0.is_real]' : '';
	const marcas = [ceros, altos].filter(Boolean).join(' + ');
	if (!marcas) return dibujo([f(d)], d, '-5', '5');
	const lejos = dieron.has('verticales, rectas') ? ', *map(float, verticales)' : '';
	const suyo = dibujo([f(d)], d, 'desde', 'hasta', 'markers=puntos_marcados');
	return {
		...suyo,
		lineas: [
			'# El dibujo, con esos puntos marcados',
			...(altos && ceros ? [`marcas = ${ceros}`, `marcas += ${altos}`] : [`marcas = ${marcas}`]),
			'equis = [float(x0) for x0, _ in marcas]',
			'puntos_marcados = [{"args": [equis, [float(y0) for _, y0 in marcas], "o"]}]',
			'# Del primer punto importante al último, y un poco más.',
			`lados = [*equis${lejos}] or [0]`,
			'margen = 1 + (max(lados) - min(lados)) / 5 if len(lados) > 1 else 3',
			'desde, hasta = min(lados) - margen, max(lados) + margen',
			...suyo.lineas
		]
	};
}
