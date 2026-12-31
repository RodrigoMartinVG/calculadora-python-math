/** Lo que se graba al seguir un código paso a paso, cómo se recorre y cómo se cuenta. */
import { resumir } from './figuras/numeros.ts';
import type { ErrorBloque } from './python/cuaderno.svelte.ts';

/** Un valor escrito y, si es pequeño y tiene partes, casilla por casilla. */
export interface Dicho {
	texto: string;
	tipo?: string;
	casillas?: string[];
	/** En un diccionario, la clave de cada casilla. En un objeto, el nombre de lo que guarda: `.num`. */
	claves?: string[];
	filas?: string[][];
}
export type Dichos = Record<string, Dicho>;
/** Qué otros nombres son la misma lista o el mismo objeto: aquí y en quien hizo la llamada. */
export type Juntas = Record<string, { aqui: string[]; fuera: string | null }>;
/** Lo que vale cada nombre que se usa como posición de una lista: en la fila y en la columna. */
export type Marcas = [fila: Record<string, string>, columna: Record<string, string>];
export interface Paso {
	/** En qué llamada está. La 0 es el código que se sigue. */
	marco: number;
	/** La línea que va a ejecutar, contando desde la primera del código que se ve. */
	linea: number;
	/** Esa línea con los valores ya puestos: `31 < 41`. */
	cuenta?: string;
	/** Las variables que tienen otro valor que en el paso anterior de esa llamada. */
	cambian?: Dichos;
	quitan?: string[];
	juntas?: Juntas;
	/** Lo que vale cada expresión vigilada. Nada, si le falta algún nombre. */
	vigila?: (string | null)[];
	/** Si se cumplió la condición de la línea anterior o, en un `for`, si le quedaba algo a su letra. */
	prueba?: { condicion?: string; recorre?: string; si: boolean };
	/** El error que dio la línea anterior, si el código tiene un `except` para seguir. */
	atrapa?: string;
	escribe?: string;
	/** Una función acaba de volver, y la línea que la llamó sigue a medias. */
	vuelve?: number;
	devuelve?: string;
	/** Lo que da un `yield`. */
	entrega?: string;
	/** El error, tal como lo escribe Python. */
	falla?: string;
	/** El final del código. */
	fin?: true;
}
export interface Lugar {
	/** La función, o null si es el código entero. */
	nombre: string | null;
	codigo: string;
	/** El número de su primera línea en el bloque o en el archivo. */
	desde: number;
	/** La línea del primer bucle y la primera de dentro. */
	bucle: [linea: number, primera: number] | null;
	/** Qué nombres se usan como posición de cada lista: los de la fila y los de la columna. */
	posiciones: Record<string, [string[], string[]]>;
}
export interface Marco {
	llamada: string | null;
	padre: number | null;
	lugar: number;
	/** Lo que devolvió. */
	da?: string;
	/** No se guardó hasta el final. */
	cortada?: true;
}
export interface Seguido {
	lugares: Lugar[];
	marcos: Marco[];
	pasos: Paso[];
	/** Cuántos hubo, se guardaran o no. */
	total: number;
	resultado: string | null;
	/** Dio algo que todavía no calculó nada, porque la función usa `yield`. */
	perezosa: boolean;
	detenido: boolean;
	error: ErrorBloque | null;
}
/** Por qué no se puede seguir. */
export type Impide = 'falta' | 'cambio' | 'tarda' | 'expresion';
export type Seguimiento = Seguido | { no: Impide } | { error: ErrorBloque };

/** Una frase con código dentro: `textos` y `codigos` se alternan. */
export interface Frase {
	textos: readonly string[];
	codigos: string[];
}
const frase = (textos: TemplateStringsArray, ...codigos: string[]): Frase => ({ textos, codigos });
const corto = (texto: string) => resumir(texto, 40);

/** Lo que hay en un momento de una llamada. */
export interface Estado {
	valores: Dichos;
	juntas: Juntas;
	vigila: (string | null)[];
	/** Lo que se ha escrito hasta aquí. */
	escrito: number;
}

