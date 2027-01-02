/**
 * La línea para todo: qué es lo que se ha escrito, a qué área va y qué se puede hacer con ello. Si
 * puede ser varias cosas, las da todas. No adivina: con dudas de verdad, lo dice.
 */
import { buscarEn, type Buscable } from '#lib/consulta/buscar.ts';
import { parecidas, raiz, trocear } from '#lib/consulta/palabras.ts';
import { alLado, leerAzar, pareceAzar } from './azar.ts';
import { AREAS, leerDatos, type Area } from './calcular.ts';
import { aNumero, enPartes } from './datos.ts';
import { MAX_LADO } from './guardado.ts';
import { leerFrase } from './logica.ts';
import { enumerar, medidas, type Operacion } from './operacion.ts';
import { ARCO, comoSiempre, FUNCIONES, PALABRAS } from './palabras.ts';
import { esATrozos, Ilegible, laFuncion, leer, letras, partir } from './papel.ts';
import { valor } from './numeros.ts';
import { pareceCiclos } from './permutaciones.ts';
import { pareceRed } from './redes.ts';

/** Una de las cosas que puede ser lo escrito. */
export interface Idea {
	/** «Una ecuación», «Una matriz de 2 × 2». */
	que: string;
	area: Area;
	/** Lo que va en cada dato de su área. */
	escrito: Record<string, string | string[][]>;
	/** Una cuenta con matrices: las de `escrito`, y si no, las que ya hay en la pantalla. */
	libre?: string;
	/** Lo que se ofrece. Lo primero es lo que hace Intro. */
	ofrece: string[];
	/** La operación que se ha pedido con palabras. */
	pedida?: string;
	/** Lo que se ha dicho de las casillas de un botón: `{integral: {a: '0', b: '1'}}`. */
	campos?: Record<string, Record<string, string>>;
	/** La letra que se ha dicho que se despeje. */
	buscar?: string;
}
export interface Entendida {
	ideas: Idea[];
	/** No se puede saber cuál es: hay que preguntar. */
	duda?: boolean;
}

/* ---------- Lo que es cada cosa ---------- */

const OFRECE = {
	entero: ['todo', 'factores', 'divisores', 'primo', 'base', 'decimales'],
	numero: ['calcular', 'decimales', 'factores', 'complejo'],
	funcion: ['todo', 'simplificar', 'derivar', 'integrar', 'ceros', 'dibujar'],
	ecuacion: ['resolver', 'dibujar', 'probar'],
	matriz: ['todo', 'inversa', 'determinante', 'autovalores', 'rango', 'escalonada', 'traspuesta'],
	diferencial: ['resolver', 'dibujar'],
	vector: ['todo_vector', 'norma', 'unitario', 'traspuesta', 'rango'],
	dosMatrices: ['a_por_b', 'b_por_a', 'suma', 'resta', 'sistema'],
	dosVectores: ['escalar', 'vectorial', 'angulo', 'proyeccion', 'distancia', 'dibujar'],
	lista: ['todo', 'media', 'mediana', 'desviacion', 'ordenar', 'dibujar'],
	dosListas: ['recta', 'correlacion', 'predecir', 'dibujar_recta', 'comparar'],
	azar: ['todo', 'como_mucho', 'al_menos', 'entre', 'percentil', 'simular'],
	dosAzares: ['dibujar', 'suma', 'mayor'],
	dosNumeros: ['mcd', 'resto', 'elegir', 'mayor'],
	dosFunciones: ['iguales', 'dibujar_las_dos', 'producto', 'compuesta'],
	conjunto: ['todo', 'subconjuntos', 'de_k', 'ordenaciones', 'particiones'],
	permutacion: ['todo_permutacion', 'ciclos', 'inversa', 'orden', 'signo', 'repetir'],
	frase: ['tabla', 'simplificar', 'negar', 'conjuntiva', 'disyuntiva'],
	dosDeClase: {
		conjunto: ['union', 'interseccion', 'diferencia', 'simetrica', 'producto', 'comparar'],
		permutacion: ['componer', 'conmutan'],
		frase: ['equivalen', 'implica', 'dos_tablas']
	},
	red: ['todo', 'camino', 'distancias', 'trozos', 'colores', 'vueltas'],
	conNumeros: ['todo', 'camino', 'distancias', 'arbol', 'dibujar'],
	conFlechas: ['todo', 'en_orden', 'camino', 'vueltas', 'ida_y_vuelta'],
	dosRedes: ['iguales', 'juntarlas', 'comparar', 'dibujar_las_dos']
};
const conLetras = (suyas: string[]) => enumerar(suyas.map((letra) => letra.replace('_', '')));

/** Un número o una función. Lanza `Ilegible` si no lo es. */
function una(escrita: string): Idea {
	const texto = escrita.trim();
	const nodo = leer(texto);
	// «x^2 en 3» no es x² · e · n · 3.
	const suelta = esATrozos(texto)
		? undefined
		: texto
				.replace(/%\s*de\s/g, '% ')
				.split(/\s+/)
				.find((trozo) => trozo.length > 1 && ENLACES.has(sinTildes(trozo)));
	if (suelta)
		throw new Ilegible(
			`No entiendo «${suelta}» ahí. Si son letras que se multiplican, sepáralas: ${[...suelta].join(' ')}.`
		);
	const suyas = letras(nodo);
	if (suyas.length)
		return {
			que: `Una función de ${conLetras(suyas)}${nodo.que === 'trozos' ? ', a trozos' : ''}`,
			area: 'formulas',
			escrito: { f: texto },
			ofrece: OFRECE.funcion
		};
	const suelto = /^\s*[-−]?\d+\s*$/.test(texto);
	const entero = valor(nodo)?.[1] === 1n;
	return {
		que: entero && suelto ? 'Un número entero' : 'Un número',
		area: 'numeros',
		escrito: { a: texto },
		// De 360 ya se sabe cuánto da. De 2^100, no.
		ofrece: suelto ? OFRECE.entero : OFRECE.numero
	};
}
function dos(uno: string, otro: string): Idea {
	const ideas = [una(uno), una(otro)];
	const numeros = ideas.every(({ area }) => area === 'numeros');
	[uno, otro] = [uno.trim(), otro.trim()];
	return numeros
		? {
				que: 'Dos números',
				area: 'numeros',
				escrito: { a: uno, b: otro },
				ofrece: OFRECE.dosNumeros
			}
		: {
				que: 'Dos funciones',
				area: 'formulas',
				escrito: { f: uno, g: otro },
				ofrece: OFRECE.dosFunciones
			};
}
function matriz(filas: string[][]): Idea {
	const ancho = filas[0]!.length;
	const mal = filas.findIndex((fila) => fila.length !== ancho);
	if (mal > 0)
		throw new Ilegible(
			`La primera fila tiene ${cuantas(ancho)}, y la ${mal + 1}, ${cuantas(filas[mal]!.length)}. ` +
				'Dentro de una casilla no van espacios.'
		);
	if (Math.max(filas.length, ancho) > MAX_LADO)
		throw new Ilegible(
			`En una matriz caben ${MAX_LADO} filas y ${MAX_LADO} columnas, y aquí hay ${filas.length} × ${ancho}.`
		);
	leerDatos('matrices', { A: filas }, '');
	const vector = (ancho === 1) !== (filas.length === 1);
	return {
		que: vector
			? `Un vector de ${ancho * filas.length} números`
			: `Una matriz de ${filas.length} × ${ancho}`,
		area: 'matrices',
		escrito: { A: filas },
		ofrece: vector ? OFRECE.vector : OFRECE.matriz
	};
}
/** `(1, 0) y (1, 1)`, `(1, 2, 3) × (4, 5, 6)`: dos vectores, o dos puntos. */
const PUNTO = String.raw`[([]([^()[\]]*[,;][^()[\]]*)[)\]]`;
const DOS_PUNTOS = new RegExp(
	String.raw`^\s*${PUNTO}\s*(;|,|·|×|\+|-|−|(?<=\s)(?:y|e|a|x|con|sobre|entre|hasta)(?=\s))\s*${PUNTO}\s*$`,
	'u'
);
function dosVectores(texto: string): Idea | null {
	const [, uno, signo, otro] = DOS_PUNTOS.exec(texto) ?? [];
	if (!uno || !otro || [uno, otro].some(esTabla)) return null;
	const columna = (suyo: string) => {
		// Con un punto y coma o un espacio, la coma pegada es de un decimal: (1,5; 2).
		const separado = /;|,\s/.test(suyo) ? suyo.replaceAll(';', ', ') : suyo.replaceAll(',', ', ');
		return matriz(enFilas(separado)[0]!.map((c) => [c]));
	};
	const pedida = {
		'·': 'escalar',
		'×': 'vectorial',
		x: 'vectorial',
		'+': 'suma',
		'-': 'resta',
		'−': 'resta'
	}[signo!];
	return {
		que: 'Dos vectores',
		area: 'matrices',
		escrito: { A: columna(uno).escrito.A!, B: columna(otro).escrito.A! },
		ofrece: pedida
			? [pedida, ...OFRECE.dosVectores.filter((una) => una !== pedida)]
			: OFRECE.dosVectores,
		...(pedida ? { pedida } : {})
	};
}
/** Unos datos: cada uno, un número. */
function lista(partes: string[]): Idea {
	const escrito = { x: partes.map((parte) => parte.trim()).join('; ') };
	leerDatos('datos', escrito, '');
	return {
		que: `Una lista de ${partes.length} datos`,
		area: 'datos',
		escrito,
		ofrece: OFRECE.lista
	};
}
const sonNumeros = (partes: string[]) => partes.every((parte) => NUMERO.test(parte.trim()));
/** Una tabla de dos columnas, o de dos filas: cada pareja son dos datos de lo mismo. */
function dosListas(filas: string[][]): Idea {
	const dePie = filas[0]!.length === 2 && filas.length > 2;
	const [x, y] = dePie ? [0, 1].map((j) => filas.map((fila) => fila[j] ?? '')) : filas;
	if (!sonNumeros(filas.flat()) || x!.length < 3 || (!dePie && filas.length !== 2))
		throw new Ilegible();
	const escrito = { x: x!.join('; '), y: y!.join('; ') };
	leerDatos('datos', escrito, '');
	return {
		que: `Dos listas de ${x!.length} datos`,
		area: 'datos',
		escrito,
		ofrece: OFRECE.dosListas
	};
}
function azar(texto: string): Idea {
	leerAzar('X', texto);
	return {
		que: 'Algo que sale al azar',
		area: 'probabilidad',
		escrito: { X: texto.trim() },
		ofrece: OFRECE.azar
	};
}
/** `Dado(6) + Dado(6)`, `Normal(0, 1) y Normal(1, 2)`. */
function dosAzares(texto: string): Idea | null {
	const { trozos, signos } = partir(texto, /\s*(?:;|\+)\s*|\s+y\s+/);
	if (trozos.length !== 2 || !trozos.every((uno) => pareceAzar(uno) && !/:/.test(uno))) return null;
	const [X, Y] = trozos.map((uno) => uno.trim()) as [string, string];
	leerDatos('probabilidad', { X, Y }, '');
	const suma = signos[0]!.includes('+');
	return {
		que: 'Dos cosas que salen al azar',
		area: 'probabilidad',
		escrito: { X, Y },
		ofrece: suma ? ['suma', 'dibujar', 'mayor'] : OFRECE.dosAzares,
		...(suma ? { pedida: 'suma' } : {})
	};
}
/** `P(X <= 3) con Poisson(2)`, `P(1 < X < 3), X ~ Normal(0, 1)`. */
const PREGUNTA =
	/^P\s*\(([^()]*[<>≤≥=][^()]*)\)\s*(?:[,;:]|(?:con|si|en|donde|siendo|para|cuando)(?=\s))?\s*(.*)$/su;
