/** Qué se propone en cada sitio, y en qué orden. */
import type { Completion, CompletionContext, CompletionResult } from '@codemirror/autocomplete';
import { localCompletionSource } from '@codemirror/lang-python';
import type { SyntaxNode } from '@lezer/common';
import { leer, saber, type Alrededor, type Fila, type Nombres } from './saber.ts';

/** Lo que tiene algo que ya existe. Lo dice Python, si no está ocupado. */
export interface Propuesta {
	nombre: string;
	datos: string;
}
export type Preguntar = (nombre: string) => Promise<Propuesta[]>;

/** De más útil a menos: lo que encaja justo ahí, lo tuyo, lo corriente, el resto y lo que falta. */
const Cerca = { Dato: 0, Tuyo: 1, Corriente: 2, Otro: 3, SinTraer: 4 };
interface Candidato {
	nombre: string;
	/** Uno de los de `Cerca`. */
	cerca: number;
	pide?: string;
	dice?: string;
	/** De algo tuyo que ya existe, cuánto vale. */
	vale?: string;
	/** El import que le falta, y de qué librería. */
	trae?: { modulo: string; linea: string };
}

const PALABRA = /^[\p{L}\p{N}_]*$/u;
const CLAVES =
	'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
		' '
	);
/** De dónde se ofrece traer algo suelto, sin haberlo importado. */
const SE_TRAE =
	'sympy math statistics fractions itertools collections random functools algoritmos'.split(' ');
/** Los nombres cortos de siempre. */
const CORTOS: Record<string, [modulo: string, dice: string]> = {
	np: ['numpy', 'Cuentas con muchos números a la vez.'],
	plt: ['matplotlib.pyplot', 'Gráficas.'],
	pd: ['pandas', 'Tablas de datos.'],
	nx: ['networkx', 'Redes.'],
	sp: ['sympy', 'Cuentas exactas y con letras.']
};
/** Lo que puede ir antes de un punto. */
const ENTERAS =
	/^(VariableName|(Member|Call|Parenthesized)Expression|.*String|(Array|Tuple|Set|Dictionary).*Expression)$/;

const deFila = (nombre: string, [, pide, dice]: Fila): Candidato => ({
	nombre,
	cerca: dice ? Cerca.Corriente : Cerca.Otro,
	pide,
	dice
});
const deFilas = (nombres: Nombres = {}) =>
	Object.entries(nombres).map(([nombre, fila]) => deFila(nombre, fila));
const tuyos = (todos: { nombre: string; pide?: string }[]) =>
	todos.map(({ nombre, pide }): Candidato => ({ nombre, pide, cerca: Cerca.Tuyo }));

/** Los que encajan con lo escrito, con lo más útil delante. Da igual la mayúscula. */
export function ordenar(candidatos: Candidato[], escrito: string) {
	const plano = escrito.toLowerCase();
	return candidatos
		.map((uno, i) => {
			const suyo = uno.nombre.toLowerCase();
			const falta = uno.cerca === Cerca.SinTraer;
			// Cuánto se parece: igual, igual sin mirar las mayúsculas, empieza así o lo lleva dentro.
			const igual =
				uno.nombre === escrito ? 0 : suyo === plano ? 1 : suyo.startsWith(plano) ? 2 : 3;
			// Algo sin importar no pasa delante de lo tuyo, aunque se llame justo así.
			const justo = falta && igual < 2 ? 2 : igual;
			const cerca = falta && igual < 2 ? Cerca.Tuyo + 0.5 : uno.cerca;
			// Por dentro solo se busca con tres letras, y entre lo que se usa.
			const dentro = plano.length > 2 && uno.cerca < Cerca.Otro && suyo.includes(plano);
			const encaja = justo < 3 || dentro;
			const oculto = uno.nombre.startsWith('_') && !escrito.startsWith('_');
			const pronto = falta && plano.length < 3 && igual > 1;
			const mayuscula = uno.nombre.startsWith(escrito) ? 0 : 1;
			return { uno, vale: encaja && !oculto && !pronto, nota: [justo, cerca, mayuscula, i] };
		})
		.filter(({ vale }) => vale)
		.sort((a, b) => {
			const distinta = a.nota.findIndex((nota, i) => nota !== b.nota[i]);
			return a.nota[distinta]! - b.nota[distinta]!;
		})
		.map(({ uno }) => uno);
}

