/**
 * Redes: puntos unidos por líneas. Se escriben sus líneas, `a-b, b-c`, con flecha o con un número si
 * los llevan. Los algoritmos son los de `networkx`.
 */
import { enPython as numeroEnPython } from './datos.ts';
import { valor } from './numeros.ts';
import {
	enRenglones,
	enumerar,
	frase,
	sola,
	textoDe,
	trozos,
	type Campo,
	type Datos,
	type Lectura,
	type Operacion,
	type Propio,
	type Respuesta
} from './operacion.ts';
import { Ilegible, leer, letras } from './papel.ts';

/* ---------- Leerlas ---------- */

interface Linea {
	a: string;
	b: string;
	/** Su número, como lo escribe Python. */
	mide?: string;
}
export interface Red extends Propio {
	puntos: string[];
	uniones: Linea[];
	/** Sus líneas tienen sentido: `a->b`. */
	flechas: boolean;
	/** Sus líneas llevan número. */
	numeros: boolean;
}
const MAX_PUNTOS = 100;
const MAX_LINEAS = 400;

const PUNTO = String.raw`[\p{L}\p{N}][\p{L}\p{N}_.']*(?: [\p{L}\p{N}_.']+)*`;
const UNE = String.raw`\s*(?:<[-–—−]+|[-–—−=]+>|[→⟶←]|[-–—−]+)\s*`;
const CADENA = new RegExp(`^(${PUNTO}(?:${UNE}${PUNTO})*)(?:\\s*:\\s*(.+))?$`, 'u');
/** `a-b: 2,5` lleva un decimal, y no dos cosas. */
function enPiezas(texto: string) {
	const piezas = texto
		.replace(/(:\s*[-−]?\d+),(\d+)(?=\s*(?:[,;\n]|$))/g, '$1.$2')
		.split(/[,;\n]/)
		.map((pieza) => pieza.trim())
		.filter(Boolean);
	// `a-b 3, b-c 2`: si todas acaban igual, es lo que mide cada línea, y no un punto «b 3».
	const sinPuntos = new RegExp(`^(${PUNTO}${UNE}\\p{L}[\\p{L}_]*) (\\d+(?:\\.\\d+)?)$`, 'u');
	return piezas.every((pieza) => sinPuntos.test(pieza))
		? piezas.map((pieza) => pieza.replace(sinPuntos, '$1: $2'))
		: piezas;
}
/** Si lo escrito son líneas que unen puntos. Una sola, `a-b`, también es una resta. */
export function pareceRed(texto: string) {
	const piezas = enPiezas(texto);
	const unen = piezas.filter(
		(pieza) => CADENA.test(pieza) && new RegExp(UNE, 'u').test(pieza.replace(/:.*/, ''))
	);
	// a->b->c no puede ser otra cosa.
	const conFlechas = (texto.match(/[-–—=]+>|[→⟶]/g) ?? []).length > 1;
	return (
		(piezas.length > 1 || conFlechas) &&
		piezas.every((pieza) => CADENA.test(pieza)) &&
		unen.length > 0
	);
}
export function leerRed(nombre: string, texto: string): Red {
	const limpio = texto
		.trim()
		.replace(/^\p{Lu}\s*=\s*/u, '')
		.replace(/^\{(.*)\}$/s, '$1');
	const piezas = enPiezas(limpio);
	if (!piezas.length) throw new Ilegible('Faltan sus líneas. Por ejemplo: a-b, b-c, c-a.');
	const puntos = new Set<string>();
	const uniones: Linea[] = [];
	let conFlecha = 0;
	for (const pieza of piezas) {
		const [, cadena, suyo] = CADENA.exec(pieza) ?? [];
		if (!cadena)
			throw new Ilegible(`No entiendo «${pieza}». Cada línea une dos puntos: a-b, o a->b.`);
		const signos = cadena.match(new RegExp(UNE, 'gu')) ?? [];
		const nombres = cadena.split(new RegExp(UNE, 'u'));
		for (const uno of nombres) puntos.add(uno);
		if (suyo && nombres.length !== 2)
			throw new Ilegible(`El número va con una sola línea: ${nombres[0]}-${nombres[1] ?? 'b'}: 3.`);
		for (const [i, signo] of signos.entries()) {
			let [a, b] = [nombres[i]!, nombres[i + 1]!];
			if (a === b)
				throw new Ilegible(`Una línea une dos puntos distintos, y ahí va de ${a} a ${a}.`);
			if (/[<←]/.test(signo)) [a, b] = [b, a];
			if (/[<>→⟶←]/.test(signo)) conFlecha++;
			uniones.push({ a, b, ...(suyo ? { mide: cuantoMide(suyo) } : {}) });
		}
	}
	const flechas = conFlecha > 0;
	if (flechas && conFlecha < uniones.length)
		throw new Ilegible('Unas líneas llevan flecha y otras no. Para ir y volver: a->b, b->a.');
	const medidas = uniones.filter(({ mide }) => mide !== undefined).length;
	if (medidas && medidas < uniones.length) {
		const { a, b } = uniones.find(({ mide }) => mide === undefined)!;
		throw new Ilegible(`A la línea de ${a} a ${b} le falta su número, o les sobra a las demás.`);
	}
	const suyas = sinRepetir(uniones, flechas);
	if (puntos.size > MAX_PUNTOS || suyas.length > MAX_LINEAS)
		throw new Ilegible(
			`Aquí caben ${MAX_PUNTOS} puntos y ${MAX_LINEAS} líneas. Con más, mejor en el cuaderno.`
		);
	return hacer(nombre, [...puntos], suyas, flechas);
}
function cuantoMide(texto: string) {
	const nodo = leer(texto);
	const suyo = letras(nodo).length ? null : valor(nodo);
	if (!suyo) throw new Ilegible(`Detrás de los dos puntos va un número, y «${texto}» no lo es.`);
	return numeroEnPython(suyo);
}
/** La misma línea, escrita dos veces, es una. Con dos números distintos no se sabe cuál. */
function sinRepetir(uniones: Linea[], flechas: boolean) {
	const puestas = new Map<string, Linea>();
	for (const una of uniones) {
		const clave = JSON.stringify(flechas ? [una.a, una.b] : [una.a, una.b].sort());
		const antes = puestas.get(clave);
		if (antes && antes.mide !== una.mide)
			throw new Ilegible(`La línea de ${una.a} a ${una.b} está dos veces, con números distintos.`);
		if (!antes) puestas.set(clave, una);
	}
	return [...puestas.values()];
}
const enPalabra = (nombre: string) =>
	/^(\p{L}|\d+)$/u.test(nombre) ? nombre : `\\text{${nombre.replaceAll('_', '\\_')}}`;
