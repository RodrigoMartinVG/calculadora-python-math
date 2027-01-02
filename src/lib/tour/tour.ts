/** Lo que se enseña en el tour de Python. Se escribe en `tour/`, y cómo es está en docs/tour.md. */
import type { Archivos } from '#lib/almacen.svelte.ts';

/** Lo que lleva cualquier tarea. */
interface Comun {
	pide: string;
	/** Lo que se dice al conseguirlo. */
	bien: string;
	/** El código del que se parte. */
	codigo: string;
	/** Los que vienen con él. */
	archivos: Archivos;
	/** Cuántas líneas da, para guardarles el sitio. */
	alto: number;
}
/** Elegir qué va a dar el código, antes de ejecutarlo. */
interface Adivina extends Comun {
	tipo: 'adivina';
	opciones: string[];
	/** La opción buena. */
	es: string;
}
/** Cambiar el código hasta que dé otra cosa. */
interface Cambia extends Comun {
	tipo: 'cambia';
	/** Lo que tiene que salir en la pantalla. */
	da: string;
	/** Lo que tiene que llevar el código, y lo que no. */
	con: string;
	sin: string;
	pista: string;
	/** Una solución, ya coloreada. */
	solucion: string[];
}
/** Poner en orden las líneas de un programa. Una sobra. */
interface Ordena extends Comun {
	tipo: 'ordena';
	/** Lo que tiene que salir o, si no basta con una vez, con qué se prueba. */
	da: string;
	casos: Caso[];
	/** Tal como salen al principio. */
	lineas: Linea[];
	pista: string;
	solucion: string[];
}
export interface Linea {
	texto: string;
	/** Ya coloreada. */
	html: string;
}
/** Decir cuánto vale cada cosa en cada vuelta, sin ejecutarlo. */
interface Sigue extends Comun {
	tipo: 'sigue';
	columnas: string[];
	filas: Casilla[][];
	pista: string;
}
export interface Casilla {
	vale: string;
	/** Hay que escribirla. */
	falta: boolean;
}
/** Escribir un programa o una función desde cero. Se prueba con varios datos. */
interface Escribe extends Comun {
	tipo: 'escribe';
	casos: Caso[];
	pista: string;
	solucion: string[];
}
export type Tarea = Adivina | Cambia | Ordena | Sigue | Escribe;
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
	/** Cuántas cosas pide: una o tres. */
	cuantas: number;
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
	/** De más fácil a más difícil. */
	tareas: Tarea[];
	/** Dónde se trabaja más: una receta de Consulta o una ficha. */
	mas: { texto: string; ruta: string; ficha: boolean } | null;
}

/** Cómo se guarda que una tarea está hecha. La primera es la página: con ella basta. */
export const claveDe = (pagina: string, numero: number) =>
	numero === 1 ? pagina : `${pagina}/${numero}`;
/** Cuántas tareas de una página están hechas. */
export const hechasDe = ({ id, cuantas }: { id: string; cuantas: number }, hechas: string[]) =>
	Array.from({ length: cuantas }, (_, i) => claveDe(id, i + 1)).filter((una) =>
		hechas.includes(una)
	).length;

/** Donde acaba el programa al ordenar sus líneas: lo que queda debajo, sobra. */
export const CORTE = -1;
/** El programa que sale con las líneas en ese orden. */
export const montar = (lineas: Linea[], orden: number[]) =>
	orden
		.slice(0, orden.indexOf(CORTE))
		.map((i) => lineas[i]!.texto)
		.join('\n');
/** El orden que da un programa ya montado. Si no está hecho con esas líneas, el del principio. */
export function desmontar(lineas: Linea[], codigo: string): number[] {
	const quedan = lineas.map((_, i) => i);
	const orden: number[] = [];
	for (const texto of codigo ? codigo.split('\n') : []) {
		const lugar = quedan.findIndex((i) => lineas[i]!.texto === texto);
		if (lugar < 0) return [...lineas.keys(), CORTE];
		orden.push(...quedan.splice(lugar, 1));
	}
	return [...orden, CORTE, ...quedan];
}

/** Si lo que se escribe en una casilla es lo que vale. Aquí se mira si se sabe, no cómo se escribe. */
export function acierta(escrito: string, { vale }: Casilla) {
	const pelado = (texto: string) =>
		texto
			.trim()
			.replace(/^(['"])(.*)\1$/, '$2')
			.replace(/"/g, "'")
			.replace(/^(true|false|none)$/, (una) => una[0]!.toUpperCase() + una.slice(1))
			.replace(/\s*([,:[\](){}])\s*/g, '$1');
	const [suyo, bueno] = [pelado(escrito), pelado(vale)];
	return suyo === bueno || (suyo !== '' && Number(suyo.replace(',', '.')) === Number(bueno));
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
	{ da, con = '', sin = '' }: { da: string; con?: string; sin?: string },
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