/** Dónde va el import que falta: con lo que ya se traiga de ahí o, si no, lo primero. */
export function importar(
	codigo: string,
	{ modulo, linea }: Candidato['trae'] & {},
	nombre: string
) {
	const suya = new RegExp(
		`^from ${modulo.replace('.', '\\.')} import (?!.*[*(\\\\])[^#\\n]*?(?=[ \\t]*(#.*)?$)`,
		'm'
	).exec(codigo);
	if (suya && linea.startsWith('from'))
		return { from: suya.index + suya[0].length, insert: `, ${nombre}` };
	return { from: 0, insert: `${linea}\n${/^(from|import)\s/.test(codigo) ? '' : '\n'}` };
}

/** De `(a, b=(1, 2), *resto)`, cada dato por separado. */
function partir(pide: string) {
	const partes = [''];
	let hondo = 0;
	for (const letra of pide.slice(1, -1)) {
		if ('([{'.includes(letra)) hondo++;
		if (')]}'.includes(letra)) hondo--;
		if (letra === ',' && !hondo) partes.push('');
		else partes[partes.length - 1] += letra;
	}
	return partes.map((parte) => parte.trim()).filter(Boolean);
}
/** Los que se pueden dar por su nombre: de `(a, /, b, c=2, *resto)`, `b=` y `c=`. */
function nombrados(pide: string): Candidato[] {
	const partes = partir(pide);
	return partes.slice(partes.indexOf('/') + 1).flatMap((parte) => {
		const hallado = /^([\p{L}_][\p{L}\p{N}_]*)\s*(?::[^=]*)?(?:=\s*(.*))?$/u.exec(parte);
		if (!hallado) return [];
		const [, nombre, valor] = hallado;
		const dice = valor && valor !== '…' ? `por defecto, ${valor}` : '';
		return [{ nombre: `${nombre}=`, cerca: Cerca.Dato, dice }];
	});
}
/** Lo que pide, para leerlo: lo obligatorio y los dos primeros que se pueden cambiar. */
function enCorto(pide: string) {
	const partes = partir(pide).filter((parte) => parte !== '/' && !parte.startsWith('**'));
	const opcionales = partes.filter((parte) => parte.includes('='));
	const sobran = opcionales.slice(2);
	const quedan = partes.filter((parte) => !sobran.includes(parte));
	if (quedan.at(-1) === '*') quedan.pop();
	// `(*args)` no dice nada.
	if (quedan.length === 1 && quedan[0] === '*args') return '(…)';
	return `(${[...quedan, ...(sobran.length ? ['…'] : [])].join(', ')})`;
}

function comoOpcion({ nombre, pide, dice, vale, trae }: Candidato): Completion {
	const suyo = pide ? enCorto(pide) : '';
	return {
		label: nombre,
		detail: (trae ? `${trae.modulo} · ` : '') + (dice || suyo || vale || '') || undefined,
		// Lo que pide, al elegirlo.
		info: dice && suyo ? nombre + suyo : undefined,
		...(trae && {
			apply: (vista, _, from, to) => {
				const falta = importar(vista.state.doc.toString(), trae, nombre);
				const cambios = vista.state.changes([falta, { from, to, insert: nombre }]);
				vista.dispatch({
					changes: cambios,
					selection: { anchor: cambios.mapPos(to, 1) },
					userEvent: 'input.complete'
				});
			}
		})
	};
}

function propuesto(
	candidatos: Candidato[],
	from: number,
	escrito: string
): CompletionResult | null {
	const elegidos = ordenar(candidatos, escrito);
	// Lo que ya está escrito entero no hace falta proponerlo.
	if (
		!elegidos.length ||
		(elegidos.length === 1 && elegidos[0]!.nombre === escrito && !elegidos[0]!.trae)
	)
		return null;
	return {
		from,
		options: elegidos.map(comoOpcion),
		filter: false,
		getMatch: ({ label }) => {
			const donde = label.toLowerCase().indexOf(escrito.toLowerCase());
			return escrito ? [donde, donde + escrito.length] : [];
		},
		// Al seguir con la misma palabra se elige entre los mismos, sin volver a mirar el código.
		update: (_, desde, hasta, { state }) => {
			const ahora = state.sliceDoc(desde, hasta);
			return PALABRA.test(ahora) && ahora.length > escrito.length
				? propuesto(candidatos, desde, ahora)
				: null;
		}
	};
}