/** Si todos son números, lo son también en Python. */
const sonNumeros = (puntos: string[]) => puntos.every((uno) => /^\d+$/.test(uno));
const CABEN = 8;
function hacer(nombre: string, puntos: string[], uniones: Linea[], flechas: boolean): Red {
	const numeros = uniones.some(({ mide }) => mide !== undefined);
	const enPython = (uno: string) =>
		sonNumeros(puntos) ? String(Number(uno)) : JSON.stringify(uno);
	const unidos = new Set(uniones.flatMap(({ a, b }) => [a, b]));
	const sueltos = puntos.filter((uno) => !unidos.has(uno));
	const clase = flechas ? 'nx.DiGraph' : 'nx.Graph';
	const suyas = uniones.map(
		({ a, b, mide }) => `(${[enPython(a), enPython(b), ...(mide ? [mide] : [])].join(', ')})`
	);
	const conSuelto = sueltos.length
		? [enRenglones(`${nombre}.add_nodes_from([`, sueltos.map(enPython), '])')]
		: [];
	const todas = uniones.map(
		({ a, b, mide }) =>
			`${enPalabra(a)} ${flechas ? '{\\to}' : '\\text{–}'} ${enPalabra(b)}${mide ? `\\!: ${mide}` : ''}`
	);
	const escritas = [...todas, ...sueltos.map(enPalabra)];
	return {
		nombre,
		puntos,
		uniones,
		flechas,
		numeros,
		latex: (escritas.length > CABEN
			? [...escritas.slice(0, CABEN - 2), '\\ldots', escritas.at(-1)!]
			: escritas
		).join(',\\; '),
		dice:
			`Una red de ${cuantos(puntos.length, 'punto')} y ${cuantos(uniones.length, flechas ? 'flecha' : 'línea')}` +
			(numeros ? ', con su número' : ''),
		trae: ['import networkx as nx'],
		// Juntas: son una sola cosa, que se usa entera o no se usa.
		lineas: [
			(numeros || !suyas.length
				? [
						`${nombre} = ${clase}()`,
						...(suyas.length
							? [enRenglones(`${nombre}.add_weighted_edges_from([`, suyas, '])')]
							: []),
						...conSuelto
					]
				: [enRenglones(`${nombre} = ${clase}([`, suyas, '])'), ...conSuelto]
			).join('\n')
		]
	};
}
const cuantos = (n: number, una: string) => `${n} ${n === 1 ? una : `${una}s`}`;

/* ---------- Ayudas ---------- */

const una = ({ redes }: Datos) => redes[0]!;
const n = (d: Datos) => una(d).nombre;
const enunciado = (d: Datos) => una(d).latex;
const losDos = (d: Datos) =>
	d.redes.map(({ nombre, latex }) => `${nombre} = ${latex}`).join(',\\quad ');
/** Un punto dicho en un botón. */
const punto = (d: Datos, campo: string) => {
	const suyo = d.campos[campo];
	return suyo?.que === 'letra' ? suyo.nombre : '';
};
const enPython = (d: Datos, campo: string) =>
	sonNumeros(una(d).puntos) ? String(Number(punto(d, campo))) : JSON.stringify(punto(d, campo));
const noEsta =
	(...campos: string[]) =>
	(d: Datos) => {
		const falta = campos
			.map((campo) => punto(d, campo))
			.find((uno) => !una(d).puntos.includes(uno));
		if (falta === undefined) return '';
		const suyos = una(d).puntos;
		const estan = suyos.length > 12 ? '' : ` Están ${enumerar(suyos)}.`;
		return `En ${n(d)} no hay ningún punto «${falta}».${estan}`;
	};
/** A los que se llega desde cada punto. Sin mirar la flecha, con `deVuelta`. */
function vecinos({ uniones, flechas }: Red, de: string, deVuelta = !flechas) {
	return uniones.flatMap(({ a, b }) => (a === de ? [b] : deVuelta && b === de ? [a] : []));
}
function alcanza(red: Red, desde: string, deVuelta?: boolean) {
	const vistos = [desde];
	for (const uno of vistos)
		for (const otro of vecinos(red, uno, deVuelta)) if (!vistos.includes(otro)) vistos.push(otro);
	return vistos;
}
const estaEn = (punto: string, d: Datos) => una(d).puntos.includes(punto.trim());
const PRIMERO: Campo = {
	id: 'a',
	antes: 'de',
	de: 'a',
	palabra: true,
	segun: (d) => una(d).puntos[0]!,
	sigue: estaEn
};
const DESDE: Campo = { ...PRIMERO, antes: 'desde' };
/** El que queda más lejos: así el camino tiene algo que decir. */
const LEJOS: Campo = {
	id: 'b',
	antes: 'a',
	de: 'c',
	palabra: true,
	sigue: estaEn,
	segun: (d) => alcanza(una(d), una(d).puntos[0]!).at(-1)!
};
const sinFlechas = (d: Datos) =>
	d.redes.some(({ flechas }) => flechas) ? 'Eso se hace con líneas sin flecha: a-b.' : '';
