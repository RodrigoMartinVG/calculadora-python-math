import { DE_ERRORES, LEER_UN_ERROR } from '#lib/consulta/rutas.ts';
import { cifras } from '#lib/figuras/numeros.ts';
import type { ErrorBloque } from './cuaderno.svelte.ts';
import type { Forma, Resumen } from './python.svelte.ts';

const AYUDAS: Record<string, string> = {
	IndentationError: 'Revisa los espacios al comienzo de esa línea: indican qué está dentro de qué.',
	TabError: 'En esa línea se mezclan tabuladores y espacios. Usa solo espacios.',
	NameError: 'Usas un nombre que no existe. Mira si está bien escrito.',
	UnboundLocalError:
		'Se usa una variable que todavía no tiene valor: la línea que se lo da no llegó a ejecutarse.',
	IndexError: 'En esa línea se pide una casilla que la lista no tiene.',
	AttributeError: 'Ese dato no tiene lo que le pides. Mira si está bien escrito.',
	MemoryError: 'No hay memoria para guardar tantos datos.',
	ZeroDivisionError: 'En esa línea se divide entre 0.',
	NonInvertibleMatrixError:
		'Esa matriz no tiene inversa: su determinante es 0. Alguna fila sale de sumar y multiplicar las otras.',
	LinAlgError:
		'Esa cuenta no tiene solución con esa matriz. Lo normal es que su determinante sea 0: alguna fila sale de sumar y multiplicar las otras.',
	ValueError: 'Ese valor no sirve para lo que se le pide.',
	KeyError: 'Se busca una clave que no está en el diccionario.',
	RecursionError: 'Una función se llama a sí misma demasiadas veces.',
	ModuleNotFoundError: 'No hay ninguna librería con ese nombre.',
	AssertionError: 'Un assert esperaba algo que no se cumple.',
	EOFError: 'Aquí no se puede preguntar con input. Escribe el valor en el código.',
	OSError: 'Aquí no se puede preguntar con input. Escribe el valor en el código.',
	FileNotFoundError:
		'No hay ningún archivo con ese nombre. Mira cómo se llama y si está bien escrito.',
	TypeError: 'En esa línea se mezclan datos que no se pueden operar juntos, o faltan datos.'
};

/** Python dice con cuidado qué le extraña de cómo está escrita una línea. */
const ESCRITURA: [RegExp, string][] = [
	[
		/'=='/,
		'Para preguntar si dos cosas son iguales se escribe ==, con dos signos. Uno solo guarda un valor.'
	],
	[/expected ':'/, 'Faltan los dos puntos del final.'],
	[/was never closed/, 'Se abre un paréntesis o un corchete que no se cierra.'],
	[/unmatched|does not match/, 'Se cierra un paréntesis o un corchete que no es el que se abrió.'],
	[/unterminated/, 'Faltan las comillas del final de un texto.'],
	[/non-printable/, 'Hay un espacio especial, copiado de un texto. Bórralo y escríbelo otra vez.'],
	[
		/outside function/,
		'Esa línea tiene que ir dentro de una función. Revisa los espacios del comienzo.'
	]
];

function ayuda(tipo: string, mensaje: string) {
	if (tipo === 'NameError' && mensaje.includes("'___'")) return 'Queda un hueco ___ por rellenar.';
	if (tipo !== 'SyntaxError') return AYUDAS[tipo] ?? '';
	const conocida = ESCRITURA.find(([parte]) => parte.test(mensaje))?.[1];
	return conocida ?? 'Python no entiende cómo está escrita esa línea.';
}

/** Cuenta en español por qué un cálculo no dio resultado. */
export function explicar(r: Resumen, funcion: string): string {
	if (r.detenido) {
		return `Se detuvo después de ${cifras(r.limite)} líneas ejecutadas. O el cálculo es enorme, o hay un bucle que nunca termina.`;
	}
	if (!r.error) return '';
	const { tipo, mensaje, linea } = r.error;
	if (mensaje.includes("'___'")) return `Línea ${linea}. ${ayuda(tipo, mensaje)}`;
	if (tipo === 'NameError' && linea === null) {
		return `No encuentro la función ${funcion}. Tiene que seguir llamándose así.`;
	}
	const partes = [linea ? `Línea ${linea}.` : '', ayuda(tipo, mensaje)];
	const original = [tipo, mensaje].filter(Boolean).join(': ');
	return [...partes, `Python dice: ${original}`].filter(Boolean).join(' ');
}

