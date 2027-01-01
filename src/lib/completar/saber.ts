/**
 * Qué es cada cosa de un código, sin ejecutarlo: `M` es una matriz si más arriba pone
 * `M = Matrix(…)`. Lo que no se puede saber leyendo, no se adivina.
 */
import type { SyntaxNode } from '@lezer/common';
import { parser } from '@lezer/python';

/** La letra de lo que es (clase, función, valor o módulo), lo que pide, lo que se dice y lo que da. */
export type Fila = [que: string, pide?: string, dice?: string, da?: string];
export type Nombres = Record<string, Fila>;
/** Lo escribe `npm run nombres`. */
export interface Librerias {
	modulos: Record<string, Nombres>;
	clases: Record<string, Nombres>;
}

/** Lo que rodea a lo que se está escribiendo. */
export interface Alrededor {
	librerias: Librerias;
	/** El código de los demás bloques: primero los de encima, del más cercano al más lejano. */
	otros: string[];
	/** Lo ya ejecutado: las clases de cada nombre, de la suya a las de las que viene, y cómo se ve. */
	memoria: Record<string, { clases: string[]; texto: string }>;
	/** Los archivos propios, que se importan por su nombre. */
	archivos: Record<string, string>;
	/** Las librerías de las que ya se trajo todo, con `import *`. */
	enteras: string[];
	/** Las que están sin importarlas: en un bloque, los algoritmos. */
	puestas: string[];
}

export interface Cosa {
	modulo?: string;
	/** De qué clase es un valor. */
	instancia?: string;
	/** Una función o una clase de una librería, con su nombre entero. */
	fila?: Fila;
	nombre?: string;
	/** Lo que pide una función tuya: `(a, b=2)`. */
	pide?: string;
	/** Una clase tuya. */
	clase?: Definicion;
	/** Un objeto de una clase tuya, con lo que tiene. */
	objeto?: Definicion;
}

export interface Definicion {
	nombre: string;
	desde: number;
	que: 'modulo' | 'traido' | 'valor' | 'funcion' | 'clase' | 'otro';
	/** De un import, de dónde viene y cómo se llama allí. */
	de?: string;
	alli?: string;
	/** De un valor, la expresión que se le da. */
	nodo?: SyntaxNode;
	pide?: string;
	/** De una clase, lo que tienen sus objetos. */
	tiene?: { nombre: string; pide?: string }[];
	/** La función en la que está, y fuera de la que no se ve. */
	dentro?: SyntaxNode;
	sitio: SyntaxNode;
}
export interface Leido {
	codigo: string;
	arbol: SyntaxNode;
	definiciones: Definicion[];
	/** Los módulos de un `import *`. */
	enteros: string[];
}

const hijos = (nodo: SyntaxNode) => {
	const todos: SyntaxNode[] = [];
	for (let hijo = nodo.firstChild; hijo; hijo = hijo.nextSibling) todos.push(hijo);
	return todos;
};

/** Parte `x as y, z` en parejas: cómo se llama allí y cómo aquí. */
const traidos = (texto: string) =>
	texto
		.replace(/[()\\\n]/g, ' ')
		.split(',')
		.map((uno) => uno.trim().split(/\s+as\s+/))
		.filter(([alli]) => alli)
		.map(([alli, aqui]) => [alli!, aqui ?? alli!] as const);

