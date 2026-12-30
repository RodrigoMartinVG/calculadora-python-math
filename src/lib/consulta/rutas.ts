/** Las páginas de Consulta que se abren desde el laboratorio. Al construir se mira que existan. */

/** Lo que ayuda a entender cada error. */
export const DE_ERRORES: Record<string, string> = {
	IndexError: 'python#recorrer-una-lista-sabiendo-la-posicion',
	KeyError: 'python#apuntar-cosas-por-su-nombre-un-diccionario',
	ZeroDivisionError: 'python#avisar-de-un-dato-que-no-sirve',
	UnboundLocalError: 'python#escribir-una-funcion',
	AssertionError: 'python#comprobar-que-una-funcion-va-bien',
	FileNotFoundError: 'datos#leer-un-archivo-de-texto'
};

/** Cómo se escribe a mano lo que escribe cada formulario. */
export const DE_CREAR = {
	matriz: 'matrices#crear-una-matriz-de-ceros',
	funcion: 'python#escribir-una-funcion',
	lista: 'python#crear-una-lista-con-una-cuenta',
	grafica: 'funciones#dibujar-una-grafica',
	tabla: 'datos#escribir-una-tabla-de-datos',
	red: 'redes#apuntar-una-red-en-un-diccionario',
	azar: 'azar#usar-el-azar',
	polinomio: 'funciones#guardar-un-polinomio-en-una-lista',
	sistema: 'matrices#resolver-un-sistema-de-ecuaciones',
	comparacion: 'python#comparar-dos-metodos-cuando-los-datos-crecen'
};

export const RUTAS = [...Object.values(DE_ERRORES), ...Object.values(DE_CREAR)];
