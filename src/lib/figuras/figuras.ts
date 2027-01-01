import type { Component } from 'svelte';
import type { Recorrido } from '#lib/python/python.svelte.ts';
import Abanico from './Abanico.svelte';
import Acumulados from './Acumulados.svelte';
import Anchura from './Anchura.svelte';
import Azar from './Azar.svelte';
import Bajada from './Bajada.svelte';
import Balancin from './Balancin.svelte';
import Baraja from './Baraja.svelte';
import Binario from './Binario.svelte';
import Biseccion from './Biseccion.svelte';
import Bosque from './Bosque.svelte';
import Cajones from './Cajones.svelte';
import Camino from './Camino.svelte';
import Candado from './Candado.svelte';
import Cifras from './Cifras.svelte';
import Columpio from './Columpio.svelte';
import Corro from './Corro.svelte';
import Criba from './Criba.svelte';
import Cruce from './Cruce.svelte';
import Cuenta from './Cuenta.svelte';
import Cuestas from './Cuestas.svelte';
import Derivada from './Derivada.svelte';
import Descartes from './Descartes.svelte';
import Determinante from './Determinante.svelte';
import Distancia from './Distancia.svelte';
import Division from './Division.svelte';
import Divisores from './Divisores.svelte';
import Doblar from './Doblar.svelte';
import Encoge from './Encoge.svelte';
import Escalera from './Escalera.svelte';
import Estanque from './Estanque.svelte';
import Euclides from './Euclides.svelte';
import Factorial from './Factorial.svelte';
import Fibonacci from './Fibonacci.svelte';
import Flechas from './Flechas.svelte';
import Foto from './Foto.svelte';
import { altura, hojas, leerFormula, todas, trozos } from './formula.ts';
import Fracciones from './Fracciones.svelte';
import Giros from './Giros.svelte';
import Grafo from './Grafo.svelte';
import Grupos from './Grupos.svelte';
import Hanoi from './Hanoi.svelte';
import Heron from './Heron.svelte';
import Horner from './Horner.svelte';
import Insercion from './Insercion.svelte';
import Intervalos from './Intervalos.svelte';
import Jarras from './Jarras.svelte';
import Largos from './Largos.svelte';
import Lluvia from './Lluvia.svelte';
import Mandelbrot from './Mandelbrot.svelte';
import Mapa from './Mapa.svelte';
import Maximo from './Maximo.svelte';
import Medidas from './Medidas.svelte';
import Mergesort from './Mergesort.svelte';
import Mesas from './Mesas.svelte';
import Miradas from './Miradas.svelte';
import Mitades from './Mitades.svelte';
import Monedas from './Monedas.svelte';
import Monton from './Monton.svelte';
import { complejo, decimal, entero, leer, lista, matriz, sinComillas } from './numeros.ts';
import Newton from './Newton.svelte';
import Noches from './Noches.svelte';
import Palabras from './Palabras.svelte';
import ParesImpares from './ParesImpares.svelte';
import Particiones from './Particiones.svelte';
import Pascal from './Pascal.svelte';
import Permutaciones from './Permutaciones.svelte';
import Pivote from './Pivote.svelte';
import Plano from './Plano.svelte';
import Polinomios from './Polinomios.svelte';
import Producto from './Producto.svelte';
import Profundidad from './Profundidad.svelte';
import Puntos from './Puntos.svelte';
import Ramas from './Ramas.svelte';
import Reglas from './Reglas.svelte';
import { AVISO_RED, cabeLaRed } from './red.ts';
import Reinas from './Reinas.svelte';
import Relojes from './Relojes.svelte';
import Ruedas from './Ruedas.svelte';
import Saltos from './Saltos.svelte';
import Signos from './Signos.svelte';
import Simpson from './Simpson.svelte';
import Sombra from './Sombra.svelte';
import Subconjuntos from './Subconjuntos.svelte';
import Subsecuencia from './Subsecuencia.svelte';
import TablaHash from './TablaHash.svelte';
import Terreno from './Terreno.svelte';
import Testigos from './Testigos.svelte';
import Tickets from './Tickets.svelte';
import Tramo from './Tramo.svelte';
import Trapecio from './Trapecio.svelte';
import Trasponer from './Trasponer.svelte';
import Viajes from './Viajes.svelte';
import Vida from './Vida.svelte';

/** Un dibujo recibe lo que anotó Python y el paso que se está mirando. */
export interface PropsFigura {
	recorrido: Recorrido;
	actual: number;
	/** Lo último que se contestó en este paso. */
	dicha?: string | undefined;
	/** Está cuando hay una pregunta abierta: se contesta señalando en el dibujo. */
	alElegir?: ((respuesta: string) => void) | undefined;
	/** Vuelve a ejecutar con otros datos, desde el principio o ya en el último paso. */
	alCambiar?: ((entradas: string[], alFinal?: boolean) => void) | undefined;
}
interface Figura {
	componente: Component<PropsFigura>;
	/** Si la pregunta se contesta señalando en él. Si no, salen botones. */
	senala?: boolean;
	/** Con qué números se puede dibujar. */
	cabe: (recorrido: Recorrido) => boolean;
	aviso: string;
	/** Si enseña algo también cuando la función acaba en un error. */
	aunqueFalle?: boolean;
}

