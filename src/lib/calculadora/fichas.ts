/** La ficha de Aprender donde se construye el algoritmo de cada operación. Las demás no tienen. */
import type { Area } from './calcular.ts';
import type { Datos } from './operacion.ts';
import { ladosDe, laFuncion, letras, type Nodo } from './papel.ts';
import { divisores } from './resolver.ts';

export const FICHAS: Partial<Record<Area, Record<string, string>>> = {
	formulas: {
		simplificar: 'simplificacion-de-expresiones',
		desarrollar: 'suma-y-producto-de-polinomios',
		derivar: 'derivacion-simbolica',
		derivar_n: 'derivacion-simbolica',
		tangente: 'derivacion-simbolica',
		integral: 'regla-de-simpson',
		valor: 'regla-de-horner',
		ceros: 'biseccion',
		producto: 'suma-y-producto-de-polinomios',
		suma: 'suma-y-producto-de-polinomios',
		resta: 'suma-y-producto-de-polinomios',
		division: 'division-de-polinomios'
	},
	ecuaciones: {
		resolver: 'biseccion',
		cerca: 'metodo-de-newton',
		juntas: 'sistemas-lineales',
		diferencial: 'runge-kutta'
	},
	matrices: {
		inversa: 'inversa-por-gauss-jordan',
		determinante: 'determinante-por-eliminacion',
		rango: 'forma-escalonada-y-rango',
		escalonada: 'forma-escalonada-y-rango',
		nucleo: 'forma-escalonada-y-rango',
		imagen: 'forma-escalonada-y-rango',
		autovalores: 'potencia-iterada',
		potencia: 'potencia-de-matrices',
		traspuesta: 'suma-transpuesta-y-traza',
		traza: 'suma-transpuesta-y-traza',
		suma: 'suma-transpuesta-y-traza',
		resta: 'suma-transpuesta-y-traza',
		a_por_b: 'producto-de-matrices',
		b_por_a: 'producto-de-matrices',
		sistema: 'sistemas-lineales',
		lu: 'pivoteo-parcial',
		qr: 'gram-schmidt',
		norma: 'vectores',
		unitario: 'vectores',
		escalar: 'vectores',
		angulo: 'vectores',
		proyeccion: 'gram-schmidt',
		distancia: 'vectores'
	},
	numeros: {
		factores: 'factorizacion-por-tanteo',
		divisores: 'divisores-y-numeros-perfectos',
		primo: 'primalidad-por-tanteo',
		primos: 'criba-de-eratostenes',
		base: 'cambio-de-base-numerica',
		mcd: 'euclides',
		bezout: 'euclides-extendido',
		inverso: 'inverso-modular',
		potencia: 'potencia-modular',
		chino: 'teorema-chino-del-resto',
		elegir: 'factorial-y-conteo'
	},
	datos: {
		media: 'media-varianza-y-mediana',
		mediana: 'media-varianza-y-mediana',
		desviacion: 'media-varianza-y-mediana',
		varianza: 'media-varianza-y-mediana',
		ordenar: 'mergesort',
		recta: 'regresion-lineal',
		predecir: 'regresion-lineal',
		dibujar_recta: 'regresion-lineal'
	},
	probabilidad: {
		simular: 'monte-carlo',
		mayor: 'monte-carlo',
		justo: 'factorial-y-conteo'
	},
	conjuntos: {
		union: 'operaciones-con-conjuntos',
		interseccion: 'operaciones-con-conjuntos',
		diferencia: 'operaciones-con-conjuntos',
		simetrica: 'operaciones-con-conjuntos',
		comparar: 'operaciones-con-conjuntos',
		subconjuntos: 'generar-subconjuntos',
		de_k: 'generar-subconjuntos',
		ordenaciones: 'generar-permutaciones',
		relacion: 'relaciones'
	},
	redes: {
		dibujar: 'representar-un-grafo',
		matriz: 'representar-un-grafo',
		grados: 'representar-un-grafo',
		camino: 'recorrido-en-anchura',
		distancias: 'recorrido-en-anchura',
		anchura: 'recorrido-en-anchura',
		profundidad: 'recorrido-en-profundidad',
		trozos: 'componentes-conexas'
	}
};

/** Al revés: las cuentas de la Calculadora en las que trabaja el algoritmo de una ficha. */
export const cuentasDe = (ficha: string) =>
	(Object.keys(FICHAS) as Area[]).flatMap((area) =>
		Object.entries(FICHAS[area]!).flatMap(([operacion, suya]) =>
			suya === ficha ? [{ area, operacion }] : []
		)
	);

const esPolinomio = (nodo: Nodo) => divisores(nodo)?.every((uno) => !letras(uno).length) ?? false;
/** Cada letra, como mucho multiplicada por un número: `2x + 3y`. */
function esLineal(nodo: Nodo): boolean {
	if (!letras(nodo).length || nodo.que === 'letra') return true;
	switch (nodo.que) {
		case 'menos':
			return esLineal(nodo.de);
		case 'mas':
		case 'resta':
			return esLineal(nodo.a) && esLineal(nodo.b);
		case 'por':
			return (
				esLineal(nodo.a) && esLineal(nodo.b) && !(letras(nodo.a).length && letras(nodo.b).length)
			);
		case 'entre':
			return esLineal(nodo.a) && !letras(nodo.b).length;
		default:
			return false;
	}
}
/** La de una cuenta, si su algoritmo sirve para estos datos. */
export function fichaDe(area: Area, operacion: string, datos: Datos) {
	const id = FICHAS[area]?.[operacion] ?? null;
	if (area === 'formulas' && /polinomios|horner/.test(id ?? ''))
		return datos.formulas.every(({ nodo }) => esPolinomio(nodo)) ? id : null;
	// Contar de cuántas formas puede salir es cosa de estas dos.
	if (id === 'factorial-y-conteo' && area === 'probabilidad')
		return /^(Binomial|Hiper)/.test(datos.azares[0]!.clase) ? id : null;
	// Con números en las líneas, el más corto no es el que tiene menos.
	if (/^(camino|distancias)$/.test(operacion) && datos.redes[0]?.numeros)
		return datos.redes[0].uniones.some(({ mide }) => mide?.startsWith('-')) ? null : 'dijkstra';
	if (area !== 'ecuaciones') return id;
	const relaciones = datos.ecuaciones.flatMap((una) => una.relaciones);
	if (laFuncion(relaciones)) return FICHAS.ecuaciones!.diferencial!;
	if (!relaciones.every(({ signo }) => signo === '=')) return null;
	if (relaciones.length === 1) return letras(...ladosDe(relaciones)).length === 1 ? id : null;
	return ladosDe(relaciones).every(esLineal) ? 'sistemas-lineales' : null;
}