/** Lo mismo para el laboratorio, donde el fallo puede estar en otro bloque o en un archivo. */
export function explicarBloque(
	{ tipo, mensaje, linea, bloque, archivo, dentro }: ErrorBloque,
	numero: number | null,
	/** Fuera del cuaderno no hay otros bloques. */
	enCuaderno = true
) {
	const donde = [
		linea ? `Línea ${linea}` : '',
		archivo ? ` de ${archivo}` : bloque === numero ? '' : ` del bloque [${bloque}]`,
		dentro ? `, dentro de ${dentro}` : ''
	].join('');
	// En el cuaderno, un nombre también puede faltar porque su bloque está sin ejecutar.
	const porEjecutar =
		!enCuaderno || mensaje.includes("'___'")
			? ''
			: tipo === 'NameError' && !dentro && !archivo
				? 'O ejecuta antes el bloque que lo define.'
				: tipo === 'NameError' && archivo
					? 'Un archivo no ve lo que hay en el cuaderno: tiene que definirlo o importarlo.'
					: '';
	return {
		explicacion: [donde && `${donde}.`, ayuda(tipo, mensaje), porEjecutar]
			.filter(Boolean)
			.join(' '),
		original: [tipo, mensaje].filter(Boolean).join(': '),
		/** La página de Consulta que lo explica. */
		tema: DE_ERRORES[tipo] ?? LEER_UN_ERROR,
		/** La librería que falta, si es eso. */
		falta: tipo === 'ModuleNotFoundError' ? (/named '(\w+)/.exec(mensaje)?.[1] ?? '') : ''
	};
}

/** Cuenta por qué no se pudo traer una librería de PyPI. */
export function explicarLibreria(nombre: string, fallo: string) {
	const culpable = /pure Python 3 wheel for '([\w.-]+)/.exec(fallo)?.[1];
	if (culpable)
		return culpable.toLowerCase() === nombre.toLowerCase()
			? `${nombre} no se puede usar aquí: tiene partes que no están escritas en Python.`
			: `${nombre} no se puede usar aquí: necesita ${culpable}, que tiene partes que no están escritas en Python.`;
	if (fallo.includes("Can't fetch metadata"))
		return `No encuentro ${nombre} en PyPI. Mira si está bien escrito y si hay conexión.`;
	return `No se pudo traer ${nombre}. Prueba otra vez y, si sigue igual, es que no funciona en el navegador.`;
}

const FORMAS: Record<Forma, string> = {
	numero: 'no es un número. Escribe algo como 48 o 0.5, con punto.',
	complejo: 'no es un número. Escribe algo como -1 o 0.3+0.5j, con la jota pegada.',
	lista: 'no es una lista de números. Escribe algo como [3, 1, 2], con corchetes y comas.',
	matriz: 'no es una matriz. Escribe una lista de filas, como [[1, 2], [3, 4]].',
	funcion: 'no es una función de un dato. Escribe algo como lambda x: x**2 - 2.',
	relacion: 'no es una función de dos datos. Escribe algo como lambda x, y: x < y.',
	texto: 'no es un texto. Escríbelo entre comillas, como "A".',
	textos: 'no es una lista de textos. Escribe algo como ["Ana", "Leo"], cada uno entre comillas.',
	parejas: 'no es una lista de parejas. Escribe algo como [["Ana", "Leo"], ["Leo", "Eva"]].',
	tramos:
		'no es una lista de tramos. Escribe algo como [["A", "B", 5], ["B", "C", 3]], con un número al final de cada uno.',
	diccionario: 'no es un diccionario. Para empezar con uno vacío, escribe {}.'
};

/** Cuenta por qué no se pudo leer lo que se escribió como entrada. */
export const explicarEntrada = (escrita: string, forma: Forma) => `«${escrita}» ${FORMAS[forma]}`;

/** «1.500» es mil quinientos en un texto, y uno y medio en Python. Se calcula igual, pero se avisa. */
export function avisarDeMiles(escritas: string[]) {
	const dudosa = escritas.find((escrita) => /^\s*-?[1-9]\d{0,2}(\.\d{3})+\s*$/.test(escrita));
	if (!dudosa) return '';
	const [numero, entero] = [dudosa.trim(), dudosa.trim().replaceAll('.', '')];
	return `En Python el punto separa los decimales. Si con ${numero} querías decir ${cifras(Number(entero))}, escribe ${entero}.`;
}

export const mensajeDe = (error: unknown) =>
	error instanceof Error ? error.message : String(error);
