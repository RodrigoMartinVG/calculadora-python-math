/** Qué se está viendo en el laboratorio. Lo que se escribe está en el almacén. */
import { almacen } from './almacen.svelte.ts';

export type Panel = 'problema' | 'memoria' | 'ayuda' | 'librerias';

const CLAVE = 'algoritmos-mesa';

class Mesa {
	/** El archivo abierto en el centro, o null si es el cuaderno. */
	archivo = $state<string | null>(null);
	/** Lo que se ve a los lados, si no están plegados. */
	cosas = $state(true);
	panel = $state<Panel | null>('memoria');
	/** En un teléfono solo cabe una zona. */
	zona = $state<'cosas' | 'centro' | 'panel'>('centro');
	/** Lo que se busca en la ayuda, y la librería que se quiere traer. */
	busca = $state('');
	traer = $state('');
	/** Lo último que se borró, y cómo devolverlo. */
	borrado = $state.raw<{ texto: string; devolver: () => void } | null>(null);
	/** El bloque al que tiene que ir el cursor. */
	enfocar = $state<number | null>(null);
	/** El último bloque en el que estuvo el cursor. */
	aqui = $state<number | null>(null);
	/** Lo que se está creando con un formulario, y en qué lugar del cuaderno irá. */
	creando = $state<{ que: 'matriz'; lugar: number } | null>(null);
	/** Escribe en el editor en el que está el cursor. */
	escribir = $state.raw<((texto: string) => void) | null>(null);

	/** Deja los lados como estaban la última vez. */
	recordar() {
		try {
			const { cosas, panel } = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
			if (typeof cosas === 'boolean') this.cosas = cosas;
			if (panel === null || ['problema', 'memoria', 'ayuda', 'librerias'].includes(panel))
				this.panel = panel;
		} catch {
			// sin permiso para guardar: los dos lados abiertos
		}
	}
	#apuntar() {
		try {
			localStorage.setItem(CLAVE, JSON.stringify({ cosas: this.cosas, panel: this.panel }));
		} catch {
			// sin permiso para guardar
		}
	}

	plegarCosas() {
		this.cosas = !this.cosas;
		this.#apuntar();
	}
	/** Enseña un panel, o ninguno. */
	ver(panel: Panel | null) {
		this.panel = panel;
		this.zona = panel ? 'panel' : 'centro';
		this.#apuntar();
	}
	buscar(texto: string) {
		this.busca = texto;
		this.ver('ayuda');
	}
	pedirLibreria(nombre: string) {
		this.traer = nombre;
		this.ver('librerias');
	}

	abrirArchivo(nombre: string) {
		this.archivo = nombre;
		this.zona = 'centro';
	}
	/** Vuelve al cuaderno abierto, o abre otro. */
	abrirCuaderno(id = almacen.cuaderno.id) {
		this.archivo = null;
		this.zona = 'centro';
		this.creando = null;
		if (id === almacen.cuaderno.id) return;
		this.aqui = null;
		almacen.abrirCuaderno(id);
	}
}

export const mesa = new Mesa();

/** Debajo del bloque en el que se estaba escribiendo o, si no hay ninguno, al final. */
export function trasElCursor() {
	const lugar = almacen.bloques.findIndex(({ id }) => id === mesa.aqui);
	return lugar < 0 ? almacen.bloques.length : lugar + 1;
}
/** Pone un bloque en el cuaderno abierto y deja el cursor en él. */
export function insertar(codigo = '', lugar?: number, nota = false) {
	mesa.abrirCuaderno();
	mesa.borrado = null;
	mesa.enfocar = almacen.insertar(codigo, lugar, nota);
}
/** Lleva código al cuaderno y lo enseña. Los archivos que necesite se crean si no están. */
export function usar(codigo: string, archivos: Record<string, string> = {}) {
	for (const [nombre, contenido] of Object.entries(archivos))
		if (!(nombre in almacen.archivos)) almacen.guardarArchivo(nombre, contenido);
	mesa.abrirCuaderno();
	mesa.borrado = null;
	mesa.enfocar = almacen.llevar(codigo);
}
export function crear(que: 'matriz', lugar = trasElCursor()) {
	mesa.abrirCuaderno();
	mesa.creando = { que, lugar };
}
