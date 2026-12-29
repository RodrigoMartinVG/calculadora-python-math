/** El laboratorio: su propio Python, lo que da cada bloque y lo que queda definido. */
import type { Trozo } from '#lib/almacen.svelte.ts';
import { Conexion } from './conexion.svelte.ts';
import { mensajeDe } from './errores.ts';
import type { ErrorPython, Forma } from './python.svelte.ts';

export interface ErrorBloque extends ErrorPython {
	bloque: number;
	/** El algoritmo de la librería en el que saltó, si fue en uno. */
	dentro: string | null;
}
export interface Nombre {
	nombre: string;
	tipo: string;
	texto: string;
	forma: Forma | null;
}
interface Definido {
	nombres: Nombre[];
	/** Los algoritmos que siguen siendo los de la librería. */
	algoritmos: string[];
}
interface Salida extends Definido {
	salida: string;
	valor: string | null;
	forma: Forma | null;
	/** Las que dibujó con matplotlib: imágenes PNG en base 64. */
	graficas: string[];
	error: ErrorBloque | null;
	/** Lo que tardó. */
	segundos: number;
}
export interface Resultado extends Partial<Omit<Salida, keyof Definido>> {
	estado: 'espera' | 'ejecutando' | 'hecho' | 'detenido';
	/** El orden en que se ejecutó. */
	numero?: number;
	/** Es de antes de detener Python: sus valores ya no existen. */
	viejo?: boolean;
	/** Lo que impidió ejecutarlo, si no fue un error del código. */
	fallo?: string;
}

type Ordenes = {
	definido: { argumentos: []; salida: Definido };
	ejecutar: { argumentos: [codigo: string, numero: number]; salida: Salida };
	comprobar: { argumentos: [esperada: string]; salida: { valor: string | null; bien: boolean } };
};

const NADA: Definido = { nombres: [], algoritmos: [] };

class Cuaderno {
	// Sin límite de tiempo: se detiene a mano.
	python = new Conexion<Ordenes>(
		() => new Worker(new URL('./trabajadorCuaderno.ts', import.meta.url), { type: 'module' })
	);
	resultados = $state<Record<number, Resultado>>({});
	definido = $state.raw(NADA);
	/** Se detuvo un cálculo, y con él se fue todo lo definido. */
	borrado = $state(false);

	#ultimo = 0;
	#cola: Promise<unknown> = Promise.resolve();
	/** Cambia al reiniciar: lo que estaba en la cola de antes ya no se ejecuta. */
	#tanda = 0;

	/** Cuántos bloques se están ejecutando o esperan su turno, aunque se borren mientras tanto. */
	#porHacer = $state(0);
	get ocupado() {
		return this.#porHacer > 0;
	}

	async encender() {
		if (this.python.estado !== 'apagado') return;
		this.definido = await this.python.pedir('definido').catch(() => NADA);
	}

	/** Ejecuta un bloque cuando terminen los que ya esperaban. Dice si salió bien. */
	ejecutar({ id, codigo }: Trozo): Promise<boolean> {
		const tanda = this.#tanda;
		this.resultados[id] = { estado: 'espera' };
		this.#porHacer++;
		const turno = this.#cola.then(async () => {
			if (tanda !== this.#tanda || !(id in this.resultados)) return false;
			const numero = ++this.#ultimo;
			this.resultados[id] = { estado: 'ejecutando' };
			try {
				const { nombres, algoritmos, ...resto } = await this.python.pedir(
					'ejecutar',
					codigo,
					numero
				);
				this.definido = { nombres, algoritmos };
				this.borrado = false;
				this.#anotar(id, { estado: 'hecho', numero, ...resto });
				return !resto.error;
			} catch (error) {
				if (tanda === this.#tanda) this.#anotar(id, { estado: 'hecho', fallo: mensajeDe(error) });
				return false;
			}
		});
		this.#cola = turno.finally(() => tanda === this.#tanda && this.#porHacer--);
		return turno;
	}
	/** Si el bloque se borró mientras se ejecutaba, su resultado ya no se guarda. */
	#anotar(id: number, resultado: Resultado) {
		if (id in this.resultados) this.resultados[id] = resultado;
	}

	/** Lo que ya se había calculado queda a la vista, pero sin número. */
	detener() {
		this.#vaciar();
		for (const resultado of Object.values(this.resultados)) {
			if (resultado.estado !== 'hecho') resultado.estado = 'detenido';
			resultado.viejo = true;
		}
		this.borrado = true;
	}

	#vaciar() {
		this.#tanda++;
		this.#porHacer = 0;
		if (this.#ultimo === 0) return; // no se ejecutó nada: ya está como recién encendido
		this.#ultimo = 0;
		this.#cola = Promise.resolve();
		this.definido = NADA;
		this.python.reiniciar('');
		this.python.pedir('definido').then(
			(definido) => (this.definido = definido),
			() => {}
		);
	}

	/** Empieza de cero y ejecuta los bloques en orden, hasta el primero que falle. */
	async ejecutarTodo(bloques: Trozo[]) {
		this.#vaciar();
		this.resultados = {};
		this.borrado = false;
		for (const bloque of bloques) if (!(await this.ejecutar(bloque))) return;
	}

	olvidar(id: number) {
		delete this.resultados[id];
	}

	comprobar(esperada: string) {
		return this.python.pedir('comprobar', esperada);
	}
}

export const cuaderno = new Cuaderno();
