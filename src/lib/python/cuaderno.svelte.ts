/** El laboratorio: su propio Python, lo que da cada bloque y lo que queda definido. */
import { almacen, type Archivos, type Libreria, type Trozo } from '#lib/almacen.svelte.ts';
import { Caida, Conexion } from './conexion.svelte.ts';
import { explicarLibreria, mensajeDe } from './errores.ts';
import type { ErrorPython, Forma } from './python.svelte.ts';
import type { Propuesta } from '#lib/completar/proponer.ts';
import type { Lectura } from '#lib/calculadora/operacion.ts';
import type { Seguimiento } from '#lib/pasos.ts';
import { tema } from '#lib/tema.svelte.ts';

export interface ErrorBloque extends ErrorPython {
	/** El bloque en el que está, o el archivo. */
	bloque: number | null;
	archivo: string | null;
	/** El algoritmo de la librería en el que saltó, si fue en uno. */
	dentro: string | null;
	/** La función de Python que ya no se puede llamar, porque una variable tiene su nombre. */
	tapada?: string | null;
	/** La palabra de Python que se ha querido usar como nombre. */
	reservada?: string | null;
}
/** Lo que dice `que_es.py` de un valor. */
export interface Es {
	clase: string | null;
	/** Su LaTeX, si se lee mejor así. */
	formula?: string;
	/** De una matriz o una lista: de qué está hecha. */
	de?: 'lista' | 'exacta' | 'sympy' | 'numpy';
	medidas?: [alto: number, ancho: number];
	filas?: string[][] | null;
	cuantos?: number;
	/** De una tabla de pandas: una columna de números y otra de textos. */
	numero?: string | null;
	grupo?: string | null;
	compleja?: boolean;
	/** De una fórmula: cada letra, con el nombre que tiene en el cuaderno. */
	letras?: Record<string, string | null>;
	entero?: boolean;
	/** De unas soluciones: cada una lleva varios números. */
	juntas?: boolean;
	/** De cada número complejo que lleva. */
	partes?: [real: number, imaginaria: number][];
	/** De unas uniones: cada una lleva un número. */
	pesada?: boolean;
}
export interface Nombre {
	nombre: string;
	tipo: string;
	texto: string;
	forma: Forma | null;
	/** Qué clase de cosa es, si se reconoce, y lo que hace falta para ofrecer algo con ella. */
	es?: Es | null;
	/** Lo que lleva dentro un objeto de una clase tuya o de los algoritmos: `{num: '1', den: '2'}`. */
	guarda?: Record<string, string> | null;
	/** De qué librería vino, si fue con `import *`. */
	traido?: string | null;
	/** Si vino de una librería con `import`, por su nombre. */
	importado?: boolean;
	/** Su clase y las de las que viene, con su librería. */
	clases?: string[];
	/** Es una función escrita aquí o en un archivo propio: se puede ver paso a paso. */
	propia?: boolean;
}
interface Definido {
	nombres: Nombre[];
	/** Los algoritmos que siguen siendo los de la librería. */
	algoritmos: string[];
}
export interface Tabla {
	columnas: { nombre: string; numero: boolean }[];
	filas: string[][];
	/** El nombre de cada fila, si lo tiene. */
	indice: string[] | null;
	/** Cuántas filas y columnas hay: si son muchas, no se traen todas. */
	medida: [filas: number, columnas: number];
}
/** Una fórmula en LaTeX, las filas de una matriz o una tabla. */
export type Vista = { formula: string } | { matriz: string[][] } | { tabla: Tabla };
export interface Grafica {
	/** Para pedirla después como SVG. */
	clave: string;
	/** La imagen, en base 64. */
	png: string;
}
interface Salida extends Definido {
	salida: string;
	valor: string | null;
	/** El de ese valor: `int`, `list`… */
	tipo: string;
	forma: Forma | null;
	/** Cómo se ve mejor que con su texto. */
	vista: Vista | null;
	/** Lo que pide la Calculadora: su fórmula y su decimal. */
	lectura: Lectura | null;
	/** Las que dibujó con matplotlib. */
	graficas: Grafica[];
	error: ErrorBloque | null;
	/** Lo que tardó. */
	segundos: number;
	/** Los archivos que creó o cambió el programa. Los que borró, como null. */
	archivos: Record<string, string | null>;
	/** Los que escribió y no se pueden guardar: pasan del tope o no son texto. */
	sin_guardar: string[];
	/** Los archivos tuyos que usa y que cambiaron después de importarlos. */
	atrasados: string[];
}
export interface Resultado extends Partial<Omit<Salida, keyof Definido>> {
	estado: 'espera' | 'ejecutando' | 'hecho' | 'detenido';
	/** Lo que se ejecutó, para saber si después cambió. */
	codigo: string;
	/** El orden en que se ejecutó. */
	numero?: number;
	/** Es de antes de detener Python: sus valores ya no existen. */
	viejo?: boolean;
	/** Lo que impidió ejecutarlo, si no fue un error del código. */
	fallo?: string;
}

