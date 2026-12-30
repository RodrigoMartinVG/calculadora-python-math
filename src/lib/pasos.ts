/** Lo que se anota al seguir un código paso a paso, y cómo se cuenta. */
import { resumir } from './figuras/numeros.ts';
import type { ErrorBloque } from './python/cuaderno.svelte.ts';

/** Un valor escrito y, si es una lista o una matriz pequeña, casilla por casilla. */
export interface Dicho {
	texto: string;
	casillas?: string[];
	filas?: string[][];
}
export type Dichos = Record<string, Dicho>;
export interface Paso {
	/** En qué llamada está: una función puede llamarse a sí misma. */
	marco: number;
	/** La línea que va a ejecutar, contando desde la primera del código que se ve. */
	linea: number;
	/** Las variables que tienen otro valor que en el paso anterior de esa llamada. */
	cambian?: Dichos;
	quitan?: string[];
	/** Si se cumplió la condición de la línea anterior o, en un `for`, si le quedaba algo a su letra. */
	prueba?: { condicion?: string; recorre?: string; si: boolean };
	escribe?: string;
	devuelve?: string;
	/** Lo que da un `yield`. */
	entrega?: string;
	falla?: true;
	/** El final de un bloque suelto. */
	fin?: true;
}
export interface Seguido {
	codigo: string;
	marcos: { llamada: string | null; padre: number | null }[];
	pasos: Paso[];
	/** Cuántos hubo. Se guardan los primeros. */
	total: number;
	/** La línea del primer bucle y la primera de dentro. */
	bucle: [linea: number, primera: number] | null;
	/** Qué nombres se usan como posición de cada lista: los de la fila y los de la columna. */
	posiciones: Record<string, [string[], string[]]>;
	resultado: string | null;
	/** Dio algo que todavía no calculó nada, porque la función usa `yield`. */
	perezosa: boolean;
	detenido: boolean;
	error: ErrorBloque | null;
}
/** Lo que se sigue o por qué no se puede: el código tiene un error, no está o ya es otro. */
export type Seguimiento = Seguido | { no: 'falta' | 'cambio' } | { error: ErrorBloque };

/** Lo que valen las variables en cada paso, y lo que valían en el anterior de la misma llamada. */
export function estados(pasos: Paso[]) {
	const ultimos: Record<number, Dichos> = {};
	return pasos.map(({ marco, cambian, quitan = [] }) => {
		const antes = ultimos[marco];
		const ahora = { ...antes, ...cambian };
		for (const nombre of quitan) delete ahora[nombre];
		ultimos[marco] = ahora;
		return { antes, ahora };
	});
}

/** Las llamadas que están a medias, de la primera a la que se está mirando. */
export function hasta(marcos: Seguido['marcos'], cual: number) {
	const camino: string[] = [];
	for (let n: number | null = cual; n !== null; n = marcos[n]?.padre ?? null)
		camino.unshift(marcos[n]?.llamada ?? '');
	return camino;
}

/** Una frase con código dentro: `textos` y `codigos` se alternan. */
export interface Frase {
	textos: readonly string[];
	codigos: string[];
}
const frase = (textos: TemplateStringsArray, ...codigos: string[]): Frase => ({ textos, codigos });
const corto = (texto: string) => resumir(texto, 40);

/** Las casillas de una lista o de una matriz, cada una con su posición: `[2]` o `[0][1]`. */
const lugares = ({ casillas, filas }: Dicho) =>
	casillas?.map((valor, i) => [`[${i}]`, valor] as const) ??
	filas?.flatMap((fila, i) => fila.map((valor, j) => [`[${i}][${j}]`, valor] as const));

