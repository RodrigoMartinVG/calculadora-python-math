/**
 * Lo que se guarda en este navegador: tu código y tu avance.
 * Si no hay permiso para guardar, la web funciona igual hasta que se cierra.
 */
import type { FichaBreve, PASOS } from './fichas.ts';

type Paso = (typeof PASOS)[number]['id'];

interface Avance {
	/** El último paso que se abrió. */
	paso?: Paso;
	/** Los días en que se resolvió el reto y en que se repasó por última vez. */
	resuelta?: string;
	repasada?: string;
	/** Los problemas resueltos, por el nombre de su función. */
	problemas?: string[];
}
/** Un bloque de código del laboratorio. */
export interface Trozo {
	id: number;
	codigo: string;
}
/** Los archivos de quien escribe: su nombre y lo que tienen dentro. */
export type Archivos = Record<string, string>;
/** Una librería que se trajo de PyPI, y con qué nombres se importa. */
export interface Libreria {
	nombre: string;
	version: string;
	modulos: string[];
}
export interface Guardado {
	formato: number;
	/** Tu versión del código de cada reto. */
	codigos: Record<string, string>;
	fichas: Record<string, Avance>;
	/** La última ficha que se abrió. */
	ultima: string | null;
	/** Los bloques del laboratorio, en orden. */
	cuaderno: Trozo[];
	archivos: Archivos;
	librerias: Libreria[];
	/** La etapa cuyo problema de cierre está a la vista en el laboratorio. */
	problema: number | null;
}

const CLAVE = 'algoritmos';
const FORMATO = 1;

const vacio = (): Guardado => ({
	formato: FORMATO,
	codigos: {},
	fichas: {},
	ultima: null,
	cuaderno: [
		{ id: 1, codigo: 'mcd(48, 18)' },
		{ id: 2, codigo: 'A = [[2, 1], [1, 3]]\nproducto(A, A)' }
	],
	archivos: {},
	librerias: [],
	problema: null
});
const hoy = () => new Date().toLocaleDateString('sv');

/** Al principio cada código iba suelto, con la clave `codigo:euclides`. */
function reunirSueltos(): Guardado {
	const datos = vacio();
	for (const clave of Object.keys(localStorage)) {
		if (!clave.startsWith('codigo:')) continue;
		datos.codigos[clave.slice('codigo:'.length)] = localStorage.getItem(clave) ?? '';
		localStorage.removeItem(clave);
	}
	return datos;
}

/** Para cambiar lo que se guarda: subir FORMATO y añadir aquí cómo pasar del anterior. */
const CONVERTIR: Record<number, (datos: Guardado) => Guardado> = {};

function ponerAlDia(datos: Guardado): Guardado {
	while (datos.formato < FORMATO) datos = CONVERTIR[datos.formato]!(datos);
	return { ...vacio(), ...datos };
}

/** Lee un archivo de copia. Da null si no lo es, o si es de una versión más nueva de la web. */
export function leerCopia(texto: string): Guardado | null {
	try {
		const datos = JSON.parse(texto);
		const esObjeto = (valor: unknown) => typeof valor === 'object' && valor !== null;
		const bien =
			Number.isInteger(datos.formato) &&
			datos.formato >= 1 &&
			datos.formato <= FORMATO &&
			esObjeto(datos.fichas) &&
			Object.values(datos.fichas).every(esObjeto) &&
			esObjeto(datos.codigos) &&
			Object.values(datos.codigos).every((codigo) => typeof codigo === 'string') &&
			Array.isArray(datos.cuaderno) &&
			datos.cuaderno.every(
				(bloque: Trozo) => Number.isInteger(bloque?.id) && typeof bloque.codigo === 'string'
			) &&
			new Set(datos.cuaderno.map(({ id }: Trozo) => id)).size === datos.cuaderno.length &&
			// Las copias de antes no tienen ni archivos ni librerías.
			Object.values(datos.archivos ?? {}).every((contenido) => typeof contenido === 'string') &&
			(datos.librerias ?? []).every(
				(l: Libreria) => typeof l?.nombre === 'string' && Array.isArray(l.modulos)
			);
		return bien ? ponerAlDia(datos) : null;
	} catch {
		return null;
	}
}

class Almacen {
	#datos = $state<Guardado>(vacio());
	#abierto = $state(false);
	/** No queda sitio en el navegador, y lo último que se escribió no está guardado. */
	lleno = $state(false);

	/** Antes de abrirlo no se sabe qué hay: lo que depende de ello espera. */
	get abierto() {
		return this.#abierto;
	}