const entradas = ({ pasos }: Recorrido) => Object.values(pasos[0]?.variables ?? {}).map(entero);
const positivas = (r: Recorrido) => entradas(r).every((n) => n !== null && n > 0);
const entre = (r: Recorrido, desde: number, hasta: number) =>
	entradas(r).every((n) => n !== null && n >= desde && n <= hasta);
/** Si se ha podido calcular la curva de verdad, para dibujarla detrás. */
const haySolucion = ({ ademas }: Recorrido) => {
	const curva = (ademas as { curva?: (number | null)[] } | null)?.curva;
	return !!curva && curva.every((uno) => uno !== null);
};
/** Un solo dato, entre 1 y el que se diga. */
const cabeUno = ({ pasos }: Recorrido, cual: string, hasta: number) => {
	const n = entero(pasos[0]!.variables[cual]);
	return n !== null && n >= 1 && n <= hasta;
};
/** Las matrices de entrada, si todas sus filas miden lo mismo y sus valores caben. */
const tablas = ({ pasos }: Recorrido) => {
	const todas = Object.values(pasos[0]?.variables ?? {}).map(matriz);
	const bien = todas.every(
		(a) =>
			a[0]?.length &&
			a.flat().every((v) => v.length < 5) &&
			a.every((f) => f.length === a[0]!.length)
	);
	return bien ? todas.map((a) => ({ a, alto: a.length, ancho: a[0]!.length })) : [];
};
/** Si todos sus números son enteros, y lo que sale por el camino cabe en una casilla. */
const enteras = (r: Recorrido, cuales: string[], tope = 7) =>
	r.total_pasos === r.pasos.length &&
	r.pasos.every(({ variables }) =>
		cuales.every((cual) => matriz(variables[cual]).every((f) => f.every((x) => x.length <= tope)))
	) &&
	matriz(r.pasos.find(({ variables }) => variables.a)?.variables.a)
		.flat()
		.every((x) => entero(x) !== null);
const cortas = (r: Recorrido) => r.total_vueltas <= 12;

/** Una lista de números que cabe en una fila. */
const tira = ({ pasos }: Recorrido, tope: number, hasta = 16) => {
	const numeros = lista(pasos[0]?.variables.lista).map(entero);
	return (
		numeros.length > 0 &&
		numeros.length <= hasta &&
		numeros.every((n) => n !== null && Math.abs(n) <= tope)
	);
};

/** Una lista de textos de 1 a `letras` letras, y cuántos tiene. Si no lo es, 0. */
const textos = (texto: string | undefined, letras: number) => {
	const todos = leer(texto);
	return Array.isArray(todos) &&
		todos.every((uno) => typeof uno === 'string' && uno.length > 0 && uno.length <= letras)
		? todos.length
		: 0;
};
const AVISO_FORMULA = 'El dibujo sale con fórmulas cortas, de números y letras, sumas y productos.';
/** Si el árbol cabe a lo ancho y a lo alto, y el recorrido está entero. */
const cabeLaFormula = (r: Recorrido, cuantas: number) => {
	const entera = leerFormula(sinComillas(r.pasos[0]!.variables.e));
	return (
		!!entera &&
		r.total_pasos === r.pasos.length &&
		hojas(entera) <= cuantas &&
		altura(entera) <= 7 &&
		todas(entera).every(({ texto }) => texto.length < 4)
	);
};
/** Los números que se ordenan metiéndolos de uno en uno. */
const llegan = (r: Recorrido, hasta: number) => {
	const numeros = lista(r.pasos[0]!.variables.numeros).map(entero);
	return (
		r.total_pasos === r.pasos.length &&
		numeros.length > 0 &&
		numeros.length <= hasta &&
		numeros.every((n) => n !== null && Math.abs(n) < 1000)
	);
};