function pregunta(texto: string): Entendida | null {
	const [, dentro, como] = PREGUNTA.exec(texto.trim()) ?? [];
	if (!dentro) return null;
	if (!como)
		throw new Ilegible('¿Cómo sale? Dilo detrás: «P(X <= 3) con Normal(0, 1)» o «… con Dado(6)».');
	const suya = leerAzar('X', como);
	const idea = { ...azar(como), que: 'Una probabilidad' };
	const partes = dentro
		.replaceAll('≤', '<=')
		.replaceAll('≥', '>=')
		.split(/([<>]=?|=+)/)
		.map((parte) => parte.trim());
	const esX = (parte = '') => /^\p{L}$/u.test(parte);
	const noSeEntiende = () =>
		new Ilegible('Dentro de P( ) va la X y un número, o dos: P(X <= 3), P(1 < X < 3).');
	/** Hasta dónde llega por un lado. Si no cuenta el número, el siguiente, o el de antes. */
	const cambios: string[] = [];
	const limite = (signo: string, numero: string) => {
		const suyo = valor(leer(numero));
		if (!suyo) throw noSeEntiende();
		if (signo.includes('=') || !suya.contada) return numero;
		const otro = String(alLado(suya, aNumero(suyo), signo === '<' ? -1 : 1));
		cambios.push(`${signo} ${numero} es ${signo === '<' ? '≤' : '≥'} ${otro}`);
		return otro;
	};
	const pedir = (id: string, campos: Record<string, string>) => {
		const que = cambios.length ? `Una probabilidad: aquí, ${enumerar(cambios)}` : idea.que;
		return deOperacion({ ...idea, que }, id, campos);
	};
	const alReves = (signo: string) => signo.replace(/[<>]/, (uno) => (uno === '<' ? '>' : '<'));
	if (partes.length === 3) {
		let [izquierda, signo, derecha] = partes as [string, string, string];
		if (esX(derecha)) [izquierda, signo, derecha] = [derecha, alReves(signo), izquierda];
		if (!esX(izquierda) || !derecha) throw noSeEntiende();
		if (/^=+$/.test(signo)) return pedir('justo', { k: limite('=', derecha) });
		return pedir(signo[0] === '<' ? 'como_mucho' : 'al_menos', { k: limite(signo, derecha) });
	}
	const [a, uno, x, otro, b] = partes as [string, string, string, string, string];
	if (partes.length !== 5 || !esX(x) || uno[0] !== otro[0] || !/[<>]/.test(uno))
		throw noSeEntiende();
	const [menor, suyo, mayor, del] = uno[0] === '<' ? [a, uno, b, otro] : [b, otro, a, uno];
	return pedir('entre', {
		a: limite(suyo.replace('<', '>'), menor),
		b: limite(del.replace('>', '<'), mayor)
	});
}
const cuantas = (n: number) => `${n} ${n === 1 ? 'casilla' : 'casillas'}`;

/* Conjuntos, permutaciones y frases lógicas */

function cosa(texto: string): Idea {
	const escrito = { conjunto_A: texto.trim() };
	const suya = leerDatos('conjuntos', escrito, '').conjuntos[0]!;
	const deParejas = suya.clase === 'conjunto' && suya.elementos.every(({ de }) => de.length === 2);
	return {
		que: suya.dice.split('.')[0]!,
		area: 'conjuntos',
		escrito,
		ofrece:
			deParejas && suya.elementos.length ? ['relacion', ...OFRECE.conjunto] : OFRECE[suya.clase]
	};
}
/** Lo que se pide al poner un signo entre dos. */
const ENTRE_COSAS: [RegExp, string][] = [
	[/[∪|]/, 'union'],
	[/[∩&]/, 'interseccion'],
	[/[-−\\∖]|menos/, 'diferencia'],
	[/[△Δ^⊕]/, 'simetrica'],
	[/[×x*]|por/, 'producto'],
	[/[⊆⊂⊇⊃]|[=<>]/, 'comparar'],
	[/[∘·]/, 'componer'],
	[/[≡]/, 'equivalen']
];
function dosCosas(uno: string, signo: string, otro: string): Idea {
	const escrito = { conjunto_A: uno.trim(), conjunto_B: otro.trim() };
	const { clase } = leerDatos('conjuntos', escrito, '').conjuntos[0]!;
	const suyas = OFRECE.dosDeClase[clase];
	const pedida = ENTRE_COSAS.find(([cual]) => cual.test(signo))?.[1];
	const idea = {
		que: { conjunto: 'Dos conjuntos', permutacion: 'Dos permutaciones', frase: 'Dos frases' }[
			clase
		],
		area: 'conjuntos' as const,
		escrito,
		ofrece: suyas
	};
	return pedida && suyas.includes(pedida) ? deOperacion(idea, pedida, {}).ideas[0]! : idea;
}
/** Con un signo que solo se usa en lógica. */
const DE_FRASE =
	/[∧∨¬↔⇔⇒⊕⊻]|<[-=]+>|&&|(?<!\p{L})(?:and|or|not|xor|sii|entonces|implica)(?!\p{L})/iu;
const FLECHA = /[-=]+>|[→⇒]/;
const seLee = (texto: string) => {
	try {
		return !!leerFrase(texto);
	} catch {
		return false;
	}
};
/** «p y q», «no p», «p -> q». Con otras letras, «x y z» es un producto. */
const esFrase = (texto: string) =>
	seLee(texto) &&
	(DE_FRASE.test(texto) ||
		(!/(?<!\p{L})(?![p-t](?!\p{L})|[yov](?!\p{L})|no(?!\p{L}))\p{L}+/iu.test(texto) &&
			(FLECHA.test(texto) || /[~!&|]|\s[yov]\s|(?<!\p{L})no\s/iu.test(texto))));
