/** Lo que se hace en el laboratorio, para encontrarlo al buscar. */
import type { Que } from '#lib/laboratorio.svelte.ts';
import type { Clase } from './hacer.ts';

export interface Operacion {
	texto: string;
	/** Otras palabras con las que se pide. */
	claves?: string;
	/** El formulario en el que se crea lo que hace falta. */
	que: Que;
	/** Con qué clase de cosa se hace, si no es la que da nombre al formulario. */
	con?: Clase;
	/** Cómo empieza su botón en la memoria. Sin él, basta con abrir el formulario. */
	accion?: string;
}

export const OPERACIONES: Operacion[] = [
	{ texto: 'Crear una matriz', que: 'matriz' },
	{ texto: 'Invertir una matriz', que: 'matriz', accion: 'Inversa' },
	{ texto: 'Determinante de una matriz', que: 'matriz', accion: 'Determinante' },
	{ texto: 'Multiplicar matrices', que: 'matriz', accion: 'Multiplicar', claves: 'producto' },
	{ texto: 'Trasponer una matriz', que: 'matriz', accion: 'Trasponer' },
	{
		texto: 'Resolver un sistema de ecuaciones',
		que: 'sistema',
		con: 'matriz',
		accion: 'Resolver el sistema'
	},
	{ texto: 'Crear una función matemática', que: 'funcion', claves: 'fórmula' },
	{ texto: 'Dónde vale cero una función', que: 'funcion', accion: 'Dónde vale cero' },
	{ texto: 'Pendiente de una función en un punto', que: 'funcion', accion: 'Pendiente' },
	{ texto: 'Área debajo de una función', que: 'funcion', accion: 'Área debajo' },
	{ texto: 'Tabla de valores de una función', que: 'funcion', accion: 'Tabla de valores' },
	{
		texto: 'Dibujar una función o una lista',
		que: 'grafica',
		claves: 'hacer una gráfica, puntos, barras'
	},
	{ texto: 'Crear un polinomio', que: 'polinomio' },
	{ texto: 'Raíces de un polinomio', que: 'polinomio', accion: 'Raíces' },
	{ texto: 'Derivar un polinomio', que: 'polinomio', accion: 'Derivarlo' },
	{ texto: 'Crear una lista', que: 'lista' },
	{ texto: 'Ordenar una lista', que: 'lista', accion: 'Ordenar' },
	{
		texto: 'Mínimo, máximo y media de una lista',
		que: 'lista',
		accion: 'Cuántos, mínimo'
	},
	{ texto: 'Contar cuántas veces sale cada número', que: 'lista', accion: 'Cuántas veces' },
	{ texto: 'Sumas acumuladas de una lista', que: 'lista', accion: 'Sumas acumuladas' },
	{ texto: 'Crear una tabla de datos', que: 'tabla', claves: 'hoja de cálculo, csv' },
	{ texto: 'Ordenar una tabla por una columna', que: 'tabla', accion: 'Ordenar por' },
	{ texto: 'Sumar una columna de una tabla', que: 'tabla', accion: 'Sumar' },
	{ texto: 'Crear una red', que: 'red', claves: 'mapa, puntos y líneas' },
	{ texto: 'Camino más corto en una red', que: 'red', accion: 'El camino' },
	{ texto: 'Dibujar una red', que: 'red', accion: 'Dibujarla' },
	{ texto: 'Tirar dados y sortear', que: 'azar', claves: 'moneda, datos al azar, campana' },
	{
		texto: 'Comparar cuánto tardan dos funciones',
		que: 'comparacion',
		claves: 'velocidad, medir'
	}
];