/** Dos palabras cortas, sin signos raros, y con todos sus pasos guardados. */
const palabras = ({ pasos, total_pasos }: Recorrido) =>
	total_pasos === pasos.length &&
	Object.values(pasos[0]?.variables ?? {}).every((texto) =>
		/^(['"])[\p{L}\p{N} ]{1,10}\1$/u.test(texto)
	);

/** El dibujo de cada algoritmo, por el nombre de su función. */
export const figuras: Record<string, Figura> = {
	mcd: {
		componente: Euclides,
		cabe: (r) => {
			if (!positivas(r) || !cortas(r)) return false;
			const cuadros = r.vueltas.reduce(
				(suma, { valores: { a, b } }) => suma + (Number(b) ? Math.floor(Number(a) / Number(b)) : 0),
				0
			);
			return cuadros <= 40;
		},
		aviso: 'El dibujo sale con enteros positivos que no sean muy distintos entre sí.'
	},
	multiplicar: {
		componente: Doblar,
		cabe: (r) => positivas(r) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos, y con «a» menor que 4096.'
	},
	potencia: {
		componente: Doblar,
		cabe: (r) => positivas(r) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos, y con «exp» menor que 4096.'
	},
	es_primo: {
		componente: Puntos,
		cabe: (r) => entre(r, 2, 200),
		aviso: 'El dibujo sale con enteros del 2 al 200.'
	},
	raiz: {
		componente: Intervalos,
		cabe: (r) => entre(r, 0, Infinity) && cortas(r),
		aviso: 'El dibujo sale con enteros positivos y no muy grandes.'
	},
	criba: {
		componente: Criba,
		senala: true,
		cabe: (r) => entre(r, 2, 100),
		aviso: 'El dibujo sale con enteros del 2 al 100.'
	},
	factorizar: {
		componente: Escalera,
		cabe: (r) => positivas(r) && r.total_pasos === r.pasos.length,
		aviso: 'El dibujo sale con enteros positivos y sin factores muy grandes.'
	},
	divisores: {
		componente: Divisores,
		cabe: (r) => entre(r, 1, 100),
		aviso: 'El dibujo sale con enteros del 1 al 100.'
	},
	a_base: {
		componente: Cifras,
		cabe: (r) => positivas(r) && r.total_vueltas <= 10,
		aviso: 'El dibujo sale con enteros positivos de hasta 10 cifras en esa base.'
	},
	evaluar: {
		componente: Horner,
		cabe: ({ pasos }) => {
			const cuantos = lista(pasos[0]?.variables.coeficientes).length;
			const cortos = pasos.every(({ variables }) => (variables.total ?? '').length <= 7);
			return cuantos > 0 && cuantos <= 6 && cortos;
		},
		aviso: 'El dibujo sale con entre 1 y 6 coeficientes, y resultados cortos.'
	},
	pascal: {
		componente: Pascal,
		cabe: (r) => entre(r, 1, 10),
		aviso: 'El dibujo sale con entre 1 y 10 filas.'
	},
	producto_escalar: {
		componente: Plano,
		cabe: ({ pasos }) =>
			Object.values(pasos[0]!.variables).every((texto) => {
				const numeros = lista(texto).map(entero);
				return numeros.length === 2 && numeros.every((n) => n !== null && Math.abs(n) <= 5);
			}),
		aviso: 'El plano sale con dos listas de dos enteros, entre −5 y 5.'
	},
	transpuesta: {
		componente: Trasponer,
		senala: true,
		cabe: (r) => tablas(r).some(({ alto, ancho }) => alto <= 6 && ancho <= 6),
		aviso: 'El dibujo sale con hasta 6 filas y 6 columnas, y números de hasta 4 cifras.'
	},
	producto: {
		componente: Producto,
		senala: true,
		cabe: (r) => {
			const [a, b] = tablas(r);
			return (
				!!a && !!b && a.ancho === b.alto && a.alto <= 6 && b.alto <= 6 && a.ancho + b.ancho <= 8
			);
		},
		aviso: 'El dibujo sale con matrices chicas, si a tiene tantas columnas como filas tiene b.'
	},
	vida: {
		componente: Vida,
		cabe: (r) =>
			tablas(r).some(
				({ a, alto, ancho }) =>
					alto <= 10 && ancho <= 10 && a.flat().every((valor) => valor === '0' || valor === '1')
			),
		aviso: 'El dibujo sale con tableros de hasta 10 por 10, hechos de ceros y unos.'
	},
	buscar_maximo: {
		componente: Maximo,
		cabe: (r) => tira(r, 999, 10),
		aviso: 'El dibujo sale con entre 1 y 10 enteros de hasta 3 cifras.'
	},
	buscar_ordenada: {
		componente: Mitades,
		cabe: (r) => tira(r, 99) && entero(r.pasos[0]?.variables.x) !== null,
		aviso: 'El dibujo sale con entre 1 y 16 enteros de hasta 2 cifras.'
	},
	insercion: {
		componente: Insercion,
		senala: true,
		cabe: (r) => tira(r, 999, 10),
		aviso: 'El dibujo sale con entre 1 y 10 enteros de hasta 3 cifras.'
	},
	acumular: {
		componente: Acumulados,
		cabe: (r) => tira(r, 999, 8),
		aviso: 'El dibujo sale con entre 1 y 8 enteros de hasta 3 cifras.'
	},
	mejor_tramo: {
		componente: Tramo,
		cabe: (r) => tira(r, 99, 64),
		aviso: 'El dibujo sale con entre 1 y 64 enteros de hasta 2 cifras.'
	},
	heron: {
		componente: Heron,
		cabe: (r) => {
			const [x, lado] = ['x', 'lado'].map((cual) => decimal(r.pasos[0]?.variables[cual]) ?? 0);
			const veces = lado! / Math.sqrt(x!);
			return x! > 0.01 && x! < 1e6 && veces >= 0.2 && veces <= 5 && r.total_vueltas <= 7;
		},
		aviso: 'El dibujo sale con números positivos, y un primer intento que no esté muy lejos.'
	},
	cifras_binarias: {
		componente: Binario,
		cabe: (r) => {
			const [num, den, cuantas] = entradas(r) as [number, number, number];
			return entre(r, 1, 99) && num < den && cuantas <= 16;
		},
		aviso:
			'El dibujo sale con fracciones entre 0 y 1, un denominador de hasta 99 y hasta 16 cifras.'
	},
	biseccion: {
		componente: Biseccion,
		cabe: ({ curvas, pasos }) =>
			pasos.length > 1 &&
			!!curvas[0] &&
			curvas[0].desde < curvas[0].hasta &&
			curvas[0].valores.some((v) => v !== null) &&
			curvas.length <= 60,
		aviso: 'El dibujo sale si «a» es menor que «b» y la función existe entre los dos.'
	},
	derivada: {
		componente: Derivada,
		cabe: ({ entera, curvas, pasos }) =>
			!!entera &&
			entera.desde < entera.hasta &&
			entera.valores.some((v) => v !== null) &&
			!!curvas[0] &&
			Number(pasos[0]?.variables.h) > 0,
		aviso: 'El dibujo sale si «h» es mayor que 0 y la función existe a los dos lados.'
	},
	newton: {
		componente: Newton,
		cabe: ({ entera, ademas }) =>
			!!entera && !!ademas && entera.valores.filter((v) => v !== null).length > 1,
		aviso: 'El dibujo sale si la función existe alrededor de donde se empieza.',
		aunqueFalle: true
	},
	trapecio: {
		componente: Trapecio,
		cabe: ({ entera, ademas, pasos }) =>
			!!entera && entera.desde < entera.hasta && !!ademas && Number(pasos[0]?.variables.n) <= 32,
		aviso: 'El dibujo sale de izquierda a derecha, con 32 trozos como mucho.'
	},
	simpson: {
		componente: Simpson,
		cabe: ({ entera, ademas, pasos }) =>
			!!entera && entera.desde < entera.hasta && !!ademas && Number(pasos[0]?.variables.n) <= 16,
		aviso: 'El dibujo sale de izquierda a derecha, con 16 trozos como mucho.'
	},
	factorial: {
		componente: Factorial,
		cabe: (r) => entre(r, 0, 5),
		aviso: 'El dibujo sale hasta con 5 canciones. Con 6 ya serían 720 puntos.'
	},
	hanoi: {
		componente: Hanoi,
		cabe: ({ pasos }) => {
			const { n, desde, hasta, libre } = pasos[0]?.variables ?? {};
			const palos = [desde, hasta, libre].map(sinComillas);
			const discos = entero(n) ?? 0;
			return (
				discos > 0 &&
				discos <= 6 &&
				new Set(palos).size === 3 &&
				palos.every((palo) => palo.length > 0 && palo.length <= 6)
			);
		},
		aviso: 'El dibujo sale con entre 1 y 6 discos, y con tres palos de nombre corto y distinto.'
	},
	permutaciones: {
		componente: Permutaciones,
		cabe: ({ pasos }) => {
			const cosas = lista(pasos[0]?.variables.lista);
			return cosas.length > 0 && cosas.length <= 4 && cosas.every((x) => x.length <= 2);
		},
		aviso: 'El dibujo sale con entre 1 y 4 números de una o dos cifras.'
	},
	subconjuntos: {
		componente: Subconjuntos,
		cabe: ({ pasos }) => {
			const cosas = lista(pasos[0]?.variables.lista);
			return cosas.length > 0 && cosas.length <= 4 && cosas.every((x) => x.length <= 3);
		},
		aviso: 'El dibujo sale con entre 1 y 4 números de hasta 3 cifras.'
	},
	determinante: {
		componente: Determinante,
		cabe: (r) => {
			const [tabla] = tablas(r);
			return !!tabla && tabla.alto === tabla.ancho && tabla.alto <= 4;
		},
		aviso: 'El dibujo sale con tablas cuadradas de hasta 4 por 4, con números cortos.'
	},
	mergesort: {
		componente: Mergesort,
		cabe: (r) => tira(r, 999, 10),
		aviso: 'El dibujo sale con entre 1 y 10 enteros de hasta 3 cifras.'
	},
	fibonacci: {
		componente: Fibonacci,
		cabe: ({ pasos }) => {
			const { n, vistos } = pasos[0]?.variables ?? {};
			const peldano = entero(n) ?? 0;
			return peldano > 0 && peldano <= 7 && vistos === '{}';
		},
		aviso: 'El dibujo sale con entre 1 y 7 peldaños, y con el cuaderno vacío.'
	},
	particiones: {
		componente: Particiones,
		cabe: ({ pasos }) => {
			const { n, mayor, vistos } = pasos[0]?.variables ?? {};
			const datos = [entero(n) ?? 0, entero(mayor) ?? 0];
			return datos.every((dato) => dato > 0 && dato <= 8) && vistos === '{}';
		},
		aviso: 'El dibujo sale con entre 1 y 8 personas y mesas, y con el cuaderno vacío.'
	},
	monedas: {
		componente: Monedas,
		senala: true,
		cabe: ({ pasos }) => {
			const { total, valores } = pasos[0]?.variables ?? {};
			const pagar = entero(total) ?? -1;
			const monedas = lista(valores).map(entero);
			return (
				pagar >= 0 &&
				pagar <= 12 &&
				monedas.length > 0 &&
				monedas.length <= 6 &&
				monedas.every((valor) => valor !== null && valor > 0 && valor < 100)
			);
		},
		aviso: 'El dibujo sale con cantidades de 0 a 12 y con hasta 6 monedas de valor entero.'
	},
	subsecuencia: {
		componente: Subsecuencia,
		cabe: palabras,
		aviso: 'El dibujo sale con dos palabras de entre 1 y 10 letras.'
	},
	distancia: {
		componente: Distancia,
		cabe: palabras,
		aviso: 'El dibujo sale con dos palabras de entre 1 y 10 letras.'
	},
	Fraccion: {
		componente: Fracciones,
		cabe: (r) => {
			const [a, b, c, d] = entradas(r);
			const parte = (num?: number | null, den?: number | null) =>
				!!num && !!den && num > 0 && num <= den && den <= 8;
			return parte(a, b) && parte(c, d);
		},
		aviso: 'El dibujo sale con dos fracciones de 0 a 1, partidas en 8 trozos como mucho.'
	},
	Polinomio: {
		componente: Polinomios,
		senala: true,
		cabe: (r) => {
			const { variables } = r.pasos[0]!;
			return ['self', 'otro'].every((cual) => {
				const datos = lista(variables[`${cual}.coeficientes`]).map(entero);
				const caben = datos.every((n) => n !== null && Math.abs(n) <= 30);
				return caben && datos.length > 0 && datos.length <= 4;
			});
		},
		aviso: 'El dibujo sale con entre 1 y 4 coeficientes en cada uno, enteros de −30 a 30.'
	},
	dividir: {
		componente: Division,
		cabe: (r) => {
			const [p, q] = ['p', 'q'].map((cual) => lista(r.pasos[0]!.variables[cual]).map(decimal));
			const caben = [...p!, ...q!].every((n) => n !== null && Math.abs(n) <= 30);
			return caben && !!q!.length && q!.length <= p!.length && p!.length <= 5;
		},
		aviso:
			'El dibujo sale con hasta 5 coeficientes, de −30 a 30, y un divisor que no sea más largo.',
		aunqueFalle: true
	},
	interseccion: {
		componente: Cajones,
		senala: true,
		cabe: (r) =>
			['a', 'b'].every((cual) => {
				const datos = lista(r.pasos[0]!.variables[cual]).map(entero);
				return datos.length <= 8 && datos.every((n) => n !== null && n >= 0 && n <= 99);
			}),
		aviso: 'El dibujo sale con hasta 8 números en cada lista, enteros de 0 a 99.'
	},
	clases: {
		componente: Mesas,
		cabe: (r) => {
			const gente = lista(r.pasos[0]!.variables.elementos).map(entero);
			return (
				Array.isArray(r.ademas) &&
				gente.length > 1 &&
				gente.length <= 10 &&
				new Set(gente).size === gente.length &&
				gente.every((n) => n !== null && Math.abs(n) <= 99) &&
				r.total_pasos === r.pasos.length
			);
		},
		aviso: 'El dibujo sale con entre 2 y 10 enteros distintos, de dos cifras como mucho.'
	},
	determinante_rapido: {
		componente: Terreno,
		cabe: (r) => {
			const [tabla] = tablas(r);
			return !!tabla && tabla.alto === tabla.ancho && tabla.alto <= 4 && enteras(r, ['a']);
		},
		aviso: 'El dibujo sale con tablas cuadradas de hasta 4 por 4, con enteros cortos.'
	},
	escalonar: {
		componente: Tickets,
		senala: true,
		cabe: (r) => tablas(r).some((t) => t.alto <= 6 && t.ancho <= 6) && enteras(r, ['a']),
		aviso: 'El dibujo sale con hasta 6 filas y 6 columnas, de enteros cortos.'
	},
	resolver: {
		componente: Cruce,
		cabe: (r) => {
			const { a, b } = r.pasos[0]!.variables;
			const [filas, totales] = [matriz(a), lista(b)];
			return (
				filas.length > 0 &&
				filas.length <= 5 &&
				filas.length === totales.length &&
				filas.every((f) => f.length === filas[0]!.length && f.length <= 4) &&
				[...filas.flat(), ...totales].every((x) => x.length < 5 && entero(x) !== null) &&
				enteras(r, ['reducida'])
			);
		},
		aviso: 'El dibujo sale con hasta 5 filas y 4 números, enteros y cortos.',
		aunqueFalle: true
	},
	inversa: {
		componente: Foto,
		cabe: (r) => {
			const a = matriz(r.pasos.find(({ variables }) => variables.a)?.variables.a);
			return (
				a.length > 1 &&
				a.length <= 3 &&
				a.every((f) => f.length === a.length && f.every((x) => x.length < 5 && entero(x) !== null))
			);
		},
		aviso: 'El dibujo sale con tablas de 2 por 2 o de 3 por 3, de enteros cortos.',
		aunqueFalle: true
	},
	potencia_matriz: {
		componente: Noches,
		cabe: (r) => {
			const { a, n } = r.pasos.find(({ variables }) => variables.a)?.variables ?? {};
			const filas = matriz(a);
			const reparto =
				filas.length === 2 &&
				filas.every((f) => f.length === 2 && f.every((x) => (entero(x) ?? -1) >= 0));
			const noches = entero(n) ?? -1;
			return (
				noches >= 0 &&
				noches <= 31 &&
				// Los números enormes llegan cortados.
				r.pasos.every(({ variables }) =>
					[variables.a, variables.total].every((x) => !x || x.endsWith(']'))
				) &&
				filas.length > 0 &&
				filas.every((f) => f.length === filas.length) &&
				(reparto || filas.length <= 4) &&
				r.pasos.length === r.total_pasos
			);
		},
		aviso: 'El dibujo sale con tablas cuadradas de hasta 4 por 4, y hasta 31 noches.'
	},
	cesar: {
		componente: Ruedas,
		cabe: (r) => {
			const { texto, clave } = r.pasos[0]!.variables;
			return /^(['"]).{1,24}\1$/u.test(texto ?? '') && Math.abs(entero(clave) ?? 100) < 100;
		},
		aviso: 'El dibujo sale con mensajes de 1 a 24 letras y una clave de dos cifras como mucho.'
	},
	euclides_extendido: {
		componente: Jarras,
		cabe: (r) => {
			const [a, b] = entradas(r);
			return !!a && !!b && a > 0 && b > 0 && a <= 60 && b <= 60;
		},
		aviso: 'El dibujo sale con dos jarras de 1 a 60 litros.'
	},
	inverso: {
		componente: Saltos,
		cabe: (r) => {
			const [a, m] = entradas(r);
			return typeof a === 'number' && !!m && m > 1 && m <= 40;
		},
		aviso: 'El dibujo sale con ruedas de 2 a 40 casillas.'
	},
	potencia_modular: {
		componente: Largos,
		cabe: (r) => {
			const [base, exp, m] = entradas(r);
			return !!base && base > 0 && base < 1e6 && (exp ?? -1) >= 0 && exp! < 1e5 && !!m && m > 0;
		},
		aviso: 'El dibujo sale con una base de hasta seis cifras y un exponente de hasta cinco.'
	},
	desde_restos: {
		componente: Relojes,
		cabe: (r) => {
			const { restos, modulos } = r.pasos[0]!.variables;
			const horas = lista(modulos).map(entero);
			return (
				horas.length > 0 &&
				horas.length <= 4 &&
				horas.length === lista(restos).length &&
				horas.every((n) => n !== null && n > 0 && n <= 13) &&
				lista(restos).every((n) => entero(n) !== null)
			);
		},
		aviso: 'El dibujo sale con hasta 4 relojes, de 13 horas como mucho.',
		aunqueFalle: true
	},
	azar: {
		componente: Azar,
		senala: true,
		cabe: (r) => {
			const { semilla, cuantos, horas } = r.pasos[0]!.variables;
			const [desde, cuantas] = [entero(semilla), entero(horas)];
			return (
				desde !== null &&
				desde >= 0 &&
				!!cuantas &&
				cuantas > 1 &&
				cuantas <= 40 &&
				(entero(cuantos) ?? 100) <= 60
			);
		},
		aviso: 'El dibujo sale con relojes de 2 a 40 horas, y hasta 60 números.'
	},
	es_primo_probable: {
		componente: Testigos,
		cabe: (r) => /^\d+$/.test(r.pasos[0]!.variables.n ?? '') && r.pasos.length === r.total_pasos,
		aviso: 'El dibujo sale con enteros de hasta unas cien cifras.'
	},
	crear_claves: {
		componente: Candado,
		cabe: (r) => entradas(r).every((n) => n !== null && n > 1 && n < 1e7),
		aviso: 'El dibujo sale con primos de hasta siete cifras.'
	},
	equilibrados: {
		componente: Signos,
		cabe: (r) => {
			const texto = leer(r.pasos[0]!.variables.texto);
			return typeof texto === 'string' && texto.length > 0 && texto.length <= 24;
		},
		aviso: 'El dibujo sale con textos de 1 a 24 letras.'
	},
	quien_queda: {
		componente: Corro,
		senala: true,
		cabe: (r) => {
			const { personas, cada } = r.pasos[0]!.variables;
			const cuantas = textos(personas, 6);
			return (
				cuantas > 0 && cuantas <= 10 && (entero(cada) ?? 0) > 0 && r.total_pasos === r.pasos.length
			);
		},
		aviso: 'El dibujo sale con hasta 10 personas, de nombre corto, y contando de 1 en adelante.'
	},
	ordenar_enlazando: {
		componente: Flechas,
		senala: true,
		cabe: (r) => llegan(r, 10),
		aviso: 'El dibujo sale con hasta 10 enteros de tres cifras como mucho.'
	},
	contar: {
		componente: TablaHash,
		senala: true,
		cabe: (r) => {
			const { palabras: todas, cuantas } = r.pasos[0]!.variables;
			const n = textos(todas, 12);
			const casillas = entero(cuantas) ?? 0;
			return n > 0 && n <= 20 && casillas > 0 && casillas <= 12 && r.total_pasos === r.pasos.length;
		},
		aviso: 'El dibujo sale con hasta 20 palabras cortas, y de 1 a 12 casillas.'
	},
	ordenar_con_arbol: {
		componente: Bajada,
		senala: true,
		cabe: (r) => llegan(r, 12),
		aviso: 'El dibujo sale con hasta 12 enteros de tres cifras como mucho.'
	},
	reinas: {
		componente: Reinas,
		senala: true,
		cabe: (r) => {
			const { n, puestas } = r.pasos[0]!.variables;
			const lado = entero(n) ?? 0;
			const todas = lista(puestas).map((c) => entero(c) ?? -1);
			return (
				lado > 0 &&
				lado <= 8 &&
				todas.length <= lado &&
				todas.every((columna) => columna >= 0 && columna < lado)
			);
		},
		aviso: 'El dibujo sale con tableros de 1 a 8, y las columnas dentro del tablero.'
	},
	grafo: {
		componente: Grafo,
		senala: true,
		cabe: cabeLaRed,
		aviso: AVISO_RED
	},
	distancias: {
		componente: Anchura,
		senala: true,
		cabe: cabeLaRed,
		aviso: AVISO_RED
	},
	componentes: {
		componente: Grupos,
		senala: true,
		cabe: cabeLaRed,
		aviso: AVISO_RED
	},
	dijkstra: {
		componente: Mapa,
		senala: true,
		cabe: (recorrido) => cabeLaRed(recorrido, true),
		aviso: AVISO_RED
	},
	calcular: {
		componente: Cuenta,
		cabe: (r) => {
			const cuenta = leer(r.pasos[0]!.variables.texto);
			const todos = typeof cuenta === 'string' ? trozos(cuenta) : [];
			return todos.length > 0 && todos.length <= 15 && todos.every((uno) => uno.length < 5);
		},
		aviso: 'El dibujo sale con cuentas de hasta 15 trozos, separados por espacios.'
	},
	leer_formula: {
		componente: Bosque,
		cabe: (r) => {
			const escrita = leer(r.pasos[0]!.variables.texto);
			const entera = typeof escrita === 'string' ? leerFormula(escrita) : null;
			return (
				!!entera &&
				trozos(escrita as string).length <= 15 &&
				todas(entera).every(({ texto }) => texto.length < 4)
			);
		},
		aviso: 'El dibujo sale con fórmulas de hasta 15 trozos, separados por espacios.'
	},
	derivar: { componente: Reglas, cabe: (r) => cabeLaFormula(r, 8), aviso: AVISO_FORMULA },
	simplificar: { componente: Encoge, cabe: (r) => cabeLaFormula(r, 10), aviso: AVISO_FORMULA },
	recorrer: {
		componente: Profundidad,
		senala: true,
		cabe: cabeLaRed,
		aviso: AVISO_RED
	},
	los_menores: {
		componente: Monton,
		senala: true,
		cabe: (r) => llegan(r, 15),
		aviso: 'El dibujo sale con hasta 15 enteros de tres cifras como mucho.'
	},
	barajar: {
		componente: Baraja,
		cabe: (r) => {
			const cartas = leer(r.pasos[0]!.variables.lista);
			return (
				Array.isArray(cartas) &&
				cartas.length > 1 &&
				cartas.length <= 8 &&
				cartas.every((una) => typeof una === 'string' && una.length < 4)
			);
		},
		aviso: 'El dibujo sale con entre 2 y 8 cartas, de tres letras como mucho.'
	},
	quickselect: {
		componente: Descartes,
		cabe: (r) => {
			const tiempos = lista(r.pasos[0]!.variables.lista).map(entero);
			return (
				r.total_pasos === r.pasos.length &&
				tiempos.length > 0 &&
				tiempos.length <= 10 &&
				tiempos.every((n) => n !== null && Math.abs(n) < 1000)
			);
		},
		aviso: 'El dibujo sale con hasta 10 enteros de tres cifras como mucho.'
	},
	estimar_pi: {
		componente: Lluvia,
		cabe: (r) => cabeUno(r, 'puntos', 490),
		aviso: 'El dibujo sale con entre 1 y 490 gotas.'
	},
	resumir: {
		componente: Balancin,
		cabe: (r) => {
			const datos = leer(r.pasos[0]!.variables.datos);
			return (
				Array.isArray(datos) &&
				datos.length > 0 &&
				datos.length <= 10 &&
				datos.every((n) => typeof n === 'number' && `${n}`.length < 6)
			);
		},
		aviso: 'El dibujo sale con hasta 10 números de cinco cifras como mucho.'
	},
	paseo: {
		componente: Camino,
		cabe: (r) => cabeUno(r, 'pasos', 800),
		aviso: 'El dibujo sale con entre 1 y 800 pasos.'
	},
	encadenar: {
		componente: Palabras,
		cabe: (r) => {
			const { sigue, pasos } = r.pasos[0]!.variables;
			const tabla = leer(sigue);
			if (!tabla || typeof tabla !== 'object' || Array.isArray(tabla)) return false;
			const palabras = new Set(Object.entries(tabla).flat(2));
			return (
				Object.values(tabla).every(Array.isArray) &&
				palabras.size > 0 &&
				palabras.size <= 8 &&
				[...palabras].every((una) => typeof una === 'string' && !!una && una.length < 9) &&
				cabeUno(r, 'pasos', 800)
			);
		},
		aviso: 'El dibujo sale con hasta 8 palabras de ocho letras como mucho, y entre 1 y 800 pasos.'
	},
	euler: {
		componente: Cuestas,
		cabe: (r) => haySolucion(r) && Number(r.pasos[0]!.variables.pasos) <= 100,
		aviso: 'El dibujo sale con entre 1 y 100 pasos, si se puede calcular hasta el final.'
	},
	runge_kutta: {
		componente: Miradas,
		cabe: (r) => haySolucion(r) && Number(r.pasos[0]!.variables.pasos) <= 50,
		aviso: 'El dibujo sale con entre 1 y 50 pasos, si se puede calcular hasta el final.'
	},
	dft: {
		componente: Giros,
		cabe: ({ pasos, resultado }) => {
			const cuantas = lista(pasos[0]!.variables.senal).length;
			return !!resultado && cuantas > 0 && cuantas <= 12;
		},
		aviso: 'El dibujo sale con señales de 1 a 12 medidas.'
	},
	fft: {
		componente: ParesImpares,
		cabe: ({ pasos, resultado }) =>
			!!resultado && [2, 4, 8].includes(lista(pasos[0]!.variables.senal).length),
		aviso: 'El dibujo sale con 2, 4 u 8 medidas.'
	},
	autovalor_dominante: {
		componente: Abanico,
		cabe: ({ pasos, resultado }) => {
			const filas = matriz(pasos[0]!.variables.a);
			return !!resultado && filas.length === 2 && filas.every((fila) => fila.length === 2);
		},
		aviso: 'El dibujo sale con tablas de 2 por 2 que no dejen la flecha en nada.'
	},
	ajustar_recta: {
		componente: Viajes,
		cabe: ({ pasos, resultado }) => {
			const [x, y] = ['x', 'y'].map((n) => lista(pasos[0]!.variables[n]).map(Number));
			return !!resultado && x!.length <= 12 && Math.min(...x!, ...y!) >= 0;
		},
		aviso: 'El dibujo sale con hasta 12 datos, ninguno negativo, si tienen una recta.'
	},
	minimos_cuadrados: {
		componente: Medidas,
		cabe: ({ pasos, resultado }) => {
			const filas = matriz(pasos[0]!.variables.a);
			return !!resultado && filas.length <= 6 && filas[0]!.length <= 3;
		},
		aviso: 'El dibujo sale con hasta 6 medidas y 3 incógnitas que tengan solución.'
	},
	ortogonalizar: {
		componente: Sombra,
		cabe: ({ pasos }) => {
			const filas = matriz(pasos[0]!.variables.vectores).map((fila) => fila.map(Number));
			const mayor = Math.max(...filas.flat().map(Math.abs));
			return (
				filas.length > 0 &&
				filas.length <= 4 &&
				filas.every((fila) => fila.length === 2) &&
				mayor >= 1 &&
				mayor <= 12
			);
		},
		aviso: 'El dibujo sale con entre 1 y 4 flechas de dos números, de hasta 12.'
	},
	resolver_estable: {
		componente: Pivote,
		senala: true,
		cabe: ({ ademas, pasos }) => {
			const filas = matriz(pasos[0]!.variables.a);
			return !!ademas && filas.length > 1 && filas.length <= 4;
		},
		aviso: 'El dibujo sale con entre 2 y 4 ecuaciones que tengan solución.'
	},
	simular: {
		componente: Columpio,
		cabe: ({ ademas, pasos }) =>
			!!ademas &&
			(ademas as (number | null)[][]).flat().every((uno) => uno !== null) &&
			lista(pasos[0]!.variables.estado).length <= 4 &&
			Number(pasos[0]!.variables.pasos) <= 200,
		aviso: 'El dibujo sale con entre 1 y 200 pasos y hasta cuatro números en el estado.'
	},
	logistico: {
		componente: Estanque,
		cabe: ({ ademas, pasos }) => {
			const [r, x] = ['r', 'x'].map((cual) => decimal(pasos[0]!.variables[cual]));
			const dentro = (n: number | null | undefined, hasta: number) =>
				n != null && n >= 0 && n <= hasta;
			return (
				!!ademas && dentro(r, 4) && dentro(x, 1) && !!cabeUno({ pasos } as Recorrido, 'pasos', 200)
			);
		},
		aviso: 'El dibujo sale si crían entre 0 y 4, el estanque está entre 0 y 1, y hasta 200 años.'
	},
	bifurcacion: {
		componente: Ramas,
		cabe: ({ ademas, pasos }) => {
			const { desde, hasta, columnas } = pasos[0]!.variables;
			const [a, b, n] = [decimal(desde), decimal(hasta), entero(columnas)];
			return (
				!!ademas && a !== null && b !== null && a >= 0 && a < b && b <= 4 && n! >= 2 && n! <= 200
			);
		},
		aviso: 'El dibujo sale entre 0 y 4, de menos a más, y con entre 2 y 200 columnas.'
	},
	se_escapa: {
		componente: Mandelbrot,
		cabe: ({ pasos }) => {
			const { c, vueltas } = pasos[0]!.variables;
			const donde = complejo(c);
			return (
				!!donde && Math.hypot(...donde) <= 3.2 && entero(vueltas)! >= 1 && entero(vueltas)! <= 200
			);
		},
		aviso: 'El dibujo sale con un número a 3,2 o menos del centro, y con entre 1 y 200 vueltas.'
	}
};