function deCosas(texto: string): Entendida | null {
	// «A = {1, 2}»: el nombre sobra.
	const limpio = texto.trim().replace(/(^|[;,]\s*)\p{Lu}\s*=\s*(?=[{∅])/gu, '$1');
	// 3 ∈ {1, 2, 3}, y cuántas tiene: |{1, 2, 3}|.
	const [, suya, donde] =
		/^(.+?)\s*(?:∈|(?<=\s)(?:in|en|está en)(?=\s))\s*(\{.*\}|∅)$/su.exec(limpio) ?? [];
	if (suya && donde && !/^\p{L}{2,}\s/u.test(suya))
		return deOperacion(cosa(donde), 'esta', { x: suya });
	const entreBarras = /^\|\s*(\{.*\})\s*\|$/s.exec(limpio)?.[1];
	if (entreBarras) return { ideas: [cosa(entreBarras)] };
	// {1, 2} ∪ {2, 3}
	if (/^[{∅]/.test(limpio)) {
		const { trozos, signos } = partir(
			limpio,
			/\s*(?:<=|[∪∩|&\\∖△Δ^⊕×*⊆⊂⊇⊃=;]|[-−])\s*|\s+(?:[xye]|menos|por|con)\s+|,\s*(?=[{∅])|\s+(?=[{∅])/
		);
		if (trozos.length === 2 && trozos.every((uno) => /^\s*(?:\{.*\}|∅)\s*$/s.test(uno)))
			return { ideas: [dosCosas(trozos[0]!, signos[0]!, trozos[1]!)] };
		if (/^(?:\{[^{}]*\}|∅)\s*\+\s*(?:\{[^{}]*\}|∅)$/.test(limpio))
			throw new Ilegible(
				'Dos conjuntos no se suman: se juntan, con ∪. Escríbelo así: unión de {1, 2} y {2, 3}.'
			);
		return { ideas: [cosa(limpio)] };
	}
	if (/^[AB]\s*[∪∩△∖\\⊆]\s*[AB]$/.test(limpio))
		throw new Ilegible(
			'A y B están en Conjuntos, con sus botones. O escribe aquí lo que tienen: {1, 2} ∪ {2, 3}.'
		);
	// (1 3 2)(4 5). Pero (2)(3) es un producto, y (1, 2) un punto.
	const conHueco = /\(\s*\d+[\s,]+\d/;
	if (/^\(.*\)$/s.test(limpio) && conHueco.test(limpio)) {
		const { trozos, signos } = partir(limpio, /\s*[∘;]\s*|\s+[ye·]\s+|\s*·\s*/);
		const sinComas = !limpio.includes(',');
		if (trozos.length === 2 && sinComas && trozos.every(pareceCiclos))
			return { ideas: [dosCosas(trozos[0]!, signos[0]!, trozos[1]!)] };
		if (pareceCiclos(limpio)) {
			if (/\)\s*\(/.test(limpio)) return { ideas: [cosa(limpio)] };
			if (sinComas)
				return {
					ideas: [cosa(limpio), matriz(enFilas(limpio.slice(1, -1))[0]!.map((uno) => [uno]))],
					duda: true
				};
		}
	}
	const iguales = partir(limpio, /\s*≡\s*/).trozos;
	if (iguales.length === 2) return { ideas: [dosCosas(iguales[0]!, '≡', iguales[1]!)] };
	const separadas = partir(limpio, /\s*;\s*/).trozos;
	if (separadas.length === 2 && separadas.every(esFrase))
		return { ideas: [dosCosas(separadas[0]!, ';', separadas[1]!)] };
	if (esFrase(limpio) || (DE_FRASE.test(limpio) && !/\d/.test(limpio)))
		return { ideas: [cosa(limpio)] };
	return null;
}

/* Redes */

function red(texto: string): Idea {
	const escrito = { G: texto.trim() };
	const suya = leerDatos('redes', escrito, '').redes[0]!;
	return {
		que: suya.dice.split(',')[0]!,
		area: 'redes',
		escrito,
		ofrece: suya.flechas ? OFRECE.conFlechas : suya.numeros ? OFRECE.conNumeros : OFRECE.red
	};
}
/** «camino de a a d en a-b, b-c, c-d». Los nombres pueden ser cualquier palabra. */
const CAMINO =
	/^(?:el\s+)?(?:camino|ruta|distancias?)(?:\s+m[aá]s\s+cort[oa])?\s+(?:de|desde|entre)\s+(.+?)(?:\s+(?:a|hasta|y)\s+(.+?))?\s+(?:en|por|con)\s+(.+)$/iu;
function deRedes(texto: string): Entendida | null {
	const limpio = texto.trim();
	const [, a, b, suya] = CAMINO.exec(limpio) ?? [];
	if (a && suya && pareceRed(suya))
		return b
			? deOperacion(red(suya), 'camino', { a, b })
			: deOperacion(red(suya), 'distancias', { a });
	const dos = limpio.split(/\s+y\s+/);
	if (dos.length === 2 && dos.every(pareceRed)) {
		const escrito = { G: dos[0]!, H: dos[1]! };
		leerDatos('redes', escrito, '');
		return { ideas: [{ que: 'Dos redes', area: 'redes', escrito, ofrece: OFRECE.dosRedes }] };
	}
	const deMatriz = /^matriz\s+(?:de\s+adyacencia\s+)?de\s+(.+)$/iu.exec(limpio)?.[1];
	if (deMatriz && pareceRed(deMatriz)) return deOperacion(red(deMatriz), 'matriz', {});
	// «grupos de a-b, b-c»: lo de delante no es el nombre de un punto.
	if (!pareceRed(limpio) || /^\p{Ll}{2,}(?:\s+\p{Ll}+)*\s+de\s/u.test(limpio)) {
		// a -> b puede ser una sola línea, o una frase.
		if (!/^\p{L}\s*(?:->|→)\s*\p{L}$/u.test(limpio)) return null;
		return { ideas: [red(limpio), cosa(limpio)], duda: true };
	}
	const suelta = red(limpio);
	if (/[>→:]/.test(limpio)) return { ideas: [suelta] };
	// «x-1, x-2» y «5-3, 4-2» son más bien dos cuentas; «a-b, b-c» y «1-2, 2-3», una red.
	const puntos = leerDatos('redes', suelta.escrito, '').redes[0]!.puntos;
	const trozos = limpio.split(/[;,]/);
	const otras = trozos.length === 2 ? laQueValga(() => dos2(trozos)) : [];
	const deNumeros = puntos.filter((uno) => /^\d/.test(uno)).length;
	const sonCuentas = deNumeros === puntos.length ? puntos.length === 4 : deNumeros > 0;
	return { ideas: sonCuentas && otras.length ? [...otras, suelta] : [suelta, ...otras] };
}
const dos2 = ([uno, otro]: string[]) => dos(uno!, otro!);

function ecuacion(texto: string): Idea {
	const { ecuaciones } = leerDatos('ecuaciones', { ecuacion_1: texto }, '');
	const { relaciones } = ecuaciones[0]!;
	if (laFuncion(relaciones))
		return {
			que: 'Una ecuación diferencial',
			area: 'ecuaciones',
			escrito: { ecuacion_1: texto },
			ofrece: OFRECE.diferencial
		};
	const iguales = relaciones.every(({ signo }) => signo === '=');
	const suyas = letras(...relaciones.flatMap(({ a, b }) => [a, b]));
	// 1 < x < 3 son dos, pero se escribe como una.
	const cosas = partir(texto, /[;\n]|,\s/).signos.length ? relaciones.length : 1;
	return {
		que: !suyas.length
			? 'Algo que es verdad o no'
			: cosas > 1
				? `${CUANTAS[cosas] ?? cosas} ${iguales ? 'ecuaciones' : 'condiciones'} a la vez`
				: iguales
					? 'Una ecuación'
					: 'Una desigualdad',
		area: 'ecuaciones',
		escrito: { ecuacion_1: texto },
		ofrece: OFRECE.ecuacion
	};
}
const CUANTAS: Record<number, string> = { 2: 'Dos', 3: 'Tres', 4: 'Cuatro' };

/** Lo primero que se entienda. Si nada, lo que dijo lo último. */
function laQueValga(...formas: (() => Idea)[]) {
	return formas.flatMap((forma) => {
		try {
			return [forma()];
		} catch (error) {
			if (error instanceof Ilegible) return [];
			throw error;
		}
	});
}

/* ---------- Matrices dentro de una cuenta ---------- */

/** Varias filas, y en cada una varias casillas. */
function esTabla(texto: string) {
	const filas = enFilas(texto);
	return filas.length > 1 && filas.every((fila) => fila.length > 1);
}
/** `[[1, 2], [3, 4]]`, `[1 2; 3 4]` o `(1 2; 3 4)`. Un paréntesis pegado a un nombre es de una función. */
const ESCRITA =
	/\[\s*\[[^[\]]*\](?:\s*,\s*\[[^[\]]*\])*\s*\]|\[[^[\]]*\]|(?<!\p{L})\([^()]*;[^()]*\)/gu;

/** `(1 2; 3 4)^2`, `[[1, 2], [3, 4]] * [5; 6]`: cada una va a su sitio, y la cuenta se hace con A y B. */
function conMatricesEscritas(texto: string): Entendida | null {
	if (/[{}]/.test(texto) || COMPARA.test(texto)) return null;
	// El determinante, como en papel: |1 2; 3 4|.
	const limpio = texto
		.trim()
		.replace(/^\|([^|]*;[^|]*)\|$/, 'det [$1]')
		.replace(/(?<!\p{L})(det|tr)\s*(?=\()/giu, '$1 ');
	const sueltas = limpio.match(ESCRITA) ?? [];
	if (!sueltas.some((suelta) => esTabla(suelta.replace(/^\(|\)$/g, '')))) return null;
	// Las que ya se nombran son las de la pantalla.
	const resto = limpio.replace(ESCRITA, ' ');
	const libres = ['A', 'B'].filter(
		(nombre) => !new RegExp(`(?<!\\p{L})${nombre}(?!\\p{L})`, 'u').test(resto)
	);
	if (sueltas.length > libres.length)
		throw new Ilegible('En una cuenta caben dos matrices. Haz primero una parte.');
	const escrito: Record<string, string[][]> = {};
	const cuenta = limpio.replace(ESCRITA, (suelta) => {
		const filas = enFilas(suelta.replace(/^\(|\)$/g, ''));
		const nombre = libres.shift()!;
		// Una fila suelta es un vector, y va de pie.
		const suya = filas.length === 1 && !/^\[\s*\[/.test(suelta) ? filas[0]!.map((c) => [c]) : filas;
		escrito[nombre] = matriz(suya).escrito.A as string[][];
		return ` ${nombre} `;
	});
	const junta = cuenta.replace(/\s+/g, '');
	if (junta === 'A') return limpio.startsWith('(') ? { ideas: [matriz(escrito.A!)] } : null;
	if (Object.keys(escrito).length === 2) {
		const dosMatrices = { que: 'Dos matrices', area: 'matrices' as const, escrito };
		const idea = { ...dosMatrices, ofrece: OFRECE.dosMatrices };
		if (/^A[;,y]B$/.test(junta)) return { ideas: [idea] };
		const [, signo] = /^A([-−+*·×x]?)B$/.exec(junta) ?? [];
		if (signo !== undefined)
			return deOperacion(idea, { '+': 'suma', '-': 'resta', '−': 'resta' }[signo] ?? 'a_por_b', {});
	} else if (escrito.A) {
		const [, n] = /^A\^\(?([-−]?\d+)\)?$/.exec(junta) ?? [];
		if (n) return deOperacion(matriz(escrito.A), 'potencia', { n });
		const de = { detA: 'determinante', trA: 'traza', 'A^T': 'traspuesta' }[junta];
		if (de) return deOperacion(matriz(escrito.A), de, {});
	}
	const libre = cuenta.trim().replace(/\s+/g, ' ');
	leer(libre, { matrices: ['A', 'B'] });
	return {
		ideas: [{ que: 'Una cuenta con matrices', area: 'matrices', escrito, libre, ofrece: ['libre'] }]
	};
}

/* ---------- Congruencias ---------- */

const CONGRUENCIA = /^(.+?)\s*[≡=]\s*(.+?)\s*\(?\s*(?:mod|m[oó]dulo)\s+([^\s()]+)\s*\)?$/iu;
/** `x ≡ 2 mod 3; x ≡ 3 mod 5`, y `17 ≡ 5 mod 12`. */
function congruencias(texto: string): Entendida | null {
	const partes = texto.split(/\s*;\s*|,\s+|\s+y\s+/).map((parte) => CONGRUENCIA.exec(parte.trim()));
	if (!partes.every((parte) => parte !== null)) return null;
	const [[, x, a, m], otra] = partes as string[][] as [string[], string[]?];
	// Con un igual, `x = 17 mod 5` es una cuenta. Dos seguidas de la misma letra, no.
	if (!texto.includes('≡') && !otra) return null;
	if (partes.length === 2 && /^\p{L}$/u.test(x!) && otra![1] === x)
		return deOperacion(dos(a!, otra![2]!), 'chino', { m: m!, n: otra![3]! });
	const [, por] = /^(\d+)\s*[*·]?\s*\p{L}$/u.exec(x!) ?? [];
	if (!otra && por && a === '1') return deOperacion(dos(por, m!), 'inverso', {});
	if (otra || letras(leer(x!), leer(a!)).length)
		throw new Ilegible(
			'De las congruencias con una letra se resuelven dos a la vez, x ≡ 2 mod 3; x ≡ 3 mod 5, o una que dé 1: 3x ≡ 1 mod 7.'
		);
	return {
		ideas: [
			{
				...una(`(${x} - ${/^\d+$/.test(a!) ? a : `(${a})`}) mod ${m}`),
				que: `${x} y ${a} dejan el mismo resto si esto da 0`
			}
		]
	};
}

/* ---------- Lo escrito, sin palabras ---------- */

const NUMERO = /^[-−+]?(?:\d+(?:[.,]\d+)?|\d+\/\d+)$/;
const COMPARA = /[=<>≤≥≠]/;

/** Las filas de una tabla: `2 1; 5 3`, `[[2, 1], [5, 3]]` o lo que se pega de una hoja de cálculo. */
function enFilas(texto: string): string[][] {
	const python = texto.replace(/\s+/g, '').match(/^\[(\[.*\])\]$/)?.[1];
	if (python)
		return python
			.slice(1, -1)
			.split(/\],\[/)
			.map((fila) => fila.split(','));
	const limpio = texto.trim().replace(/^\[([^[\]]*)\]$/, '$1');
	if (/\t/.test(limpio))
		return limpio
			.split(/\r?\n|;/)
			.filter((fila) => fila.trim())
			.map((fila) => fila.split('\t').map((casilla) => casilla.trim()));
	const filas = partir(limpio, /;|\r?\n/).trozos.filter((fila) => fila.trim());
	return filas.map((fila) => {
		const suya = fila.trim();
		// Con comas y espacios, separan las comas. Si no, los espacios.
		if (/,\s/.test(suya)) return partir(suya, /,\s+/).trozos;
		if (/\s/.test(suya)) return partir(suya, /\s+/).trozos;
		return /^[^,]+,[^,]+$/.test(suya) && NUMERO.test(suya) ? [suya] : partir(suya, /,/).trozos;
	});
}

/** Lo que tiene varias partes: dos números, una lista o una matriz. */
function varias(texto: string): Entendida {
	const partes = partir(texto, /;|\r?\n/).trozos.filter((parte) => parte.trim());
	// 1,2; 3,4: dos decimales, o una matriz con comas.
	const pareja = /^\s*\d+,\d+\s*$/;
	const dentro = /^\s*\[([^[\]]*)\]\s*$/.exec(texto)?.[1];
	const suyas = dentro?.split(';') ?? [];
	if (dentro && suyas.length > 1 && suyas.every((parte) => pareja.test(parte))) {
		// Entre corchetes, lo primero es una matriz.
		const { ideas } = varias(dentro);
		return { ideas: [ideas[1]!, ideas[0]!], duda: true };
	}
	if (partes.length > 1 && !/\t/.test(texto) && partes.every((parte) => pareja.test(parte))) {
		const conComas = matriz(partes.map((parte) => parte.trim().split(',')));
		const conDecimales = laQueValga(() =>
			partes.length === 2 ? dos(partes[0]!, partes[1]!) : lista(partes)
		);
		return {
			ideas: [
				{
					...conDecimales[0]!,
					que: `${conDecimales[0]!.que}: ${enumerar(partes.map((p) => p.trim()))}`
				},
				conComas
			],
			duda: true
		};
	}
	const deTabla = /\t|^\s*\[/.test(texto);
	const sueltas = partes.length === 1 ? enFilas(texto)[0]! : partes;
	const filas = enFilas(texto);
	// Una fila suelta de números es una lista, y se pone de pie.
	const tabla = laQueValga(() =>
		matriz(filas.length === 1 && !/\t/.test(texto) ? filas[0]!.map((uno) => [uno]) : filas)
	);
	const pares = laQueValga(
		...(sueltas.length === 2 && !deTabla ? [() => dos(sueltas[0]!, sueltas[1]!)] : [])
	);
	// Tres números o más, seguidos, son unos datos. También pueden ser un vector.
	const enFila = filas[0]!.length === 1 || filas.length === 1;
	const datos = laQueValga(() => {
		if (!enFila) return dosListas(filas);
		if (filas.flat().length < 3 || !sonNumeros(filas.flat())) throw new Ilegible();
		return lista(filas.flat());
	});
	// Cada parte es una sola cosa: son dos. Si no, es una tabla.
	const ideas = enFila ? [...pares, ...datos, ...tabla] : [...tabla, ...pares, ...datos];
	// Nada: lo que dice la matriz es lo que más ayuda.
	return { ideas: ideas.length ? ideas : [matriz(filas)] };
}

/** Lo que no se puede leer de una sola forma, y las que tiene. */
function dudosa(texto: string): Entendida | null {
	const elegir = (...formas: [que: string, escrito: string][]): Entendida => ({
		ideas: formas.map(([que, escrito]) => ({ ...una(escrito), que })),
		duda: true
	});
	const coma = /^\s*(\d+),\s+(\d+)\s*$/.exec(texto);
	if (coma)
		return {
			ideas: [
				{ ...una(`${coma[1]},${coma[2]}`), que: `El número ${coma[1]},${coma[2]}` },
				{ ...dos(coma[1]!, coma[2]!), que: `Dos números: ${coma[1]} y ${coma[2]}` }
			],
			duda: true
		};
	// (1,2): un punto, o un decimal entre paréntesis. Y (1,2) + (3,4), dos vectores o dos decimales.
	const suelto = /^\s*[([](\d+),(\d+)[)\]]\s*$/.exec(texto);
	if (suelto)
		return {
			ideas: [
				{ ...matriz([[suelto[1]!], [suelto[2]!]]), que: `El punto (${suelto[1]}, ${suelto[2]})` },
				{ ...una(`${suelto[1]},${suelto[2]}`), que: `El número ${suelto[1]},${suelto[2]}` }
			],
			duda: true
		};
	const juntos = /^\s*(\(\d+,\d+\))\s*([-−+·×*])\s*(\(\d+,\d+\))\s*$/.exec(texto);
	if (juntos) {
		const [, uno, signo, otro] = juntos as unknown as [string, string, string, string];
		const suyos = dosVectores(`${uno} ${signo.replace('*', '·')} ${otro}`);
		const numeros = [uno, otro].map((suyo) => suyo.slice(1, -1));
		return {
			ideas: [
				...(suyos ? [suyos] : []),
				{ ...una(texto), que: `Dos números: ${enumerar(numeros)}` }
			],
			duda: !!suyos
		};
	}
	// 12 x 5: por, o la letra x.
	const conPor = texto.replace(/(\d\s*)x(?=\s*\d)/giu, '$1×');
	if (conPor !== texto && !/(?<!\p{L})x(?!\p{L})/iu.test(conPor)) {
		const cuenta = { ...una(conPor), que: `Una cuenta: ${conPor.trim()}` };
		// En 3x10^8 nadie piensa en una letra.
		if (/×\s*10\s*(?:\^|\*\*|[⁰-⁹⁻])/.test(conPor)) return { ideas: [cuenta] };
		const conLetra = laQueValga(() => una(texto.replace(/x/giu, ' x ')));
		return {
			ideas: [cuenta, ...conLetra.map((suya) => ({ ...suya, que: 'Una función, con la letra x' }))],
			duda: conLetra.length > 0
		};
	}
	// 1.500: con ceros al final, casi nadie escribe así un decimal.
	const conMiles = texto.replace(/(?<![\d.,])([1-9]\d{0,2})\.(\d\d0)(?![\d.,])/g, '$1$2');
	if (conMiles !== texto)
		return elegir(
			[`Con miles: ${conMiles.trim()}`, conMiles],
			[
				`Con decimales: ${texto
					.trim()
					.replace(/(\d\.\d*?)0+(?!\d)/g, '$1')
					.replace(/\.(?!\d)/g, '')}`,
				texto
			]
		);
	const mixto = /^\s*(\d+)\s+(\d+)\/(\d+)\s*$/.exec(texto);
	if (mixto) {
		const [, entero, a, b] = mixto;
		return {
			ideas: [
				...elegir([`${entero} y ${a}/${b}, sumados`, `${entero} + ${a}/${b}`]).ideas,
				{ ...dos(entero!, `${a}/${b}`), que: `Dos números: ${entero} y ${a}/${b}` }
			],
			duda: true
		};
	}
	const resto = /^\s*(\d+)\s*%\s*(\d+)\s*$/.exec(texto);
	if (resto)
		return elegir(
			[`El resto de ${resto[1]} entre ${resto[2]}`, `${resto[1]} mod ${resto[2]}`],
			[`El ${resto[1]} % de ${resto[2]}`, `${resto[1]}% de ${resto[2]}`]
		);
	const tanto = /^\s*([\d.,]+)\s*([+\-−])\s*([\d.,]+)\s*%\s*$/.exec(texto);
	if (tanto) {
		const [, total, signo, cuanto] = tanto;
		return elegir(
			[
				`${total}, y un ${cuanto} % ${signo === '+' ? 'más' : 'menos'}`,
				`${total} ${signo} ${cuanto}% de ${total}`
			],
			[`${total} ${signo} ${cuanto}/100`, `${total} ${signo} ${cuanto}/100`]
		);
	}
	return null;
}

/** Lo que es un texto sin palabras de más. Lanza `Ilegible` con lo que le pasa. */
function sinPalabras(escrito: string): Entendida {
	// «2 + 3 =», como en una calculadora.
	const texto = escrito.trim().replace(/^([^=<>≤≥≠]+[^=<>!≤≥≠\s])\s*=$/, '$1');
	// «P(X > 110) si X ~ Normal(100, 15)» no es a trozos.
	if (esATrozos(texto) && !PREGUNTA.test(texto)) return { ideas: [una(texto)] };
	// {1, 2, …, 10} es un conjunto.
	if (/\.\.\.|…/.test(texto) && !/[{}]/.test(texto))
		throw new Ilegible('Una suma larga se pide con lo que se repite: sumar n de 1 a 100.');
	const suya =
		congruencias(texto) ?? conMatricesEscritas(texto) ?? deCosas(texto) ?? deRedes(texto);
	if (suya) return suya;
	const vectores = /^[^,;]*,\d[^,;]*[-−+·×*][^,;]*,\d[^,;]*$/.test(texto)
		? null
		: dosVectores(texto);
	if (vectores) return { ideas: [vectores] };
	const deProbabilidad = pregunta(texto);
	if (deProbabilidad) return deProbabilidad;
	const dosAlAzar = dosAzares(texto);
	if (dosAlAzar) return { ideas: [dosAlAzar] };
	if (pareceAzar(texto)) return { ideas: [azar(texto)] };
	// «x = 4; 8; 6», «4, 8 y 6».
	if (/^\s*\p{Ll}\s*=|\s[ye]\s/u.test(texto)) {
		const partes = enPartes(texto);
		if (partes.length > 2 && sonNumeros(partes)) return { ideas: [lista(partes)] };
	}
	const deDuda = dudosa(texto);
	if (deDuda) return deDuda;
	// «A = 2 1; 5 3». El nombre sobra.
	const tabla = /^\p{Lu}\s*=\s*([^=]+)$/u.exec(texto)?.[1] ?? texto;
	// Con una mayúscula delante, una matriz o un vector.
	const sinDatos = ({ ideas, ...resto }: Entendida) => ({
		...resto,
		ideas: ideas.filter(({ area }) => area !== 'datos')
	});
	if (tabla !== texto && /[\t\n;]|^\s*\[.*\]\s*$|\d\s+[-−]?\d/.test(tabla))
		return sinDatos(varias(tabla));
	if (/[\t\n]/.test(tabla.trim()) || /^\s*\[.*\]\s*$/.test(tabla)) return varias(tabla);

	// «x + y = 3 y x - y = 1»: la «y» de en medio une dos ecuaciones.
	const unidas = texto.split(
		/(?<=[=<>≤≥≠][^=<>≤≥≠]*[\p{L}\d)])\s+y\s+(?=[\p{L}\d(-][^;]*[=<>≤≥≠])/u
	);
	if (unidas.length > 1 && unidas.every((parte) => /^[^=<>≤≥≠]+[=<>≤≥≠]+[^=<>≤≥≠]+$/.test(parte)))
		return { ideas: [ecuacion(unidas.join('; '))] };

	if (COMPARA.test(texto)) {
		const definida = /^\s*(?:(\p{L})\s*\(\s*\p{L}\s*\)|(y))\s*=\s*([^=<>≤≥≠;]+)$/u.exec(texto);
		if (!definida) return { ideas: [ecuacion(texto)] };
		const [, , y, suya] = definida;
		// f(x) = x² solo puede ser una función. Con y = x², lo más corriente.
		const ideas = laQueValga(() => una(suya!));
		const funcion = ideas.filter(({ area }) => area === 'formulas');
		const esDeY = y && letras(leer(suya!)).includes('y');
		if (!y) return { ideas: [una(suya!)] };
		return { ideas: [...(esDeY ? [] : funcion), ecuacion(texto)] };
	}
	if (partir(texto, /;/).signos.length) return varias(texto);
	// Un punto, (1, 2).
	const punto = /^\(([^()]*,[^()]*)\)$/.exec(texto)?.[1];
	if (punto) return sinDatos(varias(`[${punto}]`));
	const yOtro = /^(.+)\s+y\s+(.+)$/.exec(texto);
	const losDos = laQueValga(() => {
		if (!yOtro) throw new Ilegible();
		const suyos = dos(yOtro[1]!, yOtro[2]!);
		if (suyos.area !== 'numeros') throw new Ilegible();
		return suyos;
	});
	// Con A y B, las matrices que hay en la pantalla.
	const conMatrices = laQueValga(() => {
		if (!/(?<!\p{L})[AB](?!\p{L})|(?<!\p{L})(?:det|tr|traza|rango)\b/u.test(texto))
			throw new Ilegible();
		const nodo = leer(texto, { matrices: ['A', 'B'] });
		if (letras(nodo).length) throw new Ilegible();
		return {
			que: 'Una cuenta con las matrices A y B',
			area: 'matrices',
			escrito: {},
			libre: texto.trim(),
			ofrece: ['libre']
		};
	});
	const suelta = laQueValga(() => una(texto));
	if (conMatrices.length || suelta.length) return { ideas: [...losDos, ...conMatrices, ...suelta] };
	// Números seguidos, con espacios o con comas.
	const trozos = enFilas(texto)[0]!;
	if (trozos.length > 1 && trozos.every((trozo) => NUMERO.test(trozo))) return varias(texto);
	if (/,\s/.test(texto) && trozos.length > 1) return varias(texto);
	return { ideas: [una(texto)] };
}

/* ---------- Con palabras: «derivar x^2» ---------- */

const ENLACES = new Set(
	`de del desde la las el los un una unos unas en es si que cual cuales cuanto cuantos cuantas como entre
	con por al para son se y sobre hay bajo debajo calcular calcula calculo halla hallar dame funcion formula numero numeros
	ecuacion ecuaciones matriz polinomio`.split(/\s+/)
);
const BASES: Record<string, string> = { binario: '2', octal: '8', hexadecimal: '16' };
const sinTildes = (texto: string) =>
	texto
		.toLowerCase()
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '');

/** Cada operación, como la entiende el buscador. */
export const buscables = (area: Area, operaciones: readonly Operacion[]) =>
	operaciones.flatMap(({ id, busca }) =>
		busca ? [{ id, area, texto: busca[0], claves: busca[1] ?? '', que: 'Calculadora', de: '' }] : []
	);
type DeBusca = Buscable & { id: string; area: Area };

/** Las palabras de los dos lados, y lo que queda en medio. */
function separarPalabras(texto: string) {
	const limpio = texto.trim().replace(/^¿\s*|\s*\?$/g, '');
	const trozos = limpio.split(/\s+/);
	const esPalabra = (trozo: string, sigue?: string) => {
		const suyo = sinTildes(trozo);
		// El «no» de «no p» es parte de la frase.
		if (!/^\p{L}{2,}$/u.test(trozo) || suyo === 'no') return false;
		if (ENLACES.has(suyo)) return true;
		// «mcd de 48 y 18» pide una operación. «sin x» es una función.
		const suya = PALABRAS[comoSiempre(trozo)];
		if (!suya || sigue === 'de') return true;
		// Ni «mcm 4 6», que así no es una función.
		const [minimo] = FUNCIONES[suya] ?? [1];
		return minimo > 1 && !!sigue && !sigue.startsWith('(');
	};
	let desde = 0;
	/** «Máximos y mínimos»: esa y une dos palabras. En «y + 1» es una letra. */
	const une = (i: number) =>
		i > 0 && trozos[i] === 'y' && !!trozos[i + 1] && esPalabra(trozos[i + 1]!, trozos[i + 2]);
	while (desde < trozos.length && (esPalabra(trozos[desde]!, trozos[desde + 1]) || une(desde)))
		desde++;
	let hasta = trozos.length;
	// El «si no» de una función a trozos es suyo.
	if (!esATrozos(limpio)) while (hasta > desde && esPalabra(trozos[hasta - 1]!)) hasta--;
	return {
		palabras: [...trozos.slice(0, desde), ...trozos.slice(hasta)],
		medio: trozos.slice(desde, hasta).join(' ')
	};
}

/** Lo que se dice de las casillas, al final: «de 0 a 1», «en 3», «cuando x tiende a 0». */
const DE_A = /^(.+?)\s+(?:de|desde|entre)\s+(\S.*?)\s+(?:a|hasta|y)\s+(\S.*)$/;
const EN =
	/^(.+?)\s+(?:en|hasta|cerca de|cuando\s+\p{L}\s*(?:tiende\s+a|va\s+a|->|→)|para\s+\p{L}\s*=|con\s+\p{L}\s*=)\s*(\S.*)$/u;
const ENTRE_DOS = /^(.+?)\s+(?:y|e|en|entre|con|mod|m[oó]dulo|sobre)\s+(.+)$/;

interface Forma {
	texto: string;
	datos: string[];
	pareja?: boolean;
	/** Lo que no lleva casillas también vale: «grado de a en…» son los de todos. */
	siCabe?: boolean;
}
function formasDe(medio: string): Forma[] {
	// «ángulo entre (1, 0) y (1, 1)», «unión de {1, 2} y {2, 3}», «negar p y q».
	if (/^[{∅]/.test(medio) || esFrase(medio) || dosVectores(medio))
		return [{ texto: medio, datos: [] }];
	const formas: Forma[] = [];
	// «vecinos de a en a-b, a-c»: no hay ningún punto «a en a».
	const [, suyo, dentro] = /^(\S+)\s+(?:en|de)\s+(.+)$/u.exec(medio) ?? [];
	if (suyo && dentro && pareceRed(dentro)) return [{ texto: dentro, datos: [suyo], siCabe: true }];
	const tramo = DE_A.exec(medio);
	if (tramo) formas.push({ texto: tramo[1]!, datos: [tramo[2]!, tramo[3]!] });
	const punto = EN.exec(medio);
	if (punto) formas.push({ texto: punto[1]!, datos: [punto[2]!] });
	const par = ENTRE_DOS.exec(medio);
	// «x y z» es un producto. Solo se parte si se pide algo que se hace con dos.
	if (par && laQueValga(() => dos(par[1]!, par[2]!)).length)
		formas.push({ texto: `${par[1]}; ${par[2]}`, datos: [], pareja: true });
	formas.push({ texto: medio, datos: [] });
	return formas;
}

/**
 * Lo que pide una palabra sola, sin buscarla. «Máximo» está en «máximo común divisor», y no es lo que
 * se pide con él. «Variaciones» se parece a «varias».
 */
const DIRECTAS: Record<string, string> = {
	maximo: 'mayor',
	max: 'mayor',
	minimo: 'mayor',
	min: 'mayor',
	partes: 'subconjuntos',
	variaciones: 'elegir',
	elegir: 'elegir',
	producto: 'a_por_b',
	multiplicar: 'a_por_b'
};
/**
 * Con pocas letras, una palabra parecida suele ser otra: «ma x» es m · a · x y no el principio de
 * «matriz», y «norma» no es «forma» mal escrito.
 */
function seConoce(palabra: string) {
	const suya = sinTildes(palabra);
	if (suya.length > 5 || suya in DIRECTAS || suya in BASES) return true;
	const deOperaciones = todas().flatMap((una) => trocear(`${una.texto} ${una.claves}`));
	if (deOperaciones.includes(suya)) return true;
	const raices = new Set(deOperaciones.map(raiz));
	return suya.length > 3 && [raiz(suya), ...parecidas(raiz(suya))].some((una) => raices.has(una));
}

/** Lo que se pide con palabras, o nada si no dicen ninguna operación. */
function conPalabras(texto: string): Entendida | null {
	const { palabras, medio } = separarPalabras(texto);
	const utiles = palabras.filter((palabra) => !ENLACES.has(sinTildes(palabra)));
	if (!utiles.every(seConoce)) return null;
	const base = utiles.map((palabra) => BASES[sinTildes(palabra)]).find(Boolean);
	const pide = utiles.join(' ');
	if (!utiles.length) {
		// «360 en base 2».
		const enBase = /^(.+?)\s+en\s+base\s+(\d+)$/i.exec(medio);
		if (!enBase) return null;
		return deOperacion(una(enBase[1]!), 'base', { b: enBase[2]! });
	}
	if (!medio) {
		const suya = todas().find((una) => buscarEn([una], pide).justo);
		if (suya) throw new Ilegible(`¿Con qué? Escríbelo detrás: «${texto.trim()} …».`);
		return null;
	}
	if (/^[fgAB]$/.test(medio))
		throw new Ilegible(
			`${medio} está en ${/[fg]/.test(medio) ? 'Fórmulas' : 'Matrices'}, con sus botones debajo. ` +
				'O escribe aquí lo que vale.'
		);
	if (base) {
		const suya = laQueValga(() => una(medio))[0];
		if (suya?.area === 'numeros') return deOperacion(suya, 'base', { b: base });
	}
	// Resolver algo sin igualarlo a nada es ver dónde vale 0.
	if (/^(resolver|resuelve|despejar|despeja|soluci[oó]n|soluciones)$/i.test(utiles[0]!)) {
		const suya = COMPARA.test(medio) ? medio : `${medio} = 0`;
		return { ideas: [ecuacion(suya)] };
	}
	const tanto = /^([\d.,/]+)\s*%?\s+de\s+(.+)$/.exec(medio);
	if (tanto && /^(percentil|cuantil)$/i.test(pide)) {
		const suya = sinPalabras(tanto[2]!).ideas.find(({ area }) => /datos|prob/.test(area));
		if (suya) return deOperacion(suya, 'percentil', { p: tanto[1]! });
	}
	// «elegir 2 de 5».
	const deCuantos = /^(\d+)\s+(?:cosas\s+|elementos\s+)?(?:de|entre)\s+(\d+)$/.exec(medio);
	if (deCuantos && /^(elegir|escoger|tomar|combinaciones|variaciones|formas)/i.test(pide))
		return deOperacion(dos(deCuantos[2]!, deCuantos[1]!), 'elegir', {});
	// «subconjuntos de 2 de {a, b, c}».
	const deTantos = /^(\d+)\s+(?:cosas\s+)?(?:de|en)\s+(\{.*\})$/s.exec(medio);
	if (deTantos && /^(subconjuntos?|combinaciones|grupos)/i.test(pide))
		return deOperacion(cosa(deTantos[2]!), 'de_k', { k: deTantos[1]! });
	for (const { texto: suyo, datos, pareja, siCabe } of formasDe(medio)) {
		let entendida: Entendida;
		try {
			entendida = sinPalabras(suyo);
		} catch (error) {
			if (error instanceof Ilegible) continue;
			throw error;
		}
		const ideas = entendida.ideas.flatMap((idea) => [
			idea,
			// La derivada de 5 también se puede pedir.
			...(idea.area === 'numeros' && !idea.escrito.b
				? [
						{
							...idea,
							area: 'formulas' as const,
							escrito: { f: idea.escrito.a! },
							ofrece: OFRECE.funcion
						}
					]
				: []),
			// La media de 4 y 8.
			...(idea.area === 'numeros' && idea.escrito.b
				? laQueValga(() => lista([idea.escrito.a as string, idea.escrito.b as string]))
				: [])
		]);
		const halladas = ideas.flatMap((idea) => {
			const { CON_UNA, CON_DOS } = AREAS[idea.area];
			const deDos = Object.keys(idea.escrito).length > 1;
			const leidos = leerDatos(idea.area, idea.escrito, '');
			const caben: readonly Operacion[] = (deDos ? CON_DOS : CON_UNA).filter(
				({ id, campos = [], clase }) =>
					(siCabe || campos.length >= datos.length) &&
					(!clase || clase === leidos.conjuntos[0]!.clase) &&
					// «Derivada en 3» es en el punto 3, y no derivar tres veces.
					!(datos.length && id === 'derivar_n')
			);
			// Con un vector, primero lo suyo. Lo demás también se encuentra, y dice por qué no se puede.
			const deEllos = leidos.matrices.map(medidas);
			const posibles = caben.toSorted(
				(a, b) => Number(b.cuando?.(deEllos) ?? true) - Number(a.cuando?.(deEllos) ?? true)
			);
			const suelta = utiles.length === 1 ? sinTildes(pide) : '';
			const directa =
				suelta === 'todo'
					? posibles.find(({ id }) => id.startsWith('todo'))?.id
					: // El producto de dos vectores es otro: A × B, con ellos, no se puede.
						posibles.find((una) => una.id === DIRECTAS[suelta] && !(una.no?.(leidos) ?? ''))?.id;
			const { hallado, justo } = buscarEn<DeBusca>(buscables(idea.area, posibles), pide);
			const id = directa || (justo && hallado[0]?.id);
			const operacion = posibles.find((una) => una.id === id);
			if (!operacion) return [];
			const campos = Object.fromEntries(
				// «desde n = 1»: la letra sobra.
				datos
					.slice(0, operacion.campos?.length ?? 0)
					.map((dato, i) => [operacion.campos![i]!.id, dato.replace(/^\p{L}\s*=\s*/u, '')])
			);
			return deOperacion(idea, operacion.id, campos).ideas;
		});
		if (halladas.length) return { ideas: halladas.slice(0, 1), duda: false };
		if (pareja) continue;
	}
	return null;
}
const todas = () =>
	(Object.keys(AREAS) as Area[]).flatMap((area) =>
		buscables(area, [...AREAS[area].CON_UNA, ...AREAS[area].CON_DOS])
	);
const deOperacion = (idea: Idea, id: string, campos: Record<string, string>): Entendida => ({
	ideas: [
		{
			...idea,
			pedida: id,
			ofrece: [id, ...idea.ofrece.filter((otra) => otra !== id)],
			...(Object.keys(campos).length ? { campos: { [id]: campos } } : {})
		}
	]
});

/** Lo que en papel se escribe con un signo, y aquí se pide con su nombre: `∫ x² dx`. */
const SIGNOS: [RegExp, string][] = [
	[/\s+al\s+cuadrado(?!\p{L})/giu, '^2'],
	[/\s+al\s+cubo(?!\p{L})/giu, '^3'],
	[/\s+elevad[oa]\s+a(?:\s+la)?\s+/giu, '^'],
	[/(\d)\s*grados(?!\p{L})/giu, '$1°'],
	[ARCO, 'arc'],
	[/log(?:aritmo)?\s+(?:en\s+)?base\s+(\S+)\s+de\s+/giu, 'log_$1 '],
	[/log(?:aritmo)?\s+de\s+(\S+)\s+en\s+base\s+(\S+)/giu, 'log_$2 $1'],
	[/(?<=^[\d\s()+*^-]*[\d)])\s+m[oó]dulo\s+(?=[\d(])/iu, ' mod '],
	[/^(?:sum|[∑Σ])_\{?\s*([^\s^}]+)\s*\}?\^\{?([^\s}]+)\}?\s*(.+)$/u, 'sumar $3 de $1 a $2'],
	[/^(?:sum(?!\p{L})|[∑Σ])\s*/iu, 'sumar '],
	[/^lim\s+(?!_|[({]?\s*\p{L}\s*(?:->|→))/iu, 'límite de '],
	[
		/^(?:cu[aá]ntos\s+)?(?:los\s+)?(?:n[uú]meros\s+)?primos\s+(?:hay\s+)?(?:hasta|menores\s+(?:que|de))\s+/iu,
		'criba de '
	],
	[/\s+(?:elementos\s+)?tomad[oa]s\s+de\s+(\d+)\s+en\s+\1$/iu, ' en $1'],
	[
		/^(?:el\s+)?l[ií]m(?:ite)?\s+cuando\s+\p{L}\s+(?:tiende|va)\s+a\s+(\S+)\s+de\s+(.+)$/iu,
		'límite de $2 en $1'
	],
	[/^(?:la\s+)?(?:recta\s+)?tangente\s+(?:de|a)\s+(.+?)\s+en\s+(\S.*)$/iu, 'pendiente de $1 en $2'],
	[/^∫_\{?([^\s^}]+)\}?\^\{?([^\s}]+)\}?\s*(.+?)(?:\s*d\p{L})?$/u, 'integral de $3 de $1 a $2'],
	[/^∫\s*(.+?)(?:\s*d\p{L})?$/u, 'integral de $1'],
	[/^d\/d\p{L}\s*(.+)$/u, 'derivada de $1'],
	[/^lim_?\s*[({]?\s*\p{L}\s*(?:->|→)\s*([^\s)}]+)[)}]?\s*(.+)$/iu, 'límite de $2 en $1'],
	[/ra[ií]z\s+cuadrada\s+de\s+/iu, 'raíz '],
	[/^ra[ií]z\s+c[uú]bica\s+de\s+(.+)$/iu, '($1)^(1/3)']
];
const conNombre = (texto: string) =>
	SIGNOS.reduce(
		(suyo, [signo, nombre]) => suyo.replace(signo, nombre),
		texto.trim().replace(/^¿\s*|\s*\?$/g, '')
	);

/** Las cuentas dichas con palabras: «3 por 4», «10 entre 4». */
const HABLADAS: [RegExp, string][] = [
	[/\s+m[aá]s\s+/giu, ' + '],
	[/\s+menos\s+/giu, ' - '],
	[/\s+(?:dividid[oa]\s+)?entre\s+|\s+dividid[oa]\s+por\s+/giu, ' / '],
	[/\s+(?:multiplicad[oa]\s+)?por\s+/giu, ' * ']
];
const ORDENES = ['primera', 'segunda', 'tercera', 'cuarta', 'quinta', 'sexta'];
const ORDEN = ORDENES.join('|');
/** Las que necesitan algo más que buscar su nombre. */
const FRASES: [RegExp, (partes: string[]) => Entendida | null][] = [
	// «x^2 = 2 cerca de 1».
	[
		/^(?:(?:resolver|resuelve|soluci[oó]n|soluciones|ceros?|ra[ií]z|ra[ií]ces)\s+(?:de\s+)?)?(.+)\s+cerca\s+de\s+(\S.*)$/iu,
		([suya, a]) =>
			COMPARA.test(suya!) || !separarPalabras(suya!).palabras.length
				? deOperacion(ecuacion(COMPARA.test(suya!) ? suya! : `${suya} = 0`), 'cerca', { a: a! })
				: null
	],
	// «tercera derivada de x^5», «derivar 2 veces x^3».
	[
		new RegExp(`^(?:la\\s+)?(${ORDEN})\\s+derivada\\s+(?:de\\s+)?(.+)$`, 'iu'),
		([orden, suya]) => derivarVeces(suya!, ORDENES.indexOf(orden!.toLowerCase()) + 1)
	],
	[
		new RegExp(`^(?:la\\s+)?derivada\\s+(${ORDEN})\\s+(?:de\\s+)?(.+)$`, 'iu'),
		([orden, suya]) => derivarVeces(suya!, ORDENES.indexOf(orden!.toLowerCase()) + 1)
	],
	[/^derivar\s+(\d+)\s+veces\s+(.+)$/iu, ([n, suya]) => derivarVeces(suya!, Number(n))],
	[/^derivar\s+(.+)\s+(\d+)\s+veces$/iu, ([suya, n]) => derivarVeces(suya!, Number(n))],
	// «permutaciones de 5»: de cuántas formas se ordenan cinco cosas.
	[/^permutaciones\s+de\s+(\d+)$/iu, ([n]) => ({ ideas: [una(`${n}!`)] })],
	// «despejar y en 2x + 3y = 6», «resolver 2x + 3y = 6 para y».
	[
		/^(?:despejar|despeja|resolver|resuelve|hallar|halla)\s+(?:la\s+)?(\p{L}(?:_?\d+)?)\s+(?:en|de|para)\s+(.+)$/iu,
		([letra, suya]) => despejar(letra!, suya!)
	],
	[
		/^(?:(?:despejar|despeja|resolver|resuelve)\s+)?(.+?)[,;]?\s+(?:para|despejar|despeja|despejando)\s+(?:la\s+)?(\p{L}(?:_?\d+)?)$/iu,
		([suya, letra]) => despejar(letra!, suya!)
	],
	// «mcd de 12, 18 y 24». Con dos números tiene su botón.
	[
		/^(?:el\s+)?(mcd|mcm|m[aá]ximo\s+com[uú]n\s+divisor|m[ií]nimo\s+com[uú]n\s+m[uú]ltiplo)\s+(?:de|entre)\s+(.+)$/iu,
		([cual, suyos]) => {
			const numeros = suyos!.split(/\s*[,;]\s*|\s+[ye]\s+|\s+/).filter(Boolean);
			if (numeros.length < 3 || !numeros.every((uno) => /^\d+$/.test(uno))) return null;
			const suya = /^(?:mcd|m[aá]x)/iu.test(cual!) ? 'mcd' : 'mcm';
			return { ideas: [una(`${suya}(${numeros.join(', ')})`)] };
		}
	],
	// «tirar dos dados», «un dado».
	[
		/^(?:tirar|lanzar|echar)?\s*(una?|dos)\s+(dado|moneda)s?$/iu,
		([cuantos, que]) => {
			const sola = cuantos!.toLowerCase() !== 'dos';
			if (que!.toLowerCase() === 'moneda')
				return { ideas: [azar(sola ? 'Moneda' : 'Binomial(2, 1/2)')] };
			return { ideas: [sola ? azar('Dado(6)') : dosAzares('Dado(6) + Dado(6)')!] };
		}
	],
	// «5 sobre 2», como se lee un número combinatorio.
	[/^(\d+)\s+sobre\s+(\d+)$/iu, ([n, k]) => deOperacion(dos(n!, k!), 'elegir', {})]
];
function despejar(letra: string, texto: string): Entendida | null {
	if (!COMPARA.test(texto)) return null;
	const suya = ecuacion(texto);
	const { ecuaciones } = leerDatos('ecuaciones', suya.escrito, '');
	const suyas = letras(...ecuaciones[0]!.relaciones.flatMap(({ a, b }) => [a, b]));
	const buscar = [letra, letra.replace(/^(\p{L})_?(\d+)$/u, '$1_$2')].find((una) =>
		suyas.includes(una)
	);
	if (!buscar)
		throw new Ilegible(`En esa ecuación no está la letra ${letra}. Están ${enumerar(suyas)}.`);
	return { ideas: [{ ...suya, pedida: 'resolver', buscar }] };
}
function derivarVeces(texto: string, n: number): Entendida | null {
	const suya = una(texto);
	return suya.area === 'formulas' ? deOperacion(suya, 'derivar_n', { n: `${n}` }) : null;
}
/** «x^2 en x = 3», «x^2 en 3». */
const PUNTO_DICHO =
	/^(.+?)\s+(?:(?:en|para|con|cuando|si)\s+\p{L}\s*(?:=|vale)\s*|en\s+)([^\s=]+)$/iu;

/** «raíz de 16», «seno de 30°»: el «de» sobra. «Seno de 1/2» es el de toda la fracción. */
const sinDe = (texto: string) =>
	texto.replace(
		/(\p{L}+)\s+de\s+(?!\(\s*\d+\s+\d)(\d+\/\d+(?![\p{L}\d(.,]))?/gu,
		(todo, palabra: string, fraccion?: string) => {
			const suya = PALABRAS[palabra.toLowerCase()] ?? '';
			const [, maximo] = FUNCIONES[suya] ?? [0, 0];
			// El conjugado de 3 + 4i es el de todo, y tiene su operación.
			if ((maximo !== 1 || suya === 'conjugate') && suya !== 'log') return todo;
			return fraccion ? `${palabra}(${fraccion})` : `${palabra} `;
		}
	);

/** Lo que es lo escrito en la línea. Lanza `Ilegible` con lo que impide saberlo. */
export function entender(texto: string): Entendida {
	// «Lugo-Vigo: 90» no es una tabla de probabilidades.
	const conNumeros = /\p{L}\s*[-–]+>?\s*[\p{L}\d][^:;,]*:/u.test(texto);
	if (
		(pareceAzar(texto) && !conNumeros) ||
		PREGUNTA.test(texto.trim()) ||
		esFrase(texto) ||
		CAMINO.test(texto.trim())
	)
		return sinPalabras(texto);
	const escrito = sinDe(conNombre(texto)).replace(/\s+por\s+la\s+(?:derecha|izquierda)$/i, '');
	for (const [frase, hacer] of FRASES) {
		const [, ...partes] = frase.exec(escrito) ?? [];
		const suya = partes.length ? hacer(partes) : null;
		if (suya) return suya;
	}
	const pedido = conPalabras(escrito);
	if (pedido) return pedido;
	const { palabras, medio } = separarPalabras(escrito);
	const utiles = palabras.filter((una) => !ENLACES.has(sinTildes(una)));
	if (!utiles.length && medio && !esATrozos(medio)) {
		// «x^2 + 1 en x = 3».
		const [, formula, a] = PUNTO_DICHO.exec(medio) ?? [];
		const suya = formula ? laQueValga(() => una(formula))[0] : undefined;
		if (suya?.area === 'formulas') return deOperacion(suya, 'valor', { a: a! });
		const habladas = HABLADAS.reduce((suyo, [dicho, signo]) => suyo.replace(dicho, signo), medio);
		if (habladas !== medio) {
			if (laQueValga(() => una(habladas)).length) return { ideas: [una(habladas)] };
			// «200 menos 10%».
			const deDuda = dudosa(habladas);
			if (deDuda) return deDuda;
		}
	}
	try {
		return sinPalabras(escrito);
	} catch (error) {
		// «cuánto es 2 + 3»: lo de delante sobra.
		if (palabras.length && medio && !utiles.length) return sinPalabras(medio);
		// Se sabe qué se pide: lo que falla es lo de detrás, o que eso no se hace con ello.
		const pide = utiles.join(' ');
		if (!pide || !medio || !todas().some((suya) => buscarEn([suya], pide).justo)) throw error;
		sinPalabras(medio);
		throw new Ilegible(
			`«${pide}» no se hace con eso. Escribe solo «${medio}» y saldrá lo que se puede hacer.`
		);
	}
}
