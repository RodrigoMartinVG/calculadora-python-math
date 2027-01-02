/** Lo que comparten los creadores para escribir Python: nombres, `import` y erratas frecuentes. */
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { nombresDe } from './leer.ts';

const NOMBRE = /^[\p{L}_][\p{L}\d_]*$/u;
const PALABRAS =
	'False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(
		' '
	);
/** Lo de Python que tiene sentido en una fórmula. */
const DE_PYTHON =
	'abs bool divmod float int len list max min pow range round sorted str sum True False'.split(' ');
export const DE_MATH =
	'acos asin atan atan2 ceil comb cos cosh degrees e exp fabs factorial floor gcd hypot log log10 log2 pi radians sin sinh sqrt tan tanh'.split(
		' '
	);

/** Lo que se escribe en el cuaderno: el código y los `import` que necesita. */
export interface Obra {
	nombre: string;
	importa: string[];
	codigo: string;
}
export const unir = ({ importa, codigo }: Omit<Obra, 'nombre'>) => conImportes(codigo, importa);

/** Lo que tiene de malo un nombre, o nada si sirve. */
export function malNombre(nombre: string) {
	if (!NOMBRE.test(nombre))
		return 'El nombre lleva letras y números, sin espacios, y empieza por una letra.';
	return PALABRAS.includes(nombre) ? `Python ya usa la palabra ${nombre}. Pon otro nombre.` : '';
}
/** Por qué no se ve lo que daría un código, según el error con el que falla. */
export const sinVista = (tipo: string, otro: string) =>
	({
		NameError: 'Para verlo, ejecuta antes el bloque que define lo que usa.',
		Basta: 'Tarda demasiado para verlo aquí. Quizá tiene un bucle que no termina.'
	})[tipo] ?? otro;
export const libre = (candidatos: string[], usados: string[]) =>
	candidatos.find((nombre) => !usados.includes(nombre)) ?? `${candidatos[0]}_2`;