/** Con las mismas líneas, aún pueden cambiar sus números o los puntos sueltos. */
function mismasLineas({ redes: [G, H] }: Datos) {
	const clave = ({ a, b, mide }: Linea) =>
		[...(G!.flechas ? [a, b] : [a, b].sort()), mide].join(' ');
	const deH = new Set(H!.uniones.map(clave));
	const numeros = G!.uniones.some((una) => !deH.has(clave(una)));
	const sueltos = [
		...G!.puntos.filter((uno) => !H!.puntos.includes(uno)),
		...H!.puntos.filter((uno) => !G!.puntos.includes(uno))
	];
	const deSueltos = sueltos.length ? `los puntos sueltos: ${enumerar(sueltos)}` : '';
	if (!numeros && !deSueltos) return 'En nada: tienen las mismas líneas.';
	const cambian = [numeros ? 'lo que miden' : '', deSueltos].filter(Boolean).join(', y ');
	return `Tienen las mismas líneas. ${deSueltos ? 'Cambian' : 'Cambia'} ${cambian}.`;
}
const conFlechas = (d: Datos) => (una(d).flechas ? '' : 'Eso se hace con flechas: a->b, b->c.');
const sinLineas = (d: Datos) => (una(d).uniones.length ? '' : `${n(d)} no tiene ninguna línea.`);
const textos = (lectura: Lectura) => trozos(lectura).map(textoDe);
const flecha = ({ flechas }: Red) => (flechas ? '→' : '–');
/** Un camino, en LaTeX. */
const enCamino = (puntos: string[]) => puntos.map(enPalabra).join(' \\to ');
const cifras = (texto: string) =>
	/\./.test(texto) ? String(Number(Number(texto).toPrecision(8))) : texto;

/* ---------- El dibujo ---------- */

const PINTA = 'import matplotlib.pyplot as plt';
interface Dibujo {
	/** De qué color va cada punto, en Python. */
	puntos?: string;
	/** Las líneas que se señalan, en Python. */
	lineas?: string;
	/** Cómo se llama la red, si no es la de siempre. */
	red?: string;
	/** Si no los lleva ella, sino otra. */
	numeros?: boolean;
}
/** Los puntos con su nombre dentro. Si no cabe, al lado. */
function dibujar(d: Datos, { puntos, lineas, red = n(d), ...resto }: Dibujo = {}) {
	const { numeros = una(d).numeros } = resto;
	const largos = d.redes.some((suya) => suya.puntos.some((uno) => uno.length > 3));
	const color = puntos ?? (lineas ? '"gray"' : '"C0"');
	return [
		`sitios = nx.spring_layout(${red}, weight=None, seed=4)`,
		...(largos
			? [
					`nx.draw_networkx(${red}, sitios, node_color=${color}, edge_color="gray", node_size=150, with_labels=False)`,
					'arriba = {punto: (x, y + 0.06) for punto, (x, y) in sitios.items()}',
					`nx.draw_networkx_labels(${red}, arriba, font_color=plt.rcParams["text.color"], verticalalignment="bottom")`
				]
			: [
					`nx.draw_networkx(${red}, sitios, node_color=${color}, edge_color="gray", font_color="white", node_size=500)`
				]),
		...(lineas
			? [
					`nx.draw_networkx_edges(${red}, sitios, ${lineas}, edge_color="C1", width=3${largos ? ', node_size=150' : ', node_size=500'})`
				]
			: []),
		...(numeros
			? [
					`numeros = nx.get_edge_attributes(${red}, "weight")`,
					`nx.draw_networkx_edge_labels(${red}, sitios, numeros, font_color=plt.rcParams["text.color"], bbox={"color": plt.rcParams["axes.facecolor"]}, rotate=False)`
				]
			: []),
		'plt.axis("off")',
		'plt.margins(0.15)',
		'plt.show()'
	];
}

/* ---------- Con una ---------- */

const peso = (d: Datos) => (una(d).numeros ? ', weight="weight"' : '');
const negativos = (d: Datos) => una(d).uniones.some(({ mide }) => mide?.startsWith('-'));
/** Yendo y viniendo por una línea negativa se acorta sin fin. */
const sinNegativos = (d: Datos) =>
	negativos(d) && !una(d).flechas
		? 'Hay un número negativo: al ir y volver por esa línea, el camino se acorta sin fin.'
		: '';
