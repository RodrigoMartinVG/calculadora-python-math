/** Dónde va cada punto de una red: los que están cerca en la red, cerca en el papel. */

export interface Sitio {
	/** En píxeles de una hoja de `HOJA.ancho` por `HOJA.alto`. */
	x: number;
	y: number;
}
export type Sitios = Map<string, Sitio>;
/** Dos puntos unidos y, si se sabe, cómo de lejos están. */
export type Union = readonly [uno: string, otro: string, largo?: number];

export const HOJA = { ancho: 330, alto: 250 };
/** Lo que ocupa un nombre escrito, con algo de aire. */
const NOMBRE = { ancho: 62, alto: 38 };

/** De cada punto a cada punto, por el camino más corto. Lo que no está unido, algo más lejos. */
function separaciones(n: number, uniones: [number, number, number][]) {
	const lejos = Array.from({ length: n }, (_, i) =>
		Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity))
	);
	for (const [i, j, largo] of uniones) lejos[i]![j] = lejos[j]![i] = Math.min(largo, lejos[i]![j]!);
	for (let k = 0; k < n; k++)
		for (let i = 0; i < n; i++)
			for (let j = 0; j < n; j++)
				lejos[i]![j] = Math.min(lejos[i]![j]!, lejos[i]![k]! + lejos[k]![j]!);
	for (const [i, j, largo] of uniones) lejos[i]![j] = lejos[j]![i] = largo;
	const mayor = Math.max(1, ...lejos.flat().filter(Number.isFinite));
	return lejos.map((fila) => fila.map((d) => (Number.isFinite(d) ? d : mayor * 0.75 + 0.75)));
}

/** Maneras de empezar: en círculo, saltando unos cuantos, y estirados desde una punta. */
function comienzos(lejos: number[][]): Sitio[][] {
	const n = lejos.length;
	const punta = lejos[0]!.indexOf(Math.max(...lejos[0]!));
	return [
		...[1, 2, 3, 5].flatMap((salto) =>
			[0, 0.7].map((giro) =>
				lejos.map((_, i) => {
					const angulo = (2 * Math.PI * ((i * salto) % n)) / n + giro;
					return { x: Math.cos(angulo) * (1 + i / 50), y: Math.sin(angulo) };
				})
			)
		),
		lejos.map((fila, i) => ({ x: fila[punta]!, y: ((i % 3) - 1) / 2 }))
	];
}

/** Va acercando cada pareja a la distancia que le toca. */
function repartir(lejos: number[][], comienzo: Sitio[]) {
	let sitios = comienzo;
	for (let vuelta = 0; vuelta < 80; vuelta++)
		sitios = sitios.map((yo, i) => {
			let [x, y, pesos] = [0, 0, 0];
			for (const [j, otro] of sitios.entries()) {
				if (i === j) continue;
				const quiere = lejos[i]![j]!;
				const hay = Math.hypot(yo.x - otro.x, yo.y - otro.y) || 1e-6;
				const peso = 1 / quiere ** 2;
				x += peso * (otro.x + (quiere * (yo.x - otro.x)) / hay);
				y += peso * (otro.y + (quiere * (yo.y - otro.y)) / hay);
				pesos += peso;
			}
			return { x: x / pesos, y: y / pesos };
		});
	return sitios;
}

/** Lo gira y lo estira hasta llenar la hoja, sin salirse. */
function encajar(sitios: Sitio[], giro: number): Sitio[] {
	const [seno, coseno] = [Math.sin(giro), Math.cos(giro)];
	const girados = sitios.map(({ x, y }) => ({
		x: x * coseno - y * seno,
		y: x * seno + y * coseno
	}));
	const eje = (valores: number[], largo: number, margen: number) => {
		const [menor, mayor] = [Math.min(...valores), Math.max(...valores)];
		const escala = mayor - menor > 1e-3 ? (largo - margen) / (mayor - menor) : 0;
		return valores.map((v) => (escala ? margen / 2 + (v - menor) * escala : largo / 2));
	};
	const xs = eje(
		girados.map(({ x }) => x),
		HOJA.ancho,
		NOMBRE.ancho
	);
	const ys = eje(
		girados.map(({ y }) => y),
		HOJA.alto,
		NOMBRE.alto
	);
	return xs.map((x, i) => ({ x, y: ys[i]! }));
}