/** Una ejecución ya hecha, que se puede recorrer hacia delante y hacia atrás. */
export class Grabacion {
	readonly estados: Estado[] = [];
	readonly salida: string;
	readonly seguido: Seguido;
	constructor(seguido: Seguido) {
		this.seguido = seguido;
		const ultimos: Record<number, Estado> = {};
		let salida = '';
		for (const { marco, cambian, quitan = [], juntas, vigila, escribe = '' } of seguido.pasos) {
			const antes = ultimos[marco];
			const valores = cambian || quitan.length ? { ...antes?.valores, ...cambian } : null;
			for (const nombre of quitan) delete valores![nombre];
			salida += escribe;
			this.estados.push(
				(ultimos[marco] = {
					valores: valores ?? antes?.valores ?? {},
					juntas: juntas ?? antes?.juntas ?? {},
					vigila: vigila ?? antes?.vigila ?? [],
					escrito: salida.length
				})
			);
		}
		this.salida = salida;
	}

	get pasos() {
		return this.seguido.pasos;
	}
	marcoDe = (i: number) => this.seguido.marcos[this.pasos[i]!.marco]!;
	lugarDe = (i: number) => this.seguido.lugares[this.marcoDe(i).lugar]!;
	/** Lo que dice la línea. De una función con `@algo` encima, su `def`. */
	lineaDe = (i: number) =>
		this.lugarDe(i)
			.codigo.split('\n')
			.slice(this.pasos[i]!.linea - 1)
			.find((linea) => !/^\s*@/.test(linea)) ?? '';

	/** Las llamadas que están a medias, de la primera a esta. */
	camino(marco: number) {
		const camino: number[] = [];
		for (let n: number | null = marco; n !== null; n = this.seguido.marcos[n]!.padre)
			camino.unshift(n);
		return camino;
	}

	/** El último paso de una llamada hasta un momento: por dónde va. */
	por(marco: number, hasta: number) {
		return this.pasos.findLastIndex((p, k) => k <= hasta && p.marco === marco);
	}