const SIN_FIN = {
	NetworkXUnbounded:
		'No hay uno más corto: una vuelta suma menos que 0, y cada vez que se da acorta.'
};
const metodo = (d: Datos) => (negativos(d) ? ', method="bellman-ford"' : '');
const CAMINO: Operacion = {
	id: 'camino',
	texto: 'Camino más corto',
	busca: ['Camino más corto en una red', 'dijkstra, ruta, grafo, distancia entre dos'],
	campos: [PRIMERO, LEJOS],
	titulo: (d) => `Camino más corto de ${punto(d, 'a')} a ${punto(d, 'b')}`,
	no: (d) => noEsta('a', 'b')(d) || sinNegativos(d),
	codigo(d) {
		const [a, b] = [enPython(d, 'a'), enPython(d, 'b')];
		return {
			trae: ['from itertools import pairwise', PINTA],
			lineas: [
				`camino = nx.shortest_path(${n(d)}, ${a}, ${b}${peso(d)}${metodo(d)})`,
				...(una(d).numeros ? [`mide = nx.path_weight(${n(d)}, camino, "weight")`] : []),
				'',
				...dibujar(d, {
					puntos: `["C1" if punto in camino else "gray" for punto in ${n(d)}]`,
					lineas: 'list(pairwise(camino))'
				}),
				una(d).numeros ? 'camino, mide' : 'camino'
			]
		};
	},
	enunciado,
	leer(lectura, d) {
		const conNumeros = una(d).numeros;
		const puntos = textos(conNumeros ? trozos(lectura)[0]! : lectura);
		const pasos = cuantos(puntos.length - 1, flechaOLinea(d));
		if (puntos.length === 1) return frase('Ya está ahí: no hay que moverse.');
		return {
			partes: [{ formula: enCamino(puntos), nombre: '\\text{Por}', signo: '\\;' }],
			notas: [
				conNumeros
					? `En total mide ${cifras(textoDe(trozos(lectura)[1]!))}, con ${pasos}.`
					: `Son ${pasos}, y con menos no se llega.`
			]
		};
	},
	falla({ tipo }, d) {
		if (tipo in SIN_FIN) return SIN_FIN.NetworkXUnbounded;
		if (tipo !== 'NetworkXNoPath') return '';
		const [a, b] = [punto(d, 'a'), punto(d, 'b')];
		return alcanza(una(d), a, true).includes(b)
			? `No se puede ir de ${a} a ${b} siguiendo las flechas.`
			: `No se puede ir de ${a} a ${b}: están en trozos distintos.`;
	}
};
const flechaOLinea = (d: Datos) => (una(d).flechas ? 'flecha' : 'línea');
const DISTANCIAS: Operacion = {
	id: 'distancias',
	texto: 'Distancias',
	busca: ['Distancias desde un punto de una red', 'dijkstra, anchura, grafo'],
	campos: [DESDE],
	titulo: (d) => `Distancias desde ${punto(d, 'a')}`,
	no: (d) => noEsta('a')(d) || sinNegativos(d),
	codigo: (d) => ({
		lineas: [
			`distancias = nx.shortest_path_length(${n(d)}, ${enPython(d, 'a')}${peso(d)}${metodo(d)})`,
			'sorted(distancias.items(), key=lambda pareja: pareja[1])'
		]
	}),
	enunciado,
	leer(lectura, d) {
		const filas = trozos(lectura).map(textos) as [string, string][];
		const sin = una(d).puntos.filter((uno) => !filas.some(([suyo]) => suyo === uno));
		return {
			partes: [],
			tabla: {
				cabeza: ['Punto', una(d).numeros ? 'Mide' : una(d).flechas ? 'Flechas' : 'Líneas'],
				filas: filas.map(([uno, mide]) => [uno, cifras(mide)])
			},
			notas: sin.length ? [`No se llega a ${enumerar(sin)}.`] : []
		};
	},
	falla: ({ tipo }) => (tipo in SIN_FIN ? SIN_FIN.NetworkXUnbounded : '')
};
/** Grupos de puntos, uno en cada línea. */
const enGrupos = (grupos: string[][]) => grupos.map((suyos) => `{${suyos.join(', ')}}`);
const TROZOS: Operacion = {
	id: 'trozos',
	texto: 'Trozos sueltos',
	busca: ['Trozos sueltos de una red', 'componentes conexas, grafo conexo'],
	titulo: (d) => `Trozos sueltos de ${n(d)}`,
	codigo: (d) => ({
		lineas: [
			`[sorted(trozo) for trozo in nx.${una(d).flechas ? 'weakly_' : ''}connected_components(${n(d)})]`
		]
	}),
	enunciado,
	leer(lectura) {
		const suyos = trozos(lectura).map(textos);
		if (suyos.length === 1) return { frase: 'No tiene: es de una pieza.', partes: [], notas: [] };
		return {
			frase: `Son ${suyos.length}, sin ninguna línea entre uno y otro.`,
			partes: [],
			lista: enGrupos(suyos),
			notas: []
		};
	}
};
const COLORES: Operacion = {
	id: 'colores',
	texto: 'Colorear',
	busca: ['Colorear una red', 'colores, grafo, número cromático, bipartito'],
	titulo: (d) => `Colores para ${n(d)}`,
	no: (d) => (una(d).puntos.length > 10 * 8 ? 'Con tantos puntos, mejor en el cuaderno.' : ''),
	codigo(d) {
		const red = una(d).flechas ? 'sin_flechas' : n(d);
		return {
			trae: [PINTA],
			lineas: [
				...(una(d).flechas ? [`sin_flechas = ${n(d)}.to_undirected()`] : []),
				`color = nx.greedy_color(${red}, strategy="DSATUR")  # los más difíciles, primero`,
				`unidos = max(nx.find_cliques(${red}), key=len)  # el mayor grupo de todos con todos`,
				'',
				...dibujar(d, { puntos: `[f"C{color[punto]}" for punto in ${n(d)}]` }),
				`sorted(color.items()), len(unidos), nx.is_bipartite(${red})`
			]
		};
	},
	enunciado,
	leer(lectura) {
		const [colores, unidos, enDos] = trozos(lectura) as [Lectura, Lectura, Lectura];
		const grupos: string[][] = [];
		for (const [uno, cual] of trozos(colores).map(textos)) (grupos[Number(cual)] ??= []).push(uno!);
		// Todos con todos necesitan uno cada uno. Y si con dos no se puede, hacen falta tres.
		const minimo = Math.max(Number(textoDe(unidos)), textoDe(enDos) === 'True' ? 1 : 3);
		const seSabe = minimo === grupos.length;
		return {
			frase: `${grupos.length === 1 ? 'Basta un color' : `Con ${grupos.length} colores`}, y no hay dos puntos unidos del mismo.`,
			partes: [],
			lista: enGrupos(grupos),
			notas: [
				seSabe
					? grupos.length > 1
						? 'Con menos no se puede.'
						: 'No hay ninguna línea.'
					: `Quizá se pueda con menos: seguro que hacen falta ${minimo}.`
			]
		};
	}
};
const GRADOS: Operacion = {
	id: 'grados',
	texto: 'Cuántas líneas tiene cada punto',
	busca: ['Cuántas líneas tiene cada punto de una red', 'grado, vértices, nodos, grafo'],
	mas: true,
	titulo: (d) => `Cuántas ${flechaOLinea(d)}s tiene cada punto de ${n(d)}`,
	codigo: (d) => ({
		lineas: una(d).flechas
			? [
					`[(punto, ${n(d)}.in_degree(punto), ${n(d)}.out_degree(punto)) for punto in sorted(${n(d)})]`
				]
			: [`sorted(${n(d)}.degree, key=lambda pareja: -pareja[1])`]
	}),
	enunciado,
	leer: (lectura, d) => ({
		partes: [],
		tabla: {
			cabeza: una(d).flechas ? ['Punto', 'Entran', 'Salen'] : ['Punto', 'Líneas'],
			filas: trozos(lectura).map(textos)
		},
		notas: []
	})
};
/** Cada vuelta, hasta volver al primero. */
const enVuelta = (puntos: string[], signo: string) => [...puntos, puntos[0]!].join(signo);
const VUELTAS: Operacion = {
	id: 'vueltas',
	texto: 'Vueltas',
	busca: ['Vueltas de una red', 'ciclos, circuitos, grafo, árbol'],
	mas: true,
	titulo: (d) => `Vueltas de ${n(d)}`,
	codigo: (d) =>
		una(d).flechas
			? {
					trae: ['from itertools import islice'],
					lineas: [`list(islice(nx.simple_cycles(${n(d)}), 50))  # puede haber muchísimas`]
				}
			: { lineas: [`nx.cycle_basis(${n(d)})`] },
	enunciado,
	leer(lectura, d) {
		const vueltas = trozos(lectura).map(textos);
		const { flechas } = una(d);
		if (!vueltas.length)
			return {
				frase: flechas
					? 'No tiene: siguiendo las flechas nunca se vuelve.'
					: alcanza(una(d), una(d).puntos[0]!).length === una(d).puntos.length
						? 'No tiene: es un árbol.'
						: 'No tiene: cada trozo es un árbol.',
				partes: [],
				notas: []
			};
		return {
			partes: [],
			lista: vueltas.map((una) => enVuelta(una, flechas ? '→' : '–')),
			notas: [
				flechas
					? vueltas.length === 50
						? 'Son las 50 primeras: puede haber más.'
						: vueltas.length === 1
							? 'Solo hay una.'
							: `Son ${vueltas.length}.`
					: vueltas.length === 1
						? 'Solo hay una.'
						: 'Las demás salen de juntar estas.'
			]
		};
	}
};
const ARBOL: Operacion = {
	id: 'arbol',
	texto: 'Unirlo todo con lo mínimo',
	busca: ['Unir una red con lo mínimo', 'árbol de expansión mínima, kruskal, prim, recubridor'],
	mas: true,
	titulo: (d) => `Lo mínimo que une ${n(d)}`,
	no: (d) => sinFlechas(d) || sinLineas(d),
	codigo: (d) => ({
		trae: [PINTA],
		lineas: [
			`arbol = nx.minimum_spanning_tree(${n(d)})`,
			'',
			...dibujar(d, { lineas: 'arbol.edges' }),
			...(una(d).numeros
				? ['sorted(arbol.edges), arbol.size("weight")']
				: ['sorted(arbol.edges), arbol.size()'])
		]
	}),
	enunciado,
	leer(lectura, d) {
		const [lineas, mide] = trozos(lectura) as [Lectura, Lectura];
		const suyas = trozos(lineas).map(textos);
		const deUna = suyas.length === una(d).puntos.length - 1;
		return {
			partes: [],
			lista: suyas.map((linea) => linea.join('–')),
			notas: [
				una(d).numeros
					? `En total mide ${cifras(textoDe(mide))}, con ${cuantos(suyas.length, 'línea')}.`
					: `Con ${cuantos(suyas.length, 'línea')} basta: todas miden lo mismo.`,
				...(deUna ? [] : ['Hay trozos sueltos: une cada uno por su lado.'])
			]
		};
	}
};
const recorrer = (
	id: string,
	texto: string,
	busca: [string, string],
	linea: (red: string, a: string) => string,
	como: string
): Operacion => ({
	id,
	texto,
	busca,
	mas: true,
	campos: [DESDE],
	titulo: (d) => `${n(d)}, ${texto[0]!.toLowerCase()}${texto.slice(1)} desde ${punto(d, 'a')}`,
	no: noEsta('a'),
	codigo: (d) => ({ lineas: [linea(n(d), enPython(d, 'a'))] }),
	enunciado,
	leer(lectura, d) {
		const suyos = textos(lectura);
		const sin = una(d).puntos.filter((uno) => !suyos.includes(uno));
		return {
			partes: [{ formula: suyos.map(enPalabra).join(',\\; ') }],
			notas: [como, ...(sin.length ? [`No se llega a ${enumerar(sin)}.`] : [])]
		};
	}
});
const ANCHURA = recorrer(
	'anchura',
	'Recorrer en anchura',
	['Recorrer una red en anchura', 'bfs, grafo, por capas'],
	(red, a) => `[${a}] + [hasta for _, hasta in nx.bfs_edges(${red}, ${a}, sort_neighbors=sorted)]`,
	'Primero los de al lado, después los de al lado de esos. Si hay varios, por orden.'
);
const PROFUNDIDAD = recorrer(
	'profundidad',
	'Recorrer en profundidad',
	['Recorrer una red en profundidad', 'dfs, grafo'],
	(red, a) => `list(nx.dfs_preorder_nodes(${red}, ${a}, sort_neighbors=sorted))`,
	'Sigue hasta que no puede más, y entonces vuelve atrás. Si hay varios, por orden.'
);
const haySueltos = ({ puntos, uniones }: Red) =>
	puntos.some((uno) => !uniones.some(({ a, b }) => a === uno || b === uno));