/** Qué le pasó a una variable. */
export function contarCambio(nombre: string, antes: Dicho | undefined, ahora: Dicho): Frase[] {
	if (!antes) return [frase`${nombre} vale ${corto(ahora.texto)}.`];
	const [previas, nuevas] = [lugares(antes), lugares(ahora)];
	if (previas && nuevas && previas.length === nuevas.length) {
		const otras = nuevas.filter(([, valor], i) => previas[i]![1] !== valor);
		// Dos casillas son un intercambio. Con más, se ve mejor en el dibujo.
		if (otras.length && otras.length < 3)
			return otras.map(([lugar, valor]) => {
				const previa = previas.find(([suyo]) => suyo === lugar)![1];
				return frase`${nombre + lugar} pasa de ${previa} a ${valor}.`;
			});
	}
	const [a, b] = [antes.casillas ?? [], ahora.casillas ?? []];
	if (antes.casillas || antes.texto === '[]')
		if (b.length === a.length + 1 && a.every((valor, i) => valor === b[i]))
			return [frase`Se añade ${b.at(-1)!} a ${nombre}.`];
	if (ahora.casillas || ahora.texto === '[]')
		if (a.length === b.length + 1 && b.every((valor, i) => valor === a[i]))
			return [frase`Sale ${a.at(-1)!} de ${nombre}.`];
	if (previas || nuevas || ahora.texto.length > 40) return [frase`Cambia ${nombre}.`];
	return [frase`${nombre} pasa de ${corto(antes.texto)} a ${ahora.texto}.`];
}

/** Qué acaba de pasar al llegar a un paso. */
export function contar(paso: Paso, antes: Dichos | undefined, llamada: string | null): Frase[] {
	const { prueba, cambian = {}, escribe } = paso;
	const frases: Frase[] = [];
	if (!antes) frases.push(llamada ? frase`Empieza ${llamada}.` : frase`Empieza.`);
	if (prueba?.condicion)
		frases.push(
			prueba.si ? frase`${prueba.condicion} se cumple.` : frase`${prueba.condicion} no se cumple.`
		);
	else if (prueba?.recorre && !prueba.si)
		frases.push(frase`Ya no quedan valores para ${prueba.recorre}.`);
	// Al empezar una función, lo que cambia son sus datos, y ya se leen en la llamada.
	if (antes || !llamada) {
		const cambios = Object.entries(cambian).flatMap(([nombre, ahora]) =>
			antes || paso.fin ? contarCambio(nombre, antes?.[nombre], ahora) : []
		);
		frases.push(...cambios.slice(0, 4));
		if (cambios.length > 4) frases.push(frase`Y cambian más cosas.`);
	}
	if (escribe) frases.push(frase`Escribe ${corto(escribe.trimEnd() || '↵')}.`);
	if (paso.entrega !== undefined) frases.push(frase`Entrega ${corto(paso.entrega)} y espera.`);
	if (paso.falla) frases.push(frase`Aquí falla.`);
	if (paso.fin && paso.devuelve === undefined) frases.push(frase`Termina.`);
	else if (paso.devuelve !== undefined)
		frases.push(
			paso.fin ? frase`Da ${corto(paso.devuelve)}.` : frase`Devuelve ${corto(paso.devuelve)}.`
		);
	return frases.length ? frases : [frase`Va a la línea ${`${paso.linea}`}.`];
}

/** Lo que valía al empezar cada vuelta lo que cambia de una a otra. */
export function vueltas({ pasos, bucle }: Seguido, valores: { ahora: Dichos }[]) {
	if (!bucle) return null;
	const filas: Dichos[] = [];
	let anterior = 0;
	pasos.forEach(({ marco, linea }, i) => {
		if (marco) return;
		if (anterior === bucle[0] && linea === bucle[1]) filas.push(valores[i]!.ahora);
		anterior = linea;
	});
	if (filas.length < 2) return null;
	const nombres = [...new Set(filas.flatMap((fila) => Object.keys(fila)))].filter((nombre) =>
		filas.some((fila) => fila[nombre]?.texto !== filas[0]![nombre]?.texto)
	);
	return {
		columnas: nombres.map((nombre) => ({
			nombre,
			numero: filas.every((fila) => !fila[nombre] || /^-?[\d.]+$/.test(fila[nombre].texto))
		})),
		filas: filas.map((fila) => nombres.map((nombre) => resumir(fila[nombre]?.texto ?? '', 30))),
		indice: filas.map((_, i) => `${i + 1}`),
		medida: [filas.length, nombres.length] as [number, number]
	};
}
