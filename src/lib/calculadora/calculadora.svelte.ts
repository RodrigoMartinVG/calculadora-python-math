/** La Calculadora: los datos que hay en la pantalla, y cada cuenta que se hace con ellos. */
import { almacen } from '#lib/almacen.svelte.ts';
import { darSesion, Sesion, sesionDe, type Grafica } from '#lib/python/cuaderno.svelte.ts';
import {
	AREAS,
	calcular,
	deArea,
	leerCampos,
	leerDatos,
	letraPara,
	rotulo,
	type Area
} from './calcular.ts';
import { codigoDePrueba, leerPrueba, pruebaDe } from './comprobar.ts';
import { COSAS, leerCosa } from './conjuntos.ts';
import { latex, latexDe } from './escribir.ts';
import { fichaDe } from './fichas.ts';
import {
	alEmpezar,
	EJEMPLOS,
	MAX_LADO,
	type Calculos,
	type Comprobada,
	type Cuenta,
	type Entrada
} from './guardado.ts';
import { entender, type Entendida, type Idea } from './linea.ts';
import { cuentaLibre } from './matrices.ts';
import {
	CLASES,
	enLatex,
	enumerar,
	porQueNo,
	frase,
	type Campo,
	type Clase,
	type Datos,
	type Operacion
} from './operacion.ts';
import { Ilegible, ladosDe, laFuncion, leer, letras } from './papel.ts';
import type { Dato } from './usar.ts';

/** Un cuaderno que crece solo acaba por no poder abrirse. */
export const TOPE = 50;
const DETENIDA = 'La detuviste antes de que terminara.';

/** Lo que se entendió de lo escrito, o por qué no se entiende. */
export type Leido<T> = { bien: T; fallo?: undefined } | { bien?: undefined; fallo: string };
export function intentar<T>(hacer: () => T): Leido<T> {
	try {
		return { bien: hacer() };
	} catch (error) {
		if (error instanceof Ilegible) return { fallo: error.message };
		throw error;
	}
}

/** Un botón de la línea para todo. Sin operación, es la cuenta con las dos matrices. */
export interface Oferta {
	texto: string;
	operacion: Operacion | null;
	idea: Idea;
}
/** Cuántas se ofrecen. Las demás están en su área. */
const OFERTAS = 6;
/** Los que se ponen al buscar algo de vectores. */
const VECTORES: Record<string, string[][]> = { A: [['1'], ['2'], ['2']], B: [['2'], ['0'], ['1']] };

/** «Integrar de 0 a 1»: así no suena igual que «Integrar». */
export const conCampos = ({ texto, campos = [] }: Operacion, suyo: (campo: Campo) => string) =>
	[texto, ...campos.flatMap((campo) => [campo.antes, suyo(campo)])].filter(Boolean).join(' ');

/** La operación y sus datos, a partir de lo que se escribió. Lanza `Ilegible` si no se entiende. */
function leerEntrada(
	area: Area,
	{ operacion: id, datos, campos, x, libre }: Entrada
): { operacion: Operacion; datos: Datos } {
	const operacion =
		libre === undefined
			? deArea(area).find((una) => una.id === id)!
			: cuentaLibre(libre.trim(), leer(libre, { matrices: Object.keys(datos) }));
	const leidos = leerDatos(area, datos, x);
	return { operacion, datos: { ...leidos, campos: leerCampos(operacion, campos) } };
}

class Calculadora {
	/** Lo que se está calculando, y desde cuándo. */
	enMarcha = $state<Record<number, number>>({});
	/** Las gráficas no se guardan: duran hasta cerrar la página. */
	graficas = $state.raw<Record<number, Grafica[]>>({});
	/** La última que se hizo, para llevar la vista hasta ella. */
	nueva = $state<number | null>(null);
	/** Lo que se buscó: su botón va señalado. */
	pedida = $state<{ operacion: string; nombre: string } | null>(null);
	aviso = $state.raw<{ texto: string; devolver?: () => void } | null>(null);

	/** El Python de antes de la primera cuenta, cuando aún no hay cuaderno. */
	#suelta: Sesion | null = null;
	/** Lo que puso la línea en cada dato. Lo demás lo escribió quien la usa. */
	#deLinea: Record<string, string> = {};
	/** Cambia al detener: lo que estaba a medias ya no se anota. */
	#tanda = 0;
	/** Las filas y columnas que se quitaron, por si se vuelven a poner. */
	#quitado: Record<string, Map<string, string>> = {};