	/**
	 * Lee lo guardado. Se llama ya en el navegador, para que la primera imagen sea igual que la del
	 * servidor, y siempre antes de guardar algo, para no borrar lo que hubiera.
	 */
	abrir() {
		if (this.#abierto) return;
		this.#abierto = true;
		this.#leer();
		// Si hay otra pestaña abierta, lo que se guarda en ella también llega aquí.
		window.addEventListener('storage', ({ key }) => key === CLAVE && this.#leer());
	}

	#leer() {
		try {
			const escrito = localStorage.getItem(CLAVE);
			this.#datos = escrito ? ponerAlDia(JSON.parse(escrito)) : reunirSueltos();
			if (!escrito) this.#guardar();
		} catch {
			// sin permiso, o algo que no se entiende: se empieza en blanco
		}
	}

	#guardar() {
		// Lo que guardó una versión más nueva de la web no se toca.
		if (this.#datos.formato > FORMATO) return;
		try {
			localStorage.setItem(CLAVE, JSON.stringify(this.#datos));
			this.lleno = false;
		} catch (error) {
			// Sin permiso para guardar no se dice nada: la web funciona igual hasta que se cierra.
			this.lleno = error instanceof DOMException && error.name === 'QuotaExceededError';
		}
	}

	copia() {
		this.abrir();
		return JSON.stringify(this.#datos, null, '\t');
	}
	reemplazar(datos: Guardado) {
		this.abrir();
		this.#datos = datos;
		this.#guardar();
	}

	codigo(ficha: string): string | null {
		return this.#datos.codigos[ficha] ?? null;
	}

	/** Guarda tu versión del código, o la olvida si es null. */
	guardarCodigo(ficha: string, codigo: string | null) {
		this.abrir();
		if (codigo === null) delete this.#datos.codigos[ficha];
		else this.#datos.codigos[ficha] = codigo;
		this.#guardar();
	}

	/** Por dónde se iba: la última ficha que se abrió o, si ya se terminó, la que viene después. */
	siguiente(fichas: FichaBreve[]) {
		const lugar = fichas.findIndex(({ id }) => id === this.ultima);
		if (lugar < 0) return fichas[0];
		const { paso, resuelta } = this.avance(fichas[lugar]!.id);
		return fichas[resuelta && (paso === 'al-limite' || paso === 'resolver') ? lugar + 1 : lugar];
	}

	get ultima() {
		return this.#datos.ultima;
	}

	avance(ficha: string): Avance {
		return this.#datos.fichas[ficha] ?? {};
	}

	#anotar(ficha: string, avance: Avance) {
		this.#datos.fichas[ficha] = { ...this.avance(ficha), ...avance };
		this.#guardar();
	}
	visitar(ficha: string, paso: Paso) {
		this.abrir();
		this.#datos.ultima = ficha;
		this.#anotar(ficha, { paso });
	}
	resolver(ficha: string) {
		this.#anotar(ficha, { resuelta: hoy() });
	}
	resolverProblema(ficha: string, funcion: string) {
		const { problemas = [] } = this.avance(ficha);
		if (!problemas.includes(funcion)) this.#anotar(ficha, { problemas: [...problemas, funcion] });
	}
	repasar(ficha: string) {
		this.#anotar(ficha, { repasada: hoy() });
	}

	get cuaderno(): Trozo[] {
		return this.#datos.cuaderno;
	}
	get problema() {
		return this.#datos.problema;
	}

	/** Pone un bloque nuevo en un lugar, o al final, y da su número. */
	insertar(codigo = '', lugar = this.#datos.cuaderno.length) {
		this.abrir();
		const { cuaderno } = this.#datos;
		const id = Math.max(0, ...cuaderno.map((bloque) => bloque.id)) + 1;
		cuaderno.splice(lugar, 0, { id, codigo });
		this.#guardar();
		return id;
	}

	/** Lleva código al laboratorio y da el número de su bloque. Si ya estaba, no lo repite. */
	llevar(codigo: string) {
		this.abrir();
		const { cuaderno } = this.#datos;
		const igual = cuaderno.find((bloque) => bloque.codigo.trim() === codigo.trim());
		if (igual) return igual.id;
		const ultimo = cuaderno.at(-1);
		if (!ultimo || ultimo.codigo.trim()) return this.insertar(codigo);
		this.escribir(ultimo.id, codigo);
		return ultimo.id;
	}
	escribir(id: number, codigo: string) {
		const bloque = this.#datos.cuaderno.find((bloque) => bloque.id === id);
		if (bloque) bloque.codigo = codigo;
		this.#guardar();
	}
	quitar(id: number) {
		this.#datos.cuaderno = this.#datos.cuaderno.filter((bloque) => bloque.id !== id);
		this.#guardar();
	}

	get archivos(): Archivos {
		return this.#datos.archivos;
	}
	get librerias(): Libreria[] {
		return this.#datos.librerias;
	}

	/** Crea o cambia un archivo, o lo borra si es null. */
	guardarArchivo(nombre: string, contenido: string | null) {
		this.abrir();
		if (contenido === null) delete this.#datos.archivos[nombre];
		else this.#datos.archivos[nombre] = contenido;
		this.#guardar();
	}
	renombrarArchivo(antes: string, ahora: string) {
		this.#datos.archivos = Object.fromEntries(
			Object.entries(this.#datos.archivos).map(([n, contenido]) => [
				n === antes ? ahora : n,
				contenido
			])
		);
		this.#guardar();
	}
	apuntarLibreria(libreria: Libreria) {
		this.quitarLibreria(libreria.nombre);
		this.#datos.librerias.push(libreria);
		this.#guardar();
	}
	quitarLibreria(nombre: string) {
		this.#datos.librerias = this.#datos.librerias.filter((l) => l.nombre !== nombre);
		this.#guardar();
	}

	abrirProblema(etapa: number | null) {
		this.abrir();
		this.#datos.problema = etapa;
		this.#guardar();
	}
}

export const almacen = new Almacen();