const lado = (a: Sitio, b: Sitio, c: Sitio) =>
	Math.sign((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x));
const seCruzan = (a: Sitio, b: Sitio, c: Sitio, d: Sitio) =>
	lado(a, b, c) !== lado(a, b, d) && lado(c, d, a) !== lado(c, d, b);
/** Cuánto se acerca una línea a un punto, contando que los nombres son más anchos que altos. */
function roce(p: Sitio, a: Sitio, b: Sitio) {
	const aplastado = NOMBRE.ancho / NOMBRE.alto;
	const [dx, dy] = [b.x - a.x, (b.y - a.y) * aplastado];
	const [px, py] = [p.x - a.x, (p.y - a.y) * aplastado];
	const parte = Math.max(0, Math.min(1, (px * dx + py * dy) / (dx * dx + dy * dy || 1)));
	return Math.hypot(px - parte * dx, py - parte * dy) / (NOMBRE.ancho / 2);
}

/** Cuanto más bajo, mejor se lee: cruces, líneas que pasan por encima de un nombre y apreturas. */
function molestias(sitios: Sitio[], uniones: [number, number, number][]) {
	let total = 0;
	for (const [k, [a, b]] of uniones.entries()) {
		for (const [c, d] of uniones.slice(k + 1))
			if (new Set([a, b, c, d]).size === 4)
				total += seCruzan(sitios[a]!, sitios[b]!, sitios[c]!, sitios[d]!) ? 3 : 0;
		for (const [i, sitio] of sitios.entries())
			if (i !== a && i !== b) total += Math.max(0, 1.1 - roce(sitio, sitios[a]!, sitios[b]!)) * 12;
	}
	for (const [i, uno] of sitios.entries())
		for (const otro of sitios.slice(i + 1)) {
			const aire = Math.max(
				Math.abs(uno.x - otro.x) / NOMBRE.ancho,
				Math.abs(uno.y - otro.y) / NOMBRE.alto
			);
			total += Math.max(0, 1.35 - aire) * 15;
		}
	// A igualdad, el primero a la izquierda: por ahí se empieza a leer.
	return total + sitios[0]!.x / HOJA.ancho;
}

/** Los sitios de una red. Con los mismos datos, siempre los mismos. */
export function colocar(nombres: string[], uniones: readonly Union[]): Sitios {
	if (nombres.length === 0) return new Map();
	const numero = new Map(nombres.map((nombre, i) => [nombre, i]));
	const deQuien = uniones.flatMap(([uno, otro, largo]): [number, number, number][] => {
		const [i, j] = [numero.get(uno), numero.get(otro)];
		return i === undefined || j === undefined || i === j ? [] : [[i, j, largo ?? 1]];
	});
	// Con los largos de verdad habría líneas encima de otras: solo se nota cuál es más larga.
	const largos = deQuien.map(([, , largo]) => largo);
	const menor = Math.min(...largos);
	const entre = Math.max(...largos) - menor || 1;
	const lejos = separaciones(
		nombres.length,
		deQuien.map(([i, j, largo]) => [i, j, 1 + (0.7 * (largo - menor)) / entre])
	);
	let mejor: Sitio[] = [];
	let menos = Infinity;
	for (const comienzo of comienzos(lejos)) {
		const repartidos = repartir(lejos, comienzo);
		for (let k = 0; k < 24; k++) {
			const prueba = encajar(repartidos, (k * Math.PI) / 12);
			const suma = molestias(prueba, deQuien);
			if (suma < menos - 1e-9) [mejor, menos] = [prueba, suma];
		}
	}
	return new Map(nombres.map((nombre, i) => [nombre, mejor[i]!]));
}

/** Los últimos sitios de cada dibujo. Al quitar una línea, nadie se mueve. */
const ultimos = new Map<string, Sitios>();

/** Los sitios de antes, si no ha llegado nadie nuevo. Quien se ha quedado suelto sigue ahí. */
export function recordar(cual: string, nombres: string[], uniones: readonly Union[]): Sitios {
	const antes = ultimos.get(cual);
	if (antes && nombres.every((nombre) => antes.has(nombre))) return antes;
	const nuevos = colocar(nombres, uniones);
	ultimos.set(cual, nuevos);
	return nuevos;
}