/** Lo más útil de lo que dio: por qué falló, su valor o, si no lo tiene, lo que imprimió. */
export function loQueSeCopia({ error, valor, salida, graficas }: Partial<Resultado> = {}) {
	// `[<Line2D object at 0x…>]` o `Text(0.5, 1.0, 'Título')`: con la gráfica delante, sobra.
	const propio = valor && !(graficas?.length && /^([[(]*<|Text\()/.test(valor));
	const [que, texto] = error
		? ['el error', [error.tipo, error.mensaje].filter(Boolean).join(': ')]
		: propio
			? ['el valor', valor]
			: ['lo que imprimió', salida ?? ''];
	// Python no manda más de esto: copiarlo a medias sería peor que no copiarlo.
	return texto && texto.length < 100_000 ? { que, texto } : null;
}

/** Los valores de una función a lo largo de un intervalo. Donde no existe, null. */
export interface Curva {
	puntos: [x: number, y: number | null][];
	error: ErrorBloque | null;
}
/** Lo que queda al pasar unas funciones a un archivo. Con `linea`, el archivo está mal escrito. */
export type Pasado =
	| { linea: number }
	| {
			linea: null;
			contenido: string;
			nombres: string[];
			cambiadas: string[];
			/** Lo que usan esas funciones y el archivo no tiene. */
			faltan: string[];
			bloque: string;
	  };

type Ordenes = {
	definido: { argumentos: []; salida: Definido };
	ayuda: { argumentos: []; salida: Record<string, string> };
	completar: { argumentos: [nombre: string]; salida: Propuesta[] };
	preparar: {
		argumentos: [codigo: string, archivos: Archivos, librerias: Libreria[]];
		salida: void;
	};
	traer: { argumentos: [nombre: string]; salida: Libreria | { fallo: string } };
	ejecutar: {
		/** `oscuro` es para las gráficas, que salen con los colores de la pantalla. */
		argumentos: [
			codigo: string,
			numero: number,
			archivos: Archivos,
			oscuro: boolean,
			/** Para la Calculadora: que diga también cómo se lee lo que da. */
			leyendo?: boolean
		];
		salida: Salida;
	};
	ejecutar_archivo: {
		argumentos: [nombre: string, archivos: Archivos, oscuro: boolean];
		salida: Salida;
	};
	separar: { argumentos: [codigo: string]; salida: { linea: number | null; nombres: string[] } };
	pasar_a: {
		argumentos: [codigo: string, nombre: string, contenido: string];
		salida: Pasado;
	};
	libreria: { argumentos: []; salida: Archivos };
	empaquetar: { argumentos: [codigo: string, archivos: Archivos]; salida: string };
	mirar: {
		argumentos: [antes: string, expresion: string];
		salida: { valor: string | null; forma: Forma | null; error: ErrorBloque | null };
	};
	curva: {
		argumentos: [codigo: string, nombre: string, desde: number, hasta: number, tramos: number];
		salida: Curva;
	};
	resolver: {
		argumentos: [filas: string[][], resultados: string[]];
		salida: { cuantas: 'una' | 'ninguna' | 'infinitas'; valores: string[] };
	};
	comparar: {
		argumentos: [importa: string, datos: string, llamadas: string[], tamanos: number[]];
		salida: {
			/** El último tamaño con el que se probaron. */
			n: number;
			/** Por cada tamaño, él y los segundos de cada una. */
			tiempos?: number[][];
			/** Lo que da cada una, si no es lo mismo. */
			distintos?: string[];
			error?: ErrorBloque;
		};
	};
	cronometrar: {
		argumentos: [importa: string, prepara: string, llamadas: string[], n: number];
		salida:
			{ tiempos: [number, number]; iguales: boolean; error?: undefined } | { error: ErrorBloque };
	};
	seguir: {
		argumentos: [
			codigo: string,
			nombre: string | null,
			archivos: Archivos,
			antes: string,
			archivo: string | null,
			vigiladas: string[],
			/** Sin lo que haya en la memoria. */
			limpio?: boolean
		];
		salida: Seguimiento;
	};
	svg: { argumentos: [clave: string]; salida: string | null };
	comprobar: { argumentos: [esperada: string]; salida: { valor: string | null; bien: boolean } };
};

/** Lo que se quiere ver paso a paso. */
export interface Pedido {
	codigo: string;
	/** La función a la que llama ese código, si solo se quiere ver ella. */
	nombre: string | null;
	/** Lo que se ejecuta antes sin verlo: la define, o prepara sus datos. */
	antes?: string;
	/** El archivo del que es el código. No ve lo que hay en el cuaderno. */
	archivo?: string | null;
	/** Expresiones que se calculan en cada paso. */
	vigiladas?: string[];
}

const NADA: Definido = { nombres: [], algoritmos: [] };

/** Un Python de los que ejecutan cuadernos. Sin límite de tiempo: se detiene a mano. */
export const nuevoPython = () =>
	new Conexion<Ordenes>(
		() => new Worker(new URL('./trabajadorCuaderno.ts', import.meta.url), { type: 'module' })
	);

export class Sesion {
	python = nuevoPython();
	/** Lo que dio cada bloque, por su número, y cada archivo, por su nombre. */
	resultados = $state<Record<number | string, Resultado>>({});
	/** Lo que dice help() de cada algoritmo. */
	ayuda = $state.raw<Record<string, string>>({});
	definido = $state.raw(NADA);
	/** Se detuvo o se reinició, y con eso se fue todo lo definido. */
	borrado = $state(false);

	#ultimo = 0;
	/** Ya se ejecutó algo en este Python. */
	#usado = false;
	#cola: Promise<unknown> = Promise.resolve();
	/** Cambia al reiniciar: lo que estaba en la cola de antes ya no se ejecuta. */
	#tanda = 0;

	/** Cuántos bloques se están ejecutando o esperan su turno, aunque se borren mientras tanto. */
	#porHacer = $state(0);
	get ocupado() {
		return this.#porHacer > 0;
	}
	/** Lo que se está ejecutando, un bloque o un archivo, y desde cuándo. */
	ahora = $state.raw<{ clave: number | string; desde: number } | null>(null);

	async encender() {
		if (this.python.estado !== 'apagado') return;
		this.definido = await this.python.pedir('definido').catch(() => NADA);
		this.ayuda = await this.python.pedir('ayuda').catch(() => ({}));
	}

	/** Ejecuta un bloque cuando terminen los que ya esperaban. Dice si salió bien. */
	ejecutar({ id, codigo }: Trozo, leyendo = false) {
		// Lo que da se lee con sympy, aunque el código no lo use.
		const usa = leyendo ? `import sympy\n${codigo}` : codigo;
		return this.#encolar(
			id,
			codigo,
			(archivos) => {
				const numero = ++this.#ultimo;
				return [
					numero,
					this.python.pedir('ejecutar', codigo, numero, archivos, tema.oscuro, leyendo)
				];
			},
			usa
		);
	}
	/** Ejecuta un archivo entero, aparte del cuaderno. */
	ejecutarArchivo(nombre: string) {
		return this.#encolar(nombre, almacen.archivos[nombre] ?? '', (archivos) => [
			undefined,
			this.python.pedir('ejecutar_archivo', nombre, archivos, tema.oscuro)
		]);
	}

	#encolar(
		clave: number | string,
		codigo: string,
		pedir: (archivos: Archivos) => [numero: number | undefined, salida: Promise<Salida>],
		/** El código del que se sabe qué librerías hacen falta. */
		usa = codigo
	): Promise<boolean> {
		const tanda = this.#tanda;
		this.resultados[clave] = { estado: 'espera', codigo };
		this.#porHacer++;
		const turno = this.#cola.then(async () => {
			if (tanda !== this.#tanda || !(clave in this.resultados)) return false;
			this.#usado = true;
			this.resultados[clave] = { estado: 'ejecutando', codigo };
			this.ahora = { clave, desde: Date.now() };
			try {
				const archivos = $state.snapshot(almacen.archivos);
				const librerias = $state.snapshot(almacen.librerias);
				await this.python.pedir('preparar', usa, archivos, librerias);
				const [numero, salida] = pedir(archivos);
				const { nombres, algoritmos, ...resto } = await salida;
				this.definido = { nombres, algoritmos };
				this.borrado = false;
				for (const [nombre, contenido] of Object.entries(resto.archivos))
					almacen.guardarArchivo(nombre, contenido);
				this.#anotar(clave, { estado: 'hecho', codigo, numero, ...resto });
				return !resto.error;
			} catch (error) {
				if (tanda !== this.#tanda) return false;
				if (error instanceof Caida) this.reiniciar(); // lo que había definido se ha perdido con él
				this.#anotar(clave, { estado: 'hecho', codigo, fallo: mensajeDe(error) });
				return false;
			}
		});
		this.#cola = turno.finally(() => {
			if (tanda !== this.#tanda) return;
			this.#porHacer--;
			this.ahora = null;
		});
		return turno;
	}
	/** Si el bloque se borró mientras se ejecutaba, su resultado ya no se guarda. */
	#anotar(clave: number | string, resultado: Resultado) {
		if (clave in this.resultados) this.resultados[clave] = resultado;
	}

	/** Vacía la memoria. Lo que ya se había calculado queda a la vista, pero sin número. */
	reiniciar() {
		if (this.#nuevo) return;
		const { impreso } = this.python;
		this.#vaciar();
		for (const resultado of Object.values(this.resultados)) {
			// Lo que llevaba impreso es lo que dice por dónde iba.
			if (resultado.estado === 'ejecutando') resultado.salida = impreso;
			if (resultado.estado !== 'hecho') resultado.estado = 'detenido';
			resultado.viejo = true;
		}
		this.borrado = true;
	}

	/** Ya está como recién encendido. Si no se pudo cargar, se prueba otra vez. */
	get #nuevo() {
		return !this.#usado && this.python.estado !== 'fallo';
	}
	#vaciar() {
		this.#tanda++;
		this.#porHacer = 0;
		this.ahora = null;
		if (this.#nuevo) return;
		this.#usado = false;
		this.#ultimo = 0;
		this.#cola = Promise.resolve();
		this.definido = NADA;
		this.python.reiniciar('');
		this.python.pedir('definido').then(
			(definido) => (this.definido = definido),
			() => {}
		);
	}

	/** Empieza de cero y ejecuta estos bloques en orden, hasta el primero que falle. */
	async ejecutarTodo(bloques: Trozo[]) {
		this.#vaciar();
		for (const { id } of bloques) delete this.resultados[id];
		// Lo que dieron los demás se queda a la vista, pero ya es de antes.
		for (const resultado of Object.values(this.resultados)) resultado.viejo = true;
		this.borrado = false;
		for (const bloque of bloques) if (!bloque.nota && !(await this.ejecutar(bloque))) return;
	}

	olvidar(clave: number | string) {
		delete this.resultados[clave];
	}
	/** Quita lo que dieron unos bloques. La memoria no se toca. */
	limpiar(bloques: Trozo[]) {
		for (const { id } of bloques) if (this.terminado(id)) this.olvidar(id);
	}
	/** Si un bloque tiene debajo algo que ya no va a cambiar. */
	terminado(id: number) {
		const estado = this.resultados[id]?.estado;
		return estado === 'hecho' || estado === 'detenido';
	}

	/** Mientras se calcula algo no se puede preguntar nada: se contestaría tarde. */
	async completar(nombre: string): Promise<Propuesta[]> {
		if (this.ocupado || this.python.estado !== 'listo') return [];
		return this.python.pedir('completar', nombre).catch(() => []);
	}

	/** Trae una librería de PyPI y la apunta. Da lo que falló, o nada. */
	async traer(nombre: string) {
		try {
			const traida = await this.python.pedir('traer', nombre);
			if ('fallo' in traida) return explicarLibreria(nombre, traida.fallo);
			almacen.apuntarLibreria(traida);
			return '';
		} catch (error) {
			return mensajeDe(error);
		}
	}

	/**
	 * Sigue paso a paso un código o, con un nombre, la llamada a esa función, cuando termine lo que
	 * se esté ejecutando.
	 */
	async seguir({ codigo, nombre, antes = '', archivo = null, vigiladas = [] }: Pedido) {
		await this.#cola;
		const archivos = $state.snapshot(almacen.archivos);
		const librerias = $state.snapshot(almacen.librerias);
		await this.python.pedir('preparar', `${antes}\n${codigo}`, archivos, librerias);
		return this.python.pedir('seguir', codigo, nombre, archivos, antes, archivo, vigiladas);
	}

	/** Lo que vale una expresión después de un código, sin dejar nada definido. */
	async mirar(antes: string, expresion: string) {
		this.#usado = true; // así se puede detener, aunque no se haya ejecutado ningún bloque
		await this.python.pedir('preparar', antes, {}, []);
		return (await this.python.pedir('mirar', antes, expresion)).valor;
	}

	comprobar(esperada: string) {
		return this.python.pedir('comprobar', esperada);
	}
}

/** Cada cuaderno tiene su Python, que se enciende al abrirlo y sigue ahí hasta cerrar la página. */
const encendidos: Record<number, Sesion> = {};

/** El Python del cuaderno abierto. */
export const enCurso = () => sesionDe(almacen.cuaderno.id);
export const sesionDe = (id: number) => (encendidos[id] ??= new Sesion());
/** Da a un cuaderno recién creado un Python que ya estaba encendido. */
export const darSesion = (id: number, sesion: Sesion) => void (encendidos[id] = sesion);
/** Lo que dio cada bloque de un cuaderno, esté abierto o no. */
export const resultadosDe = (id: number) => encendidos[id]?.resultados ?? {};

/** Apaga el Python de un cuaderno que ya no está, o el de todos. */
export function apagar(id?: number) {
	for (const clave of id === undefined ? Object.keys(encendidos).map(Number) : [id]) {
		encendidos[clave]?.python.apagar();
		delete encendidos[clave];
	}
}