/** Los puntos que no dejan pasar una vez por cada línea. */
function impares(red: Red) {
	const veces = (uno: string) =>
		red.uniones.filter(({ a }) => a === uno).length +
		(red.flechas ? -1 : 1) * red.uniones.filter(({ b }) => b === uno).length;
	return red.puntos.filter((uno) => (red.flechas ? veces(uno) : veces(uno) % 2));
}
const EULER: Operacion = {
	id: 'euler',
	texto: 'Pasar una vez por cada línea',
	busca: [
		'Pasar una vez por cada línea de una red',
		'euler, königsberg, grafo, sin levantar el lápiz'
	],
	mas: true,
	titulo: (d) => `Una vez por cada ${flechaOLinea(d)} de ${n(d)}`,
	no: sinLineas,
	codigo: (d) => ({
		lineas: [
			// Un punto sin líneas no estorba, pero networkx diría que la red está en dos trozos.
			...(impares(una(d)).length < 3 && haySueltos(una(d))
				? [
						'# Los puntos sin ninguna línea no cuentan.',
						`con_lineas = ${n(d)}.edge_subgraph(${n(d)}.edges)`,
						'pasos = list(nx.eulerian_path(con_lineas))'
					]
				: [`pasos = list(nx.eulerian_path(${n(d)}))`]),
			'[pasos[0][0]] + [hasta for _, hasta in pasos]'
		]
	}),
	enunciado,
	leer(lectura) {
		const puntos = textos(lectura);
		return {
			partes: [{ formula: enCamino(puntos), nombre: '\\text{Por}', signo: '\\;' }],
			notas: [
				puntos[0] === puntos.at(-1)
					? 'Acaba donde empezó: se puede salir de cualquier punto.'
					: 'Tiene que empezar en uno de esos dos extremos, y acabar en el otro.'
			]
		};
	},
	falla({ tipo }, d) {
		if (tipo !== 'NetworkXError') return '';
		const suyos = impares(una(d));
		if (una(d).flechas)
			return suyos.length
				? `No se puede: en ${enumerar(suyos)} no entran tantas flechas como salen.`
				: 'No se puede: sus flechas están en trozos distintos.';
		return suyos.length > 2
			? `No se puede: ${enumerar(suyos)} tienen un número impar de líneas, y como mucho pueden ser dos.`
			: 'No se puede: sus líneas están en trozos distintos.';
	}
};
const PARTEN: Operacion = {
	id: 'parten',
	texto: 'Qué la parte en dos',
	busca: ['Qué parte una red en dos', 'puentes, puntos de articulación, de corte, grafo'],
	mas: true,
	titulo: (d) => `Qué parte ${n(d)} en dos`,
	no: (d) => sinFlechas(d) || sinLineas(d),
	codigo: (d) => ({
		trae: [PINTA],
		lineas: [
			`lineas = sorted(nx.bridges(${n(d)}))`,
			`puntos = sorted(nx.articulation_points(${n(d)}))`,
			'',
			...dibujar(d, {
				puntos: `["C1" if punto in puntos else "gray" for punto in ${n(d)}]`,
				lineas: 'lineas'
			}),
			'lineas, puntos'
		]
	}),
	enunciado,
	leer(lectura) {
		const [lineas, puntos] = trozos(lectura) as [Lectura, Lectura];
		const [deLineas, dePuntos] = [trozos(lineas).map(textos), textos(puntos)];
		if (!deLineas.length && !dePuntos.length)
			return {
				frase: 'Nada: si se quita una línea o un punto, sigue de una pieza.',
				partes: [],
				notas: []
			};
		return {
			frase: 'Si se quita uno de estos, lo que queda se parte.',
			partes: [],
			tabla: {
				cabeza: ['Puntos', 'Líneas'],
				filas: [
					[
						dePuntos.join(', ') || 'Ninguno',
						deLineas.map((linea) => linea.join('–')).join(', ') || 'Ninguna'
					]
				]
			},
			notas: []
		};
	}
};
/** Una vuelta, siguiendo las flechas. */
function unaVuelta(red: Red): string[] {
	for (const inicio of red.puntos) {
		const de = new Map<string, string>();
		const vistos = [inicio];
		for (const uno of vistos)
			for (const otro of vecinos(red, uno)) {
				if (otro === inicio) {
					const camino = [uno];
					while (camino[0] !== inicio) camino.unshift(de.get(camino[0]!)!);
					return camino;
				}
				if (vistos.includes(otro)) continue;
				vistos.push(otro);
				de.set(otro, uno);
			}
	}
	return [];
}
const EN_ORDEN: Operacion = {
	id: 'en_orden',
	texto: 'Poner en orden',
	busca: [
		'Poner en orden una red con flechas',
		'orden topológico, dependencias, requisitos, grafo'
	],
	mas: true,
	titulo: (d) => `Los puntos de ${n(d)}, en orden`,
	no: conFlechas,
	codigo: (d) => ({ lineas: [`list(nx.lexicographical_topological_sort(${n(d)}))`] }),
	enunciado,
	leer: (lectura) => ({
		partes: [{ formula: textos(lectura).map(enPalabra).join(',\\; ') }],
		notas: ['Todas las flechas van hacia delante. Puede haber otros órdenes que también valgan.']
	}),
	falla: ({ tipo }, d) =>
		tipo === 'NetworkXUnfeasible'
			? `No se puede: hay una vuelta, ${enVuelta(unaVuelta(una(d)), ' → ')}.`
			: ''
};
const IDA_Y_VUELTA: Operacion = {
	id: 'ida_y_vuelta',
	texto: 'Grupos de ida y vuelta',
	busca: ['Grupos de ida y vuelta de una red', 'componentes fuertemente conexas, grafo dirigido'],
	mas: true,
	titulo: (d) => `Grupos de ida y vuelta de ${n(d)}`,
	no: conFlechas,
	codigo: (d) => ({
		lineas: [`sorted(sorted(grupo) for grupo in nx.strongly_connected_components(${n(d)}))`]
	}),
	enunciado,
	leer(lectura) {
		const grupos = trozos(lectura).map(textos);
		return {
			...(grupos.length === 1
				? { frase: 'Uno solo: se puede ir de cualquier punto a cualquier otro.' }
				: { lista: enGrupos(grupos) }),
			partes: [],
			notas: grupos.length > 1 ? ['Dentro de cada uno se puede ir y volver. Entre dos, no.'] : []
		};
	}
};
const MATRIZ: Operacion = {
	id: 'matriz',
	texto: 'Como matriz',
	busca: ['Matriz de una red', 'adyacencia, grafo'],
	mas: true,
	titulo: (d) => `${n(d)}, como matriz`,
	no: (d) => (una(d).puntos.length > 12 ? 'Con más de 12 puntos no cabe.' : ''),
	codigo(d) {
		const enteros = una(d).uniones.every(({ mide = '1' }) => /^-?\d+$/.test(mide));
		return {
			lineas: [
				`nx.to_numpy_array(${n(d)}, nodelist=sorted(${n(d)})${enteros ? ', dtype=int' : ''})`
			]
		};
	},
	enunciado,
	leer: (lectura, d) =>
		sola(
			lectura,
			`Las filas y las columnas van por orden: ${ordenar(una(d).puntos).join(', ')}.`,
			!una(d).numeros
				? 'Un 1 es que hay línea, y un 0, que no.'
				: una(d).uniones.some(({ mide }) => Number(mide) === 0)
					? 'Un 0 es que no hay línea, o que la hay y mide 0.'
					: 'Un 0 es que no hay línea.'
		)
};
const ordenar = (puntos: string[]) =>
	sonNumeros(puntos) ? puntos.toSorted((a, b) => Number(a) - Number(b)) : puntos.toSorted();
