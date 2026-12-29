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
}
export interface Guardado {
	formato: number;
	/** Tu versión del código de cada reto. */
	codigos: Record<string, string>;
	fichas: Record<string, Avance>;
	/** La última ficha que se abrió. */
	ultima: string | null;
}

const CLAVE = 'algoritmos';
const FORMATO = 1;

const vacio = (): Guardado => ({ formato: FORMATO, codigos: {}, fichas: {}, ultima: null });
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
	return datos;
}

class Almacen {
	#datos = $state<Guardado>(vacio());
	#abierto = false;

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
		} catch {
			// sin permiso para guardar
		}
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
		return fichas[resuelta && paso === 'al-limite' ? lugar + 1 : lugar];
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
	repasar(ficha: string) {
		this.#anotar(ficha, { repasada: hoy() });
	}
}

export const almacen = new Almacen();
