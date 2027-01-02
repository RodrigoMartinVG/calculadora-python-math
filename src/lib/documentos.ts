/** Lo que se puede hacer con un cuaderno o un archivo, esté abierto o no. */
import { almacen, type Trozo } from './almacen.svelte.ts';
import {
	bajar,
	comoArchivo,
	completarNombre,
	comoPython,
	conArchivos,
	dePython,
	esCodigo,
	leer,
	losAlgoritmosQueUsa,
	losQueUsa,
	malNombre,
	MAX_ARCHIVO,
	menciona,
	nombreLibre,
	type Algoritmo
} from './archivos.ts';
import { mesa } from './laboratorio.svelte.ts';
import { apagar, enCurso, resultadosDe } from './python/cuaderno.svelte.ts';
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
	const nuevo = completarNombre(escrito, documento);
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

/** Un cuaderno y los archivos que usa. Va `suelto` si con su código y los algoritmos basta. */
function conLoSuyo(id: number) {
	const { nombre = '', bloques = [] as Trozo[] } = cuadernoDe(id) ?? {};
	const codigo = bloques.map(({ codigo, nota }) => (nota ? '' : codigo)).join('\n');
	const archivos = losQueUsa(codigo, almacen.archivos);
	return { nombre, bloques, codigo, archivos, suelto: !Object.keys(archivos).length };
}

/** Baja un archivo tal cual, y un cuaderno como un `.py` o, si usa archivos tuyos, un `.zip`. */
export async function bajarlo(documento: Documento, algoritmos: Algoritmo[]) {
	if (typeof documento === 'string') return bajar(documento, almacen.archivos[documento] ?? '');
	const { nombre, bloques, archivos, suelto } = conLoSuyo(documento);
	const base = comoArchivo(nombre);
	if (suelto) return bajar(`${base}.py`, comoPython(nombre, bloques, algoritmos), 'text/x-python');
	try {
		const zip = await enCurso().python.pedir('empaquetar', conArchivos(nombre, bloques), archivos);
		const datos = Uint8Array.from(atob(zip), (c) => c.charCodeAt(0));
		bajar(`${base}.zip`, datos, 'application/zip');
	} catch (error) {
		mesa.aviso = { texto: mensajeDe(error) };
	}
}

/** Baja un cuaderno para Jupyter, con los resultados que están a la vista. */
export async function bajarParaJupyter(id: number, algoritmos: Algoritmo[]) {
	const { nombre, bloques, codigo, archivos } = conLoSuyo(id);
	// Si algo la importa por su nombre, va la librería entera. Si no, solo lo que se usa.
	const entera = [codigo, ...Object.values(archivos)].some((c) => menciona(c, 'algoritmos'));
	try {
		const { comoJupyter } = await import('./jupyter.ts');
		const texto = comoJupyter(nombre, bloques, resultadosDe(id), {
			archivos,
			libreria: entera ? await enCurso().python.pedir('libreria') : {},
			antes: entera
				? 'from algoritmos import *'
				: losAlgoritmosQueUsa(bloques, algoritmos).join('\n\n\n')
		});
		bajar(`${comoArchivo(nombre)}.ipynb`, texto, 'application/x-ipynb+json');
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
			// Mientras tanto se pudo crear otro con su nombre: ese se queda como está.
			const nombre = nombreLibre(documento, almacen.archivos);
			almacen.guardarArchivo(nombre, contenido);
			if (estabaAbierto || nombre !== documento) mesa.abrirArchivo(nombre);
		}
	};
}

/** Las clases de archivo que se pueden abrir. */
export const ABRE = ['.py', '.csv', '.txt', '.json', '.ipynb'];
/** Un cuaderno de Jupyter lleva dentro sus imágenes, que aquí no se guardan. */
const MAX_JUPYTER = 50_000_000;

/** Guarda en el laboratorio un archivo del equipo, y lo abre. */
export async function traerDelEquipo(archivo: File) {
	// En Windows hay quien las pone en mayúsculas: VENTAS.CSV.
	const nombre = archivo.name.normalize().replace(/\.[^.]+$/, (final) => final.toLowerCase());
	const deJupyter = nombre.endsWith('.ipynb');
	const [tope, cuanto] = deJupyter ? [MAX_JUPYTER, '50 MB'] : [MAX_ARCHIVO, '1 MB'];
	const fallo = !ABRE.some((clase) => nombre.endsWith(clase))
		? `${nombre} no se puede abrir: aquí se abren archivos ${ABRE.slice(0, -1).join(', ')} y ${ABRE.at(-1)}.`
		: archivo.size > tope
			? `${nombre} pasa de ${cuanto}, y aquí no cabe.`
			: deJupyter
				? ''
				: malNombre(nombre, {});
	if (fallo) return void (mesa.aviso = { texto: fallo });
	const contenido = await leer(archivo);
	if (deJupyter) return abrirDeJupyter(nombre, contenido);
	const cuaderno = esCodigo(nombre) && dePython(contenido);
	if (cuaderno) {
		almacen.crearCuaderno();
		almacen.llenarCuaderno(cuaderno.nombre, cuaderno.bloques);
		mesa.abrirCuaderno();
		mesa.aviso = null;
		return;
	}
	const antes = almacen.archivos[nombre];
	almacen.guardarArchivo(nombre, contenido);
	enCurso().olvidar(nombre);
	mesa.abrirArchivo(nombre);
	mesa.aviso =
		antes === undefined || antes === contenido
			? null
			: {
					texto: `${nombre} ya estaba, y se ha cambiado por el que has abierto.`,
					devolver: () => almacen.guardarArchivo(nombre, antes)
				};
}

/** Lo convierte en un cuaderno nuevo. No se ejecuta nada. */
async function abrirDeJupyter(ruta: string, texto: string) {
	const { deJupyter } = await import('./jupyter.ts');
	const leido = deJupyter(texto);
	if ('fallo' in leido) return void (mesa.aviso = { texto: `${ruta} ${leido.fallo}` });
	const { nombre, bloques, archivos, ordenes } = leido;
	const largo = [...bloques.map(({ codigo }) => codigo), ...Object.values(archivos)].join('');
	if (largo.length > MAX_ARCHIVO)
		return void (mesa.aviso = {
			texto: `${ruta} pasa de 1 MB sin contar sus resultados, y aquí no cabe.`
		});
	const avisos: string[] = [];
	if (ordenes)
		avisos.push(
			'Las órdenes de Jupyter, como %matplotlib o !pip, quedan como comentarios: no son de Python.'
		);
	for (const [suyo, contenido] of Object.entries(archivos)) {
		if (almacen.archivos[suyo] === contenido) continue;
		const fallo = malNombre(suyo, almacen.archivos);
		if (fallo) avisos.push(`No se trajo ${suyo}. ${fallo}`);
		else almacen.guardarArchivo(suyo, contenido);
	}
	almacen.crearCuaderno();
	almacen.llenarCuaderno(nombre || ruta.replace(/\.ipynb$/, ''), bloques);
	mesa.abrirCuaderno();
	mesa.aviso = avisos.length ? { texto: avisos.join(' ') } : null;
}