const DIBUJAR: Operacion = {
	id: 'dibujar',
	texto: 'Dibujar',
	busca: ['Dibujar una red', 'grafo'],
	titulo: (d) => `${n(d)}, dibujada`,
	codigo: (d) => ({ trae: [PINTA], lineas: dibujar(d) }),
	enunciado,
	leer: () => ({ partes: [], notas: [] })
};
/** Una cuenta que solo se hace en «Ver todo». */
const contar = (
	id: string,
	texto: string,
	linea: (red: string) => string,
	leer: (lectura: Lectura, d: Datos) => Respuesta
): Operacion => ({
	id,
	texto,
	titulo: () => texto,
	codigo: (d) => ({ lineas: linea(n(d)).split('\n') }),
	enunciado: () => '',
	leer
});
const dicho = (texto: string): Respuesta => ({ frase: texto, partes: [], notas: [] });
const TODO: Operacion = {
	id: 'todo',
	texto: 'Ver todo',
	busca: ['Todo sobre una red', 'grafo, vértices, aristas, nodos, analizar'],
	titulo: (d) => `Todo sobre ${n(d)}`,
	junta: (d) => [
		{
			nombre: 'puntos, lineas',
			operacion: contar(
				'cuantos',
				'Tiene',
				(red) => `${red}.number_of_nodes(), ${red}.number_of_edges()`,
				(lectura) => {
					const [puntos, lineas] = textos(lectura).map(Number) as [number, number];
					return dicho(`${cuantos(puntos, 'punto')} y ${cuantos(lineas, flechaOLinea(d))}.`);
				}
			)
		},
		{ nombre: 'trozos', operacion: TROZOS },
		{ nombre: 'vueltas', operacion: VUELTAS, que: 'Vueltas' },
		...(una(d).uniones.length
			? [
					{
						nombre: 'centro',
						operacion: contar(
							'centro',
							'El más unido',
							(red) =>
								`grados = dict(${red}.degree)\n[punto for punto, suyas in grados.items() if suyas == max(grados.values())], max(grados.values())`,
							(lectura) => {
								const [suyos, veces] = trozos(lectura) as [Lectura, Lectura];
								const cuales = textos(suyos);
								const lineas = cuantos(Number(textoDe(veces)), flechaOLinea(d));
								if (cuales.length === 1) return dicho(`${cuales[0]}, con ${lineas}.`);
								return dicho(
									cuales.length === una(d).puntos.length
										? `Ninguno: todos tienen ${lineas}.`
										: `${cuales.length > 6 ? `${cuales.length} puntos` : enumerar(cuales)}, con ${lineas} cada uno.`
								);
							}
						)
					}
				]
			: []),
		...(!una(d).flechas &&
		una(d).puntos.length > 1 &&
		alcanza(una(d), una(d).puntos[0]!).length === una(d).puntos.length
			? [
					{
						nombre: 'de_punta_a_punta',
						operacion: contar(
							'diametro',
							'De punta a punta',
							(red) => `nx.diameter(${red})`,
							(lectura) =>
								dicho(
									`${cuantos(Number(textoDe(lectura)), 'línea')}: con ${textoDe(lectura) === '1' ? 'esa' : 'esas'} se llega de un punto a cualquier otro.`
								)
						)
					}
				]
			: [])
	],
	remate: (dieron, d) => ({
		trae: [PINTA],
		lineas: [...dibujar(d), [...dieron.keys()].join(', ')]
	}),
	codigo: () => ({ lineas: [] }),
	enunciado: (d) => `${n(d)} = ${una(d).latex}`
};
export const CON_UNA: Operacion[] = [
	TODO,
	DIBUJAR,
	CAMINO,
	DISTANCIAS,
	TROZOS,
	COLORES,
	GRADOS,
	VUELTAS,
	ARBOL,
	ANCHURA,
	PROFUNDIDAD,
	EULER,
	PARTEN,
	EN_ORDEN,
	IDA_Y_VUELTA,
	MATRIZ
];