/** `random()` a secas es la función, y `random.randint(1, 6)`, la librería. */
const alAzar = (expresiones: string[]) =>
	expresiones.some((e) => /(?<![.\w])random\s*\(/.test(e))
		? 'from random import random'
		: 'import random';

/** Las líneas `import` que hacen falta para estas expresiones. */
export function importes(expresiones: string[], memoria: Nombre[]) {
	const usados = [...new Set(expresiones.flatMap((e) => nombresDe(e) ?? []))];
	// Si alguien definió su propia `log`, es la que quiere usar.
	const suyo = (n: string) =>
		memoria.some(({ nombre, tipo }) => nombre === n && !/^(builtin_function|float)/.test(tipo));
	const deMath = usados.filter((n) => DE_MATH.includes(n) && !suyo(n)).sort();
	return [
		...(usados.includes('random') ? [alAzar(expresiones)] : []),
		...(deMath.length ? [`from math import ${deMath.join(', ')}`] : [])
	];
}

/** Los nombres de una expresión que nadie ha definido. */
export function sinDefinir(expresiones: string[], conocidos: string[]) {
	const sabidos = new Set([...conocidos, ...DE_PYTHON, ...DE_MATH, 'random']);
	return [...new Set(expresiones.flatMap((e) => nombresDe(e) ?? []))].filter(
		(n) => !sabidos.has(n)
	);
}

const VECES = 'La multiplicación se escribe siempre: 2*x.';
/** Detrás de estas palabras no falta ningún signo. */
const SUELTA = '(?!(?:if|else|and|or|not|in|is|for)\\b)';
const REGLAS: [mal: RegExp, bien: string, motivo: string][] = [
	[/−/g, '-', 'El signo menos es el guion del teclado.'],
	[/[×·]/g, '*', 'La multiplicación se escribe con *.'],
	[/÷/g, '/', 'La división se escribe con /.'],
	[/²/g, '**2', 'En Python la potencia se escribe con **.'],
	[/³/g, '**3', 'En Python la potencia se escribe con **.'],
	[/\^/g, '**', 'En Python la potencia se escribe con **.'],
	[/\|([^|]+)\|/g, 'abs($1)', 'El valor absoluto se escribe abs(x).'],
	[/√\s*\(/g, 'sqrt(', 'La raíz cuadrada se llama sqrt.'],
	[/√\s*([\p{L}\d.]+)/gu, 'sqrt($1)', 'La raíz cuadrada se llama sqrt.'],
	[/\bsen\b/g, 'sin', 'El seno se llama sin.'],
	[/\btg\b/g, 'tan', 'La tangente se llama tan.'],
	[/\bln\b/g, 'log', 'El logaritmo natural se llama log.'],
	[
		new RegExp(`(?<![\\p{L}\\d_.])(\\d+(?:\\.\\d+)?)\\s*(?!e[-+]?\\d)${SUELTA}(?=[\\p{L}(])`, 'gu'),
		'$1*',
		VECES
	],
	[new RegExp(`\\)\\s*${SUELTA}(?=[(\\p{L}\\d])`, 'gu'), ')*', VECES],
	[/(?<![\p{L}\d_.])([xnt])\s*\(/gu, '$1*(', VECES],
	[/π\s*(?=[\p{L}\d(])/gu, 'pi*', 'π se escribe pi.'],
	[/π/g, 'pi', 'π se escribe pi.']
];

/** Cómo se escribe en Python lo que se escribiría a mano, o null si no hay nada que cambiar. */
export function corregir(formula: string): { motivo: string; formula: string } | null {
	const reglas = [...REGLAS];
	// Con una coma bien puesta, como en max(1,2), no hay ningún decimal.
	if (!nombresDe(formula)) reglas.push([/(\d),(\d)/g, '$1.$2', 'Los decimales van con punto.']);
	let nueva = formula;
	let motivo = '';
	for (const [mal, bien, porque] of reglas) {
		const antes = nueva;
		nueva = nueva.replace(mal, bien);
		if (nueva !== antes) motivo ||= porque;
	}
	return motivo && nombresDe(nueva) ? { motivo, formula: nueva } : null;
}

/** Lo que le falta a una fórmula, o nada si se puede usar. */
export function falloDe(formula: string, conocidos: string[]) {
	if (!formula.trim()) return 'Falta escribir la fórmula.';
	if (!nombresDe(formula))
		return corregir(formula) ? 'Falta corregir la fórmula.' : 'La fórmula está a medias.';
	const [falta] = sinDefinir([formula], conocidos);
	return falta ? `${falta} no está definida en este cuaderno.` : '';
}

/** Los nombres que define un código, aunque todavía no se haya ejecutado. */
export function escritos(codigo: string) {
	const definidos = codigo.matchAll(
		/^(?:def |class )?([\p{L}_][\p{L}\d_]*)(?=\s*(?:=(?!=)|\(.*:|:))/gmu
	);
	const traidos = codigo.matchAll(/^(?:from .+ )?import (.+)$/gm);
	return [
		...Array.from(definidos, ([, nombre]) => nombre!),
		...Array.from(traidos, ([, nombres]) => nombres!.split(',')).flatMap((lista) =>
			lista.map((n) =>
				n
					.trim()
					.split(/\s+as\s+/)
					.at(-1)!
			)
		)
	].filter((nombre) => !PALABRAS.includes(nombre));
}

/** Añade los `import` que falten. Si ya había uno de la misma librería, los junta. */
export function conImportes(codigo: string, importa: string[]) {
	const faltan: string[] = [];
	for (const linea of importa) {
		const [, de, nombres] = /^from (\w+) import (.+)$/.exec(linea) ?? [];
		const suya = de && new RegExp(`^from ${de} import ([\\w, ]+)$`, 'm').exec(codigo);
		if (suya) {
			const todos = new Set([...suya[1]!.split(/, */), ...nombres!.split(', ')]);
			codigo = codigo.replace(suya[0], `from ${de} import ${[...todos].sort().join(', ')}`);
		} else if (!codigo.split('\n').includes(linea)) faltan.push(linea);
	}
	return faltan.length ? `${faltan.join('\n')}\n\n${codigo}` : codigo;
}

/** Con tabuladores o puntos y comas, o si quedan espacios dentro, una coma es de un decimal. */
function cortar(fila: string) {
	for (const corte of ['\t', ';']) if (fila.includes(corte)) return fila.split(corte);
	const partes = fila.split(',').map((parte) => parte.trim());
	return partes.length > 1 && !partes.some((parte) => /\s/.test(parte))
		? partes
		: fila.split(/\s+/);
}
/** Lo pegado de una hoja de cálculo, de un texto o de Python, en filas. Null si es un solo valor. */
export function repartir(texto: string): string[][] | null {
	const limpio = texto.trim();
	const deListas = /^\[\s*\[/.test(limpio);
	const filas = (deListas ? limpio.slice(1, -1).split(/\]\s*,/) : limpio.split(/\r?\n/)).map(
		(fila) =>
			cortar(fila.replace(/[[\]]/g, '').trim()).map((valor) =>
				valor
					.trim()
					.replace('−', '-')
					.replace(/^(-?\d+),(\d+)$/, '$1.$2')
			)
	);
	return filas.length > 1 || filas[0]!.length > 1 ? filas : null;
}
