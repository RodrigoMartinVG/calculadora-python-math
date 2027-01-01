/** Cuántas veces se espera que salga cada cosa al tirar muchas veces. */
import { hallar } from './leer.ts';
import type { Sorteo } from './leerDatos.ts';
import { comoNumero, entreComillas } from './tablas.ts';

export interface Barra {
	texto: string;
	veces: number;
	esperado: number;
}

/** Lo que se escribe entre comas: los números y los textos entre comillas, tal cual. */
export const leerOpciones = (escrito: string) =>
	(escrito.match(/\s*"[^"]*"|\s*'[^']*'|[^,]+/g) ?? [])
		.map((uno) => uno.trim())
		.filter(Boolean)
		.map((uno) => (/^(".*"|'.*')$/.test(uno) ? uno : (comoNumero(uno) ?? entreComillas(uno))));

/** Al revés: `"cara", "cruz"` se enseña sin comillas, si no hacen falta. */
export function mostrarOpciones(entre: string) {
	const [leida] = hallar(`v = [${entre}]`);
	const valores = leida?.que === 'lista' && 'valores' in leida ? leida.valores : [];
	return valores
		.map((v) => {
			const dentro = /^(["'])([^"',\\]+)\1$/.exec(v)?.[2];
			return dentro && comoNumero(dentro) === null ? dentro : v;
		})
		.join(', ');
}

/** De todas las maneras de caer varios dados, en cuántas suman cada cosa: de 1 en adelante. */
function sumasDe(dados: number, caras: number) {
	let maneras = [1];
	for (let d = 0; d < dados; d++) {
		const nuevas = Array<number>(maneras.length + caras - 1).fill(0);
		for (const [suma, veces] of maneras.entries())
			for (let cara = 0; cara < caras; cara++) nuevas[suma + cara]! += veces / caras;
		maneras = nuevas;
	}
	return maneras;
}

const corto = (n: number) => String(Number(n.toFixed(2)));
const MUCHAS = 21;

/** Reparte los números que salieron en barras, con lo que se esperaba en cada una. */
export function repartirEnBarras(numeros: number[], sorteo: Sorteo): Barra[] {
	const total = numeros.length;
	const contar = (desde: number, hasta: number) =>
		numeros.filter((n) => n >= desde && n < hasta).length;

	if (sorteo.tipo === 'decimales') {
		const [desde, hasta] = [Number(sorteo.desde), Number(sorteo.hasta)];
		const ancho = (hasta - desde) / 10;
		return Array.from({ length: 10 }, (_, k) => ({
			texto: corto(desde + k * ancho),
			// El último tramo también se queda con el final.
			veces: contar(desde + k * ancho, k === 9 ? Infinity : desde + (k + 1) * ancho),
			esperado: total / 10
		}));
	}
	if (sorteo.tipo === 'campana') {
		const [centro, ancho] = [Number(sorteo.centro), Number(sorteo.ancho)];
		// De media anchura en media anchura, tres a cada lado. Lo que cae más lejos, en los bordes.
		return Array.from({ length: 13 }, (_, k) => {
			const z = (k - 6) / 2;
			const [desde, hasta] = [centro + (z - 0.25) * ancho, centro + (z + 0.25) * ancho];
			return {
				texto: corto(centro + z * ancho),
				veces: contar(k ? desde : -Infinity, k === 12 ? Infinity : hasta),
				esperado: (total * 0.5 * Math.exp((-z * z) / 2)) / Math.sqrt(2 * Math.PI)
			};
		});
	}
	const [primero, partes] =
		sorteo.tipo === 'dados'
			? [Number(sorteo.dados), sumasDe(Number(sorteo.dados), Number(sorteo.caras))]
			: sorteo.tipo === 'elegir'
				? [0, leerOpciones(sorteo.entre).map((_, __, { length }) => 1 / length)]
				: [
						Number(sorteo.desde),
						Array.from(
							{ length: Number(sorteo.hasta) - Number(sorteo.desde) + 1 },
							(_, __) => 1 / (Number(sorteo.hasta) - Number(sorteo.desde) + 1)
						)
					];
	// Si no caben todos, van de varios en varios.
	const grupo = Math.ceil(partes.length / MUCHAS);
	return Array.from({ length: Math.ceil(partes.length / grupo) }, (_, k) => {
		const suyas = partes.slice(k * grupo, (k + 1) * grupo);
		const desde = primero + k * grupo;
		const hasta = desde + suyas.length;
		return {
			texto: suyas.length > 1 ? `${desde}–${hasta - 1}` : String(desde),
			veces: contar(desde, hasta),
			esperado: total * suyas.reduce((a, b) => a + b, 0)
		};
	});
}