	/** El paso anterior de la misma llamada, en otra línea o en otra vuelta. */
	#previo(i: number) {
		const { marco } = this.pasos[i]!;
		for (let k = i - 1; k >= 0; k--)
			if (this.pasos[k]!.marco === marco && this.pasos[k]!.vuelve === undefined) return k;
		return null;
	}

	/** La siguiente línea de la misma llamada. Lo que llame por medio se hace entero. */
	siguiente = (i: number) => {
		if (i >= this.pasos.length - 1) return null;
		const { marco } = this.pasos[i]!;
		if (acaba(this.pasos[i]!)) return i + 1;
		const arriba = this.camino(marco).slice(0, -1);
		const cual = this.pasos.findIndex(
			(p, k) => k > i && ((p.marco === marco && p.vuelve === undefined) || arriba.includes(p.marco))
		);
		return cual < 0 ? i + 1 : cual;
	};
	anterior = (i: number) => {
		if (i <= 0) return null;
		const { marco } = this.pasos[i]!;
		const arriba = this.camino(marco).slice(0, -1);
		const cual = this.pasos.findLastIndex(
			(p, k) => k < i && ((p.marco === marco && p.vuelve === undefined) || arriba.includes(p.marco))
		);
		return cual < 0 ? i - 1 : cual;
	};
	/** La primera línea de la función a la que se llama desde aquí, si es una de las propias. */
	entrar = (i: number) => {
		const otro = this.pasos[i + 1]?.marco;
		const { marco } = this.pasos[i]!;
		if (otro === undefined || otro === marco || acaba(this.pasos[i]!)) return null;
		return this.camino(otro).includes(marco) ? i + 1 : null;
	};
	/** De vuelta en quien hizo la llamada. */
	salir = (i: number) => {
		const arriba = this.camino(this.pasos[i]!.marco).slice(0, -1);
		const cual = this.pasos.findIndex((p, k) => k > i && arriba.includes(p.marco));
		return cual < 0 ? null : cual;
	};
	/** La próxima vez que pasa por una línea de lo que se está viendo y, tras la última, la primera. */
	porLaLinea(i: number, codigo: string, linea: number) {
		const pasa = (k: number) => this.#llega(k, codigo, linea);
		const todos = [...this.pasos.keys()];
		return todos.find((k) => k > i && pasa(k)) ?? todos.find(pasa) ?? null;
	}
	#llega(k: number, codigo: string, linea: number) {
		const paso = this.pasos[k]!;
		if (paso.linea !== linea || paso.vuelve !== undefined || acaba(paso)) return false;
		return this.lugarDe(k).codigo === codigo;
	}
	/** Donde se para la próxima vez: en una línea marcada o en una expresión con marca. Si no, al final. */
	hastaLaMarca(i: number, lineas: Record<string, number[]>, vigiladas: number[]) {
		for (let k = i + 1; k < this.pasos.length; k++) {
			const { codigo } = this.lugarDe(k);
			if (lineas[codigo]?.some((linea) => this.#llega(k, codigo, linea))) return k;
			if (vigiladas.some((cual) => this.#salta(k, cual))) return k;
		}
		return this.pasos.length - 1;
	}
	/** Una condición salta cuando pasa a cumplirse. Lo demás, cuando cambia. */
	#salta(k: number, cual: number) {
		if (!this.pasos[k]!.vigila) return false;
		const previo = this.pasos.findLastIndex((p, j) => j < k && p.marco === this.pasos[k]!.marco);
		const antes = previo < 0 ? null : this.estados[previo]!.vigila[cual];
		const ahora = this.estados[k]!.vigila[cual] ?? null;
		return ahora !== null && ahora !== antes && ahora !== 'False';
	}

	/** Los valores que tuvo un nombre en una llamada, y en qué paso recibió cada uno. */
	historia(marco: number, nombre: string) {
		return this.pasos.flatMap((paso, k) => {
			const dicho = paso.marco === marco && paso.cambian?.[nombre];
			return dicho ? [{ paso: k, texto: dicho.texto }] : [];
		});
	}

	/** Lo que valían las variables antes de la línea que se acaba de hacer. */
	antes(i: number): Dichos | undefined {
		const previo = this.#previo(i);
		return previo === null ? undefined : this.estados[previo]!.valores;
	}

	/** Lo que se acaba de hacer. */
	hecho(i: number): { linea: number | null; frases: Frase[] } {
		const paso = this.pasos[i]!;
		const { marcos } = this.seguido;
		const previo = this.#previo(i);
		const frases: Frase[] = [];
		if (previo === null) {
			const { llamada } = this.marcoDe(i);
			frases.push(llamada ? frase`Empieza ${llamada}.` : frase`Nada todavía.`);
			if (paso.falla) frases.push(contarFallo(paso.falla));
			return { linea: null, frases };
		}
		const linea = this.pasos[previo]!.linea;
		const dentro = this.pasos.slice(previo + 1, i + 1);
		const cuenta = this.pasos
			.slice(previo, i)
			.findLast((p) => p.marco === paso.marco && p.cuenta)?.cuenta;
		if (paso.vuelve !== undefined) frases.push(contarVuelta(marcos[paso.vuelve]!));
		else {
			const { prueba } = paso;
			const con = conCuenta(cuenta);
			if (prueba?.condicion) {
				const { condicion, si } = prueba;
				if (con)
					frases.push(
						si ? frase`${condicion} se cumple: ${con}.` : frase`${condicion} no se cumple: ${con}.`
					);
				else frases.push(si ? frase`${condicion} se cumple.` : frase`${condicion} no se cumple.`);
			} else if (prueba?.recorre && !prueba.si)
				frases.push(frase`Ya no quedan valores para ${prueba.recorre}.`);
			const vueltas = dentro.filter((p) => p.marco === paso.marco && p.vuelve !== undefined);
			if (vueltas.length > 3) frases.push(frase`Hace ${`${vueltas.length}`} llamadas.`);
			for (const { vuelve } of vueltas.slice(-3)) frases.push(contarVuelta(marcos[vuelve!]!));
			if (paso.atrapa) frases.push(contarFallo(paso.atrapa));
			else frases.push(...contarLinea(this.lineaDe(previo)));
		}
		const [antes, ahora] = [this.estados[previo]!.valores, this.estados[i]!.valores];
		const cambios = Object.entries(ahora).flatMap(([nombre, valor]) =>
			antes[nombre] === valor ? [] : contarCambio(nombre, antes[nombre], valor)
		);
		frases.push(...cambios.slice(0, 4));
		if (cambios.length > 4) frases.push(frase`Y cambian más cosas.`);
		const escribe = this.salida.slice(this.estados[previo]!.escrito, this.estados[i]!.escrito);
		if (escribe) frases.push(frase`Escribe ${corto(escribe.trimEnd() || '↵')}.`);
		if (paso.entrega !== undefined) frases.push(frase`Entrega ${corto(paso.entrega)}.`);
		if (paso.falla) frases.push(contarFallo(paso.falla));
		// Si la línea es solo una llamada, ya está dicho lo que da.
		const ultima = dentro.findLast((p) => p.marco === paso.marco && p.vuelve !== undefined);
		const dicho =
			ultima && marcos[ultima.vuelve!]!.da === paso.devuelve && esLlamada(this.lineaDe(previo));
		if (paso.devuelve !== undefined && !(paso.fin && dicho))
			frases.push(
				paso.fin ? frase`Da ${corto(paso.devuelve)}.` : frase`Devuelve ${corto(paso.devuelve)}.`
			);
		if (!frases.length) frases.push(frase`No cambia ninguna variable.`);
		return { linea, frases };
	}

	/** Lo que toca: lo que hará «Siguiente». */
	ahora(i: number): { linea: number | null; frases: Frase[] } {
		const paso = this.pasos[i]!;
		const { padre } = this.marcoDe(i);
		if (acaba(paso)) {
			const quien = padre === null ? null : this.seguido.marcos[padre]!.llamada;
			const como = () => {
				if (paso.falla !== undefined) {
					if (padre === null) return frase`Se para aquí.`;
					return quien ? frase`El error pasa a ${quien}.` : frase`El error pasa a quien la llamó.`;
				}
				if (paso.fin || padre === null) return frase`Ha terminado.`;
				if (paso.entrega !== undefined) return frase`Espera a que le pidan otro valor.`;
				return quien ? frase`Vuelve a ${quien}.` : frase`Vuelve al código que la llamó.`;
			};
			return { linea: null, frases: [como()] };
		}
		const { linea, cuenta, vuelve } = paso;
		if (vuelve !== undefined)
			return { linea, frases: [cuenta ? frase`Queda ${cuenta}` : frase`Sigue con la línea.`] };
		const escrita = this.lineaDe(i);
		const condicion = /^\s*(?:if|elif|while)\b(.+):/u.exec(escrita)?.[1]?.trim();
		if (condicion && cuenta && /^[\w.]+$/u.test(condicion) && condicion !== cuenta)
			return { linea, frases: [frase`¿Se cumple ${condicion}, que vale ${cuenta}?`] };
		if (condicion) return { linea, frases: [frase`¿Se cumple ${conCuenta(cuenta) ?? condicion}?`] };
		return { linea, frases: [cuenta ? frase`${cuenta}` : anunciar(escrita)] };
	}

	/** Lo que valía al empezar cada vuelta del bucle lo que cambia de una a otra. */
	vueltas(marco: number) {
		const { bucle } = this.seguido.lugares[this.seguido.marcos[marco]!.lugar]!;
		if (!bucle) return null;
		const filas: { valores: Dichos; paso: number }[] = [];
		let anterior = 0;
		this.pasos.forEach((paso, k) => {
			if (paso.marco !== marco || paso.vuelve !== undefined) return;
			if (anterior === bucle[0] && paso.linea === bucle[1])
				filas.push({ valores: this.estados[k]!.valores, paso: k });
			anterior = paso.linea;
		});
		if (filas.length < 2) return null;
		const nombres = [...new Set(filas.flatMap(({ valores }) => Object.keys(valores)))].filter(
			(nombre) =>
				filas.some(({ valores }) => valores[nombre]?.texto !== filas[0]!.valores[nombre]?.texto)
		);
		return {
			columnas: nombres.map((nombre) => ({
				nombre,
				numero: filas.every(
					({ valores }) => !valores[nombre] || /^-?[\d.]+$/.test(valores[nombre].texto)
				)
			})),
			filas: filas.map(({ valores }) =>
				nombres.map((nombre) => resumir(valores[nombre]?.texto ?? '', 30))
			),
			indice: filas.map((_, i) => `${i + 1}`),
			medida: [filas.length, nombres.length] as [number, number]
		};
	}
}

/** El último paso de una llamada, o uno en el que deja de seguir. */
const acaba = ({ devuelve, entrega, falla, fin }: Paso) =>
	!!fin || !!falla || devuelve !== undefined || entrega !== undefined;

const esLlamada = (linea: string) => /^[\w.]+\(.*\)$/u.test(linea.trim());
/** La cuenta de una condición, si dice algo más que su resultado. */
const conCuenta = (cuenta: string | undefined) =>
	cuenta && !/^(not )?(True|False)$/.test(cuenta) ? cuenta : null;
const contarFallo = (falla: string) => frase`Aquí falla: ${resumir(falla, 90)}.`;
const contarVuelta = ({ llamada, da }: Marco) =>
	da === undefined ? frase`${llamada!} termina.` : frase`${llamada!} da ${corto(da)}.`;

/** Lo que hace una línea que no cambia ninguna variable a la vista. */
function contarLinea(linea: string): Frase[] {
	const define = /^\s*(?:async )?def (\w+)/u.exec(linea)?.[1];
	if (define) return [frase`${define} ya se puede usar.`];
	const clase = /^\s*class (\w+)/u.exec(linea)?.[1];
	if (clase) return [frase`${clase} ya se puede usar.`];
	if (/^\s*(from|import) /.test(linea)) return [frase`Ya está importado.`];
	if (/^\s*break\b/.test(linea)) return [frase`Sale del bucle.`];
	if (/^\s*continue\b/.test(linea)) return [frase`Pasa a la siguiente vuelta.`];
	return [];
}
/** Lo que va a hacer una línea que no tiene cuentas. */
function anunciar(linea: string): Frase {
	const define = /^\s*(?:async )?def (\w+)/u.exec(linea)?.[1];
	if (define) return frase`Define la función ${define}.`;
	const clase = /^\s*class (\w+)/u.exec(linea)?.[1];
	if (clase) return frase`Define la clase ${clase}.`;
	const atrapa = /^\s*(except.*):/u.exec(linea)?.[1];
	if (atrapa) return frase`¿Lo atrapa ${atrapa}?`;
	const letra = /^\s*for (.+?) in /u.exec(linea)?.[1];
	if (letra) return frase`Busca el siguiente valor de ${letra}.`;
	return frase`${resumir(linea.trim(), 90)}`;
}

/** Las casillas de un valor, cada una con su lugar: `[2]`, `[0][1]` o, en un objeto, `.num`. */
const lugares = ({ casillas, claves, filas }: Dicho) =>
	casillas?.map((valor, i) => {
		const clave = claves?.[i] ?? `${i}`;
		return [clave.startsWith('.') ? clave : `[${clave}]`, valor] as const;
	}) ?? filas?.flatMap((fila, i) => fila.map((valor, j) => [`[${i}][${j}]`, valor] as const));

/** Qué le pasó a una variable. */
export function contarCambio(nombre: string, antes: Dicho | undefined, ahora: Dicho): Frase[] {
	if (!antes) return [frase`${nombre} vale ${corto(ahora.texto)}.`];
	if (ahora.tipo === 'str')
		return [frase`${nombre} pasa de ${corto(antes.texto)} a ${corto(ahora.texto)}.`];
	const [previas, nuevas] = [lugares(antes), lugares(ahora)];
	if (ahora.claves && (antes.claves || antes.texto === '{}')) {
		const era = new Map(previas ?? []);
		const otras = nuevas!.filter(([lugar, valor]) => era.get(lugar) !== valor);
		if (nuevas!.length >= era.size && otras.length && otras.length < 3)
			return otras.map(([lugar, valor]) =>
				era.has(lugar)
					? frase`${nombre + lugar} pasa de ${era.get(lugar)!} a ${valor}.`
					: frase`${nombre + lugar} vale ${valor}.`
			);
		return [frase`Cambia ${nombre}.`];
	}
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

/** Con quién comparte un nombre su lista: «La misma lista que `xs`, de factorial(2)». */
export function contarJuntas({ aqui, fuera }: Juntas[string], tipo: string, quien: string) {
	const MISMO: Record<string, string> = {
		list: 'La misma lista',
		dict: 'El mismo diccionario',
		set: 'El mismo conjunto'
	};
	return {
		que: MISMO[tipo] ?? 'El mismo objeto',
		nombres: aqui,
		fuera: fuera ? { nombre: fuera, quien } : null
	};
}
