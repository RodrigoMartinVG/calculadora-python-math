/** Lo que se enseña en el tour de Python. Se escribe en `tour/`, y cómo es está en docs/tour.md. */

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
export interface PaginaBreve {
	id: string;
	titulo: string;
	idea: string;
}
/** Un bloque, para enseñarlo en una lista. */
export interface BloqueBreve {
	titulo: string;
	paginas: PaginaBreve[];
}
export interface Pagina extends PaginaBreve {
	texto: string;
	codigo: string;
	/** Cuántas líneas da, para guardarles el sitio. */
	lineas: number;
	tarea: Adivina | Cambia;
	/** Dónde se trabaja más: una receta de Consulta o una ficha. */
	mas: { texto: string; ruta: string; ficha: boolean } | null;
}

/** Lo que sale en la pantalla, sin los espacios que no se ven. */
const limpio = (texto: string) => texto.trimEnd().replace(/[ \t]+$/gm, '');
/** Si un código lleva algo, como palabra suelta: `4` no está en `45`. */
const lleva = (codigo: string, algo: string) =>
	new RegExp(`(?<!\\w)${algo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?!\\w)`).test(codigo);

/** Cómo va lo que hay que hacer: conseguido, lo que falta o, si sale otra cosa, nada más que eso. */
export function mirar(
	{ da, con, sin }: Pick<Cambia, 'da' | 'con' | 'sin'>,
	codigo: string,
	salida: string
): 'hecho' | 'falta' | 'sobra' | 'otra' {
	if (limpio(salida) !== limpio(da)) return 'otra';
	if (con && !lleva(codigo, con)) return 'falta';
	if (sin && lleva(codigo, sin)) return 'sobra';
	return 'hecho';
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