	get #calculos(): Calculos {
		return almacen.calculos;
	}
	get area() {
		return this.#calculos.area;
	}
	get cuentas() {
		return this.#calculos.cuentas;
	}
	get sesion(): Sesion {
		const { cuaderno } = this.#calculos;
		return cuaderno === null ? (this.#suelta ??= new Sesion()) : sesionDe(cuaderno);
	}

	/** Deja Python listo y con sympy traído, para que la primera cuenta salga al momento. */
	async encender() {
		const { sesion } = this;
		try {
			await sesion.encender();
			await sesion.python.pedir('preparar', 'import numpy, sympy', {}, []);
			await sesion.python.pedir('mirar', 'import numpy, sympy', '1');
		} catch {
			// Si no se puede, lo dirá la primera cuenta.
		}
	}

	/** Enseña dónde se hace algo que se buscó. */
	señalar(area: Area, operacion: string) {
		const suya = deArea(area).find(({ id }) => id === operacion)!;
		const nombres = [...AREAS[area].nombres].slice(0, AREAS[area].CON_DOS.includes(suya) ? 2 : 1);
		// Lo de los vectores solo se ve si los hay: se ponen unos de ejemplo. Y lo mismo en Conjuntos.
		if (!this.seEnseña(suya, nombres)) {
			if (suya.clase) this.#ponerClase(suya.clase, nombres);
			else this.#ponerVectores(nombres);
		}
		this.verArea(area);
		this.pedida = { operacion, nombre: AREAS[area].nombres[0] };
	}

	/* ---------- La línea para todo ---------- */

	#linea = $state('');
	/** Cuál de las cosas que puede ser, si se ha elegido. */
	elegida = $state<number | null>(null);
	get linea() {
		return this.#linea;
	}
	set linea(texto: string) {
		this.#linea = texto;
		this.elegida = null;
	}
	/** Lo que se ha entendido, o por qué no. Nada, si está vacía. */
	leida: Leido<Entendida> | null = $derived(
		this.#linea.trim() ? intentar(() => entender(this.#linea)) : null
	);
	/** La que vale: la que se eligió, o la primera si no hay dudas. */
	idea: Idea | null = $derived.by(() => {
		const { ideas = [], duda } = this.leida?.bien ?? {};
		return ideas[this.elegida ?? (duda ? -1 : 0)] ?? null;
	});
	#datosDe({ area, escrito, libre }: Idea) {
		if (libre === undefined) return escrito;
		return Object.fromEntries(
			AREAS[area].nombres.map((nombre) => [nombre, escrito[nombre] ?? this.matriz(nombre)])
		);
	}
	/** Cada operación que se le ofrece, con lo que lleva su botón y por qué no se puede, si no se puede. */
	#posibles = $derived.by(() => {
		const { idea } = this;
		if (!idea) return [];
		const { area, libre, campos: dichos = {} } = idea;
		const datos = this.#datosDe(idea);
		const nombres = Object.keys(datos);
		const suyas: Operacion[] = nombres.length > 1 ? AREAS[area].CON_DOS : AREAS[area].CON_UNA;
		const mirar = (operacion: Operacion | null) => {
			const campos = Object.fromEntries(
				(operacion?.campos ?? []).map((campo) => [
					campo.id,
					dichos[operacion!.id]?.[campo.id] ?? this.campo(nombres, operacion!.id, campo, datos)
				])
			);
			const leida = intentar(() =>
				leerEntrada(area, {
					operacion: operacion?.id ?? 'libre',
					datos,
					campos,
					x: letraPara(area, datos, idea.buscar),
					...(operacion ? {} : { libre })
				})
			);
			return {
				texto: operacion ? conCampos(operacion, ({ id }) => campos[id]!) : 'Calcular',
				operacion,
				idea,
				no: leida.bien ? porQueNo(leida.bien.operacion, leida.bien.datos) : leida.fallo
			};
		};
		if (libre !== undefined) return [mirar(null)];
		return idea.ofrece.flatMap((id) => suyas.filter((una) => una.id === id)).map(mirar);
	});
	/** Lo que se puede hacer con ella. */
	ofertas: Oferta[] = $derived(this.#posibles.filter(({ no }) => !no).slice(0, OFERTAS));
	/** Por qué no se puede lo que se ha pedido, o la cuenta con las matrices. */
	noSePuede = $derived(
		this.#posibles.find(({ operacion }) => !operacion || operacion.id === this.idea?.pedida)?.no ??
			''
	);
	/** Lo entendido, como en un libro. */
	formulaDe(idea: Idea) {
		const { matrices, formulas, ecuaciones, ...propios } = leerDatos(idea.area, idea.escrito, '');
		if (idea.libre !== undefined)
			// Las que se han escrito ahí mismo se ven, y las demás llevan su nombre.
			return latex(leer(idea.libre, { matrices: ['A', 'B'] })).replace(
				/(?<![\\\p{L}])[AB](?!\p{L})/gu,
				(nombre) => {
					const suya = matrices.find((una) => una.nombre === nombre);
					return suya ? enLatex(suya) : nombre;
				}
			);
		const { listas, azares, conjuntos, redes } = propios;
		return [
			...matrices.map(enLatex),
			...formulas.map(({ nodo }) => latex(nodo)),
			...ecuaciones.map(({ relaciones }) => latexDe(relaciones)),
			...[...listas, ...azares, ...conjuntos, ...redes].map((uno) => uno.latex)
		].join(',\\quad ');
	}
	/** Pone lo escrito en su área y hace la cuenta. Lo que había se puede recuperar. */
	hacerOferta({ operacion, idea }: Oferta) {
		const { area, escrito, libre, buscar, campos = {} } = idea;
		const nombres = Object.keys(this.#datosDe(idea));
		const quitados = Object.keys(escrito).filter((nombre) => this.#esPropio(nombre, escrito));
		const antes = $state.snapshot(this.#calculos);
		for (const [nombre, dato] of Object.entries(escrito)) {
			if (typeof dato === 'string') this.ponerOtra(nombre, dato);
			else this.ponerMatriz(nombre, dato);
			this.#deLinea[nombre] = JSON.stringify(dato);
			almacen.cambiarCalculos((c) => {
				if (buscar) c.letras[nombre] = buscar;
				else delete c.letras[nombre];
			});
		}
		// Con una frase en A, el ejemplo de B es también una frase.
		const clase = escrito['conjunto_A'] && this.clase('conjunto_A');
		if (clase && !this.#esPropio('conjunto_B', {}) && this.clase('conjunto_B') !== clase)
			this.elegirClase('conjunto_B', clase);
		if (libre !== undefined) this.libre = libre;
		const lado = nombres.length > 1 ? 'dos' : nombres[0]!;
		for (const [id, suyos] of Object.entries(campos))
			for (const [campo, valor] of Object.entries(suyos)) this.ponerCampo(lado, id, campo, valor);
		this.verArea(area);
		this.hacer(operacion, nombres);
		if (quitados.length)
			this.aviso = {
				texto: `En ${AREAS[area].texto} había otra cosa en ${enumerar(quitados.map(rotulo))}.`,
				devolver: () =>
					almacen.cambiarCalculos((c) => {
						c.campos = antes.campos;
						c.letras = antes.letras;
						for (const nombre of quitados)
							if (area === 'matrices') c.matrices[nombre] = antes.matrices[nombre]!;
							else c.formulas[nombre] = antes.formulas[nombre]!;
					})
			};
	}
	/** Si lo que hay en un dato lo escribió quien lo usa, y no es lo que se va a poner. */
	#esPropio(nombre: string, escrito: Idea['escrito']) {
		const suyo = JSON.stringify(
			nombre in EJEMPLOS ? this.#calculos.formulas[nombre] : this.matriz(nombre)
		);
		const ejemplo = JSON.stringify(EJEMPLOS[nombre] ?? alEmpezar().matrices[nombre]);
		return (
			suyo !== undefined &&
			![ejemplo, this.#deLinea[nombre], JSON.stringify(escrito[nombre])].includes(suyo)
		);
	}

	/* ---------- Los datos ---------- */

	verArea(area: Area) {
		almacen.cambiarCalculos((c) => (c.area = area));
	}
	matriz(nombre: string) {
		return this.#calculos.matrices[nombre]!;
	}
	ponerCasilla(nombre: string, i: number, j: number, valor: string) {
		almacen.cambiarCalculos((c) => (c.matrices[nombre]![i]![j] = valor));
	}
	/** Pone una tabla a partir de una casilla. La matriz crece si hace falta. */
	pegar(nombre: string, filas: string[][], i0: number, j0: number) {
		const ancho = Math.max(...filas.map((fila) => fila.length));
		const antes = this.matriz(nombre);
		// Desde la primera casilla, la tabla es la matriz entera.
		const entera = !i0 && !j0;
		const [alto, largo] = entera
			? [filas.length, ancho]
			: [Math.max(antes.length, i0 + filas.length), Math.max(antes[0]!.length, j0 + ancho)];
		this.ponerMatriz(
			nombre,
			Array.from({ length: Math.min(alto, MAX_LADO) }, (_, i) =>
				Array.from(
					{ length: Math.min(largo, MAX_LADO) },
					(_, j) => filas[i - i0]?.[j - j0] ?? antes[i]?.[j] ?? ''
				)
			)
		);
		if (alto > MAX_LADO || largo > MAX_LADO)
			this.aviso = {
				texto: `Aquí caben ${MAX_LADO} filas y ${MAX_LADO} columnas: el resto no está.`
			};
	}
	/** Si el botón de una operación tiene sentido con lo que hay. */
	seEnseña({ cuando, clase }: Operacion, nombres: readonly string[]) {
		// Con dos cosas distintas manda la primera: al pulsar se dice qué le pasa a la otra.
		if (clase) return clase === this.clase(nombres[0]!);
		return (
			!cuando ||
			cuando(nombres.map((nombre) => [this.matriz(nombre).length, this.matriz(nombre)[0]!.length]))
		);
	}
	/** Qué es lo que hay en Conjuntos. Si no se entiende, un conjunto. */
	clase(nombre: string): Clase {
		return intentar(() => leerCosa(rotulo(nombre), this.formula(nombre)).clase).bien ?? 'conjunto';
	}
	/** Lo que había de cada clase, por si se vuelve a ella: `{'conjunto_A.frase': 'p y q'}`. */
	#deClase: Record<string, string> = {};
	/** Cambia una cosa de Conjuntos por otra de otra clase. La otra también, si seguía el ejemplo. */
	elegirClase(nombre: string, clase: Clase) {
		const { nombres } = AREAS.conjuntos;
		const { ejemplos } = COSAS.find((una) => una.clase === clase)!;
		const cambian = nombres.filter(
			(uno) => uno === nombre || (!this.#esPropio(uno, {}) && this.clase(uno) !== clase)
		);
		for (const uno of cambian) {
			const ejemplo = ejemplos[nombres.indexOf(uno)]!;
			this.#deClase[`${uno}.${this.clase(uno)}`] = this.formula(uno);
			this.ponerOtra(uno, this.#deClase[`${uno}.${clase}`] ?? ejemplo);
			this.#deLinea[uno] = JSON.stringify(ejemplo);
		}
	}
	#ponerClase(clase: Clase, nombres: string[]) {
		const antes = Object.fromEntries(
			AREAS.conjuntos.nombres.map((uno) => [uno, this.formula(uno)] as const)
		);
		const propias = nombres.filter((uno) => this.#esPropio(uno, {}));
		for (const nombre of nombres) this.elegirClase(nombre, clase);
		if (propias.length)
			this.aviso = {
				texto: `Eso es de ${CLASES[clase].varias}: van de ejemplo. Había otra cosa en ${enumerar(propias.map(rotulo))}.`,
				devolver: () =>
					almacen.cambiarCalculos((c) => {
						for (const uno of propias) c.formulas[uno] = antes[uno]!;
					})
			};
	}
	#ponerVectores(nombres: string[]) {
		const antes = $state.snapshot(this.#calculos.matrices);
		const propias = nombres.filter((nombre) => this.#esPropio(nombre, VECTORES));
		for (const nombre of nombres) {
			this.ponerMatriz(nombre, VECTORES[nombre]!);
			this.#deLinea[nombre] = JSON.stringify(VECTORES[nombre]);
		}
		if (propias.length)
			this.aviso = {
				texto: `Eso es de vectores: van de ejemplo. Había otra cosa en ${enumerar(propias)}.`,
				devolver: () =>
					almacen.cambiarCalculos((c) => {
						for (const nombre of propias) c.matrices[nombre] = antes[nombre]!;
					})
			};
	}
	ponerMatriz(nombre: string, filas: string[][]) {
		delete this.#quitado[nombre];
		almacen.cambiarCalculos((c) => (c.matrices[nombre] = filas));
	}
	/** Cambia el tamaño. Lo que se quita vuelve si se agranda otra vez. */
	medir(nombre: string, alto: number, ancho: number) {
		const entre = (n: number) => Math.min(MAX_LADO, Math.max(1, n));
		const antes = this.matriz(nombre);
		const quitado = (this.#quitado[nombre] ??= new Map());
		for (const [i, fila] of antes.entries())
			for (const [j, casilla] of fila.entries()) quitado.set(`${i},${j}`, casilla);
		const filas = Array.from({ length: entre(alto) }, (_, i) =>
			Array.from({ length: entre(ancho) }, (_, j) => quitado.get(`${i},${j}`) ?? '')
		);
		almacen.cambiarCalculos((c) => (c.matrices[nombre] = filas));
	}
	formula(nombre: string) {
		return this.#calculos.formulas[nombre] ?? EJEMPLOS[nombre]!;
	}
	ponerFormula(nombre: string, texto: string) {
		const area = this.#areaDe([nombre]);
		almacen.cambiarCalculos((c) => {
			c.formulas[nombre] = texto;
			// «Camino de Lugo a Porto», si en la red ya no está Porto, vuelve a proponer.
			for (const { id, campos = [] } of AREAS[area].CON_UNA as Operacion[])
				for (const { id: suyo, sigue } of campos) {
					const clave = `${nombre}.${id}.${suyo}`;
					const escrito = c.campos[clave];
					if (!sigue || escrito === undefined) continue;
					const datos = intentar(() => leerDatos(area, { [nombre]: texto }, '')).bien;
					if (datos && !sigue(escrito, datos)) delete c.campos[clave];
				}
		});
	}
	/** Cambia un dato por otro entero. Los números de los botones que eran para el de antes, se olvidan. */
	ponerOtra(nombre: string, texto: string) {
		if (texto === this.formula(nombre)) return;
		almacen.cambiarCalculos((c) => {
			c.formulas[nombre] = texto;
			this.#olvidarCampos(c, nombre);
		});
	}
	#olvidarCampos(c: Calculos, ...nombres: string[]) {
		const { CON_UNA, CON_DOS } = AREAS[this.#areaDe(nombres)];
		const suyos = (lado: string, operaciones: Operacion[]) =>
			operaciones.flatMap(({ id, campos = [] }) =>
				campos.flatMap((campo) => (campo.segun ? [`${lado}.${id}.${campo.id}`] : []))
			);
		for (const clave of [
			...nombres.flatMap((nombre) => suyos(nombre, CON_UNA)),
			...suyos('dos', CON_DOS)
		])
			delete c.campos[clave];
	}
	/**
	 * Lo que se pega de una hoja de cálculo, para una línea. Con dos columnas de datos, cada una va a
	 * su sitio y no queda nada que poner.
	 */
	pegarEnLinea(texto: string): string | null {
		const filas = texto.split(/\r?\n/).map((fila) => fila.split('\t').map((uno) => uno.trim()));
		// La primera, si son los títulos.
		if (filas.length > 1 && filas[0]!.every((uno) => !/\d/.test(uno))) filas.shift();
		const enDos = filas.every((fila) => fila.length === 2) && filas.length > 1;
		if (this.area === 'probabilidad' && enDos)
			return filas.map((fila) => fila.join(': ')).join('; ');
		if (this.area === 'redes' && filas[0]!.length > 1)
			return filas.map(([a, b, mide]) => `${a}-${b}${mide ? `: ${mide}` : ''}`).join(', ');
		if (this.area !== 'datos' || !enDos) return filas.flat().join('; ');
		for (const [i, nombre] of AREAS.datos.nombres.entries())
			this.ponerOtra(nombre, filas.map((fila) => fila[i]).join('; '));
		return null;
	}
	get libre() {
		return this.#calculos.libre;
	}
	set libre(texto: string) {
		almacen.cambiarCalculos((c) => (c.libre = texto));
	}
	/** Lo escrito dentro de un botón, o lo que lleva al empezar. */
	campo(
		nombres: string[],
		operacion: string,
		{ id, de, segun }: Campo,
		datos?: Record<string, string | string[][]>
	) {
		const lado = nombres.length > 1 ? 'dos' : nombres[0]!;
		const escrito = this.#calculos.campos[`${lado}.${operacion}.${id}`];
		if (!segun) return escrito ?? de;
		// En la línea puede haber otro dato, y lo escrito en el botón era para el de antes.
		const esOtro = !!datos && nombres.some((uno) => datos[uno] !== this.formula(uno));
		if (escrito !== undefined && !esOtro) return escrito;
		const suyos = datos ?? Object.fromEntries(nombres.map((uno) => [uno, this.formula(uno)]));
		return intentar(() => segun(leerDatos(this.#areaDe(nombres), suyos, ''))).bien ?? de;
	}
	#areaDe([nombre]: string[]) {
		return (Object.keys(AREAS) as Area[]).find((area) =>
			(AREAS[area].nombres as readonly string[]).includes(nombre!)
		)!;
	}
	ponerCampo(lado: string, operacion: string, campo: string, valor: string) {
		almacen.cambiarCalculos((c) => (c.campos[`${lado}.${operacion}.${campo}`] = valor));
	}
	/** Las letras de lo que hay en una línea, si se entiende. */
	letras(nombre: string) {
		const { bien } = intentar(() => leerDatos(this.area, { [nombre]: this.formula(nombre) }, ''));
		// En una ecuación diferencial se busca la función, y no una letra.
		if (!bien || bien.ecuaciones.some(({ relaciones }) => laFuncion(relaciones))) return [];
		return letras(
			...bien.formulas.map(({ nodo }) => nodo),
			...bien.ecuaciones.flatMap(({ relaciones }) => ladosDe(relaciones))
		);
	}
	/** La letra de la que se deriva, o las que se buscan en una ecuación: `x y`. */
	letra(...nombres: string[]) {
		// Con dos fórmulas, la que se eligió en la primera que tenga alguna. Con dos ecuaciones, ninguna.
		const manda = nombres.find((nombre) => this.letras(nombre).length) ?? nombres[0]!;
		const elegida =
			this.area === 'ecuaciones' && nombres.length > 1 ? undefined : this.#calculos.letras[manda];
		const cuales = this.area === 'ecuaciones' ? nombres : [manda];
		const escrito = Object.fromEntries(cuales.map((nombre) => [nombre, this.formula(nombre)]));
		return intentar(() => letraPara(this.area, escrito, elegida)).bien ?? 'x';
	}
	elegirLetra(nombre: string, letra: string) {
		almacen.cambiarCalculos((c) => (c.letras[nombre] = letra));
	}
	/** Si en su casilla hay una sola ecuación. */
	esUna(nombre: string) {
		const { bien } = intentar(() =>
			leerDatos('ecuaciones', { [nombre]: this.formula(nombre) }, '')
		);
		return (bien?.ecuaciones[0]!.relaciones.length ?? 1) === 1;
	}
	/** En una ecuación se busca una letra. En varias a la vez, las que se quieran. */
	buscar(nombre: string, letra: string, una: boolean) {
		const antes = this.letra(nombre).split(' ');
		const ahora = antes.includes(letra)
			? antes.filter((otra) => otra !== letra)
			: [...antes, letra].sort();
		this.elegirLetra(nombre, una ? letra : ahora.length ? ahora.join(' ') : letra);
	}
	/** Cambia de sitio los dos datos. */
	intercambiar() {
		this.#quitado = {};
		const [uno, otro] = AREAS[this.area].nombres;
		almacen.cambiarCalculos((c) => {
			if (this.area === 'matrices')
				[c.matrices[uno], c.matrices[otro]] = [c.matrices[otro]!, c.matrices[uno]!];
			else {
				[c.formulas[uno], c.formulas[otro]] = [this.formula(otro), this.formula(uno)];
				this.#olvidarCampos(c, uno, otro);
			}
		});
	}
	/** Pone un resultado como dato, y enseña el área en la que está. */
	usar(area: Area, nombre: string, dato: Dato) {
		const suyo = 'matriz' in dato ? dato.matriz : dato.formula;
		const habia = this.#esPropio(nombre, { [nombre]: suyo });
		const antes = $state.snapshot(this.#calculos);
		if ('matriz' in dato) this.ponerMatriz(nombre, dato.matriz);
		else this.ponerOtra(nombre, dato.formula);
		// Otro resultado puede ir encima sin avisar: este se puede poner otra vez.
		this.#deLinea[nombre] = JSON.stringify(suyo);
		this.verArea(area);
		this.aviso = habia
			? {
					texto: `En ${AREAS[area].texto} había otra cosa en ${rotulo(nombre)}.`,
					devolver: () =>
						almacen.cambiarCalculos((c) => {
							c.campos = antes.campos;
							if ('matriz' in dato) c.matrices[nombre] = antes.matrices[nombre]!;
							else c.formulas[nombre] = antes.formulas[nombre]!;
						})
				}
			: null;
	}

	/* ---------- Las cuentas ---------- */

	#entrada(operacion: Operacion | null, nombres: string[]): Entrada {
		const { area } = this;
		const campos = operacion?.campos ?? [];
		return {
			operacion: operacion?.id ?? 'libre',
			datos: Object.fromEntries(
				nombres.map((nombre) => [
					nombre,
					area === 'matrices' ? $state.snapshot(this.matriz(nombre)) : this.formula(nombre)
				])
			),
			campos: Object.fromEntries(
				campos.map((campo) => [campo.id, this.campo(nombres, operacion!.id, campo)])
			),
			x: area === 'matrices' ? 'x' : this.letra(...nombres),
			...(operacion ? {} : { libre: this.libre })
		};
	}
	/** Por qué no se puede hacer una cuenta con lo que hay. Vacío, si se puede. */
	porQueNo(operacion: Operacion | null, nombres: string[]) {
		const leida = intentar(() => leerEntrada(this.area, this.#entrada(operacion, nombres)));
		return leida.bien ? porQueNo(leida.bien.operacion, leida.bien.datos) : leida.fallo;
	}

	/** Hace una cuenta con lo que hay en la pantalla. */
	hacer(operacion: Operacion | null, nombres: string[]) {
		if (this.porQueNo(operacion, nombres)) return;
		const { area } = this;
		const entrada = this.#entrada(operacion, nombres);
		this.aviso = null;
		this.pedida = null;
		const [ultima] = this.cuentas;
		// Pulsar dos veces lo mismo no lo repite.
		if (
			ultima?.area === area &&
			JSON.stringify(ultima.entrada) === JSON.stringify(entrada) &&
			(this.enMarcha[ultima.id] || this.#vale(ultima))
		) {
			this.nueva = ultima.id;
			return;
		}
		const { operacion: suya, datos } = leerEntrada(area, entrada);
		const id = Math.max(0, ...this.cuentas.map((cuenta) => cuenta.id)) + 1;
		almacen.cambiarCalculos((c) =>
			c.cuentas.unshift({
				id,
				area,
				entrada,
				titulo: suya.titulo(datos),
				enunciado: suya.enunciado(datos),
				codigo: '',
				lineas: '',
				bloque: null,
				respuesta: null
			})
		);
		this.#soltar(this.cuentas.slice(TOPE));
		this.nueva = id;
		void this.#calcular(id);
	}
	#vale({ id, respuesta }: Cuenta) {
		return !!respuesta && !respuesta.detenida && (!respuesta.dibuja || id in this.graficas);
	}
	/** Hace otra vez una cuenta que se detuvo, o una gráfica que no se guardó. */
	repetir({ id }: Cuenta) {
		void this.#calcular(id);
	}

	async #calcular(id: number) {
		const tanda = this.#tanda;
		const suya = () => this.cuentas.find((cuenta) => cuenta.id === id);
		const anotar = (cambio: (cuenta: Cuenta) => void) =>
			almacen.cambiarCalculos(() => {
				const cuenta = suya();
				if (cuenta) cambio(cuenta);
			});
		const { area, entrada } = $state.snapshot(suya()!) as Cuenta;
		const { operacion, datos } = leerEntrada(area, entrada);
		this.enMarcha[id] = Date.now();
		anotar((cuenta) => {
			cuenta.respuesta = null;
			delete cuenta.prueba;
		});
		try {
			const {
				respuesta,
				fallida,
				codigo,
				cuenta: lineas
			} = await calcular(operacion, datos, {
				mirar: (antes, expresion) => this.sesion.mirar(antes, expresion),
				// Si se cierra la página ahora, se verá que se quedó a medias.
				avisar: (hastaAhora) =>
					tanda === this.#tanda &&
					anotar((cuenta) => (cuenta.respuesta = { ...hastaAhora, detenida: true })),
				ejecutar: async (codigo) => {
					const cuaderno = this.#cuaderno();
					const bloque = almacen.escribirBloque(cuaderno, suya()?.bloque ?? null, codigo);
					anotar((cuenta) => Object.assign(cuenta, { codigo, bloque }));
					const { sesion } = this;
					await sesion.ejecutar({ id: bloque, codigo }, true);
					const dado = sesion.resultados[bloque];
					if (dado?.graficas?.length) this.graficas = { ...this.graficas, [id]: dado.graficas };
					return { lectura: dado?.lectura, error: dado?.error, fallo: dado?.fallo };
				}
			});
			if (tanda !== this.#tanda) return;
			if (fallida) this.#quitarBloque(suya());
			anotar((cuenta) =>
				Object.assign(cuenta, {
					codigo,
					lineas,
					respuesta: { ...respuesta, dibuja: id in this.graficas },
					...(fallida ? { bloque: null } : {})
				})
			);
		} catch (error) {
			if (tanda !== this.#tanda) return;
			this.#quitarBloque(suya());
			anotar((cuenta) =>
				Object.assign(cuenta, { bloque: null, respuesta: frase((error as Error).message) })
			);
		} finally {
			if (tanda === this.#tanda) delete this.enMarcha[id];
		}
	}
	/** La ficha donde se construye el algoritmo de una cuenta, si la hay. */
	fichaDe({ area, entrada }: Cuenta) {
		return entrada.libre === undefined
			? fichaDe(area, entrada.operacion, leerEntrada(area, entrada).datos)
			: null;
	}
	/** Cómo se puede hacer una cuenta por otro camino, o null si no lo hay. */
	#pruebaDe({ area, entrada, respuesta, lineas }: Cuenta) {
		if (!respuesta || !lineas) return null;
		const { datos } = leerEntrada(area, entrada);
		return pruebaDe(area, entrada.operacion, { datos, respuesta, lineas });
	}
	sePuedeComprobar(cuenta: Cuenta) {
		return !cuenta.prueba && !this.enMarcha[cuenta.id] && !!this.#pruebaDe(cuenta);
	}
	/** Hace una cuenta por otro camino, y deja dicho si coincide. */
	async comprobar({ id }: Cuenta) {
		const tanda = this.#tanda;
		const cuenta = this.cuentas.find((una) => una.id === id)!;
		const prueba = this.#pruebaDe(cuenta)!;
		const codigo = codigoDePrueba(cuenta.codigo, prueba);
		const corte = codigo.lastIndexOf('\n');
		const anotar = (suya: Comprobada | null | undefined) =>
			almacen.cambiarCalculos((c) => {
				const una = c.cuentas.find((otra) => otra.id === id);
				if (una) una.prueba = suya;
			});
		anotar(null);
		this.enMarcha[id] = Date.now();
		try {
			const dio = await this.sesion.mirar(codigo.slice(0, corte), codigo.slice(corte + 1));
			if (tanda !== this.#tanda) return;
			const lineas = prueba.codigo.lineas.join('\n');
			anotar({ ...leerPrueba(prueba, dio), codigo, lineas });
		} catch {
			if (tanda === this.#tanda) anotar(undefined);
		} finally {
			if (tanda === this.#tanda) delete this.enMarcha[id];
		}
	}
	/** Apaga Python, que es la única forma de parar una cuenta, y lo deja otra vez listo. */
	detener() {
		this.#tanda++;
		this.sesion.reiniciar();
		const paradas = Object.keys(this.enMarcha).map(Number);
		this.enMarcha = {};
		for (const cuenta of this.cuentas.filter(({ id }) => paradas.includes(id))) {
			// Si se estaba comprobando, lo que dio sigue valiendo.
			if (cuenta.prueba === null) {
				almacen.cambiarCalculos(() => delete cuenta.prueba);
				continue;
			}
			this.#quitarBloque(cuenta);
			almacen.cambiarCalculos(() =>
				Object.assign(cuenta, {
					bloque: null,
					respuesta: {
						...frase(DETENIDA),
						...(cuenta.respuesta?.filas ? { filas: cuenta.respuesta.filas } : {}),
						detenida: true
					}
				})
			);
		}
		void this.encender();
	}

	/** El cuaderno en el que quedan las cuentas. Si no hay, se crea, con el Python que ya estaba. */
	#cuaderno() {
		const { cuaderno } = this.#calculos;
		if (cuaderno !== null) return cuaderno;
		const { sesion } = this;
		const id = almacen.crearAparte('Calculadora');
		darSesion(id, sesion);
		this.#suelta = null;
		almacen.cambiarCalculos((c) => (c.cuaderno = id));
		return id;
	}
	/** Quita el bloque de una cuenta, si sigue como salió. Si se cambió, ya es de quien lo cambió. */
	#quitarBloque(cuenta: Cuenta | undefined) {
		const { cuaderno } = this.#calculos;
		if (!cuenta || cuaderno === null || cuenta.bloque === null) return;
		if (almacen.leerBloque(cuaderno, cuenta.bloque) !== cuenta.codigo) return;
		almacen.quitarBloque(cuaderno, cuenta.bloque);
		sesionDe(cuaderno).olvidar(cuenta.bloque);
	}
	#soltar(cuentas: Cuenta[]) {
		const fuera = cuentas.map(({ id }) => id);
		for (const cuenta of cuentas) this.#quitarBloque(cuenta);
		almacen.cambiarCalculos((c) => (c.cuentas = c.cuentas.filter(({ id }) => !fuera.includes(id))));
	}
	/** Quita una cuenta, o todas, y da cómo devolverlas. */
	quitar(cuentas: Cuenta[]) {
		if (cuentas.some(({ id }) => this.enMarcha[id])) this.detener();
		const antes = $state.snapshot(this.cuentas) as Cuenta[];
		const quitadas = $state.snapshot(cuentas) as Cuenta[];
		this.#soltar(cuentas);
		this.aviso = {
			texto:
				quitadas.length === 1
					? `Quitada: ${quitadas[0]!.titulo}.`
					: `${quitadas.length} cuentas quitadas.`,
			devolver: () => {
				const { cuaderno } = this.#calculos;
				const ids = quitadas.map(({ id }) => id);
				// La más antigua, primero: así los bloques vuelven en su orden.
				for (const cuenta of quitadas.toReversed())
					if (cuenta.bloque !== null && cuaderno !== null && !this.#sigue(cuenta))
						cuenta.bloque = almacen.escribirBloque(cuaderno, null, cuenta.codigo);
				almacen.cambiarCalculos((c) => {
					// Lo que se haya hecho mientras tanto va delante.
					const nuevas = c.cuentas.filter(({ id }) => !antes.some((una) => una.id === id));
					c.cuentas = [
						...nuevas,
						...antes.map((una) => quitadas[ids.indexOf(una.id)] ?? una)
					].slice(0, TOPE);
				});
			}
		};
	}
	#sigue({ bloque }: Cuenta) {
		return almacen.leerBloque(this.#calculos.cuaderno, bloque) !== null;
	}
	/** Si su bloque está en el cuaderno, para poder ir a él. */
	tieneBloque(cuenta: Cuenta) {
		return cuenta.bloque !== null && this.#sigue(cuenta);
	}
	get cuaderno() {
		return this.#calculos.cuaderno;
	}
}

export const calculadora = new Calculadora();
