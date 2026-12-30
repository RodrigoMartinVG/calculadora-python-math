/** Lo que se puede hacer con un cuaderno o un archivo, esté abierto o no. */
import { almacen, type Trozo } from './almacen.svelte.ts';
import {
	bajar,
	comoArchivo,
	completarNombre,
	comoPython,
	conArchivos,
	leer,
	losQueUsa,
	malNombre,
	MAX_ARCHIVO
} from './archivos.ts';
import { mesa } from './laboratorio.svelte.ts';
import { apagar, enCurso } from './python/cuaderno.svelte.ts';
import { mensajeDe } from './python/errores.ts';

/** Un archivo, por su nombre, o un cuaderno, por su número. */
export type Documento = string | number;

const cuadernoDe = (id: number) => almacen.cuadernos.find((cuaderno) => cuaderno.id === id);

/** Cambia el nombre. Da lo que tiene de malo el nuevo, o nada. */
export function renombrar(documento: Documento, escrito: string) {
	if (typeof documento === 'number') {
		const nuevo = escrito.trim();
		if (!nuevo) return 'Escribe un nombre.';
		if (almacen.cuadernos.some(({ id, nombre }) => id !== documento && nombre === nuevo))
			return `Ya hay un cuaderno que se llama ${nuevo}.`;
		almacen.renombrarCuaderno(nuevo, documento);
		return '';
	}
	const nuevo = completarNombre(escrito);
	if (nuevo === documento) return '';
	const fallo = malNombre(nuevo, almacen.archivos);
	if (fallo) return fallo;
	enCurso().olvidar(documento);
	almacen.renombrarArchivo(documento, nuevo);
	if (mesa.archivo === documento) mesa.archivo = nuevo;
	return '';
}

export function duplicar(id: number) {
	almacen.duplicarCuaderno(id);
	mesa.abrirCuaderno();
}

/** Baja un archivo tal cual, y un cuaderno como un `.py` o, si usa archivos tuyos, un `.zip`. */
export async function bajarlo(
	documento: Documento,
	algoritmos: { nombre: string; codigo: string }[]
) {
	if (typeof documento === 'string') return bajar(documento, almacen.archivos[documento] ?? '');
	const { nombre = '', bloques = [] as Trozo[] } = cuadernoDe(documento) ?? {};
	const base = comoArchivo(nombre);
	const codigo = bloques.map(({ codigo, nota }) => (nota ? '' : codigo)).join('\n');
	const usados = losQueUsa(codigo, almacen.archivos);
	if (!Object.keys(usados).length)
		return bajar(`${base}.py`, comoPython(nombre, bloques, algoritmos), 'text/x-python');
	try {
		const texto = conArchivos(nombre, bloques);
		const zip = await enCurso().python.pedir('empaquetar', texto, usados);
		const datos = Uint8Array.from(atob(zip), (c) => c.charCodeAt(0));
		bajar(`${base}.zip`, datos, 'application/zip');
	} catch (error) {
		mesa.aviso = { texto: mensajeDe(error) };
	}
}

export function borrar(documento: Documento) {
	if (typeof documento === 'number') {
		const texto = `Se borró ${cuadernoDe(documento)?.nombre}.`;
		apagar(documento);
		// Los bloques de otro cuaderno tienen los mismos números: no se queda apuntando a uno.
		if (almacen.cuaderno.id === documento) mesa.aqui = mesa.creando = null;
		mesa.aviso = { texto, devolver: almacen.quitarCuaderno(documento) };
		return;
	}
	const contenido = almacen.archivos[documento] ?? '';
	const estabaAbierto = mesa.archivo === documento;
	almacen.guardarArchivo(documento, null);
	enCurso().olvidar(documento);
	if (estabaAbierto) mesa.archivo = null;
	mesa.aviso = {
		texto: `Se borró ${documento}.`,
		devolver() {
			almacen.guardarArchivo(documento, contenido);
			if (estabaAbierto) mesa.abrirArchivo(documento);
		}
	};
}

/** Guarda en el laboratorio un archivo del equipo, y lo abre. */
export async function traerDelEquipo(archivo: File) {
	const nombre = archivo.name.normalize();
	const fallo =
		archivo.size > MAX_ARCHIVO
			? `${nombre} pasa de 1 MB, y aquí no cabe.`
			: malNombre(nombre, almacen.archivos);
	if (fallo) return void (mesa.aviso = { texto: fallo });
	almacen.guardarArchivo(nombre, await leer(archivo));
	mesa.aviso = null;
	mesa.abrirArchivo(nombre);
}
