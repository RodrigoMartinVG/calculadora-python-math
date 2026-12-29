import type { ErrorBloque } from './cuaderno.svelte.ts';
import type { Forma, Resumen } from './python.svelte.ts';

const AYUDAS: Record<string, string> = {
	IndentationError: 'Revisa los espacios al comienzo de esa línea: indican qué está dentro de qué.',
	TabError: 'En esa línea se mezclan tabuladores y espacios. Usa solo espacios.',
	SyntaxError:
		'Python no entiende cómo está escrita esa línea. Suele faltar un paréntesis o los dos puntos del final.',
	NameError: 'Usas un nombre que no existe. Mira si está bien escrito.',
	UnboundLocalError: 'Usas una variable antes de darle un primer valor.',
	IndexError: 'En esa línea se pide una casilla que la lista no tiene.',
	AttributeError: 'Ese dato no tiene lo que le pides. Mira si está bien escrito.',
	MemoryError: 'No hay memoria para guardar tantos datos.',
	ZeroDivisionError: 'En esa línea se divide entre 0.',
	ValueError: 'Ese valor no sirve para lo que se le pide.',
	KeyError: 'Se busca una clave que no está en el diccionario.',
	RecursionError: 'Una función se llama a sí misma demasiadas veces.',
	ModuleNotFoundError: 'No hay ninguna librería con ese nombre.',
	AssertionError: 'Un `assert` esperaba algo que no se cumple.',
	EOFError: 'Aquí no se puede preguntar con `input`. Escribe el valor en el código.',
	OSError: 'Aquí no se puede preguntar con `input` ni usar archivos de tu equipo.',
	TypeError: 'En esa línea se mezclan datos que no se pueden operar juntos, o faltan datos.'
};

/** Cuenta en español por qué un cálculo no dio resultado. */
export function explicar(r: Resumen, funcion: string): string {
	if (r.detenido) {
		const lineas = r.limite.toLocaleString('es');
		return `Se detuvo después de ${lineas} líneas ejecutadas. O el cálculo es enorme, o hay un bucle que nunca termina.`;
	}
	if (!r.error) return '';
	const { tipo, mensaje, linea } = r.error;
	if (tipo === 'NameError' && linea === null) {
		return `No encuentro la función ${funcion}. Tiene que seguir llamándose así.`;
	}
	const partes = [linea ? `Línea ${linea}.` : '', AYUDAS[tipo] ?? ''];
	const original = [tipo, mensaje].filter(Boolean).join(': ');
	return [...partes, `Python dice: ${original}`].filter(Boolean).join(' ');
}

/** Lo mismo para un bloque del laboratorio, que puede fallar en una función de otro. */
export function explicarBloque(
	{ tipo, mensaje, linea, bloque, dentro }: ErrorBloque,
	numero: number
) {
	const donde = [
		linea ? `Línea ${linea}` : '',
		bloque === numero ? '' : ` del bloque [${bloque}]`,
		dentro ? `, dentro de ${dentro}` : ''
	].join('');
	return {
		explicacion: [donde && `${donde}.`, AYUDAS[tipo] ?? ''].filter(Boolean).join(' '),
		original: [tipo, mensaje].filter(Boolean).join(': ')
	};
}

const FORMAS: Record<Forma, string> = {
	numero: 'no es un número. Escribe algo como 48 o 0.5, con punto.',
	lista: 'no es una lista de números. Escribe algo como [3, 1, 2], con corchetes y comas.',
	matriz: 'no es una matriz. Escribe una lista de filas, como [[1, 2], [3, 4]].'
};

/** Cuenta por qué no se pudo leer lo que se escribió como entrada. */
export const explicarEntrada = (escrita: string, forma: Forma) => `«${escrita}» ${FORMAS[forma]}`;

export const mensajeDe = (error: unknown) =>
	error instanceof Error ? error.message : String(error);