export async function proponer(
	contexto: CompletionContext,
	alrededor: Alrededor,
	preguntar: Preguntar
): Promise<CompletionResult | null> {
	const { state, pos, explicit } = contexto;
	const codigo = state.doc.toString();
	const leido = leer(codigo);
	const nodo = leido.arbol.resolveInner(pos, -1);
	if (/String|Comment/.test(nodo.name)) return null;
	const linea = state.doc.lineAt(pos);
	const antes = linea.text.slice(0, pos - linea.from);
	const escrito = /[\p{L}\p{N}_]*$/u.exec(antes)![0];
	const from = pos - escrito.length;
	const dar = (candidatos: Candidato[]) => propuesto(candidatos, from, escrito);

	const { librerias, archivos, memoria, otros, puestas } = alrededor;
	const { modulos, clases } = librerias;
	const { queEs, deNombre, enteras } = saber(alrededor);
	/** Lo que define un archivo propio o trae una librería. */
	const deModulo = (modulo: string) => [
		...tuyos(leer(archivos[`${modulo}.py`] ?? '').definiciones.filter(({ dentro }) => !dentro)),
		...deFilas(modulos[modulo])
	];

	const importa = subir(nodo, 'ImportStatement');
	const sentencia = codigo.slice(importa?.from ?? linea.from, pos);
	const de = /^\s*from\s+([\p{L}\p{N}_.]+)\s+import\b/u.exec(sentencia);
	if (de) {
		const sigue = /(^|,|\()\s*[\p{L}\p{N}_]*$/u.test(sentencia.slice(de[0].length));
		return sigue && /\s/.test(sentencia[de[0].length] ?? '') ? dar(deModulo(de[1]!)) : null;
	}
	const modulo = /^\s*(?:from|import)\s+(?:.*,\s*)?([\p{L}\p{N}_.]*)$/u.exec(sentencia)?.[1];
	if (modulo !== undefined) {
		const encima = modulo.slice(0, modulo.length - escrito.length);
		const propios = Object.keys(archivos).filter((nombre) => nombre.endsWith('.py'));
		return dar([
			...tuyos(encima ? [] : propios.map((nombre) => ({ nombre: nombre.slice(0, -3) }))),
			...Object.keys(modulos)
				.filter((uno) => uno !== 'builtins' && uno.startsWith(encima))
				.map((uno) => uno.slice(encima.length))
				.filter((uno) => !uno.includes('.'))
				.map((nombre) => ({ nombre, cerca: Cerca.Corriente }))
		]);
	}

	if (codigo[from - 1] === '.') {
		const punto = from - 1;
		// Lo más grande que acaba en el punto: de `M.inv().`, todo, y no solo el paréntesis.
		let antes: SyntaxNode | null = null;
		let este: SyntaxNode | null = leido.arbol.resolveInner(punto, -1);
		for (; este?.to === punto; este = este.parent) if (ENTERAS.test(este.name)) antes = este;
		if (!antes) return null;
		const escritoAntes = codigo.slice(antes.from, punto);
		const cosa = queEs(antes, leido, antes.from);
		if (cosa?.objeto) return dar(tuyos(cosa.objeto.tiene ?? []));
		const conocido = cosa?.modulo ? deModulo(cosa.modulo) : [];
		if (conocido.length) return dar(conocido);
		const suyos = cosa?.instancia ? clases[cosa.instancia]! : {};
		// Si ya existe, Python sabe más: las columnas de una tabla o lo que guarda un objeto tuyo.
		const vivos = /^[\p{L}_][\p{L}\p{N}_.]*$/u.test(escritoAntes)
			? await preguntar(escritoAntes)
			: [];
		const corto = CORTOS[escritoAntes];
		if (!cosa && !vivos.length && corto) {
			const trae = { modulo: corto[0], linea: `import ${corto[0]} as ${escritoAntes}` };
			return dar(deFilas(modulos[corto[0]]).map((uno) => ({ ...uno, trae })));
		}
		// Una fórmula tiene además muchas cosas por dentro, que casi nunca se buscan.
		const cerca = cosa?.instancia?.startsWith('sympy.') ? Cerca.Otro : Cerca.Tuyo;
		return dar([
			...deFilas(suyos),
			...vivos
				.filter(({ nombre }) => !(nombre in suyos))
				.map(({ nombre, datos }) => ({ nombre, cerca, pide: datos }))
		]);
	}

	// Al poner un nombre nuevo, o en un número, no hay nada que proponer.
	if (/\b(def|class|as|for)\s+[\p{L}\p{N}_]*$/u.test(antes) || /^\p{N}/u.test(escrito)) return null;
	if (nodo.parent?.name === 'ParamList' && !/=\s*[\p{L}\p{N}_]*$/u.test(antes)) return null;
	if (escrito.length < 2 && !explicit) return null;

	const candidatos = new Map<string, Candidato>();
	const poner = (todos: Candidato[]) => {
		for (const uno of todos) if (!candidatos.has(uno.nombre)) candidatos.set(uno.nombre, uno);
	};
	/** Algo tuyo, o que trajiste: lo que se sabe de ello y, si ya existe, cuánto vale. */
	const conocido = (nombre: string): Candidato => {
		const cosa = deNombre(nombre, leido, from);
		if (cosa?.fila) return { ...deFila(nombre, cosa.fila), cerca: Cerca.Tuyo };
		return { nombre, cerca: Cerca.Tuyo, pide: cosa?.pide, vale: memoria[nombre]?.texto };
	};

	const llamada = subir(nodo, 'ArgList')?.parent;
	if (llamada?.name === 'CallExpression' && /[(,]\s*$/.test(codigo.slice(0, from))) {
		const cosa = queEs(llamada.firstChild!, leido, llamada.from);
		poner(nombrados(cosa?.pide ?? cosa?.fila?.[1] ?? ''));
	}
	const locales = localCompletionSource(contexto)?.options ?? [];
	poner(
		locales
			// Lo que se está escribiendo ahora mismo todavía no es un nombre.
			.filter(
				({ label }) =>
					label !== escrito ||
					leido.definiciones.some((una) => una.nombre === label && una.desde !== from)
			)
			.map(({ label }) => conocido(label))
	);
	poner(Object.keys(memoria).map(conocido));
	for (const otro of otros)
		poner(
			leer(otro)
				.definiciones.filter(({ dentro }) => !dentro)
				.map(({ nombre }) => conocido(nombre))
		);
	for (const traida of enteras(leido)) poner(deModulo(traida));
	poner(deFilas(modulos['builtins']));
	for (const puesta of puestas) poner(deModulo(puesta));
	poner(CLAVES.map((nombre) => ({ nombre, cerca: Cerca.Corriente })));
	const faltan = SE_TRAE.flatMap((modulo) =>
		deFilas(modulos[modulo])
			.filter(({ nombre, dice }) => dice && !candidatos.has(nombre))
			.map((uno) => ({
				...uno,
				cerca: Cerca.SinTraer,
				trae: { modulo, linea: `from ${modulo} import ${uno.nombre}` }
			}))
	);
	const cortos = Object.entries(CORTOS)
		.filter(([nombre]) => !candidatos.has(nombre))
		.map(([nombre, [modulo, dice]]) => ({
			nombre,
			dice,
			cerca: Cerca.SinTraer,
			trae: { modulo, linea: `import ${modulo} as ${nombre}` }
		}));
	return dar([...candidatos.values(), ...faltan, ...cortos]);
}

/** La pieza de esa clase en la que se está, si se está en una. */
function subir(nodo: SyntaxNode, clase: string) {
	for (let este: SyntaxNode | null = nodo; este; este = este.parent)
		if (este.name === clase) return este;
	return null;
}
