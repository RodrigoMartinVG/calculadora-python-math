/** Lo que comparten los dibujos de las fórmulas: leerlas, colocarlas como un árbol y escribirlas. */
import type { Nudo, Union } from './Nudos.svelte';

/** Un signo con sus dos lados, o un número o una letra, que no tienen ninguno. */
export interface Parte {
	/** El sitio que ocupa en el texto. Así, si cambia de piso, se le ve ir. */
	id: number;
	texto: string;
	lados: Parte[];
}

const FUERZA: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2 };
export const esSigno = (trozo: string) => trozo in FUERZA;
/** Como `split()`: lo que hay entre espacios. */
export const trozos = (texto: string) => texto.split(/\s+/).filter(Boolean);

/** El árbol de una fórmula bien escrita, con espacios. Si no lo está, nada. */
export function leerFormula(texto: string): Parte | null {
	const todos = trozos(texto);
	let i = 0;
	const suelta = (): Parte | null => {
		const id = i++;
		const trozo = todos[id];
		if (trozo === '(') {
			const dentro = desde(0);
			return todos[i++] === ')' ? dentro : null;
		}
		return trozo && trozo !== ')' && !esSigno(trozo) ? { id, texto: trozo, lados: [] } : null;
	};
	const desde = (minima: number): Parte | null => {
		let parte = suelta();
		while (parte && (FUERZA[todos[i] ?? ''] ?? 0) > minima) {
			const id = i++;
			const otra = desde(FUERZA[todos[id]!]!);
			parte = otra && { id, texto: todos[id]!, lados: [parte, otra] };
		}
		return parte;
	};
	const entera = desde(0);
	return i === todos.length ? entera : null;
}

/**
 * Con paréntesis solo donde hacen falta para que valga lo mismo. Con `tal`, también donde hacen
 * falta para que al leerla salga el mismo árbol: `x + ( y + z )`.
 */
export const escribirFormula = ({ texto, lados }: Parte, tal = false): string =>
	lados
		.map((lado, i) => {
			const escrito = escribirFormula(lado, tal);
			const de = FUERZA[lado.texto] ?? 9;
			const hacen = de < FUERZA[texto]! || (tal && i === 1 && de === FUERZA[texto]);
			return hacen ? `( ${escrito} )` : escrito;
		})
		.join(` ${texto} `) || texto;

/** La misma, con un signo cambiado por el otro. */
export const cambiarSigno = (parte: Parte, cual: number): Parte => ({
	...parte,
	texto: parte.id === cual ? (parte.texto === '+' ? '*' : '+') : parte.texto,
	lados: parte.lados.map((lado) => cambiarSigno(lado, cual))
});

export const todas = (parte: Parte): Parte[] => [parte, ...parte.lados.flatMap(todas)];
export const altura = ({ lados }: Parte): number => 1 + Math.max(0, ...lados.map(altura));
export const hojas = ({ lados }: Parte): number =>
	lados.length ? lados.reduce((suma, lado) => suma + hojas(lado), 0) : 1;

/** Los nudos y las líneas de un árbol. Cada hoja en su columna, y cada signo encima de sus lados. */
export function colocar(
	entera: Parte,
	estado: (parte: Parte) => Nudo['estado'],
	columnas = hojas(entera)
) {
	const nudos: Nudo[] = [];
	const uniones: Union[] = [];
	let van = (columnas - hojas(entera)) / 2;
	const poner = (parte: Parte, piso: number): Nudo => {
		const suyos = parte.lados.map((lado) => poner(lado, piso + 1));
		const x = suyos.length ? (suyos[0]!.x + suyos[1]!.x) / 2 : (van++ + 0.5) / columnas;
		// Solo se cambian los signos: un número o una letra no se tocan.
		const fijo = !suyos.length;
		const nudo = { id: parte.id, texto: parte.texto, x, piso, fijo, estado: estado(parte) };
		nudos.push(nudo);
		for (const a of suyos)
			uniones.push({ de: nudo, a, estado: a.estado === 'fuera' ? 'fuera' : undefined });
		return nudo;
	};
	poner(entera, 0);
	return { nudos, uniones };
}
