/** Hace una cuenta de principio a fin: elige el código, lo ejecuta y cuenta lo que dio. */
import { Escritor } from './escribir.ts';
import * as deFormulas from './formulas.ts';
import * as deMatrices from './matrices.ts';
import {
	escribirCodigo,
	frase,
	sola,
	textoDe,
	type Codigo,
	type Datos,
	type Lectura,
	type Operacion,
	type Respuesta
} from './operacion.ts';
import { conDecimales, Ilegible, leer, type Nodo } from './papel.ts';

export const AREAS = {
	matrices: { texto: 'Matrices', nombres: ['A', 'B'], ...deMatrices },
	formulas: { texto: 'Fórmulas', nombres: ['f', 'g'], ...deFormulas }
} as const;
export type Area = keyof typeof AREAS;
export const deArea = (area: Area): Operacion[] => [...AREAS[area].CON_UNA, ...AREAS[area].CON_DOS];

/** Lo que se le pide a Python. En la web, al del cuaderno. */
export interface Python {
	/** El valor de una expresión, como lo escribe Python. */
	mirar: (antes: string, expresion: string) => Promise<string | null>;
	ejecutar: (codigo: string) => Promise<{
		lectura?: Lectura | null;
		error?: { tipo: string; mensaje: string } | null;
		/** Python se detuvo, o no se pudo ejecutar. */
		fallo?: string;
	}>;
}
export interface Hecha {
	codigo: string;
	/** Lo que calcula, sin lo que prepara los datos. */
	cuenta: string;
	respuesta: Respuesta;
	/** El código da un error: no sirve para el cuaderno. */
	fallida?: boolean;
}

const textoDeCodigo = (operacion: Operacion, datos: Datos, hacer: (e: Escritor) => Codigo) => {
	const escritor = new Escritor();
	const codigo = hacer(escritor);
	return {
		codigo: escribirCodigo(operacion.titulo(datos), datos, codigo, escritor),
		cuenta: codigo.lineas.join('\n')
	};
};

export async function calcular(operacion: Operacion, datos: Datos, python: Python): Promise<Hecha> {
	const pregunta = operacion.pregunta?.(datos);
	let sabido: string | null = null;
	if (pregunta) {
		const { codigo } = textoDeCodigo(operacion, datos, () => ({
			de: pregunta.de,
			lineas: [pregunta.expresion]
		}));
		const corte = codigo.lastIndexOf('\n');
		sabido = await python.mirar(codigo.slice(0, corte), codigo.slice(corte + 1));
	}
	let hecha = textoDeCodigo(operacion, datos, (e) => operacion.codigo(datos, e, sabido));
	let dado = await python.ejecutar(hecha.codigo);
	const otra = dado.lectura && operacion.otra?.(textoDe(dado.lectura), datos, new Escritor());
	if (otra) {
		hecha = textoDeCodigo(operacion, datos, () => otra);
		dado = await python.ejecutar(hecha.codigo);
	}
	return { ...hecha, ...contar(operacion, datos, dado, sabido, !!otra) };
}

function contar(
	operacion: Operacion,
	datos: Datos,
	{ lectura, error, fallo }: Awaited<ReturnType<Python['ejecutar']>>,
	sabido: string | null,
	deOtra: boolean
): Pick<Hecha, 'respuesta' | 'fallida'> {
	if (fallo) return { respuesta: frase(fallo), fallida: true };
	if (error) {
		const dicho = operacion.falla?.(error, datos);
		const original = [error.tipo, error.mensaje].filter(Boolean).join(': ');
		return {
			respuesta: dicho ? frase(dicho) : frase('Python no ha podido.', `Python dice: ${original}`),
			fallida: true
		};
	}
	if (!lectura) return { respuesta: { partes: [], notas: [] } };
	const respuesta = operacion.leer?.(lectura, datos, sabido) ?? sola(lectura);
	if (deOtra)
		respuesta.notas.unshift(
			'Con decimales, porque no se sabe despejar. Solo entre −10 y 10, y solo donde la curva cruza el cero.'
		);
	if (hayDecimales(datos))
		respuesta.notas.push(
			'Los decimales que escribiste han entrado como fracciones, sin redondear.'
		);
	return { respuesta };
}
const hayDecimales = ({ matrices, formulas, campos }: Datos) =>
	conDecimales(
		...matrices.flatMap(({ filas }) => filas.flat()),
		...formulas.map(({ nodo }) => nodo),
		...Object.values(campos)
	);

/* ---------- De lo escrito en la pantalla a los datos ---------- */

/** Lee una matriz. Una casilla vacía es un 0. */
export function leerMatriz(nombre: string, filas: string[][]) {
	if (filas.every((fila) => fila.every((casilla) => !casilla.trim())))
		throw new Ilegible(`Escribe algo en ${nombre}.`);
	return {
		nombre,
		filas: filas.map((fila, i) =>
			fila.map((casilla, j): Nodo => {
				if (!casilla.trim()) return { que: 'numero', texto: '0' };
				try {
					return leer(casilla);
				} catch (error) {
					throw new Ilegible(
						`${nombre}, fila ${i + 1}, columna ${j + 1}. ${(error as Error).message}`
					);
				}
			})
		)
	};
}
/** Lee lo escrito en las casillas de un botón. */
export function leerCampos(operacion: Operacion, escrito: Record<string, string>) {
	return Object.fromEntries(
		(operacion.campos ?? []).map(({ id, entero }) => {
			const nodo = leer(escrito[id] ?? '');
			if (entero) {
				const numero = enteroDe(nodo);
				const [minimo, maximo] = entero;
				if (numero === null || numero < minimo || numero > maximo)
					throw new Ilegible(`Aquí va un entero entre ${minimo} y ${maximo}.`.replace('-', '−'));
			}
			return [id, nodo];
		})
	);
}
function enteroDe(nodo: Nodo): number | null {
	if (nodo.que === 'menos') {
		const suyo = enteroDe(nodo.de);
		return suyo === null ? null : -suyo;
	}
	return nodo.que === 'numero' && /^\d+$/.test(nodo.texto) ? Number(nodo.texto) : null;
}