/* ---------- Con las dos ---------- */

const mismaClase = (d: Datos) =>
	d.redes[0]!.flechas === d.redes[1]!.flechas
		? ''
		: `${d.redes.find(({ flechas }) => flechas)!.nombre} tiene flechas, y la otra no.`;
/** Lo primero en lo que se nota que no son la misma. */
function porQueDistintas(d: Datos) {
	const [g, h] = d.redes as [Red, Red];
	if (g.puntos.length !== h.puntos.length)
		return `${g.nombre} tiene ${cuantos(g.puntos.length, 'punto')}, y ${h.nombre}, ${h.puntos.length}`;
	if (g.uniones.length !== h.uniones.length)
		return `${g.nombre} tiene ${cuantos(g.uniones.length, flechaOLinea(d))}, y ${h.nombre}, ${h.uniones.length}`;
	const [deG, deH] = [g, h].map(({ puntos, uniones }) =>
		puntos.map((uno) => uniones.filter(({ a, b }) => a === uno || b === uno).length)
	) as [number[], number[]];
	const conTantas = (suyos: number[], tantas: number) =>
		suyos.filter((uno) => uno === tantas).length;
	const tantas = deG.find((uno) => conTantas(deG, uno) !== conTantas(deH, uno));
	return tantas === undefined
		? 'no hay forma de emparejar sus puntos sin que cambie alguna línea'
		: `en ${g.nombre} hay ${cuantos(conTantas(deG, tantas), 'punto')} con ${cuantos(tantas, 'línea')}, y en ${h.nombre}, ${conTantas(deH, tantas) || 'ninguno'}`;
}
const esDeLasDos = (d: Datos) => d.redes.some(({ numeros }) => numeros);
/** Los mismos puntos tienen que ser lo mismo en Python: o todos números, o todos palabras. */
const mismosNombres = (d: Datos) => {
	const [deG, deH] = d.redes.map(({ puntos }) => sonNumeros(puntos));
	return deG === deH ? '' : 'Los puntos de una son números y los de la otra, palabras.';
};
const lasDos = (d: Datos) =>
	mismaClase(d) ||
	mismosNombres(d) ||
	(d.redes[0]!.numeros === d.redes[1]!.numeros
		? ''
		: 'Las líneas de una llevan número, y las de la otra no.');
