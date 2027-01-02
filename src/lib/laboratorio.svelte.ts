/** Qué se está viendo en el laboratorio. Lo que se escribe está en el almacén. */
import { almacen, type Archivos, type Trozo } from './almacen.svelte.ts';
import { acciones, claseDeNombre } from './crear/hacer.ts';
import {
	esPolinomio,
	hallar,
	queDefine,
	ultimaLlamada,
	usados,
	type Hallado
} from './crear/leer.ts';
import type { Operacion } from './crear/operaciones.ts';
import { conImportes, unir, type Obra } from './crear/python.ts';
import { enCurso } from './python/cuaderno.svelte.ts';

export type Panel = 'problema' | 'memoria' | 'consulta';

export type Que = Hallado['que'] | 'grafica' | 'comparacion';
interface Creando {
	que: Que;
	/** En qué lugar del cuaderno irá. */
	lugar: number;
	/** Lo que se vuelve a abrir, y en qué bloque está escrito. */
	editar?: { bloque: number; hallado: Hallado };
	/** Con qué se empieza: el nombre de lo que se va a dibujar. */
	de?: string;
}
/**
 * Lo que se ve paso a paso: un bloque o un archivo, en su sitio, una función de la memoria o, en
 * una ficha, un caso que falla.
 */
export type Siguiendo =
	| { que: 'bloque'; bloque: number }
	| { que: 'archivo'; archivo: string }
	/** Un caso de un reto: la función que se escribió y la llamada con sus datos. */
	| { que: 'caso'; nombre: string; llamada: string }
	/** Un programa suelto, con los archivos que trae. El nombre es para recordar lo que se vigila. */
	| { que: 'programa'; nombre: string; archivos: Archivos }
	| {
			que: 'memoria';
			nombre: string;
			/** La llamada, si ya se sabe con qué datos. */
			codigo: string;
			/** Lo que prepara sus datos, tal como está escrito encima de la llamada. */
			antes: string;
			/** En qué lugar del cuaderno se ve. */
			lugar: number;
	  };
/** Una expresión que se calcula en cada paso, y si hay que pararse por ella. */
export interface Vigilada {
	texto: string;
	marca: boolean;
}

/** Lo que acaba de pasar. */
interface Aviso {
	texto: string;
	devolver?: () => void;
	/** Los bloques que se han borrado seguidos en un cuaderno: se devuelven todos juntos. */
	borrados?: { cuaderno: number; cuantos: number };
}

const CLAVE = 'algoritmos-mesa';

class Mesa {
	/** El archivo abierto en el centro, o null si es el cuaderno. */
	archivo = $state<string | null>(null);
	/** Lo que se ve a los lados, si no están plegados. */
	cosas = $state(true);
	panel = $state<Panel | null>('memoria');
	/** En un teléfono solo cabe una zona. */
	zona = $state<'cosas' | 'centro' | 'panel'>('centro');
	/** La página de Consulta que se ve, con lo que hay que abrir en ella. Vacía es la portada. */
	ruta = $state('');
	/** Si se queda en esa página aunque el cursor pase por otra cosa. */
	fijado = $state(false);
	#antes: string[] = [];
	/** Lo que se busca en Consulta, y la librería que se quiere traer. */
	busca = $state('');
	traer = $state('');
	/** El nombre en el que está el cursor: `mcd` o `math.gcd`. */
	palabra = $state('');
	/** Lo que acaba de pasar: algo que se borró, y cómo devolverlo, o algo que falló. */
	aviso = $state.raw<Aviso | null>(null);
	/** Está abierta la ventana para buscar. */
	buscando = $state(false);
	/** El bloque al que tiene que ir el cursor. */
	enfocar = $state<number | null>(null);
	/** El último bloque en el que se escribió o se tocó algo. */
	aqui = $state<number | null>(null);
	/** Lo que se está creando con un formulario. */
	creando = $state.raw<Creando | null>(null);
	/** Lo que se está viendo paso a paso. */
	siguiendo = $state.raw<Siguiendo | null>(null);
	/** Las líneas en las que hay que pararse, según el código en el que están. */
	marcas = $state<Record<string, number[]>>({});
	/** Lo que se vigila en cada bloque, archivo o función. */
	vigiladas = $state<Record<string, Vigilada[]>>({});
	/** El nombre que está abierto en la memoria. */
	mirado = $state<string | null>(null);
	/** Lo que se buscó, con el comienzo de su botón: la memoria lo pone delante y lo señala. */
	pedida = $state<string | null>(null);
	/** Escribe en el editor en el que está el cursor. */
	escribir = $state.raw<((texto: string) => void) | null>(null);

