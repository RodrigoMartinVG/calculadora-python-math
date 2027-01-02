/** Lee las páginas del tour al construir la web. Están en `tour/`, un archivo por bloque. */
import { marked, type Token } from 'marked';
import { resaltar } from '#lib/resaltar.ts';
import type { BloqueBreve, Pagina, Tarea } from '#lib/tour/tour.ts';
import { indice } from './consulta.ts';
import { breves as fichas } from './fichas.ts';

const archivos = import.meta.glob<string>('/tour/*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});

const enLinea = (texto: string) => marked.parseInline(texto, { async: false });

/** Lo que va en líneas «clave: valor». Protesta si se pide algo que no está. */
function leer(texto: string, donde: string) {
	const campos = new Map(
		texto.split('\n').map((linea) => {
			const corte = linea.indexOf(': ');
			return [linea.slice(0, corte), linea.slice(corte + 2).trim()];
		})
	);
	return {
		opcional: (clave: string) => campos.get(clave) ?? '',
		pedir(clave: string) {
			const valor = campos.get(clave);
			if (!valor) throw new Error(`${donde}: falta «${clave}»`);
			return valor;
		}
	};
}

/** A dónde lleva «Más a fondo», con el nombre que tenga allí. */
function destino(ruta: string, donde: string): Pagina['mas'] {
	if (!ruta) return null;
	const ficha = fichas.find(({ id }) => `ficha/${id}` === ruta);
	if (ficha) return { texto: ficha.titulo, ruta: ficha.id, ficha: true };
	const receta = indice.find((entrada) => entrada.ruta === ruta);
	if (!receta) throw new Error(`${donde}: «${ruta}» no existe`);
	return { texto: receta.texto, ruta, ficha: false };
}

/** Lo que hay debajo de cada título de ese nivel. Lo primero, lo de antes del primero. */
function partir(partes: Token[], nivel: number) {
	const trozos: { titulo: string; partes: Token[] }[] = [{ titulo: '', partes: [] }];
	for (const parte of partes)
		if (parte.type === 'heading' && parte.depth === nivel)
			trozos.push({ titulo: parte.text as string, partes: [] });
		else trozos.at(-1)!.partes.push(parte);
	return trozos;
}

/** El código que va detrás de «```python», «```salida»… Nada, si no está. */
const trozo = (partes: Token[], clase: string) =>
	(partes.find((p) => p.type === 'code' && p.lang === clase) as { text: string } | undefined)
		?.text ?? '';

/** Los archivos que vienen con un código: «```archivo notas.txt», como en Consulta. */
const archivosDe = (partes: Token[]) =>
	Object.fromEntries(
		partes.flatMap((parte) =>
			parte.type === 'code' && parte.lang?.startsWith('archivo ')
				? [[parte.lang.slice('archivo '.length) as string, `${parte.text}\n`]]
				: []
		)
	);

const CLASES = ['adivina', 'cambia', 'ordena', 'sigue', 'escribe'] as const;

/** Las filas de una tabla escrita con ` | `. Lo que hay que escribir va entre `¿` y `?`. */
const filasDe = (tabla: string) =>
	tabla.split('\n').map((fila) =>
		fila.split(' | ').map((casilla) => {
			const falta = casilla.startsWith('¿');
			return { vale: falta ? casilla.slice(1, -1) : casilla, falta };
		})
	);

/** Una tarea. Si no trae su código, parte del de la página. */
function tarea(partes: Token[], dela: Token[], donde: string): Tarea {
	const suyas = trozo(partes, 'python') ? partes : dela;
	const codigo = trozo(suyas, 'python');
	const tipo = CLASES.find((clase) => trozo(partes, clase));
	if (!tipo) throw new Error(`${donde}: falta lo que hay que hacer`);
	const { pedir, opcional } = leer(trozo(partes, tipo), donde);
	const salida = trozo(suyas, 'salida');
	const comun = {
		pide: enLinea(pedir('pide')),
		bien: enLinea(pedir('bien')),
		codigo,
		archivos: archivosDe(suyas),
		alto: salida.split('\n').length
	};
	if (tipo === 'adivina')
		return {
			...comun,
			tipo,
			opciones: pedir('opciones').split(' | '),
			es: salida.split('\n').at(-1)!
		};
	const pista = enLinea(pedir('pista'));
	if (tipo === 'sigue') {
		const [columnas = [], ...filas] = filasDe(trozo(partes, 'tabla'));
		return { ...comun, tipo, columnas: columnas.map(({ vale }) => vale), filas, pista };
	}
	const conSolucion = { ...comun, pista, solucion: resaltar(trozo(partes, 'solucion')) };
	const casos = trozo(partes, 'casos')
		.split('\n')
		.filter(Boolean)
		.map((caso) => {
			const [con = '', da = ''] = caso.split(' => ');
			return { con, da: da.replaceAll(' | ', '\n') };
		});
	if (tipo === 'escribe') return { ...conSolucion, tipo, casos };
	const da = (casos.length ? '' : pedir('da')).replaceAll(' | ', '\n');
	if (tipo === 'cambia')
		return { ...conSolucion, tipo, da, con: opcional('con'), sin: opcional('sin') };
	const desordenado = trozo(partes, 'lineas');
	const textos = desordenado.split('\n');
	return {
		...conSolucion,
		tipo,
		da,
		casos,
		codigo: desordenado,
		alto: da.split('\n').length,
		lineas: resaltar(desordenado).map((html, i) => ({ texto: textos[i]!, html }))
	};
}

function pagina(titulo: string, partes: Token[], ruta: string): Pagina {
	const donde = `${ruta}, «${titulo}»`;
	const [primera, ...otras] = partir(partes, 3);
	const [datos, ...resto] = primera!.partes.filter(({ type }) => type !== 'space');
	if (datos?.type !== 'paragraph') throw new Error(`${donde}: faltan sus datos`);
	const { pedir, opcional } = leer(datos.text as string, donde);
	const tareas = [primera!, ...otras].map(({ partes }) => tarea(partes, primera!.partes, donde));
	return {
		id: pedir('id'),
		titulo,
		idea: enLinea(pedir('idea')),
		texto: marked.parser(resto.filter(({ type }) => type !== 'code')),
		cuantas: tareas.length,
		tareas,
		mas: destino(opcional('mas'), donde)
	};
}

/** Por su número: el 10 va detrás del 9. */
const numero = (ruta: string) => parseInt(ruta.split('/').at(-1)!);

export const bloques = Object.keys(archivos)
	.sort((a, b) => numero(a) - numero(b))
	.map((ruta) => {
		const [titulo, datos, ...partes] = marked
			.lexer(archivos[ruta]!)
			.filter(({ type }) => type !== 'space');
		if (titulo?.type !== 'heading' || datos?.type !== 'paragraph')
			throw new Error(`${ruta}: tiene que empezar con su título y sus datos`);
		const [cabecera, ...paginas] = partir(partes, 2);
		const suyo = cabecera!.partes;
		const programa = trozo(suyo, 'python');
		const salida = trozo(suyo, 'salida');
		const { pedir, opcional } = leer(datos.text as string, ruta);
		return {
			titulo: titulo.text as string,
			parte: pedir('parte'),
			pregunta: pedir('pregunta'),
			/** En las páginas sueltas no hay ninguno. */
			programa: programa && pedir('programa'),
			podras: enLinea(pedir('podras')),
			/** A dónde se sale al acabar una parte. */
			puerta: opcional('puerta'),
			acabado: programa
				? { codigo: programa, lineas: resaltar(programa), salida, archivos: archivosDe(suyo) }
				: null,
			paginas: paginas.map(({ titulo, partes }) => pagina(titulo, partes, ruta))
		};
	});

/** Lo que hace falta para enseñarlos en una lista. */
export const breves: BloqueBreve[] = bloques.map(
	({ titulo, parte, pregunta, programa, paginas }) => ({
		titulo,
		parte,
		pregunta,
		programa,
		paginas: paginas.map(({ id, titulo, idea, cuantas }) => ({ id, titulo, idea, cuantas }))
	})
);
