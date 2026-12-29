/**
 * La puerta de entrada a Python desde las páginas.
 * Hay un solo motor y sigue encendido al pasar de una página a otra.
 */

/** Milisegundos antes de detener un cálculo que no termina. */
const ESPERA = 10_000;

export interface ErrorPython {
	tipo: string;
	mensaje: string;
	linea: number | null;
}
export interface Resumen {
	/** null si hubo un error o se detuvo. */
	resultado: string | null;
	error: ErrorPython | null;
	detenido: boolean;
	limite: number;
}
export interface Paso {
	linea: number;
	variables: Record<string, string>;
	devuelve?: string;
}
export interface Vuelta {
	/** null en la fila final, al salir del bucle. */
	numero: number | null;
	/** Paso en el que empieza y paso en el que acaba. */
	paso: number;
	cierre: number | null;
	valores: Record<string, string>;
	nuevas: Record<string, string>;
	extra?: string;
}
export interface Recorrido extends Resumen {
	expresion: string;
	pasos: Paso[];
	vueltas: Vuelta[];
	columnas: string[];
	nuevas: string[];
	total_pasos: number;
	total_vueltas: number;
}
export interface Caso extends Resumen {
	expresion: string;
	esperado: string;
	bien: boolean;
}

interface Ordenes {
	medir: { argumentos: [fuente: string, orden: string]; salida: string };
	una: { argumentos: [fuente: string, expresion: string]; salida: Resumen };
	casos: { argumentos: [fuente: string, casos: string]; salida: Caso[] };
	pasos: {
		argumentos: [
			fuente: string,
			funcion: string,
			entradas: string[],
			invariante: string | null,
			observar: string | null
		];
		salida: Recorrido | { entrada_mala: string };
	};
}

type Mensaje =
	| { tipo: 'listo'; version: string }
	| { tipo: 'fallo'; mensaje: string }
	| { tipo: 'respuesta'; id: number; salida: unknown }
	| { tipo: 'error'; id: number; mensaje: string };

interface Pendiente {
	bien: (salida: never) => void;
	mal: (error: Error) => void;
}

class Python {
	estado = $state<'apagado' | 'cargando' | 'listo' | 'fallo'>('apagado');
	version = $state('');

	#trabajador: Worker | null = null;
	#preparado: Promise<void> = Promise.resolve();
	#pendientes = new Map<number, Pendiente>();
	#ultimo = 0;

	encender() {
		if (this.#trabajador) return;
		this.estado = 'cargando';
		const trabajador = new Worker(new URL('./trabajador.ts', import.meta.url), { type: 'module' });
		this.#trabajador = trabajador;
		this.#preparado = new Promise((bien, mal) => {
			const fallar = () => {
				this.estado = 'fallo';
				mal(new Error('Python no se pudo cargar. Revisa la conexión y recarga la página.'));
			};
			trabajador.onerror = fallar;
			trabajador.onmessage = ({ data }: MessageEvent<Mensaje>) => {
				if (data.tipo === 'fallo') return fallar();
				if (data.tipo === 'listo') {
					this.version = data.version;
					this.estado = 'listo';
					return bien();
				}
				const pendiente = this.#pendientes.get(data.id);
				this.#pendientes.delete(data.id);
				if (data.tipo === 'respuesta') pendiente?.bien(data.salida as never);
				else pendiente?.mal(new Error('Algo falló al ejecutar Python. Recarga la página.'));
			};
		});
		this.#preparado.catch(() => {}); // cada pedido recibe este error por su cuenta
	}

	async pedir<O extends keyof Ordenes>(
		orden: O,
		...argumentos: Ordenes[O]['argumentos']
	): Promise<Ordenes[O]['salida']> {
		this.encender();
		await this.#preparado;
		const id = ++this.#ultimo;
		let reloj: ReturnType<typeof setTimeout> | undefined;
		try {
			return await new Promise<Ordenes[O]['salida']>((bien, mal) => {
				this.#pendientes.set(id, { bien, mal });
				reloj = setTimeout(() => this.#reiniciar(), ESPERA);
				this.#trabajador?.postMessage({ id, orden, argumentos });
			});
		} finally {
			clearTimeout(reloj);
		}
	}

	#reiniciar() {
		this.#trabajador?.terminate();
		this.#trabajador = null;
		const pendientes = [...this.#pendientes.values()];
		this.#pendientes.clear();
		this.encender();
		for (const { mal } of pendientes) {
			mal(
				new Error(
					'Tardaba demasiado y lo detuve. Puede ser un cálculo enorme o un bucle que nunca termina.'
				)
			);
		}
	}
}

export const python = new Python();
