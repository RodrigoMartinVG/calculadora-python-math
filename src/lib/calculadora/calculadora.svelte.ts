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
	type Area
} from './calcular.ts';
import { EJEMPLOS, type Calculos, type Cuenta, type Entrada } from './guardado.ts';
import { cuentaLibre } from './matrices.ts';
import { frase, type Datos, type Operacion } from './operacion.ts';
import { Ilegible, ladosDe, leer, letras } from './papel.ts';
import type { Dato } from './usar.ts';

/** Un cuaderno que crece solo acaba por no poder abrirse. */
export const TOPE = 50;
export const MAX_LADO = 12;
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
		this.verArea(area);
		this.pedida = { operacion, nombre: AREAS[area].nombres[0] };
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
		almacen.cambiarCalculos((c) => (c.formulas[nombre] = texto));
	}
	get libre() {
		return this.#calculos.libre;
	}
	set libre(texto: string) {
		almacen.cambiarCalculos((c) => (c.libre = texto));
	}
	/** Lo escrito dentro de un botón, o lo que lleva al empezar. */
	campo(lado: string, operacion: string, campo: string, alEmpezar: string) {
		return this.#calculos.campos[`${lado}.${operacion}.${campo}`] ?? alEmpezar;
	}
	ponerCampo(lado: string, operacion: string, campo: string, valor: string) {
		almacen.cambiarCalculos((c) => (c.campos[`${lado}.${operacion}.${campo}`] = valor));
	}
	/** Las letras de lo que hay en una línea, si se entiende. */
	letras(nombre: string) {
		const { bien } = intentar(() => leerDatos(this.area, { [nombre]: this.formula(nombre) }, ''));
		if (!bien) return [];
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
			else [c.formulas[uno], c.formulas[otro]] = [this.formula(otro), this.formula(uno)];
		});
	}
	/** Pone un resultado como dato, y enseña el área en la que está. */
	usar(area: Area, nombre: string, dato: Dato) {
		if ('matriz' in dato) this.ponerMatriz(nombre, dato.matriz);
		else this.ponerFormula(nombre, dato.formula);
		this.verArea(area);
	}

	/* ---------- Las cuentas ---------- */

	#entrada(operacion: Operacion | null, nombres: string[]): Entrada {
		const { area } = this;
		const lado = nombres.length > 1 ? 'dos' : nombres[0]!;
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
				campos.map(({ id, de }) => [id, this.campo(lado, operacion!.id, id, de)])
			),
			x: area === 'matrices' ? 'x' : this.letra(...nombres),
			...(operacion ? {} : { libre: this.libre })
		};
	}
	/** Por qué no se puede hacer una cuenta con lo que hay. Vacío, si se puede. */
	porQueNo(operacion: Operacion | null, nombres: string[]) {
		const leida = intentar(() => leerEntrada(this.area, this.#entrada(operacion, nombres)));
		return leida.bien ? (leida.bien.operacion.no?.(leida.bien.datos) ?? '') : leida.fallo;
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
		anotar((cuenta) => (cuenta.respuesta = null));
		try {
			const {
				respuesta,
				fallida,
				codigo,
				cuenta: lineas
			} = await calcular(operacion, datos, {
				mirar: (antes, expresion) => this.sesion.mirar(antes, expresion),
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
	/** Apaga Python, que es la única forma de parar una cuenta, y lo deja otra vez listo. */
	detener() {
		this.#tanda++;
		this.sesion.reiniciar();
		const paradas = Object.keys(this.enMarcha).map(Number);
		this.enMarcha = {};
		for (const cuenta of this.cuentas.filter(({ id }) => paradas.includes(id))) {
			this.#quitarBloque(cuenta);
			almacen.cambiarCalculos(() =>
				Object.assign(cuenta, { bloque: null, respuesta: { ...frase(DETENIDA), detenida: true } })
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
