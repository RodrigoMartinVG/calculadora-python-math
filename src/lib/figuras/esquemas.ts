/** Los esquemas pequeños de la portada: trazos que aparecen por fases, en 160 × 60. */

export interface Trazo {
	/** Un trazo de SVG, o un texto con su lugar. */
	d?: string;
	texto?: string;
	x?: number;
	y?: number;
	/** La fase en la que aparece. */
	desde: number;
	clase?: 'tenue' | 'tinte' | 'pleno';
}
interface EsquemaDatos {
	fases: number;
	trazos: Trazo[];
}

const caja = (x: number, y: number, w: number, h: number) => `M${x} ${y}h${w}v${h}h${-w}z`;
const punto = (x: number, y: number, r = 3) =>
	`M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;

/** factorizar(140): cada renglón es una parte del anterior, vista de cerca. */
const factorizar = [2, 2, 5, 7].flatMap((partes, fila): Trazo[] => {
	const [ancho, y, desde] = [160 / partes, fila * 17, fila + 1];
	return [
		...Array.from({ length: partes }, (_, i) => ({ d: caja(i * ancho, y, ancho, 9), desde })),
		{ d: caja(0, y, ancho, 9), desde: 5, clase: 'pleno' },
		...(fila < 3 ? [{ d: `M${ancho} ${y + 9}L160 ${y + 17}`, desde, clase: 'tenue' as const }] : [])
	];
});

/** divisores(28): cada divisor con su pareja, a la misma distancia de la raíz. */
const lugar = (k: number) => (Math.log(k) / Math.log(28)) * 160;
const divisores: Trazo[] = [
	{ d: 'M0 56H160', desde: 0, clase: 'tenue' },
	...[1, 2, 4].flatMap((k, i): Trazo[] => {
		const [a, b] = [lugar(k), lugar(28 / k)];
		const radio = (b - a) / 2;
		return [
			{ d: `M${a} 56A${radio} ${radio * 0.7} 0 0 1 ${b} 56`, desde: i + 1 },
			{ d: punto(a, 56), desde: i + 1, clase: 'pleno' },
			{ d: punto(b, 56), desde: i + 1, clase: 'pleno' }
		];
	})
];

/** a_base(26, 2): las cifras entran de derecha a izquierda. */
const aBase = [...'11010'].flatMap((cifra, i): Trazo[] => {
	const x = i * 33.5;
	return [
		{ d: caja(x, 20, 26, 32), desde: 0, clase: 'tenue' },
		{ texto: `${2 ** (4 - i)}`, x: x + 13, y: 8, desde: 0, clase: 'tenue' },
		...(cifra === '1' ? [{ d: caja(x, 20, 26, 32), desde: 6, clase: 'tinte' as const }] : []),
		{ texto: cifra, x: x + 13, y: 36, desde: 5 - i }
	];
});

/** evaluar([2, -6, 2, -1], 3): lo que se lleva sube multiplicado a la columna siguiente. */
const evaluar = [
	['2', '2'],
	['−6', '0'],
	['2', '2'],
	['−1', '5']
].flatMap(([c = '', total = ''], i): Trazo[] => {
	const x = 14 + i * 44;
	return [
		{ texto: c, x, y: 8, desde: 0 },
		{ texto: total, x, y: 53, desde: i + 1 },
		...(i < 3 ? [{ d: `M${x + 9} 46L${x + 35} 18`, desde: i + 2 }] : [])
	];
});

export const esquemas: Record<string, EsquemaDatos> = {
	factorizar: { fases: 5, trazos: factorizar },
	divisores: { fases: 3, trazos: divisores },
	a_base: { fases: 6, trazos: aBase },
	evaluar: { fases: 4, trazos: evaluar }
};
