import type { Resumen } from './python.svelte.ts';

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

export const mensajeDe = (error: unknown) =>
	error instanceof Error ? error.message : String(error);
