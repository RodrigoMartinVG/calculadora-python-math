import type { Entrada } from '#lib/server/consulta.ts';
import { plano } from '#lib/texto.ts';
import { casi, importantes, parecidas, raiz, trocear } from './palabras.ts';

/** Lo que hace falta saber de algo para encontrarlo. */
export interface Buscable {
	texto: string;
	que: string;
	/** Una línea que dice qué es, o de dónde. */
	de: string;
	claves: string;
	nombres?: string[];
}

/** Cuánto vale que la palabra esté en el nombre, en la línea que lo presenta o en lo que explica. */
const PESOS = [10, 4, 1.5];
/** Entre dos igual de parecidos, primero lo que se hace, y al final lo que solo es una palabra. */
const CLASES: Record<string, number> = {
	Tour: 0.5,
	Variante: 0.55,
	Python: 0.6,
	Tropiezo: 0.75,
	Algoritmo: 0.85,
	Función: 0.9
};

interface Mirada {
	nombres: string[];
	/** Por campos, cada palabra con su raíz. */
	campos: [palabra: string, raiz: string][][];
}
const vistas = new WeakMap<object, Mirada>();
/** Partir en palabras solo se hace una vez por cada cosa. */
function mirar(cosa: Buscable): Mirada {
	const antes = vistas.get(cosa);
	if (antes) return antes;
	const { texto, de, claves, nombres = [] } = cosa;
	const conRaiz = (campo: string) =>
		[...new Set(trocear(campo))].map((palabra): [string, string] => [palabra, raiz(palabra)]);
	// Lo que recibe una función no es su nombre: `heappop(lista)` no va de listas.
	const nombre = [texto, ...nombres].join(' ');
	const mirada = {
		nombres: [texto, ...nombres].map(plano),
		campos: [nombre.replace(/\([^)]*\)/g, ' '), de, `${claves} ${nombre}`].map(conRaiz)
	};
	vistas.set(cosa, mirada);
	return mirada;
}

/** Cuánto se parece una palabra de las que se buscan a una de las que hay, de 0 a 1. */
function parecido(buscada: string, suya: string, iguales: Set<string>) {
	return ([palabra, su]: [string, string]) => {
		if (palabra === buscada) return 1;
		if (su === suya) return 0.9;
		// A medio escribir. Cuanto más falta, menos se parece: «for» no es «formulas».
		if (buscada.length > 1 && palabra.startsWith(buscada))
			return 0.4 + (0.35 * buscada.length) / palabra.length;
		if (suya.length > 4 && su.startsWith(suya)) return 0.6;
		return iguales.has(su) ? 0.6 : 0;
	};
}

