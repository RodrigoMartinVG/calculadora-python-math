/** Lo que se enseña en el tour de Python. Se escribe en `tour/`, y cómo es está en docs/tour.md. */
import type { Archivos } from '#lib/almacen.svelte.ts';

/** Elegir qué va a dar el código, antes de ejecutarlo. */
interface Adivina {
	tipo: 'adivina';
	pide: string;
	opciones: string[];
	/** La opción buena. */
	es: string;
	bien: string;
}
/** Cambiar el código hasta que dé otra cosa. */
interface Cambia {
	tipo: 'cambia';
	pide: string;
	/** Lo que tiene que salir en la pantalla. */
	da: string;
	/** Lo que tiene que llevar el código, y lo que no. */
	con: string;
	sin: string;
	pista: string;
	bien: string;
	/** Una solución, ya coloreada. */
	solucion: string[];
}
/** Escribir un programa o una función desde cero. Se prueba con varios datos. */
interface Escribe {
	tipo: 'escribe';
	pide: string;
	casos: Caso[];
	pista: string;
	bien: string;
	solucion: string[];
}
/** `n = 6` cambia esa línea del programa. `divisores(12)` llama a la función. */
export interface Caso {
	con: string;
	da: string;
}
/** Cómo le fue a un caso. */
export interface Probado {
	bien: boolean;
	/** Lo que dio, si no es lo que tenía que dar. */
	dio: string;
	/** La línea que hay que cambiar para probarlo, si no está. */
	falta?: string;
}
export interface PaginaBreve {
	id: string;
	titulo: string;
	idea: string;
}
/** Un bloque, para enseñarlo en una lista. */
export interface BloqueBreve {
	titulo: string;
	/** «Empezar», «Trabajar con datos»… */
	parte: string;
	pregunta: string;
	/** Lo que hace su programa: «Encuentra números primos». */
	programa: string;
	paginas: PaginaBreve[];
}
export interface Pagina extends PaginaBreve {
	texto: string;
	codigo: string;
	/** Los que vienen con la página. */
	archivos: Archivos;
	/** Cuántas líneas da, para guardarles el sitio. */
	lineas: number;
	tarea: Adivina | Cambia | Escribe;
	/** Dónde se trabaja más: una receta de Consulta o una ficha. */
	mas: { texto: string; ruta: string; ficha: boolean } | null;
}

/** Lo que sale en la pantalla, sin los espacios que no se ven. */
const limpio = (texto: string) => texto.trimEnd().replace(/[ \t]+$/gm, '');
/** Si sale lo mismo. Un número vale escrito de las dos maneras: `2` y `2.0`. */
function coincide(salida: string, da: string) {
	const numero = /^-?\d+(\.\d+)?$/;
	const [suyas, buenas] = [limpio(salida).split('\n'), limpio(da).split('\n')];
	return (
		suyas.length === buenas.length &&
		buenas.every((buena, i) => {
			const suya = suyas[i]!;
			return suya === buena || (numero.test(suya) && numero.test(buena) && +suya === +buena);
		})
	);
}
/** Si un código lleva algo, como palabra suelta: `4` no está en `45`. */
const lleva = (codigo: string, algo: string) =>
	new RegExp(`(?<!\\w)${algo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(codigo);

/** Cómo va lo que hay que hacer: conseguido, lo que falta o, si sale otra cosa, nada más que eso. */
export function mirar(
	{ da, con, sin }: Pick<Cambia, 'da' | 'con' | 'sin'>,
	codigo: string,
	salida: string
): 'hecho' | 'falta' | 'sobra' | 'otra' {
	if (!coincide(salida, da)) return 'otra';
	if (con && !lleva(codigo, con)) return 'falta';
	if (sin && lleva(codigo, sin)) return 'sobra';
	return 'hecho';
}

/** El programa con el que se prueba un caso. Nada, si falta la línea que hay que cambiar. */
export function conCaso(codigo: string, { con }: Caso): string | null {
	const nombre = /^(\w+) = /.exec(con)?.[1];
	if (!nombre) return `${codigo}\nprint(${con})`;
	// También vale escrita sin espacios, `n=6`. Con dos signos sería una pregunta.
	const linea = new RegExp(`^${nombre}\\s*=(?!=).*$`, 'm');
	return linea.test(codigo) ? codigo.replace(linea, () => con) : null;
}
/** Si lo que salió es lo que tenía que dar. De una llamada, solo cuenta lo último. */
export function mirarCaso({ con, da }: Caso, salida: string): Probado {
	const lineas = limpio(salida).split('\n');
	const suyo = /^\w+ = /.test(con) ? lineas : lineas.slice(-da.split('\n').length);
	const dio = suyo.join('\n');
	return { bien: coincide(dio, da), dio };
}

/**
 * Por dónde seguir: la última que se abrió o, si está hecha, la próxima sin hacer. Si detrás no
 * queda ninguna, la primera que se saltó. Con todas hechas, nada.
 */
export function porDonde<P extends { id: string }>(
	paginas: P[],
	{ ultima, hechas }: { ultima: string | null; hechas: string[] }
): P | undefined {
	const falta = ({ id }: P) => !hechas.includes(id);
	const lugar = Math.max(
		0,
		paginas.findIndex(({ id }) => id === ultima)
	);
	return paginas.slice(lugar).find(falta) ?? paginas.find(falta);
}

/** Los bloques de cada parte, en orden. */
export const porPartes = <B extends { parte: string }>(bloques: B[]) =>
	[...new Set(bloques.map(({ parte }) => parte))].map((parte) => ({
		parte,
		bloques: bloques.filter((bloque) => bloque.parte === parte)
	}));
