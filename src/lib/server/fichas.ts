/** Lee las fichas (Markdown) y los algoritmos (Python) al construir la web. */
import { marked, type Token, type TokensList } from 'marked';
import {
	PASOS,
	type Algoritmo,
	type Arreglo,
	type Bloque,
	type Cierre,
	type Mezclados,
	type Problema,
	type Repasable
} from '#lib/fichas.ts';
import { resaltar } from './resaltar.ts';

const archivos = import.meta.glob<string>('/fichas/etapa-*/[0-9]*.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const archivosCierre = import.meta.glob<string>('/fichas/etapa-*/cierre.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const archivosMezclados = import.meta.glob<string>('/fichas/etapa-*/mezclados.md', {
	query: '?raw',
	import: 'default',
	eager: true
});
const modulos = import.meta.glob<string>('/algoritmos/etapa_*.py', {
	query: '?raw',
	import: 'default',
	eager: true
});

const recorrido = Object.values(
	import.meta.glob<string>('/docs/recorrido.md', { query: '?raw', import: 'default', eager: true })
).join();

const enLinea = (texto: string) => marked.parseInline(texto, { async: false });

/** Un párrafo del recorrido que empieza con su nombre en negrita: «**Presentación.** …». */
const parrafo = (texto: string, nombre: string) =>
	enLinea(new RegExp(`^\\*\\*${nombre}\\.?\\*\\* (.+)$`, 'm').exec(texto)?.[1] ?? '');

/** Los bloques del recorrido y sus etapas, con los temas de todas las fichas, escritas o no. */
const plan = recorrido
	.split(/^# Bloque \d+\. /m)
	.slice(1)
	.map((texto) => ({
		titulo: texto.split('\n')[0] ?? '',
		podras: parrafo(texto, 'Al terminar podrás'),
		etapas: texto
			.split(/^## Etapa /m)
			.slice(1)
			.map((etapa) => {
				const [, numero = '', titulo = ''] = /^(\d+)\. (.+)/.exec(etapa) ?? [];
				return {
					numero: Number(numero),
					titulo,
					pregunta: parrafo(etapa, 'Pregunta de apertura'),
					presentacion: parrafo(etapa, 'Presentación'),
					respuesta: parrafo(etapa, 'Respuesta'),
					temas: [...etapa.matchAll(/^### [\d.]+ (.+)$/gm)].map(([, tema = '']) => tema)
				};
			})
	}));

export interface Ficha {
	id: string;
	etapa: number;
	titulo: string;
	resumen: string;
	/** Lo que se aprende a programar con ella: completa «Aprendes…». */
	aprendes: string | null;
	/** Por qué conviene seguir con la siguiente. */
	siguiente: string | null;
	algoritmo: Algoritmo;
	/** Los bloques de cada paso, en el orden de PASOS. Sin problemas, falta el último. */
	pasos: Bloque[][];
}

/** Convierte líneas «clave: valor» en un diccionario que protesta si falta algo. */
function campos(bloque: string, donde: string) {
	const pares = bloque
		.split('\n')
		.filter((linea) => linea.includes(': '))
		.map((linea): [string, string] => {
			const corte = linea.indexOf(': ');
			return [linea.slice(0, corte), linea.slice(corte + 2)];
		});
	const mapa = new Map(pares);
	return {
		pares,
		opcional: (clave: string) => mapa.get(clave) ?? null,
		pedir(clave: string) {
			const valor = mapa.get(clave);
			if (valor === undefined) throw new Error(`${donde}: falta «${clave}»`);
			return valor;
		}
	};
}

function extraerFunciones(modulo: string, funciones: string[], donde: string) {
	const trozos = modulo.split(/\n{3,}/);
	return funciones
		.map((funcion) => {
			const codigo = trozos.find((trozo) => trozo.startsWith(`def ${funcion}(`));
			if (!codigo) throw new Error(`${donde}: no existe la función «${funcion}»`);
			return codigo.trimEnd();
		})
		.join('\n\n');
}

const leerTerminos = (contenido: string, donde: string) =>
	campos(contenido, donde).pares.map(([termino, significado]) => ({
		termino: enLinea(termino),
		significado: enLinea(significado)
	}));

/** Cada problema empieza con su título, y lo que va detrás de la solución se lee al resolverlo. */
function leerProblema(texto: string, donde: string): Problema {
	const corte = texto.indexOf('\n');
	const partes = marked.lexer(texto.slice(corte));
	const titulo = texto.slice(0, corte);
	const codigo = (lenguaje: string) => {
		const parte = partes.find((p) => p.type === 'code' && p.lang === lenguaje);
		if (!parte) throw new Error(`${donde}: a «${titulo}» le falta «${lenguaje}»`);
		return (parte as { text: string }).text;
	};
	const lugar = partes.findIndex((p) => p.type === 'code');
	const html = (trozo: Token[]) =>
		trozo
			.filter((p) => p.type !== 'code' && p.type !== 'space')
			.map((p) => aHtml(p, partes))
			.join('');
	const c = campos(codigo('problema'), donde);
	const inicio = codigo('empieza');
	return {
		funcion: /^def (\w+)/m.exec(inicio)?.[1] ?? '',
		titulo,
		clase: c.opcional('clase'),
		enunciado: html(partes.slice(0, lugar)),
		inicio,
		casos: c.pedir('casos'),
		pistas: c.pares.filter(([clave]) => clave === 'pista').map(([, pista]) => enLinea(pista)),
		solucion: resaltar(codigo('resuelto')),
		despues: html(partes.slice(lugar))
	};
}

function leerPaso(texto: string, algoritmo: Algoritmo, donde: string): Bloque[] {
	const partes = marked.lexer(texto);
	const codigos = new Map(
		partes.flatMap((p) => (p.type === 'code' ? [[p.lang as string, p.text as string]] : []))
	);
	const bloques: Bloque[] = [];
	let destino = bloques;
	/** El último arreglo: el código que lo sigue es suyo. */
	let arreglo: Arreglo | null = null;

	for (const parte of partes) {
		if (parte.type === 'space') continue;
		if (parte.type !== 'code') {
			destino.push({ tipo: 'texto', html: aHtml(parte, partes) });
			arreglo = null;
			continue;
		}
		const contenido = parte.text as string;
		switch (parte.lang) {
			case 'predecir': {
				const c = campos(contenido, donde);
				destino.push({
					tipo: 'predecir',
					pregunta: enLinea(c.pedir('pregunta')),
					comprobar: c.pedir('comprobar'),
					explicacion: enLinea(c.pedir('explicacion')),
					pista: c.opcional('pista') && enLinea(c.pedir('pista')),
					errores: Object.fromEntries(
						c.pares
							.filter(([clave]) => clave.startsWith('si '))
							.map(([clave, texto]) => [clave.slice(3), enLinea(texto)])
					)
				});
				break;
			}
			case 'dibujo':
				destino.push({ tipo: 'dibujo', nombre: contenido });
				break;
			case 'lineas':
				destino.push({ tipo: 'lineas' });
				break;
			case 'python-nuevo':
				if (arreglo) arreglo.terminos = leerTerminos(contenido, donde);
				else destino.push({ tipo: 'python-nuevo', terminos: leerTerminos(contenido, donde) });
				break;
			case 'otra':
				destino.push({ tipo: 'otra', lineas: resaltar(contenido) });
				break;
			case 'cambiar': {
				const c = campos(contenido, donde);
				const despues: Bloque[] = [];
				destino.push({
					tipo: 'cambiar',
					inicio: codigos.get('inicio') ?? algoritmo.fuente,
					casos: c.pedir('casos'),
					pista: enLinea(c.pedir('pista')),
					solucion: resaltar(codigos.get('solucion') ?? ''),
					despues
				});
				destino = despues;
				break;
			}
			case 'inicio':
			case 'solucion': // ya forman parte de «cambiar»
			case 'partes':
			case 'frases':
			case 'pregunta':
			case 'comparar': // van en el algoritmo
			case 'datos': // solo los leen las pruebas
				break;
			case 'laboratorio':
				destino.push({ tipo: 'laboratorio', codigo: contenido, lineas: resaltar(contenido) });
				break;
			case 'limite':
				destino.push({
					tipo: 'limite',
					casos: contenido.split('\n').map((linea) => {
						const [caso = '', comentario = ''] = linea.split(' | ');
						return {
							expresion: caso.slice(0, caso.lastIndexOf(' = ')),
							comentario: enLinea(comentario),
							arreglo: null
						};
					})
				});
				break;
			case 'arreglo': {
				const c = campos(contenido, donde);
				arreglo = {
					pista: enLinea(c.pedir('pista')),
					idea: enLinea(c.pedir('idea')),
					pruebas: c
						.pedir('prueba')
						.split('; ')
						.map((caso) => caso.slice(0, caso.lastIndexOf(' = '))),
					fuente: algoritmo.fuente,
					lineas: [],
					nuevas: [],
					cuesta: c.opcional('cuesta') && enLinea(c.pedir('cuesta')),
					terminos: []
				};
				const caso = bloques
					.flatMap((bloque) => (bloque.tipo === 'limite' ? bloque.casos : []))
					.find(({ expresion }) => expresion === c.pedir('caso'));
				if (!caso) throw new Error(`${donde}: no hay ningún caso límite «${c.pedir('caso')}»`);
				caso.arreglo = arreglo;
				break;
			}
			case 'arreglado': {
				if (!arreglo) throw new Error(`${donde}: «arreglado» va después de «arreglo»`);
				const antes = algoritmo.fuente.split('\n');
				const ahora = contenido.split('\n');
				arreglo.fuente = contenido;
				arreglo.lineas = resaltar(contenido);
				// Si es otra función, no tiene sentido decir qué líneas cambian.
				if (antes[0] === ahora[0])
					arreglo.nuevas = ahora.flatMap((linea, i) => (antes.includes(linea) ? [] : [i + 1]));
				break;
			}
			default:
				throw new Error(`${donde}: bloque desconocido «${parte.lang}»`);
		}
	}
	return bloques;
}

function aHtml(parte: Token, todas: TokensList) {
	const html = marked.parser(Object.assign([parte], { links: todas.links }));
	return html
		.replaceAll('<table>', '<div class="rueda"><table>')
		.replaceAll('</table>', '</table></div>');
}

/** La primera línea dice qué se cuenta, y las demás, el nombre de cada método. */
function leerComparar(bloque: string | null, donde: string) {
	if (bloque === null) return null;
	const { pares, pedir } = campos(bloque, donde);
	return { mide: pedir('mide'), nombres: pares.slice(1).map(([nombre]) => nombre) };
}

function leerFicha(ruta: string, contenido: string): Ficha {
	const partesRuta = /etapa-(\d+)\/\d+-(.+)\.md$/.exec(ruta);
	if (!partesRuta) throw new Error(`${ruta}: el nombre debe ser etapa-N/N-nombre.md`);
	const [, etapa = '', id = ''] = partesRuta;

	const [cabecera = '', ...secciones] = contenido.split(/^## /m);
	const datos = campos(cabecera, ruta);
	const funcion = datos.pedir('funcion');
	const funciones = [...(datos.opcional('con')?.split(', ') ?? []), funcion];
	const fuente = extraerFunciones(modulos[`/algoritmos/etapa_${etapa}.py`] ?? '', funciones, ruta);
	const lineas = resaltar(fuente);
	const bloque = (nombre: string) =>
		new RegExp(`\`\`\`${nombre}\\n([\\s\\S]*?)\\n\`\`\``).exec(contenido)?.[1] ?? null;

	const explicadas = campos(bloque('lineas') ?? '', ruta);
	const algoritmo: Algoritmo = {
		funcion,
		fuente,
		lineas,
		explicaciones: lineas.map((_, i) => {
			const explicacion = explicadas.opcional(`${i + 1}`);
			return explicacion === null ? undefined : enLinea(explicacion);
		}),
		partes: campos(bloque('partes') ?? '', ruta).pares.map(([lineas, nombre]) => {
			const [desde = 0, hasta = desde] = lineas.split('-').map(Number);
			return { desde, hasta, nombre };
		}),
		entradas: datos
			.pedir('entradas')
			.split(/, (?=\w+ = )/)
			.map((entrada) => {
				const [nombre = '', valor = ''] = entrada.split(' = ');
				return { nombre, valor };
			}),
		guion: {
			invariante: datos.opcional('invariante'),
			observar: datos.opcional('observar'),
			frases: bloque('frases') ?? '',
			pregunta: bloque('pregunta'),
			comparar: bloque('comparar')
		},
		comparar: leerComparar(bloque('comparar'), ruta),
		columnas: datos.opcional('columnas')?.split(', ') ?? null
	};

	const pasos = PASOS.flatMap((paso, i) => {
		const seccion = secciones[i];
		if (!seccion && paso.id === 'resolver') return [];
		const [titulo, ...resto] = (seccion ?? '').split('\n');
		if (titulo !== paso.titulo) throw new Error(`${ruta}: falta el paso «${paso.titulo}»`);
		const [texto = '', ...problemas] = resto.join('\n').split(/^### /m);
		const bloques = leerPaso(texto, algoritmo, ruta);
		if (paso.id === 'ejecutar') bloques.push({ tipo: 'ejecutar' });
		if (problemas.length)
			bloques.push({ tipo: 'problemas', problemas: problemas.map((p) => leerProblema(p, ruta)) });
		return [bloques];
	});

	return {
		id,
		etapa: Number(etapa),
		titulo: (cabecera.split('\n')[0] ?? '').replace('# ', ''),
		resumen: enLinea(datos.pedir('resumen')),
		aprendes: datos.opcional('aprendes') && enLinea(datos.pedir('aprendes')),
		siguiente: datos.opcional('siguiente') && enLinea(datos.pedir('siguiente')),
		algoritmo,
		pasos
	};
}

export const fichas: Ficha[] = Object.entries(archivos)
	.sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true }))
	.map(([ruta, contenido]) => leerFicha(ruta, contenido));

export const breves = fichas.map(({ id, titulo, resumen, aprendes, algoritmo, pasos }) => ({
	id,
	titulo,
	resumen,
	aprendes,
	funcion: algoritmo.funcion,
	problemas: pasos
		.flat()
		.reduce((n, bloque) => n + (bloque.tipo === 'problemas' ? bloque.problemas.length : 0), 0)
}));

/** Los algoritmos de la librería, cada uno con la ficha que lo explica. */
export const funciones = fichas.flatMap(({ id, titulo, algoritmo }) =>
	algoritmo.fuente
		.split('\n\n')
		.map((codigo) => ({ nombre: /^def (\w+)/.exec(codigo)?.[1] ?? '', codigo, id, titulo }))
);

function leerCierre(ruta: string, contenido: string): Cierre {
	const [cabecera = '', ...resto] = contenido.split(/^## /m);
	const secciones = new Map(
		resto.map((texto) => {
			const corte = texto.indexOf('\n');
			return [texto.slice(0, corte), texto.slice(corte)];
		})
	);
	const codigo = (lenguaje: string) =>
		new RegExp(`\`\`\`${lenguaje}\\n([\\s\\S]*?)\\n\`\`\``).exec(contenido)?.[1] ?? null;
	const seccion = (titulo: string) => {
		const texto = secciones.get(titulo);
		if (!texto) throw new Error(`${ruta}: falta «${titulo}»`);
		const partes = marked.lexer(texto);
		return partes
			.filter((parte) => parte.type !== 'code')
			.map((parte) => aHtml(parte, partes))
			.join('');
	};
	return {
		etapa: Number(/etapa-(\d+)/.exec(ruta)?.[1]),
		titulo: (cabecera.split('\n')[0] ?? '').replace('# ', ''),
		respuesta: campos(cabecera, ruta).pedir('respuesta'),
		inicio: codigo('inicio'),
		enunciado: seccion('Enunciado'),
		pista: seccion('Pista'),
		despues: seccion('Después'),
		solucion: resaltar(codigo('solucion') ?? '')
	};
}

export const cierres = Object.entries(archivosCierre).map(([ruta, contenido]) =>
	leerCierre(ruta, contenido)
);

export const mezclados: Mezclados[] = Object.entries(archivosMezclados).map(([ruta, contenido]) => {
	const [cabecera = '', ...problemas] = contenido.split(/^### /m);
	const etapa = Number(/etapa-(\d+)/.exec(ruta)?.[1]);
	const corte = cabecera.indexOf('\n');
	return {
		id: `mezclados-${etapa}`,
		etapa,
		titulo: cabecera.slice(2, corte),
		presentacion: marked.parse(cabecera.slice(corte), { async: false }),
		problemas: problemas.map((problema) => leerProblema(problema, ruta))
	};
});

export const bloques = plan.map((bloque) => ({
	...bloque,
	etapas: bloque.etapas.map((etapa) => ({
		...etapa,
		fichas: breves.filter((_, i) => fichas[i]?.etapa === etapa.numero)
	}))
}));
export const etapas = bloques.flatMap((bloque) => bloque.etapas);

/** Las preguntas de «Predecir» de las etapas anteriores a una. */
export const repasables = (etapa: number): Repasable[] =>
	fichas.flatMap(({ id, titulo, etapa: suya, algoritmo: { fuente, lineas }, pasos }) => {
		const predecir = pasos.flat().find((bloque) => bloque.tipo === 'predecir');
		return predecir && suya < etapa ? [{ id, titulo, predecir, fuente, lineas }] : [];
	});
