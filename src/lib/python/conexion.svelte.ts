/** La puerta de entrada a un Python que corre en un hilo aparte. */

type Mensaje =
	| { tipo: 'listo'; version: string }
	| { tipo: 'fallo'; mensaje: string }
	| { tipo: 'aviso'; mensaje: string }
	| { tipo: 'impreso'; texto: string }
	| { tipo: 'respuesta'; id: number; salida: unknown }
	| { tipo: 'error' | 'caida'; id: number };

interface Pendiente {
	bien: (salida: never) => void;
	mal: (error: Error) => void;
}

/** Python se ha roto con este cálculo. Ya hay otro encendido, pero vacío. */
export class Caida extends Error {
	override message =
		'Python se quedó sin sitio y se paró. Pasa con demasiadas cosas una dentro de otra: llamadas, listas u objetos que apuntan a otros. Ya está encendido otra vez.';
}

type Pedidos = Record<string, { argumentos: unknown[]; salida: unknown }>;

export class Conexion<Ordenes extends Pedidos> {
	estado = $state<'apagado' | 'cargando' | 'listo' | 'fallo'>('apagado');
	version = $state('');
	/** Lo que está haciendo antes de contestar, como descargar una librería. */
	aviso = $state('');
	/** Lo que lleva impreso lo que se está ejecutando, o lo último que se detuvo. */
	impreso = $state('');

	#trabajador: Worker | null = null;
	#preparado: Promise<void> = Promise.resolve();
	#pendientes = new Map<number, Pendiente>();
	#ultimo = 0;
	#turno: Promise<unknown> = Promise.resolve();
	#crear: () => Worker;
	#espera: number;

	/** `espera` son los milisegundos antes de detener un cálculo que no termina. */
	constructor(crear: () => Worker, espera = Infinity) {
		this.#crear = crear;
		this.#espera = espera;
	}

	encender() {
		if (this.#trabajador) return;
		this.estado = 'cargando';
		const trabajador = this.#crear();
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
				if (data.tipo === 'aviso') {
					this.aviso = data.mensaje;
					return;
				}
				if (data.tipo === 'impreso') {
					this.impreso += data.texto;
					return;
				}
				this.aviso = '';
				const pendiente = this.#pendientes.get(data.id);
				this.#pendientes.delete(data.id);
				if (data.tipo === 'respuesta') pendiente?.bien(data.salida as never);
				else if (data.tipo === 'caida') {
					pendiente?.mal(new Caida());
					this.reiniciar(new Caida().message);
				} else pendiente?.mal(new Error('Algo falló al ejecutar Python. Recarga la página.'));
			};
		});
		this.#preparado.catch(() => {}); // cada pedido recibe este error por su cuenta
	}

	/**
	 * Con límite de tiempo se va de uno en uno. Así el reloj de cada cálculo empieza cuando le toca,
	 * y detener uno que no termina no se lleva por delante a los que esperaban.
	 */
	pedir<O extends keyof Ordenes>(
		orden: O,
		...argumentos: Ordenes[O]['argumentos']
	): Promise<Ordenes[O]['salida']> {
		this.encender();
		if (this.#espera === Infinity) return this.#mandar(orden, argumentos);
		const suyo = this.#turno.then(() => this.#mandar(orden, argumentos));
		this.#turno = suyo.catch(() => {});
		return suyo;
	}

	async #mandar<O extends keyof Ordenes>(
		orden: O,
		argumentos: Ordenes[O]['argumentos']
	): Promise<Ordenes[O]['salida']> {
		this.encender();
		await this.#preparado;
		const id = ++this.#ultimo;
		let reloj: ReturnType<typeof setTimeout> | undefined;
		try {
			return await new Promise<Ordenes[O]['salida']>((bien, mal) => {
				this.#pendientes.set(id, { bien, mal });
				if (this.#espera < Infinity) {
					const motivo =
						'Tardaba demasiado y lo detuve. Puede ser un cálculo enorme o un bucle que nunca termina.';
					reloj = setTimeout(() => this.reiniciar(motivo), this.#espera);
				}
				if (String(orden).startsWith('ejecutar')) this.impreso = '';
				this.#trabajador?.postMessage({ id, orden, argumentos });
			});
		} finally {
			clearTimeout(reloj);
		}
	}

	/** Apaga Python, que es la única forma de parar un cálculo, y lo vuelve a encender vacío. */
	reiniciar(motivo: string) {
		const pendientes = this.#soltar();
		this.encender();
		for (const { mal } of pendientes) mal(new Error(motivo));
	}
	/** Lo apaga del todo, cuando ya no se va a usar. */
	apagar() {
		for (const { mal } of this.#soltar()) mal(new Error(''));
		this.estado = 'apagado';
	}
	#soltar() {
		this.#trabajador?.terminate();
		this.#trabajador = null;
		this.aviso = '';
		const pendientes = [...this.#pendientes.values()];
		this.#pendientes.clear();
		return pendientes;
	}
}