/** Lo que lleva tal cual algo escrito con signos, como `x**2`. Primero, si es su nombre. */
function conSignos<T extends Buscable>(indice: T[], escrito: string) {
	if (!/[^\p{L}\p{N}\s.,:;¿?¡!()'"-]|[:-]{2}|\[|->/u.test(escrito)) return [];
	const esSuNombre = ({ texto, nombres = [] }: T) =>
		[texto, ...nombres].some((uno) => uno.includes(escrito));
	const loDice = ({ de, claves }: T) => `${de}\n${claves}`.includes(escrito);
	return [
		...indice.filter(esSuNombre),
		...indice.filter((cosa) => !esSuNombre(cosa) && loDice(cosa))
	];
}

/**
 * Lo que se busca, con lo que más se parece delante. Si nada lleva todas las palabras, `justo` es
 * falso y va lo que más se acerca.
 */
export function buscarEn<T extends Buscable>(indice: T[], busca: string) {
	const entero = plano(busca.trim());
	if (!entero) return { hallado: [] as T[], justo: true };
	const palabras = importantes(busca);
	const tal = conSignos(indice, busca.trim());
	// Un signo, como % o [::-1], no tiene palabras: se busca tal cual.
	if (!palabras.some((palabra) => /\p{L}/u.test(palabra)) && (tal.length || !palabras.length))
		return { hallado: tal, justo: true };

	const notas = (comparar: (una: [palabra: string, raiz: string]) => number) =>
		indice.map((cosa) =>
			Math.max(
				...mirar(cosa).campos.map(
					(campo, i) => PESOS[i]! * campo.reduce((mejor, una) => Math.max(mejor, comparar(una)), 0)
				)
			)
		);
	/** Nadie lleva esa palabra: quizá falta o sobra una letra. Valen las formas de la que se parece. */
	const corregida = (buscada: string) => {
		const cercanas = new Set(
			indice.flatMap((cosa) =>
				mirar(cosa)
					.campos.flat()
					.filter(([palabra]) => casi(buscada, palabra))
					.map(([, suya]) => suya)
			)
		);
		return ([, suya]: [string, string]) => (cercanas.has(suya) ? 0.5 : 0);
	};
	const porPalabra = palabras.map((buscada) => {
		const suya = raiz(buscada);
		const todas = notas(parecido(buscada, suya, parecidas(suya)));
		const halladas = buscada.length < 5 || todas.some(Boolean) ? todas : notas(corregida(buscada));
		const cuantas = halladas.filter(Boolean).length;
		// Una palabra que sale en todas partes dice menos que una rara.
		return { halladas, rareza: cuantas ? Math.log(1 + indice.length / cuantas) : 0 };
	});
	const rara = porPalabra.reduce((una, otra) => (otra.rareza > una.rareza ? otra : una));

	const puntuar = (i: number) => {
		const cosa = indice[i]!;
		const { nombres, campos } = mirar(cosa);
		const suma = porPalabra.reduce(
			(total, { halladas, rareza }) => total + halladas[i]! * rareza,
			0
		);
		const sobran = Math.max(0, campos[0]!.length - palabras.length);
		const igual = nombres.includes(entero) ? 1000 : 0;
		return igual + suma * (CLASES[cosa.que] ?? 1) * (1 - Math.min(0.3, sobran * 0.03));
	};
	const cuantasLleva = (i: number) => porPalabra.filter(({ halladas }) => halladas[i]).length;
	const ordenar = (lugares: number[]) =>
		lugares
			.map((i) => ({ i, nota: puntuar(i) }))
			.sort((a, b) => b.nota - a.nota)
			.map(({ i }) => indice[i]!);

	const lugares = indice.map((_, i) => i);
	const todas = lugares.filter((i) => cuantasLleva(i) === palabras.length);
	if (!todas.length && !tal.length)
		return { hallado: ordenar(lugares.filter(cuantasLleva)), justo: false };
	// Detrás, lo que lleva en el nombre la palabra que más dice: `inversa`, sin decir «matriz».
	const cerca = lugares.filter((i) => !todas.includes(i) && rara.halladas[i]! >= PESOS[0]! * 0.6);
	const suyas = [...ordenar(todas), ...ordenar(cerca)].filter((cosa) => !tal.includes(cosa));
	return { hallado: [...tal, ...suyas], justo: true };
}

const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * La página de lo que hay debajo del cursor, si es un algoritmo o algo de una librería.
 * `codigo` es todo lo escrito: ahí se ve qué se importó y con qué nombre.
 */
export function paginaDe(indice: Entrada[], palabra: string, codigo: string) {
	if (!palabra) return '';
	const [cabeza = '', ...resto] = palabra.split('.');
	const librerias = indice.filter(({ que }) => que === 'Librería');
	const deLibreria = (nombre: string, funcion: string) =>
		indice.find(
			({ ruta, nombres }) => ruta.startsWith(`libreria/${nombre}#`) && nombres?.includes(funcion)
		)?.ruta ?? `libreria/${nombre}`;

	const importada = librerias.find(({ texto }) =>
		new RegExp(
			`^\\s*import .*\\b${texto}\\b` +
				(cabeza === texto ? '' : `[\\w.]*\\s+as\\s+${escapar(cabeza)}\\b`),
			'm'
		).test(codigo)
	);
	if (importada && cabeza) {
		const { texto, corto } = importada;
		return deLibreria(texto, [corto || texto, ...resto].join('.'));
	}
	const traida = librerias.find(({ texto }) =>
		new RegExp(
			`^\\s*from\\s+${texto}\\b[\\w.]*\\s+import\\b(?:[^(\\n]*|\\s*\\([^)]*)\\b${escapar(cabeza)}\\b`,
			'm'
		).test(codigo)
	);
	if (traida) return deLibreria(traida.texto, cabeza);
	if (librerias.some(({ texto }) => texto === palabra)) return `libreria/${palabra}`;
	return (
		indice.find(
			({ que, texto }) => (que === 'Algoritmo' || que === 'Variante') && texto === palabra
		)?.ruta ?? ''
	);
}
