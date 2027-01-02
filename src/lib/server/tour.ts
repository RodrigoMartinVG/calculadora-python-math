/** Lee las páginas del tour al construir la web. Están en `tour/`, un archivo por bloque. */
import { marked, type Token } from 'marked';
import { resaltar } from '#lib/resaltar.ts';
import type { BloqueBreve, Pagina } from '#lib/tour/tour.ts';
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

function pagina(titulo: string, partes: Token[], ruta: string): Pagina {
	const donde = `${ruta}, «${titulo}»`;
	const codigo = (clase: string) => trozo(partes, clase);
	const [datos, ...resto] = partes.filter(({ type }) => type !== 'space');
	if (datos?.type !== 'paragraph') throw new Error(`${donde}: faltan sus datos`);
	const { pedir, opcional } = leer(datos.text as string, donde);
	const salida = codigo('salida');
	const tipo = codigo('adivina') ? 'adivina' : codigo('casos') ? 'escribe' : 'cambia';
	const pide = leer(codigo(tipo), donde);
	return {
		id: pedir('id'),
		titulo,
		idea: enLinea(pedir('idea')),
		texto: marked.parser(resto.filter(({ type }) => type !== 'code')),
		codigo: codigo('python'),
		archivos: archivosDe(partes),
		lineas: salida.split('\n').length,
		tarea:
			tipo === 'adivina'
				? {
						tipo,
						pide: enLinea(pide.pedir('pide')),
						opciones: pide.pedir('opciones').split(' | '),
						es: salida.split('\n').at(-1)!,
						bien: enLinea(pide.pedir('bien'))
					}
				: tipo === 'escribe'
					? {
							tipo,
							pide: enLinea(pide.pedir('pide')),
							casos: codigo('casos')
								.split('\n')
								.map((caso) => {
									const [con = '', da = ''] = caso.split(' => ');
									return { con, da: da.replaceAll(' | ', '\n') };
								}),
							pista: enLinea(pide.pedir('pista')),
							bien: enLinea(pide.pedir('bien')),
							solucion: resaltar(codigo('solucion'))
						}
					: {
							tipo,
							pide: enLinea(pide.pedir('pide')),
							da: pide.pedir('da').replaceAll(' | ', '\n'),
							con: pide.opcional('con'),
							sin: pide.opcional('sin'),
							pista: enLinea(pide.pedir('pista')),
							bien: enLinea(pide.pedir('bien')),
							solucion: resaltar(codigo('solucion'))
						},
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
		const trozos: [titulo: string, partes: Token[]][] = [['', []]];
		for (const parte of partes)
			if (parte.type === 'heading') trozos.push([parte.text as string, []]);
			else trozos.at(-1)![1].push(parte);
		const [[, suyo], ...paginas] = trozos as [(typeof trozos)[0], ...typeof trozos];
		const programa = trozo(suyo, 'python');
		const salida = trozo(suyo, 'salida');
		if (!programa || !salida) throw new Error(`${ruta}: falta su programa y lo que da`);
		const { pedir, opcional } = leer(datos.text as string, ruta);
		return {
			titulo: titulo.text as string,
			parte: pedir('parte'),
			pregunta: pedir('pregunta'),
			programa: pedir('programa'),
			podras: enLinea(pedir('podras')),
			/** A dónde se sale al acabar una parte. */
			puerta: opcional('puerta'),
			acabado: { codigo: programa, lineas: resaltar(programa), salida, archivos: archivosDe(suyo) },
			paginas: paginas.map(([titulo, partes]) => pagina(titulo, partes, ruta))
		};
	});

/** Lo que hace falta para enseñarlos en una lista. */
export const breves: BloqueBreve[] = bloques.map(
	({ titulo, parte, pregunta, programa, paginas }) => ({
		titulo,
		parte,
		pregunta,
		programa,
		paginas: paginas.map(({ id, titulo, idea }) => ({ id, titulo, idea }))
	})
);
