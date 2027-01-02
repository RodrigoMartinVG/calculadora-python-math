/** Lee las fichas (Markdown) y los algoritmos (Python) al construir la web. */
import { marked, type Token, type TokensList } from 'marked';
import {
	DESTINOS,
	laQueSePide,
	PASOS,
	type Algoritmo,
	type Arreglo,
	type Bloque,
	type Cierre,
	type Destino,
	type Mezclados,
	type Metodo,
	type Muestra,
	type Paso,
	type Predecir,
	type Problema,
	type Rompible,
	type Repasable,
	type Variante,
	type Ventaja
} from '#lib/fichas.ts';
import { resaltar } from '#lib/resaltar.ts';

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

/** El código de todas las etapas. */
const todos = Object.values(modulos).join('\n\n\n');

const fuenteVariantes = Object.values(
	import.meta.glob<string>('/algoritmos/variantes.py', {
		query: '?raw',
		import: 'default',
		eager: true
	})
).join();
/** Si está entre los arreglos y las variantes, que en la librería van aparte. */
const esVariante = (nombre: string) =>
	new RegExp(`^(def|class) ${nombre}\\b`, 'm').test(fuenteVariantes);
/** Una función de las variantes, o varias que van juntas, separadas por comas. */
export const deVariantes = (funciones: string, donde: string) =>
	extraerFunciones(fuenteVariantes, funciones.split(', '), donde);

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
	aprendes: string;
	/** Por qué conviene seguir con la siguiente. La última de cada etapa no lo dice. */
	siguiente: string | null;
	algoritmo: Algoritmo;
	repaso: Repasable;
	/** Las otras funciones de la librería que promete el título. */
	acompanan: string[];
	/** Todas las que enseña de la librería, cada una con su código. */
	funciones: { nombre: string; codigo: string }[];
	/** Los que tiene, en el orden de PASOS. */
	pasos: { id: Paso; bloques: Bloque[] }[];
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

/** El código de esas funciones y, encima, lo que traen de otras librerías. Igual que `motor.py`. */
function extraerFunciones(modulo: string, funciones: string[], donde: string) {
	const trozos = modulo.split(/\n{3,}/);
	const codigo = funciones
		.map((funcion) => {
			const suyo = trozos.find((trozo) =>
				new RegExp(`^(@.+\\n)*(def ${funcion}\\(|class ${funcion}[(:])`).test(trozo)
			);
			if (!suyo) throw new Error(`${donde}: no existe la función «${funcion}»`);
			return suyo.trimEnd();
		})
		.join('\n\n');
	const encima = [...modulo.matchAll(/^(?:from [a-z]\w* )?import (.+)$/gm)]
		.filter(([, nombres = '']) =>
			nombres.split(', ').some((nombre) => new RegExp(`\\b${nombre}\\b`).test(codigo))
		)
		.map(([linea]) => linea);
	return [...new Set(encima)].join('\n') + (encima.length ? '\n\n' : '') + codigo;
}

const leerTerminos = (contenido: string, donde: string) =>
	campos(contenido, donde).pares.map(([termino, significado]) => ({
		termino: enLinea(termino),
		significado: enLinea(significado)
	}));

/** Cada problema empieza con su título, y lo que va detrás de la solución se lee al resolverlo. */
/** Un trozo que empieza por su título, con los códigos que lleva y lo que se lee antes y después. */
function leerTrozo(texto: string, donde: string) {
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
	return {
		titulo,
		codigo,
		antes: html(partes.slice(0, lugar)),
		despues: html(partes.slice(lugar))
	};
}
const pistasDe = (c: ReturnType<typeof campos>) =>
	c.pares.filter(([clave]) => clave === 'pista').map(([, pista]) => enLinea(pista));

function leerProblema(texto: string, donde: string): Problema {
	const { titulo, codigo, antes, despues } = leerTrozo(texto, donde);
	const c = campos(codigo('problema'), donde);
	const inicio = codigo('empieza');
	return {
		funcion: laQueSePide(c.pedir('casos'), inicio),
		titulo,
		clase: c.opcional('clase'),
		enunciado: antes,
		inicio,
		casos: c.pedir('casos'),
		pistas: pistasDe(c),
		solucion: resaltar(codigo('resuelto')),
		oficial: codigo('resuelto'),
		tuyo: c.opcional('tuyo'),
		despues
	};
}