const leidos = new Map<string, Leido>();
/** Lo que define un código, aunque esté a medias. */
export function leer(codigo: string): Leido {
	const antes = leidos.get(codigo);
	if (antes) return antes;
	const arbol = parser.parse(codigo).topNode;
	const definiciones: Definicion[] = [];
	const enteros: string[] = [];
	const texto = (nodo: SyntaxNode) => codigo.slice(nodo.from, nodo.to);

	const mirar = (nodo: SyntaxNode, dentro?: SyntaxNode) => {
		const desde = nodo.from;
		const suyos = hijos(nodo);
		const apuntar = (
			nombre: string,
			otra: Omit<Definicion, 'nombre' | 'desde' | 'dentro' | 'sitio'>
		) => definiciones.push({ nombre, desde, dentro, sitio: nodo, ...otra });
		if (nodo.name === 'ImportStatement') {
			const [, de, que] = /^from\s+([\w.]+)\s+import\s+([^]*)$/.exec(texto(nodo)) ?? [];
			if (de && que?.trim() === '*') enteros.push(de);
			else if (de)
				for (const [alli, aqui] of traidos(que!)) apuntar(aqui, { que: 'traido', de, alli });
			else
				for (const [alli, aqui] of traidos(texto(nodo).replace(/^import\s*/, '')))
					// `import numpy.linalg` da el nombre `numpy`.
					if (aqui.includes('.'))
						apuntar(aqui.split('.')[0]!, { que: 'modulo', de: aqui.split('.')[0] });
					else apuntar(aqui, { que: 'modulo', de: alli });
			return;
		}
		if (nodo.name === 'AssignStatement') {
			const iguales = suyos.filter(({ name }) => name === 'AssignOp');
			const ultimo = iguales.at(-1);
			if (ultimo) {
				const valores = suyos.filter(({ from, name }) => from >= ultimo.to && name !== ',');
				let principio = desde;
				for (const igual of iguales) {
					const nombres = suyos.filter(
						({ from, to, name }) =>
							from >= principio && to <= igual.from && name !== ',' && name !== 'TypeDef'
					);
					nombres.forEach(({ name, from, to }, i) => {
						if (name !== 'VariableName') return;
						const nombre = codigo.slice(from, to);
						const nodo =
							valores.length === nombres.length
								? valores[i]
								: // `x, y = symbols("x y")`: cada una es de lo mismo que da.
									valores.length === 1 && /^(\w+\.)?symbols\(/.test(texto(valores[0]!))
									? valores[0]
									: undefined;
						apuntar(nombre, { que: 'valor', nodo });
					});
					principio = igual.to;
				}
			}
		}
		if (nodo.name === 'FunctionDefinition' || nodo.name === 'ClassDefinition') {
			const esFuncion = nodo.name === 'FunctionDefinition';
			const nombre = suyos.find(({ name }) => name === 'VariableName');
			const pide = (funcion?: SyntaxNode) => {
				const lista = funcion?.getChild('ParamList');
				return lista ? texto(lista).replace(/\s+/g, ' ') : undefined;
			};
			if (!nombre) return;
			if (esFuncion) apuntar(texto(nombre), { que: 'funcion', pide: pide(nodo) });
			else {
				const metodos = (nodo.getChild('Body')?.getChildren('FunctionDefinition') ?? []).map(
					(uno) => ({
						nombre: texto(uno.getChild('VariableName') ?? uno),
						pide: pide(uno)?.replace(/^\((self|cls)(, )?/, '(')
					})
				);
				const guarda = [...texto(nodo).matchAll(/\bself\.([\p{L}_][\p{L}\p{N}_]*)\s*=(?!=)/gu)];
				apuntar(texto(nombre), {
					que: 'clase',
					pide: metodos.find(({ nombre }) => nombre === '__init__')?.pide ?? '()',
					tiene: [...new Set(guarda.map(([, uno]) => uno!))]
						.map((nombre): { nombre: string; pide?: string } => ({ nombre }))
						.concat(metodos)
				});
			}
			for (const hijo of suyos) mirar(hijo, esFuncion ? nodo : dentro);
			return;
		}
		if (nodo.name === 'ForStatement' || nodo.name === 'WithStatement')
			for (let i = 1; i < suyos.length && suyos[i]!.name !== 'in' && suyos[i]!.name !== 'Body'; i++)
				if (
					suyos[i]!.name === 'VariableName' &&
					(nodo.name[0] === 'F' || suyos[i - 1]!.name === 'as')
				)
					apuntar(texto(suyos[i]!), { que: 'otro' });
		for (const hijo of suyos) mirar(hijo, dentro);
	};
	mirar(arbol);

	const leido = { codigo, arbol, definiciones, enteros };
	if (leidos.size > 200) leidos.clear();
	leidos.set(codigo, leido);
	return leido;
}

/** Al juntar dos cosas, sale de la clase que va antes: un número por una matriz es una matriz. */
const PUEDE = [
	'pandas.DataFrame',
	'pandas.Series',
	'numpy.ndarray',
	'sympy.Matrix',
	'sympy.Poly',
	'sympy.Expr',
	'complex',
	'float',
	'fractions.Fraction',
	'decimal.Decimal'
];
/** Cómo se llaman por dentro algunas clases de SymPy. */
const OTRO_NOMBRE: Record<string, string> = {
	'sympy.MatrixBase': 'sympy.Matrix',
	'sympy.Relational': 'sympy.Eq'
};
const LITERALES: Record<string, string> = {
	String: 'str',
	FormatString: 'str',
	ContinuedString: 'str',
	ArrayExpression: 'list',
	ArrayComprehensionExpression: 'list',
	DictionaryExpression: 'dict',
	DictionaryComprehensionExpression: 'dict',
	SetExpression: 'set',
	SetComprehensionExpression: 'set',
	TupleExpression: 'tuple'
};

export function saber(alrededor: Alrededor) {
	const { librerias, otros, memoria, archivos, puestas } = alrededor;
	const { modulos, clases } = librerias;
	const deClase = (...nombres: (string | undefined)[]): Cosa | null => {
		const suya = nombres
			.map((nombre = '') => OTRO_NOMBRE[nombre] ?? nombre.replace(/^builtins\./, ''))
			.find((nombre) => nombre in clases);
		return suya ? { instancia: suya } : null;
	};

	/** Lo que hay detrás del punto. */
	function dentroDe(cosa: Cosa | null, nombre: string): Cosa | null {
		if (!cosa) return null;
		const { modulo, instancia } = cosa;
		const entero = `${modulo ?? instancia}.${nombre}`;
		if (modulo && entero in modulos) return { modulo: entero };
		const fila = modulo
			? modulos[modulo]?.[nombre]
			: instancia
				? clases[instancia]?.[nombre]
				: null;
		if (!fila) return modulo ? deArchivo(modulo, nombre) : null;
		if (fila[0] === 'v') return deClase(fila[3]);
		return { fila, nombre: entero };
	}
	/** Lo que define un archivo propio. */
	function deArchivo(modulo: string, nombre: string): Cosa | null {
		const contenido = archivos[`${modulo}.py`];
		if (contenido === undefined) return null;
		const leido = leer(contenido);
		const suya = leido.definiciones.findLast((una) => una.nombre === nombre && !una.dentro);
		return suya ? deDefinicion(suya, leido, 1) : null;
	}

	function deDefinicion(una: Definicion, leido: Leido, hondo: number): Cosa | null {
		if (una.que === 'modulo') return { modulo: una.de };
		if (una.que === 'traido')
			return una.de === 'algoritmos' && una.alli === 'variantes'
				? { modulo: 'algoritmos.variantes' }
				: dentroDe({ modulo: una.de }, una.alli!);
		if (una.que === 'valor') return una.nodo ? queEs(una.nodo, leido, una.desde, hondo + 1) : null;
		if (una.que === 'clase') return { pide: una.pide, clase: una };
		return una.pide ? { pide: una.pide } : null;
	}

	/** Lo último que se llamó así, visto desde este punto. Si no hay nada antes, lo que haya después. */
	function aqui(nombre: string, { definiciones }: Leido, hasta: number) {
		const visibles = definiciones.filter(
			({ nombre: suyo, dentro }) =>
				suyo === nombre && (!dentro || (dentro.from <= hasta && hasta < dentro.to))
		);
		return visibles.findLast(({ desde }) => desde < hasta) ?? visibles[0];
	}
	/** Un nombre: lo que es aquí, en la memoria, en otro bloque o en una librería. */
	function deNombre(nombre: string, leido: Leido, hasta: number, hondo = 0): Cosa | null {
		if (nombre === 'self') {
			const suya = leido.definiciones.findLast(
				({ que, sitio }) => que === 'clase' && sitio.from < hasta && hasta < sitio.to
			);
			if (suya) return { objeto: suya };
		}
		const suya = aqui(nombre, leido, hasta);
		if (suya) return deDefinicion(suya, leido, hondo);
		const hecho = deClase(...(memoria[nombre]?.clases ?? []));
		if (hecho) return hecho;
		for (const codigo of otros) {
			const otro = leer(codigo);
			const suya = otro.definiciones.findLast((una) => una.nombre === nombre && !una.dentro);
			if (suya) return deDefinicion(suya, otro, hondo);
		}
		for (const modulo of [...enteras(leido), 'builtins', ...puestas]) {
			const cosa = dentroDe({ modulo }, nombre);
			if (cosa) return cosa;
		}
		return null;
	}
	/** Las librerías de las que se trajo todo. */
	const enteras = (leido: Leido) => [
		...new Set([
			...leido.enteros,
			...otros.flatMap((codigo) => leer(codigo).enteros),
			...alrededor.enteras
		])
	];

	function queEs(nodo: SyntaxNode, leido: Leido, hasta: number, hondo = 0): Cosa | null {
		if (hondo > 12) return null;
		const texto = leido.codigo.slice(nodo.from, nodo.to);
		const otra = (hijo: SyntaxNode | null) => hijo && queEs(hijo, leido, hasta, hondo + 1);
		const suyos = hijos(nodo);
		if (nodo.name in LITERALES) return { instancia: LITERALES[nodo.name] };
		switch (nodo.name) {
			case 'VariableName':
				return deNombre(texto, leido, hasta, hondo);
			case 'Number':
				return {
					instancia: /j$/i.test(texto) ? 'complex' : /^0x|^\d[\d_]*$/i.test(texto) ? 'int' : 'float'
				};
			case 'ParenthesizedExpression':
				return otra(suyos.find(({ name }) => name !== '(') ?? null);
			case 'ConditionalExpression':
				return otra(nodo.firstChild);
			case 'UnaryExpression':
				return texto.startsWith('not') ? null : otra(nodo.lastChild);
			case 'BinaryExpression': {
				if (suyos.some(({ name }) => /^(CompareOp|and|or|in|is|not)$/.test(name))) return null;
				const dos = [otra(nodo.firstChild)?.instancia, otra(nodo.lastChild)?.instancia];
				const gana = PUEDE.find((clase) => dos.includes(clase));
				if (gana) return { instancia: gana };
				if (dos[0] !== dos[1] || !dos[0]) return null;
				return { instancia: dos[0] === 'int' && /[^/]\/[^/]/.test(texto) ? 'float' : dos[0] };
			}
			case 'MemberExpression': {
				const objeto = otra(nodo.firstChild);
				const detras = suyos.find(({ name }) => name === 'PropertyName');
				if (detras) return dentroDe(objeto, leido.codigo.slice(detras.from, detras.to));
				const casilla = /,/.test(leido.codigo.slice(nodo.firstChild!.to, nodo.to));
				if (objeto?.instancia === 'sympy.Matrix' && !/:/.test(texto))
					return { instancia: 'sympy.Expr' };
				if (objeto?.instancia === 'pandas.DataFrame' && !casilla)
					return { instancia: 'pandas.Series' };
				return /^(str|numpy\.ndarray|sympy\.Matrix)$/.test(objeto?.instancia ?? '') ? objeto : null;
			}
			case 'CallExpression': {
				const llamada = otra(nodo.firstChild);
				if (llamada?.clase) return { objeto: llamada.clase };
				if (!llamada?.fila) return null;
				const [que, , , da] = llamada.fila;
				return deClase(da ?? (que === 'c' ? llamada.nombre : undefined));
			}
		}
		return null;
	}
	return { queEs, deNombre, enteras };
}