	/** Deja los lados como estaban la última vez. */
	recordar() {
		try {
			const { cosas, panel, ruta } = JSON.parse(localStorage.getItem(CLAVE) ?? '{}');
			if (typeof cosas === 'boolean') this.cosas = cosas;
			if (panel === null || ['problema', 'memoria', 'consulta'].includes(panel)) this.panel = panel;
			if (typeof ruta === 'string' && !this.ruta) ((this.ruta = ruta), (this.fijado = !!ruta));
		} catch {
			// sin permiso para guardar: los dos lados abiertos
		}
	}
	#apuntar() {
		try {
			const { cosas, panel, ruta } = this;
			localStorage.setItem(CLAVE, JSON.stringify({ cosas, panel, ruta }));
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
	/** Enseña una página de Consulta. La que se elige se queda; la del cursor, hasta que se mueva. */
	consultar(ruta: string, fijar = true) {
		if (ruta !== this.ruta) this.#antes.push(this.ruta);
		this.ruta = ruta;
		this.fijado = fijar && ruta !== '';
		if (fijar) this.ver('consulta');
		else this.#apuntar();
	}
	volver() {
		this.ruta = this.#antes.pop() ?? '';
		this.fijado = this.ruta !== '';
		this.#apuntar();
	}
	pedirLibreria(nombre: string) {
		this.traer = nombre;
		this.consultar('traer');
	}

	abrirArchivo(nombre: string) {
		if (nombre !== this.archivo) this.siguiendo = null;
		this.archivo = nombre;
		this.zona = 'centro';
	}
	/** Vuelve al cuaderno abierto, o abre otro. */
	abrirCuaderno(id = almacen.cuaderno.id) {
		this.archivo = null;
		this.zona = 'centro';
		this.creando = null;
		this.siguiendo = null;
		this.pedida = null;
		if (id === almacen.cuaderno.id) return;
		this.aqui = null;
		almacen.abrirCuaderno(id);
	}
}

export const mesa = new Mesa();

/** El lugar de debajo del bloque en el que se está o, si no hay ninguno, el del final. */
export function trasElCursor() {
	const lugar = almacen.bloques.findIndex(({ id }) => id === mesa.aqui);
	return lugar < 0 ? almacen.bloques.length : lugar + 1;
}
/** El último bloque en el que se define un nombre, sea lo que sea. */
const ultimoCon = (nombre: string) =>
	almacen.bloques.findLastIndex(({ codigo, nota }) => !nota && queDefine(codigo).has(nombre));
/** Donde se está, pero siempre debajo de lo que usa: así el cuaderno se ejecuta de arriba abajo. */
export function trasLoQueUsa(codigo: string) {
	const suyos = [...usados(codigo)];
	const deMemoria = enCurso().definido.nombres.filter(({ nombre }) => suyos.includes(nombre));
	return Math.max(trasElCursor(), ...deMemoria.map(({ nombre }) => ultimoCon(nombre) + 1));
}
/** Pone un bloque en el cuaderno abierto y deja el cursor en él. */
export function insertar(codigo = '', lugar?: number, nota = false) {
	mesa.abrirCuaderno();
	mesa.aviso = null;
	mesa.enfocar = almacen.insertar(codigo, lugar, nota);
}
/** Borra un bloque del cuaderno abierto. Se puede deshacer, también desde otro cuaderno. */
export function borrarBloque({ id, codigo, nota }: Trozo) {
	const cuaderno = almacen.cuaderno.id;
	const lugar = almacen.bloques.findIndex((bloque) => bloque.id === id);
	// Si el aviso de antes es de otro borrado en el mismo cuaderno, este se suma.
	const antes = mesa.aviso?.borrados?.cuaderno === cuaderno ? mesa.aviso : null;
	const cuantos = (antes?.borrados?.cuantos ?? 0) + 1;
	almacen.quitar(id);
	enCurso().olvidar(id);
	mesa.aviso = {
		texto:
			cuantos > 1 ? `${cuantos} bloques borrados.` : nota ? 'Nota borrada.' : 'Bloque borrado.',
		borrados: { cuaderno, cuantos },
		devolver() {
			if (almacen.cuadernos.some((uno) => uno.id === cuaderno)) mesa.abrirCuaderno(cuaderno);
			insertar(codigo, lugar, nota);
			antes?.devolver?.();
		}
	};
}
/** Lleva código al cuaderno y lo enseña. Los archivos que necesite se crean si no están. */
export function usar(codigo: string, archivos: Record<string, string> = {}) {
	mesa.abrirCuaderno();
	traerArchivos(archivos);
	mesa.enfocar = almacen.llevar(codigo);
}
/** Los archivos que necesita un ejemplo. Si ya hay uno con su nombre, se usa ese, y se dice. */
export function traerArchivos(archivos: Record<string, string>) {
	const distintos = almacen.completarArchivos(archivos);
	mesa.aviso = distintos.length
		? {
				texto: `Ya tienes ${distintos.join(' y ')}, y no es como el del ejemplo. Se usa lo tuyo: quizá haya que cambiar algo del código.`
			}
		: null;
}
export function crear(que: Que, lugar = trasElCursor(), de?: string) {
	mesa.abrirCuaderno();
	mesa.creando = { que, lugar, de };
}
/**
 * Lleva a donde se hace algo que se buscó: a la memoria, si ya hay con qué, o a su formulario.
 */
export function llevarA({ que, con = que as never, accion }: Operacion) {
	mesa.abrirCuaderno();
	const { nombres } = enCurso().definido;
	const sirve = (uno: (typeof nombres)[number]) => {
		const contexto = { memoria: nombres, ...loEscrito(uno.nombre) };
		return (
			claseDeNombre(uno, contexto) === con &&
			acciones(uno, contexto).some(({ texto }) => texto.startsWith(accion!))
		);
	};
	const suyo = accion && nombres.findLast((uno) => !uno.traido && sirve(uno));
	if (suyo) {
		mesa.mirado = suyo.nombre;
		mesa.ver('memoria');
	} else crear(que);
	mesa.pedida = accion ?? null;
}
/** Vuelve a abrir en su formulario algo que ya está escrito en un bloque. */
export function editar(bloque: number, hallado: Hallado) {
	mesa.abrirCuaderno();
	const lugar = almacen.bloques.findIndex(({ id }) => id === bloque) + 1;
	mesa.creando = { que: hallado.que, lugar, editar: { bloque, hallado } };
}
/** Una función de la memoria, paso a paso, con la última llamada que se escribió en el cuaderno. */
export function seguirFuncion(nombre: string) {
	mesa.abrirCuaderno();
	for (const [i, { codigo, nota }] of [...almacen.bloques.entries()].toReversed()) {
		const llamada = nota ? null : ultimaLlamada(codigo, [nombre]);
		if (!llamada) continue;
		const { antes } = llamada;
		mesa.siguiendo = { que: 'memoria', nombre, codigo: llamada.codigo, antes, lugar: i + 1 };
		return;
	}
	mesa.siguiendo = { que: 'memoria', nombre, codigo: '', antes: '', lugar: trasElCursor() };
}
/** Añade un bloque ya ejecutado y deja el cursor en el siguiente. */
export function poner(codigo: string, lugar = trasElCursor()) {
	mesa.abrirCuaderno();
	mesa.aviso = null;
	const anterior = almacen.bloques[lugar - 1];
	// Si justo encima hay un bloque sin nada escrito, se usa ese.
	if (anterior && !anterior.nota && !anterior.codigo.trim()) {
		lugar--;
		almacen.escribir(anterior.id, codigo);
	} else almacen.insertar(codigo, lugar);
	enCurso().ejecutar({ id: almacen.bloques[lugar]!.id, codigo });
	const siguiente = almacen.bloques[lugar + 1];
	if (siguiente && !siguiente.nota) mesa.enfocar = siguiente.id;
	else insertar('', lugar + 1);
}
/** Escribe lo que salió de un formulario: en un bloque nuevo o en el sitio del que salió. */
export function terminar(obra: Obra) {
	if (!mesa.creando) return;
	const { editar, lugar } = mesa.creando;
	const { pedida } = mesa;
	mesa.creando = null;
	if (obra.nombre) mesa.mirado = obra.nombre;
	const bloque = almacen.bloques.find(({ id }) => id === editar?.bloque);
	// Mientras el formulario estaba abierto, el bloque pudo cambiar: se busca otra vez.
	const suyo =
		bloque &&
		hallar(bloque.codigo).find(
			({ nombre, que }) => nombre === editar?.hallado.nombre && que === editar.hallado.que
		);
	if (!bloque || !suyo) {
		poner(unir(obra), Math.min(lugar, almacen.bloques.length));
		// Se creó para hacer algo con ello: se queda a la vista, con su botón señalado.
		if (pedida) {
			mesa.pedida = pedida;
			mesa.ver('memoria');
		}
		return;
	}
	const codigo = conImportes(
		bloque.codigo.slice(0, suyo.principio) + obra.codigo + bloque.codigo.slice(suyo.fin),
		obra.importa
	);
	almacen.escribir(bloque.id, codigo);
	enCurso().ejecutar({ id: bloque.id, codigo });
	mesa.enfocar = bloque.id;
}
/** El bloque en el que se define un nombre, si se puede abrir en un formulario. */
export function dondeSeDefine(nombre: string) {
	for (const { id, codigo, nota } of almacen.bloques.toReversed()) {
		const hallado = nota ? undefined : hallar(codigo).findLast((h) => h.nombre === nombre);
		if (hallado) return { bloque: id, hallado };
	}
	return null;
}
/** Lo que dice de un nombre el código en el que se define. */
export function loEscrito(nombre: string) {
	const codigo = almacen.bloques[ultimoCon(nombre)]?.codigo;
	return {
		escrito: dondeSeDefine(nombre)?.hallado,
		polinomio: !!codigo && esPolinomio(codigo, nombre)
	};
}