function leerRompible(texto: string, donde: string, { funcion, fuente }: Algoritmo): Rompible {
	const { titulo, codigo, antes, despues } = leerTrozo(texto, donde);
	const c = campos(codigo('rompe'), donde);
	const [vale = '', aviso = ''] = (c.opcional('vale') ?? 'True | ').split(' | ');
	return {
		funcion,
		titulo,
		enunciado: antes,
		casos: c.pedir('casos'),
		candidatos: c.opcional('candidatos')?.split('; ') ?? [],
		vale,
		aviso: enLinea(aviso),
		rompe: c.pedir('rompe'),
		pistas: pistasDe(c),
		fuente: codigo('rota'),
		lineas: resaltar(codigo('rota')),
		oficial: fuente,
		despues
	};
}

/** «[2, 5], 3» son dos datos: las comas de una lista, un diccionario o un texto no separan. */
const separarDatos = (datos: string) =>
	(
		datos.match(/(?:"[^"]*"|lambda [\w, ]+:|\[(?:[^[\]]|\[[^[\]]*\])*\]|\{[^{}]*\}|[^,[\]])+/g) ??
		[]
	).map((dato) => dato.trim());

/** Las líneas de un código que no están en el otro. El nombre de la función o la clase no cuenta. */
function distintas(codigo: string, otro: string) {
	const lineas = (fuente: string) => {
		const clase = /^class (\w+)/m.exec(fuente)?.[1];
		const comun = clase ? fuente.replaceAll(new RegExp(`\\b${clase}\\b`, 'g'), 'C') : fuente;
		return comun.replace(/^def \w+/gm, 'def f').split('\n');
	};
	const suyas = lineas(otro);
	return lineas(codigo).flatMap((linea, i) => (suyas.includes(linea) ? [] : [i + 1]));
}

/** Una expresión con los nombres de los datos pasa a tener huecos: `mcd(a, b)`, `mcd({0}, {1})`. */
function conHuecos(expresion: string, nombres: string[]) {
	const datos = new RegExp(`(?<![\\w.])(${nombres.join('|')})(?!\\w)`, 'g');
	return expresion.replace(datos, (nombre) => `{${nombres.indexOf(nombre)}}`);
}
/** Cuántos datos pide una función. */
function cuantosPide(fuente: string, funcion: string) {
	const pide = new RegExp(`^def ${funcion}\\((.*)\\):`, 'm').exec(fuente)?.[1] ?? '';
	return pide.split(',').filter((dato) => dato.trim()).length;
}

function leerVariante(contenido: string, algoritmo: Algoritmo, donde: string): Variante {
	const c = campos(contenido, donde);
	const funcion = c.pedir('funcion');
	const nombres = algoritmo.entradas.map(({ nombre }) => nombre);
	/** Las funciones que usa y cuyo trabajo también se cuenta. No se repiten en la pantalla. */
	const usadas = c.opcional('con')?.split(', ') ?? [];
	/** Las que tampoco son de una ficha, como una clase suya, sí: se enseñan con ella. */
	const propias = usadas.filter((nombre) => esVariante(nombre));
	const con = usadas.filter((nombre) => !esVariante(nombre));
	const suya = deVariantes([...propias, funcion].join(', '), donde);
	const deLaFicha = algoritmo.fuente
		.split('\n\n')
		.filter((codigo) => !con.some((nombre) => codigo.startsWith(`def ${nombre}(`)))
		.join('\n\n');
	const mide = (c.opcional('mide') ?? 'vueltas; vueltas').split('; ').map((parte) => {
		const [nombre = '', lineas] = parte.split(' = ');
		return { mide: nombre, lineas };
	});
	// La que no apunta nada, por ejemplo, no pide el cuaderno: se queda con los primeros datos.
	const llama =
		c.opcional('llama') ?? `${funcion}(${nombres.slice(0, cuantosPide(suya, funcion)).join(', ')})`;
	const metodo = (cual: number, funcion: string, fuente: string, vista: string, otra: string) => {
		const { mide: nombre = 'vueltas', lineas } = mide[cual] ?? {};
		const cuenta =
			lineas === 'todas'
				? fuente.split('\n').flatMap((linea, i) => (/^\s/.test(linea) ? [i + 1] : []))
				: (lineas?.split(' + ').map(Number) ?? []);
		return {
			funcion,
			llamada: cual ? conHuecos(llama, nombres) : algoritmo.llamada,
			fuente,
			lineas: resaltar(vista),
			distintas: distintas(vista, otra),
			mide: nombre,
			cuenta
		} satisfies Metodo;
	};
	const entera = [...(con.length ? [extraerFunciones(todos, con, donde)] : []), suya].join('\n\n');
	/** Lo que usa la oficial, cuando casi todo su trabajo lo hace otra ya vista. */
	const usa = c.opcional('la-oficial-usa')?.split(', ') ?? [];
	const ayudas = usa.length ? [extraerFunciones(todos, usa, donde)] : [];
	const suFuente = [...ayudas, algoritmo.fuente].join('\n\n');
	const oficial = metodo(0, algoritmo.funcion, suFuente, deLaFicha, suya);
	const otra = metodo(1, funcion, entera, suya, deLaFicha);
	const cuantas = (que: 'lineas' | 'distintas') => oficial[que].length + otra[que].length;
	// Si casi todo es distinto, marcarlo no dice nada.
	if (cuantas('distintas') > (cuantas('lineas') * 2) / 3) oficial.distintas = otra.distintas = [];
	return {
		tipo: c.pedir('tipo'),
		oficial,
		otra,
		entradas: algoritmo.entradas,
		datos: c.pedir('datos').split('; ').map(separarDatos)
	};
}

/** Una pregunta sobre cuánto se gana, y cómo se mide. `importa` y `prepara` pueden repetirse. */
function leerVentaja(contenido: string, donde: string): Ventaja {
	const c = campos(contenido, donde);
	const todas = (clave: string) =>
		c.pares.flatMap(([suya, valor]) => (suya === clave ? [valor] : [])).join('\n');
	return {
		pregunta: enLinea(c.pedir('pregunta')),
		explicacion: enLinea(c.pedir('explicacion')),
		una: c.pedir('una'),
		otra: c.pedir('otra'),
		importa: todas('importa'),
		prepara: todas('prepara'),
		crece: c.pedir('crece'),
		con: c.pedir('con').split(', ').map(Number),
		hasta: Number(c.pedir('hasta'))
	};
}

/** «mcd(48, -18) = -6 → math.gcd(48, -18) = 6 | Desaparece | …». Lo que aparece no tiene antes. */
function leerDestino(linea: string, donde: string): Destino {
	const [casos = '', tipo, comentario = ''] = linea.split(' | ');
	const [ahora = '', antes] = casos.split(' → ').reverse();
	const partir = (caso: string) => {
		const corte = caso.lastIndexOf(' = ');
		return { expresion: caso.slice(0, corte), daba: caso.slice(corte + 3) };
	};
	const suyo = DESTINOS.find((destino) => destino === tipo);
	if (!suyo) throw new Error(`${donde}: «${tipo}» no es ninguno de ${DESTINOS.join(', ')}`);
	return {
		antes: antes === undefined ? null : partir(antes),
		expresion: partir(ahora).expresion,
		tipo: suyo,
		comentario: enLinea(comentario)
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
	let variante: Variante | null = null;
	let muestra: Muestra | null = null;
	/** Las líneas que traen las librerías que ya han salido. */
	const importa = new Set<string>();

	for (const parte of partes) {
		if (parte.type === 'space') continue;
		if (parte.type !== 'code') {
			// En la página ya hay un título principal: los de dentro son los siguientes.
			const suya = parte.type === 'heading' ? { ...parte, depth: 2 } : parte;
			destino.push({ tipo: 'texto', html: aHtml(suya, partes) });
			arreglo = null;
			continue;
		}
		const contenido = parte.text as string;
		switch (parte.lang) {
			case 'predecir': {
				const c = campos(contenido, donde);
				const predecir: Predecir = {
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
				};
				// La que sigue a una variante trata de ella, y después se miden las dos.
				destino.push(variante ? { tipo: 'medir', variante, predecir } : predecir);
				break;
			}
			case 'dibujo':
				destino.push({ tipo: 'dibujo', nombre: contenido });
				break;
			case 'respuesta': {
				const suyas = marked.lexer(contenido);
				destino.push({ tipo: 'respuesta', html: suyas.map((p) => aHtml(p, suyas)).join('') });
				break;
			}
			case 'lineas':
				destino.push({ tipo: 'lineas' });
				break;
			case 'python-nuevo':
				if (arreglo) arreglo.terminos = leerTerminos(contenido, donde);
				else destino.push({ tipo: 'python-nuevo', terminos: leerTerminos(contenido, donde) });
				break;
			case 'variante':
				variante = leerVariante(contenido, algoritmo, donde);
				destino.push({ tipo: 'variante', variante });
				break;
			case 'cambiar': {
				const c = campos(contenido, donde);
				const despues: Bloque[] = [];
				const oficial = codigos.get('solucion') ?? '';
				destino.push({
					tipo: 'cambiar',
					funcion: laQueSePide(c.pedir('casos'), oficial),
					inicio: codigos.get('inicio') ?? algoritmo.fuente,
					casos: c.pedir('casos'),
					pista: enLinea(c.pedir('pista')),
					solucion: resaltar(oficial),
					oficial,
					tuyo: c.opcional('tuyo'),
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
			case 'repaso': // va en su página
			case 'datos': // solo los leen las pruebas
				break;
			case 'python':
				muestra = {
					codigo: contenido,
					lineas: resaltar(contenido),
					salida: '',
					graficas: [],
					archivos: {}
				};
				for (const [linea] of contenido.matchAll(/^(?:import|from) .+$/gm)) importa.add(linea);
				destino.push({ tipo: 'muestra', muestra });
				break;
			case 'salida':
				if (!muestra) throw new Error(`${donde}: «salida» va después de su código`);
				muestra.salida = contenido;
				break;
			case 'ventaja':
				destino.push({ tipo: 'ventaja', ventaja: leerVentaja(contenido, donde) });
				break;
			case 'destinos':
				destino.push({
					tipo: 'destinos',
					importa: [...importa].join('\n'),
					destinos: contenido.split('\n').map((linea) => leerDestino(linea, donde))
				});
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
							fuente: algoritmo.fuente,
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
					funcion: '',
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
				arreglo.funcion = contenido.split(', ')[0] ?? '';
				arreglo.fuente = deVariantes(contenido, donde);
				arreglo.lineas = resaltar(arreglo.fuente);
				const nuevas = distintas(arreglo.fuente, algoritmo.fuente);
				// Si es otro método, no tiene sentido decir qué líneas cambian.
				if (nuevas.length < arreglo.lineas.length / 2) arreglo.nuevas = nuevas;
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
		.replace(/href="(?!https?:)/g, 'href="@') // las páginas de Consulta: `libreria/math`
		.replace(/<table>.*?<\/table>/gs, envolver);
}

/** En un teléfono, las anchas se desplazan. A esas hay que poder llegar con el teclado. */
function envolver(tabla: string) {
	const columnas = tabla.match(/<th[ >]/g)?.length ?? 0;
	const teclado = columnas > 5 ? ' tabindex="0" role="group" aria-label="Tabla ancha"' : '';
	return `<div class="rueda"${teclado}>${tabla}</div>`;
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
	const acompanan = datos.opcional('acompañan')?.split(', ') ?? [];
	const fuente = extraerFunciones(modulos[`/algoritmos/etapa_${etapa}.py`] ?? '', funciones, ruta);
	const lineas = resaltar(fuente);
	const bloque = (nombre: string) =>
		new RegExp(`\`\`\`${nombre}\\n([\\s\\S]*?)\\n\`\`\``).exec(contenido)?.[1] ?? null;

	const explicadas = campos(bloque('lineas') ?? '', ruta);
	const entradas = datos
		.pedir('entradas')
		.split(/, (?=\w+ = )/)
		.map((entrada) => {
			const [nombre = '', valor = ''] = entrada.split(' = ');
			return { nombre, valor };
		});
	const nombres = entradas.map(({ nombre }) => nombre);
	const algoritmo: Algoritmo = {
		funcion,
		llamada: conHuecos(datos.opcional('llamada') ?? `${funcion}(${nombres.join(', ')})`, nombres),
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
		entradas,
		guion: {
			invariante: datos.opcional('invariante'),
			observar: datos.opcional('observar'),
			frases: bloque('frases') ?? '',
			pregunta: bloque('pregunta'),
			comparar: bloque('comparar'),
			curva: datos.opcional('curva'),
			entera: datos.opcional('entera'),
			ademas: datos.opcional('ademas')
		},
		comparar: leerComparar(bloque('comparar'), ruta),
		columnas: datos.opcional('columnas')?.split(', ') ?? null
	};

	const titulo = (cabecera.split('\n')[0] ?? '').replace('# ', '');
	const repaso = campos(bloque('repaso') ?? '', ruta);

	const porTitulo = new Map(
		secciones.map((seccion) => {
			const corte = seccion.indexOf('\n');
			return [seccion.slice(0, corte), seccion.slice(corte)];
		})
	);
	const pasos = PASOS.map(({ id, titulo }): Ficha['pasos'][number] => {
		const seccion = porTitulo.get(titulo);
		if (seccion === undefined) throw new Error(`${ruta}: falta el paso «${titulo}»`);
		if (id !== 'resolver') {
			const bloques = leerPaso(seccion, algoritmo, ruta);
			if (id === 'ejecutar') bloques.push({ tipo: 'ejecutar' });
			return { id, bloques };
		}
		const [texto = '', ...suyos] = seccion.split(/^### /m);
		const rota = suyos.find((trozo) => trozo.includes('\n```rompe\n'));
		const problemas = suyos.filter((trozo) => trozo !== rota).map((p) => leerProblema(p, ruta));
		const romper = rota ? leerRompible(rota, ruta, algoritmo) : null;
		return {
			id,
			bloques: [...leerPaso(texto, algoritmo, ruta), { tipo: 'problemas', problemas, romper }]
		};
	});

	const modulo = modulos[`/algoritmos/etapa_${etapa}.py`] ?? '';
	const acompanantes = new Map(
		acompanan.map((nombre) => [nombre, extraerFunciones(modulo, [nombre], ruta)])
	);
	for (const bloque of pasos.flatMap(({ bloques }) => bloques)) {
		if (bloque.tipo !== 'limite') continue;
		for (const caso of bloque.casos) {
			const suya = acompanantes.get(/\w+(?=\()/.exec(caso.expresion)?.[0] ?? '');
			if (suya) caso.fuente = suya;
		}
	}

	return {
		id,
		etapa: Number(etapa),
		titulo,
		resumen: enLinea(datos.pedir('resumen')),
		aprendes: enLinea(datos.pedir('aprendes')),
		siguiente: datos.opcional('siguiente') && enLinea(datos.pedir('siguiente')),
		algoritmo,
		repaso: {
			id,
			titulo,
			predecir: {
				tipo: 'predecir',
				pregunta: enLinea(repaso.pedir('pregunta')),
				comprobar: repaso.pedir('comprobar'),
				pista: enLinea(repaso.pedir('pista')),
				explicacion: enLinea(repaso.pedir('explicacion')),
				errores: {}
			},
			huecos: algoritmo.entradas.map(({ nombre }) => nombre),
			datos: repaso.pedir('con').split('; ').map(separarDatos),
			fuente,
			lineas
		},
		acompanan,
		funciones: [...funciones, ...acompanan].map((nombre) => ({
			nombre,
			codigo: extraerFunciones(modulo, [nombre], ruta)
		})),
		pasos
	};
}

export const fichas: Ficha[] = Object.entries(archivos)
	.sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true }))
	.map(([ruta, contenido]) => leerFicha(ruta, contenido));

export const breves = fichas.map(({ id, etapa, titulo, resumen, aprendes, algoritmo, pasos }) => ({
	id,
	etapa,
	titulo,
	resumen,
	aprendes,
	funcion: algoritmo.funcion,
	problemas: pasos
		.flatMap(({ bloques }) => bloques)
		.reduce((n, b) => n + (b.tipo === 'problemas' ? b.problemas.length + (b.romper ? 1 : 0) : 0), 0)
}));

/** Los algoritmos de la librería, cada uno con la primera ficha que lo explica. */
export const funciones = fichas
	.flatMap(({ id, titulo, funciones }) => funciones.map((una) => ({ ...una, id, titulo })))
	.filter(({ nombre }, i, todas) => todas.findIndex((otra) => otra.nombre === nombre) === i);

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
		escalon: leerProblema(secciones.get('Escalón')?.split(/^### /m)[1] ?? '', ruta),
		pista: seccion('Pista'),
		despues: seccion('Después'),
		solucion: resaltar(codigo('solucion') ?? '')
	};
}

export const cierres = Object.entries(archivosCierre).map(([ruta, contenido]) =>
	leerCierre(ruta, contenido)
);

export const cierresBreves = cierres.map(({ etapa, titulo }) => ({ etapa, titulo }));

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
/** Los algoritmos que trae `from algoritmos import *`, con el título de su etapa. */
export const porEtapas = etapas
	.map(({ titulo, fichas }) => ({
		titulo,
		algoritmos: funciones
			.filter(({ id }) => fichas.some((ficha) => ficha.id === id))
			.map(({ nombre }) => nombre)
	}))
	.filter(({ algoritmos }) => algoritmos.length);