export const CON_DOS: Operacion[] = [
	{
		id: 'iguales',
		texto: '¿Son la misma?',
		busca: ['¿Son la misma dos redes?', 'isomorfas, isomorfismo, grafo'],
		titulo: () => '¿Son la misma, con otros nombres?',
		no: mismaClase,
		codigo: () => ({
			lineas: [
				'parejas = nx.vf2pp_isomorphism(G, H)  # None, si no las hay',
				'sorted(parejas.items()) if parejas else None'
			]
		}),
		enunciado: losDos,
		leer(lectura, d) {
			if (!lectura.varios) return dicho(`No: ${porQueDistintas(d)}.`);
			return {
				frase: 'Sí: cambiando los nombres, son la misma.',
				partes: [],
				tabla: { cabeza: ['En G', 'En H'], filas: trozos(lectura).map(textos) },
				notas: esDeLasDos(d) ? ['No se han mirado los números de sus líneas.'] : []
			};
		}
	},
	{
		id: 'juntarlas',
		texto: 'Juntarlas',
		busca: ['Juntar dos redes', 'unión, grafo'],
		titulo: () => 'G y H, juntas',
		no: lasDos,
		codigo: (d) => ({
			trae: [PINTA],
			lineas: [
				`juntas = nx.compose(G, H)${esDeLasDos(d) ? '  # si una línea está en las dos, vale la de H' : ''}`,
				'',
				...dibujar(d, { red: 'juntas', numeros: esDeLasDos(d) }),
				'list(juntas.nodes), list(juntas.edges)'
			]
		}),
		enunciado: losDos,
		leer(lectura, d) {
			const [puntos, lineas] = trozos(lectura) as [Lectura, Lectura];
			const suyas = trozos(lineas).map(textos);
			const sueltos = textos(puntos).filter((uno) => !suyas.flat().includes(uno));
			const mide = (a: string, b: string) =>
				d.redes
					.toReversed()
					.flatMap(({ uniones }) => uniones)
					.find((una) => (una.a === a && una.b === b) || (una.a === b && una.b === a))?.mide;
			const signo = una(d).flechas ? '->' : '-';
			const escritas = suyas.map(([a, b]) => {
				const suyo = mide(a!, b!);
				return `${a}${signo}${b}${suyo ? `: ${suyo}` : ''}`;
			});
			const texto = [...escritas, ...sueltos].join(', ');
			return {
				partes: [{ formula: leerRed('G', texto).latex, texto, como: 'redes' }],
				notas: [
					`Son ${cuantos(textos(puntos).length, 'punto')} y ${cuantos(suyas.length, flechaOLinea(d))}.`
				]
			};
		}
	},
	{
		id: 'comparar',
		texto: 'En qué se diferencian',
		busca: ['En qué se diferencian dos redes', 'comparar, grafo'],
		titulo: () => 'Lo que está en una y no en la otra',
		no: (d) => mismaClase(d) || mismosNombres(d),
		codigo: () => ({
			lineas: [
				'solo_en_g = [linea for linea in G.edges if not H.has_edge(*linea)]',
				'solo_en_h = [linea for linea in H.edges if not G.has_edge(*linea)]',
				'solo_en_g, solo_en_h'
			]
		}),
		enunciado: losDos,
		leer(lectura, d) {
			const [deG, deH] = trozos(lectura).map((suyas) =>
				trozos(suyas).map((linea) => textos(linea).join(flecha(una(d))))
			) as [string[], string[]];
			if (!deG.length && !deH.length) return dicho(mismasLineas(d));
			return {
				partes: [],
				tabla: {
					cabeza: ['Solo en G', 'Solo en H'],
					filas: [[deG.join(', ') || 'Nada', deH.join(', ') || 'Nada']]
				},
				notas: []
			};
		}
	},
	{
		id: 'dibujar_las_dos',
		texto: 'Dibujarlas',
		busca: ['Dibujar dos redes', 'grafo, lado a lado'],
		titulo: () => 'G y H, dibujadas',
		codigo: () => ({
			trae: [PINTA],
			lineas: [
				'fig, lados = plt.subplots(1, 2)',
				'for red, nombre, color, lado in [(G, "G", "C0", lados[0]), (H, "H", "C1", lados[1])]:',
				'    sitios = nx.spring_layout(red, weight=None, seed=4)',
				'    nx.draw_networkx(red, sitios, ax=lado, node_color=color, edge_color="gray", font_color="white", node_size=400)',
				'    lado.set_title(nombre)',
				'    lado.margins(0.2)',
				'    lado.axis("off")',
				'plt.show()'
			]
		}),
		enunciado: losDos,
		leer: () => ({ partes: [], notas: [] })
	}
];
