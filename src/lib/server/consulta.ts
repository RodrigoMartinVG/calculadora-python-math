/** Lo que enseña Consulta. Los textos están en `ayuda/`, y los ejemplos ya traen lo que dan. */
import { marked, type Token, type Tokens } from 'marked';
import type { Muestra, Paso } from '#lib/fichas.ts';
import { RUTAS } from '#lib/consulta/rutas.ts';
import { ancla } from '#lib/texto.ts';
import { fichas, funciones } from './fichas.ts';
import { resaltar } from '#lib/resaltar.ts';

const textos = import.meta.glob<string>(['/ayuda/**/*.md', '/algoritmos/ayuda.py'], {
	query: '?raw',
	import: 'default',
	eager: true
});
const archivo = (ruta: string) => {
	const texto = textos[ruta];
	if (texto === undefined) throw new Error(`No existe ${ruta}`);
	return texto;
};
/** Los archivos de una carpeta de `ayuda/`, por su nombre sin `.md`. */
const carpeta = (nombre: string) =>
	Object.keys(textos)
		.map((ruta) => new RegExp(`^/ayuda/${nombre}/(.+)\\.md$`).exec(ruta)?.[1])
		.filter((nombre) => nombre !== undefined);

/** Los enlaces entre páginas de Consulta se escriben como `algoritmo/mcd`: se marcan con una @. */
const marcar = (html: string) => html.replace(/href="(?!https?:)/g, 'href="@');
const enLinea = (texto: string) => marcar(marked.parseInline(texto, { async: false }));
const aHtml = (partes: Token[]) => marcar(marked.parser(partes));
const sinMarcas = (html: string) =>
	html
		.replace(/<[^>]+>/g, '')
		.replaceAll('&lt;', '<')
		.replaceAll('&gt;', '>')
		.replaceAll('&quot;', '"')
		.replaceAll('&#39;', "'")
		.replaceAll('&amp;', '&');

/** Parte un documento por sus títulos de un nivel. Lo que va delante del primero queda aparte. */
function trocear(partes: Token[], nivel: number) {
	const antes: Token[] = [];
	const trozos: { titulo: string; partes: Token[] }[] = [];
	for (const parte of partes) {
		if (parte.type === 'heading' && parte.depth === nivel)
			trozos.push({ titulo: parte.text as string, partes: [] });
		else (trozos.at(-1)?.partes ?? antes).push(parte);
	}
	return { antes, trozos };
}

/** El nombre de una página, sus datos («clave: valor») y lo demás. */
function abrir(ruta: string) {
	const [titulo, datos, ...partes] = marked
		.lexer(archivo(ruta))
		.filter(({ type }) => type !== 'space');
	if (titulo?.type !== 'heading' || datos?.type !== 'paragraph')
		throw new Error(`${ruta}: tiene que empezar con su título y sus datos`);
	const campos = new Map(
		(datos.text as string).split('\n').map((linea) => {
			const corte = linea.indexOf(':');
			return [linea.slice(0, corte), linea.slice(corte + 1).trim()];
		})
	);
	return {
		titulo: titulo.text as string,
		partes,
		pedir(clave: string) {
			const valor = campos.get(clave);
			if (valor === undefined) throw new Error(`${ruta}: falta «${clave}»`);
			return valor;
		},
		lista: (clave: string) => campos.get(clave)?.split(', ').filter(Boolean) ?? []
	};
}

export interface Ejemplo extends Muestra {
	/** Lo que va detrás de # para llegar a él. */
	id: string;
	titulo: string;
	/** La primera frase, para saber qué es sin abrirlo. */
	breve: string;
	texto: string;
}

/** Un apartado con código: el texto de antes, los archivos que usa, lo que da y lo que dibuja. */
function ejemplo(titulo: string, partes: Token[], donde: string): Ejemplo {
	const codigos = partes.flatMap((p) =>
		p.type === 'code' ? [[p.lang as string, p.text as string] as const] : []
	);
	const codigo = codigos.find(([lenguaje]) => lenguaje === 'python')?.[1];
	if (!codigo) throw new Error(`${donde}: falta el código de «${titulo}»`);
	const primero =
		(partes.find(({ type }) => type === 'paragraph') as { text: string } | undefined)?.text ?? '';
	const imagenes = partes.flatMap((p) =>
		p.type === 'paragraph'
			? (p.tokens ?? []).filter((otro): otro is Tokens.Image => otro.type === 'image')
			: []
	);
	return {
		id: ancla(titulo),
		titulo,
		breve: enLinea(/^.+?\.(?= |$)/.exec(primero)?.[0] ?? primero),
		texto: aHtml(
			partes.filter(
				(p) =>
					p.type !== 'code' &&
					p.type !== 'space' &&
					!(p.type === 'paragraph' && p.tokens?.[0]?.type === 'image')
			)
		),
		codigo,
		lineas: resaltar(codigo),
		salida: codigos.find(([lenguaje]) => lenguaje === 'salida')?.[1] ?? '',
		graficas: imagenes.map((p) => ({ archivo: p.href, describe: p.text })),
		archivos: Object.fromEntries(
			codigos.flatMap(([lenguaje, contenido]) =>
				lenguaje.startsWith('archivo ')
					? [[lenguaje.slice('archivo '.length), `${contenido}\n`]]
					: []
			)
		)
	};
}

/** Lo que las fichas van explicando de Python, en el orden en que aparece, y en qué paso. */
const terminos = fichas.flatMap(({ id, titulo, etapa, pasos }) =>
	pasos.flatMap(({ id: paso, bloques }) =>
		bloques
			.flatMap((bloque) => {
				if (bloque.tipo === 'python-nuevo') return bloque.terminos;
				if (bloque.tipo !== 'limite') return [];
				return bloque.casos.flatMap(({ arreglo }) => arreglo?.terminos ?? []);
			})
			.filter(({ termino }) => !termino.startsWith('Nada'))
			.map((termino) => ({
				...termino,
				etapa,
				ficha: id,
				tituloFicha: titulo,
				paso
			}))
	)
);

const ORDEN = [
	'numeros',
	'primos',
	'restos',
	'listas',
	'estructuras',
	'grupos',
	'textos',
	'azar',
	'matrices',
	'funciones',
	'formulas',
	'movimiento',
	'senales',
	'redes',
	'datos',
	'python'
];

export const temas = ORDEN.map((id) => {
	const ruta = `/ayuda/temas/${id}.md`;
	const { titulo, partes, pedir, lista } = abrir(ruta);
	const { antes, trozos } = trocear(partes, 1);
	const recetas = (suyas: Token[]) =>
		trocear(suyas, 2).trozos.map((trozo) => ejemplo(trozo.titulo, trozo.partes, ruta));
	const { antes: texto, trozos: sueltas } = trocear(antes, 2);
	return {
		id,
		titulo,
		resumen: pedir('resumen'),
		algoritmos: lista('algoritmos'),
		librerias: lista('librerias'),
		texto: aHtml(texto),
		/** Las recetas, por grupos. Los temas cortos tienen uno solo, sin nombre. */
		grupos: [
			...(sueltas.length ? [{ titulo: '', recetas: recetas(antes) }] : []),
			...trozos.map((grupo) => ({ titulo: grupo.titulo, recetas: recetas(grupo.partes) }))
		],
		terminos:
			id === 'python'
				? [...new Set(terminos.map(({ etapa }) => etapa))].map((etapa) => ({
						etapa,
						terminos: terminos
							.filter((termino) => termino.etapa === etapa)
							.map((termino, i) => ({ ...termino, id: `etapa-${etapa}-${i + 1}` }))
					}))
				: []
	};
});

/** «math.floor(x) y math.ceil(x)» habla de dos funciones: math.floor y math.ceil. */
const nombresDe = (titulo: string) =>
	titulo
		.replace(/\(.*?\)|\[.*?\]/g, '')
		.split(/, | y | e /)
		.filter((nombre) => /^[A-Za-z_][\w.]+$/.test(nombre));

const LARGAS = ['Lo principal', 'Tareas completas', 'Dónde se tropieza'];

export const librerias = carpeta('librerias')
	.map((nombre) => {
		const ruta = `/ayuda/librerias/${nombre}.md`;
		const { titulo, partes, pedir, lista } = abrir(ruta);
		if (titulo !== nombre) throw new Error(`${ruta}: su título es ${titulo}`);
		const { antes, trozos } = trocear(partes, 2);
		const trozo = (cual: string) => trozos.find((otro) => otro.titulo === cual)?.partes;
		const primero = trozo('Para empezar');
		if (!primero) throw new Error(`${ruta}: falta «Para empezar»`);
		const dentro = trozo('Por dentro');
		return {
			nombre,
			resumen: pedir('resumen'),
			pesa: pedir('pesa'),
			documentacion: pedir('documentacion'),
			/** Con qué nombre se suele importar, si no es el suyo. */
			corto: lista('corto')[0] ?? '',
			texto: aHtml(antes),
			cuando: aHtml(trozo('Cuándo usarla') ?? []),
			primero: ejemplo('Para empezar', primero, ruta),
			apartados: LARGAS.flatMap((cual) => {
				const partes = trozo(cual);
				if (!partes) return [];
				return [
					{
						titulo: cual,
						ejemplos: trocear(partes, 3).trozos.map((t) => {
							const uno = ejemplo(t.titulo, t.partes, ruta);
							return { ...uno, nombres: cual === 'Lo principal' ? nombresDe(t.titulo) : [] };
						})
					}
				];
			}),
			dentro: dentro ? ejemplo('Por dentro', dentro, ruta) : null,
			ademas: aHtml(trozo('Además') ?? [])
		};
	})
	.sort((a, b) => a.nombre.localeCompare(b.nombre));
export type LibreriaExplicada = (typeof librerias)[number];

/** Cómo se escribe para usarlo: `mcd(a, b)`. Una clase recibe lo que pide su `__init__`. */
function firmar(nombre: string, codigo: string): string {
	const desde = (que: string) => codigo.slice(codigo.indexOf(que));
	const suya = new RegExp(`^class ${nombre}(?:\\((\\w+)\\))?:`, 'm').exec(codigo);
	// Si sale de otra, como `Suma(Operacion)`, se crea igual que ella.
	if (suya?.[1]) return firmar(suya[1], codigo).replace(suya[1], nombre);
	const pide = suya
		? /def __init__\(self, (.+)\):/.exec(desde(`class ${nombre}:`))
		: /^def \w+\((.*)\):/.exec(desde(`def ${nombre}(`));
	return `${nombre}(${pide?.[1] ?? ''})`;
}

/** Lo que dice help(): qué hace, sus ejemplos y de qué no fiarse. */
const DICE = new Map(
	[...archivo('/algoritmos/ayuda.py').matchAll(/^ {4}"(\w+)": """([\s\S]*?)""",$/gm)].map(
		([, nombre = '', texto = '']) => [nombre, texto.split('\n\n')]
	)
);
const CUENTA = new Map(
	trocear(marked.lexer(archivo('/ayuda/algoritmos.md')), 2).trozos.map(({ titulo, partes }) => [
		titulo,
		partes
	])
);

const seguido = (texto: string) => texto.trim().replace(/\s+/g, ' ');
/** Lo que dice help() de una función: qué hace, sus ejemplos y de qué no fiarse. */
function dice(nombre: string) {
	const [hace, ejemplos, cuidado] = DICE.get(nombre) ?? [];
	if (!hace || !ejemplos || !cuidado) throw new Error(`A ${nombre} le falta la ayuda`);
	return {
		hace: seguido(hace),
		ejemplos: [...ejemplos.matchAll(/>>> (.+)\n([^>]+)/g)].map(([, pide = '', da = '']) => ({
			pide,
			da: seguido(da)
		})),
		cuidado: seguido(cuidado)
	};
}

/** Las otras versiones que enseña una ficha: las que se comparan y los arreglos. */
function versiones({ id: ficha, pasos }: (typeof fichas)[number]) {
	const version = (nombre: string, lineas: string[], clase: string, paso: Paso) => ({
		nombre,
		lineas,
		clase,
		ficha,
		paso,
		...dice(nombre)
	});
	const todas = pasos.flatMap(({ id: paso, bloques }) =>
		bloques.flatMap((bloque) => {
			if (bloque.tipo === 'variante') {
				const { tipo, otra } = bloque.variante;
				return version(otra.funcion, otra.lineas, tipo, paso);
			}
			if (bloque.tipo !== 'limite') return [];
			return bloque.casos.flatMap(({ arreglo }) =>
				arreglo?.funcion ? version(arreglo.funcion, arreglo.lineas, 'Arreglo', paso) : []
			);
		})
	);
	// Un mismo arreglo puede resolver dos casos.
	return [...new Map(todas.map((una) => [una.nombre, una])).values()];
}
const variantesDe = new Map(fichas.map((ficha) => [ficha.algoritmo.funcion, versiones(ficha)]));

export const algoritmos = funciones.map(({ nombre, id: ficha, titulo, codigo }) => {
	const donde = `/ayuda/algoritmos.md, ${nombre}`;
	const partes = CUENTA.get(nombre)?.filter(({ type }) => type !== 'space');
	const tema = temas.find(({ algoritmos }) => algoritmos.includes(nombre));
	if (!partes || !tema) throw new Error(`${donde}: le falta su página o su tema`);
	const datos = /^recibe: (.+)\nda: (.+)$/.exec((partes[0] as { text: string }).text);
	if (!datos) throw new Error(`${donde}: falta qué recibe y qué da`);
	return {
		nombre,
		firma: firmar(nombre, codigo),
		...dice(nombre),
		recibe: enLinea(datos[1] ?? ''),
		da: enLinea(datos[2] ?? ''),
		codigo,
		lineas: resaltar(codigo),
		variantes: variantesDe.get(nombre) ?? [],
		/** «En la práctica» habla del algoritmo de la ficha, y no de los que lo acompañan. */
		practica: variantesDe.has(nombre),
		python: ejemplo('En Python', partes.slice(1), donde),
		tema: { id: tema.id, titulo: tema.titulo },
		ficha,
		tituloFicha: titulo
	};
});
export type AlgoritmoExplicado = (typeof algoritmos)[number];

/** Cómo se llama el algoritmo de una ficha y qué hace, para tenerlo a la vista en sus pasos. */
export function oficial(funcion: string) {
	const hallado = algoritmos.find(({ nombre }) => nombre === funcion);
	if (!hallado) throw new Error(`${funcion} no está en Consulta`);
	const { nombre, firma, hace } = hallado;
	return { nombre, firma, hace };
}

/** Un tema con una línea de cada algoritmo y de cada librería. */
export function paginaTema(id: string) {
	const tema = temas.find((otro) => otro.id === id);
	if (!tema) return null;
	const buscar = <T extends { nombre: string }>(entre: T[], nombre: string) => {
		const hallado = entre.find((otro) => otro.nombre === nombre);
		if (!hallado) throw new Error(`El tema ${id} nombra ${nombre}, que no existe`);
		return hallado;
	};
	return {
		...tema,
		algoritmos: tema.algoritmos.map((nombre) => {
			const { firma, hace } = buscar(algoritmos, nombre);
			return { nombre, firma, hace };
		}),
		librerias: tema.librerias.map((nombre) => {
			const { resumen } = buscar(librerias, nombre);
			return { nombre, resumen };
		})
	};
}
export type Tema = NonNullable<ReturnType<typeof paginaTema>>;

export interface Entrada {
	texto: string;
	que:
		| 'Tema'
		| 'Algoritmo'
		| 'Variante'
		| 'Librería'
		| 'Función'
		| 'Cómo se hace'
		| 'Tropiezo'
		| 'Python';
	/** Una línea que dice qué es, o de dónde. */
	de: string;
	/** Su página dentro de Consulta, y lo que hay que abrir en ella. */
	ruta: string;
	/** Más palabras con las que se encuentra. */
	claves: string;
	/** Los nombres con los que sale en un código. */
	nombres?: string[];
	/** El nombre corto de una librería. */
	corto?: string;
}

const CLASE_DE: Record<string, Entrada['que']> = {
	'Lo principal': 'Función',
	'Dónde se tropieza': 'Tropiezo'
};

/** Todo lo que hay en Consulta, para buscarlo y para saber qué hay debajo del cursor. */
export const indice: Entrada[] = [
	...temas.map(({ id, titulo, resumen }): Entrada => ({
		texto: titulo,
		que: 'Tema',
		de: resumen,
		ruta: id,
		claves: ''
	})),
	...algoritmos.map(({ nombre, hace, cuidado, tituloFicha }): Entrada => ({
		texto: nombre,
		que: 'Algoritmo',
		de: hace,
		ruta: `algoritmo/${nombre}`,
		claves: `${tituloFicha} ${cuidado}`
	})),
	...algoritmos.flatMap(({ nombre: oficial, variantes }) =>
		variantes.map(({ nombre, hace, cuidado }): Entrada => ({
			texto: nombre,
			que: 'Variante',
			de: hace,
			ruta: `algoritmo/${oficial}#${nombre}`,
			claves: cuidado
		}))
	),
	...librerias.map(({ nombre, resumen, corto }): Entrada => ({
		texto: nombre,
		que: 'Librería',
		de: resumen,
		ruta: `libreria/${nombre}`,
		claves: '',
		corto
	})),
	...librerias.flatMap(({ nombre, apartados }) =>
		apartados.flatMap(({ titulo, ejemplos }) =>
			ejemplos.map((uno): Entrada => ({
				texto: uno.titulo,
				que: CLASE_DE[titulo] ?? 'Cómo se hace',
				de: `Con ${nombre}`,
				ruta: `libreria/${nombre}#${uno.id}`,
				claves: sinMarcas(uno.texto).trim(),
				...(uno.nombres.length ? { nombres: uno.nombres } : {})
			}))
		)
	),
	...temas.flatMap((tema) => [
		...tema.grupos.flatMap(({ recetas }) =>
			recetas.map((receta): Entrada => ({
				texto: receta.titulo,
				que: 'Cómo se hace',
				de: tema.titulo,
				ruta: `${tema.id}#${receta.id}`,
				claves: sinMarcas(receta.texto).trim()
			}))
		),
		...tema.terminos.flatMap(({ terminos }) =>
			terminos.map(({ id, termino, significado }): Entrada => ({
				texto: sinMarcas(termino),
				que: 'Python',
				de: sinMarcas(significado),
				ruta: `${tema.id}#${id}`,
				claves: ''
			}))
		)
	])
];

const repetida = indice.find(({ ruta }, i) => indice.findIndex((otra) => otra.ruta === ruta) < i);
if (repetida) throw new Error(`${repetida.ruta} está dos veces en Consulta`);
for (const ruta of RUTAS)
	if (!indice.some((entrada) => entrada.ruta === ruta))
		throw new Error(`Desde el laboratorio se enlaza ${ruta}, y no existe`);

/** Un cuaderno que explica el laboratorio: lo que va entre códigos son notas. */
export const paseo = marked
	.lexer(archivo('/ayuda/paseo.md'))
	.reduce<{ codigo: string; nota?: boolean }[]>((bloques, parte) => {
		const ultimo = bloques.at(-1);
		if (parte.type === 'code') bloques.push({ codigo: parte.text });
		else if (ultimo?.nota) ultimo.codigo += parte.raw;
		else if (parte.type !== 'space') bloques.push({ codigo: parte.raw, nota: true });
		return bloques;
	}, [])
	.map((bloque) => ({ ...bloque, codigo: bloque.codigo.trim() }));
