/** Qué se puede hacer con algo de la memoria. Cada cosa es un código corto, que se ve. */
import { lista } from '#lib/figuras/numeros.ts';
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import type { Accion, Contexto } from './acciones/escribir.ts';
import { conEcuacion, conFormula, conSoluciones } from './acciones/formulas.ts';
import { conFuncion, deUnaVariable } from './acciones/funciones.ts';
import {
	conArray,
	conCuentas,
	conLista,
	conParejas,
	conPolinomio,
	conPuntos,
	conTexto,
	conTextos,
	conUniones,
	conVarios
} from './acciones/listas.ts';
import { conMatriz } from './acciones/matrices.ts';
import {
	conComplejo,
	conComplejos,
	conConjunto,
	conDecimal,
	conEntero,
	conExacto,
	conFraccion
} from './acciones/numeros.ts';
import { conRed } from './acciones/redes.ts';
import { conPandas, conTabla } from './acciones/tablas.ts';
import { hallar } from './leer.ts';
import type { Red, Tabla } from './leerDatos.ts';

export type { Accion } from './acciones/escribir.ts';
export { deUnaVariable } from './acciones/funciones.ts';

/** Una tabla o una red, por lo que valen. De una tabla larga, que llega cortada, la primera fila. */
function leerValor({ tipo, texto }: Nombre) {
	if (tipo !== 'dict' && !(tipo === 'list' && texto.startsWith('[{'))) return undefined;
	const primera = `${texto.slice(0, texto.indexOf('}, {') + 1)}]`;
	return [texto, primera].flatMap((valor) => hallar(`valor = ${valor}`))[0];
}

/** Cada clase de cosa, y lo que se ofrece con ella. */
export const CLASES = {
	matriz: conMatriz,
	polinomio: conPolinomio,
	lista: conLista,
	array: conArray,
	puntos: conPuntos,
	uniones: conUniones,
	textos: conTextos,
	texto: conTexto,
	cuentas: conCuentas,
	parejas: conParejas,
	varios: conVarios,
	conjunto: conConjunto,
	entero: conEntero,
	decimal: conDecimal,
	fraccion: conFraccion,
	exacto: conExacto,
	complejo: conComplejo,
	exacto_complejo: conComplejo,
	complejos: conComplejos,
	formula: conFormula,
	ecuacion: conEcuacion,
	soluciones: conSoluciones,
	funcion: conFuncion,
	tabla: (uno: Nombre) => conTabla(uno, leerValor(uno) as Tabla),
	red: (uno: Nombre) => conRed(uno, leerValor(uno) as Red),
	pandas: (uno: Nombre, { escrito }: Contexto) =>
		conPandas(uno, escrito?.que === 'tabla' ? escrito : undefined)
} satisfies Record<string, (uno: Nombre, contexto: Contexto) => Accion[]>;

/** Lo que es algo de la memoria. De eso depende qué se puede hacer con ello. */
export type Clase = keyof typeof CLASES;

export function claseDeNombre(uno: Nombre, { polinomio }: Omit<Contexto, 'memoria'>): Clase | null {
	const { es, tipo, texto } = uno;
	if (es?.clase === 'lista') {
		if (es.de === 'numpy') return 'array';
		return polinomio && lista(texto).length ? 'polinomio' : 'lista';
	}
	if (tipo === 'int') return 'entero';
	if (tipo === 'DataFrame') return 'pandas';
	// Una red con un número por vecino también es un diccionario: manda lo que es.
	const valor = leerValor(uno)?.que;
	if (valor === 'tabla' || valor === 'red') return valor;
	if (es && es.clase! in CLASES) return es.clase as Clase;
	return deUnaVariable(uno) ? 'funcion' : null;
}

export function acciones(uno: Nombre, contexto: Contexto): Accion[] {
	const clase = claseDeNombre(uno, contexto);
	return clase ? CLASES[clase](uno, contexto) : [];
}

/** Trozos de Python que funcionan tal cual, para cambiarlos. */
export const TROZOS = [
	{
		texto: 'Función con pasos',
		detalle: 'def',
		codigo: `def cuadrado_mas_uno(n):
    resultado = n * n
    resultado = resultado + 1
    return resultado

cuadrado_mas_uno(5)`
	},
	{
		texto: 'Repetir para cada uno',
		detalle: 'for',
		codigo: `for n in range(1, 6):
    print(n, n * n)`
	},
	{
		texto: 'Repetir mientras',
		detalle: 'while',
		codigo: `n = 100
while n > 1:
    print(n)
    n = n // 2`
	},
	{
		texto: 'Decidir',
		detalle: 'if',
		codigo: `n = 7
if n % 2 == 0:
    print("es par")
else:
    print("es impar")`
	}
];
