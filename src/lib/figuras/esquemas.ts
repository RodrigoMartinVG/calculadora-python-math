/** Los esquemas pequeños de la portada: trazos que aparecen por fases, en 160 × 60. */

export interface Trazo {
	/** Un trazo de SVG, o un texto con su lugar. */
	d?: string;
	texto?: string;
	x?: number;
	y?: number;
	/** La fase en la que aparece y, si se va, en la que deja de verse. */
	desde: number;
	hasta?: number;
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

/** evaluar([2, -5, 4, -1], 3): lo que se lleva sube multiplicado a la columna siguiente. */
const evaluar = [
	['2', '2'],
	['−5', '1'],
	['4', '7'],
	['−1', '20']
].flatMap(([c = '', total = ''], i): Trazo[] => {
	const x = 14 + i * 44;
	return [
		{ texto: c, x, y: 8, desde: 0 },
		{ texto: total, x, y: 53, desde: i + 1 },
		...(i < 3 ? [{ d: `M${x + 9} 46L${x + 35} 18`, desde: i + 2 }] : [])
	];
});

/** pascal(4): cada número, debajo de los dos que suma. */
const pascal = [[1], [1, 1], [1, 2, 1], [1, 3, 3, 1]].flatMap((fila, n) =>
	fila.flatMap((valor, k): Trazo[] => {
		const [x, y] = [80 + (k - n / 2) * 34, 6 + n * 16];
		return [
			{ texto: `${valor}`, x, y, desde: n },
			...(valor > 1
				? [
						{
							d: `M${x - 13} ${y - 10}l7 5M${x + 13} ${y - 10}l-7 5`,
							desde: n,
							clase: 'tenue' as const
						}
					]
				: [])
		];
	})
);

/** producto_escalar([4, 2], [1, 3]): la sombra de una flecha sobre la otra. */
const vectores: Trazo[] = [
	{ d: 'M40 54L120 14M109 13.5L120 14L113.5 23', desde: 0 },
	{ d: 'M40 54L60 -6M50.5 2L60 -6L63 6', desde: 1 },
	{ d: 'M60 -6L80 34', desde: 2, clase: 'tenue' },
	{ d: 'M39 52.5L79 32.5L80.5 35.5L40.5 55.5z', desde: 3, clase: 'pleno' }
];

/** transpuesta de 2 por 3: la columna que se lee, y la fila que se escribe. */
const transpuesta: Trazo[] = [
	...[0, 1, 2].flatMap((c) =>
		[0, 1].map((f): Trazo => ({ d: caja(c * 18, 10 + f * 18, 15, 15), desde: 0 }))
	),
	...[0, 1, 2].flatMap((c) =>
		[0, 1].flatMap((f): Trazo[] => [
			{ d: caja(c * 18, 10 + f * 18, 15, 15), desde: c + 1, hasta: c + 2, clase: 'tinte' },
			{ d: caja(100 + f * 18, 1 + c * 18, 15, 15), desde: 0, clase: 'tenue' },
			{ d: caja(100 + f * 18, 1 + c * 18, 15, 15), desde: c + 1, clase: 'tinte' }
		])
	)
];

/** producto de 2 por 2: cada casilla sale del cruce de una fila y una columna. */
const producto: Trazo[] = [0, 1, 2, 3].flatMap((n): Trazo[] => {
	const [f, c] = [Math.floor(n / 2), n % 2];
	const [arriba, abajo, izquierda, derecha] = [0, 32, 40, 86];
	const casilla = (x: number, y: number) => caja(x + c * 15, y + f * 15, 12, 12);
	const cruce = { desde: n + 1, hasta: n + 2, clase: 'tinte' as const };
	return [
		{ d: casilla(derecha, arriba), desde: 0 },
		{ d: casilla(izquierda, abajo), desde: 0 },
		{ d: casilla(derecha, abajo), desde: 0, clase: 'tenue' },
		{ d: caja(izquierda, abajo + f * 15, 27, 12), ...cruce },
		{ d: caja(derecha + c * 15, arriba, 12, 27), ...cruce },
		{ d: casilla(derecha, abajo), desde: n + 1, clase: 'pleno' }
	];
});

/** vida: una figura que camina. En cada fase, las células vivas de una generación. */
const vida: Trazo[] = [
	...Array.from({ length: 50 }, (_, i): Trazo => ({
		d: caja(20 + (i % 10) * 12, Math.floor(i / 10) * 12, 10, 10),
		desde: 0,
		clase: 'tenue'
	})),
	...[
		['01', '12', '20', '21', '22'],
		['10', '12', '21', '22', '31'],
		['12', '20', '22', '31', '32'],
		['11', '22', '23', '31', '32'],
		['12', '23', '31', '32', '33']
	].flatMap((vivas, fase, todas) =>
		vivas.map((lugar): Trazo => ({
			d: caja(20 + (Number(lugar[1]) + 3) * 12, Number(lugar[0]) * 12, 10, 10),
			desde: fase,
			...(fase < todas.length - 1 && { hasta: fase + 1 }),
			clase: 'pleno'
		}))
	)
];

/** Una lista en barras que nacen de una base común. */
const barra = (lugar: number, alto: number, paso = 20, base = 58) =>
	caja(4 + lugar * paso, base - alto, paso - 5, alto);

/** buscar_maximo: se recorre la lista y se recuerda la más alta. */
const maximo = [30, 14, 24, 44, 34, 54, 20, 40].flatMap((alto, i, todas): Trazo[] => {
	const esMejor = todas.slice(0, i).every((otro) => otro < alto);
	const relevo = todas.findIndex((otro, k) => k > i && otro > alto);
	const fase = [0, 0, 0, 1, 1, 2, 3, 3][i]!;
	return [
		{ d: barra(i, alto), desde: 0, clase: 'tenue' },
		...(esMejor
			? [
					{
						d: barra(i, alto),
						desde: fase,
						...(relevo > 0 && { hasta: [0, 0, 0, 1, 1, 2][relevo]! }),
						clase: 'pleno' as const
					}
				]
			: [])
	];
});

/** buscar_ordenada: de 15 casillas a una, descartando la mitad. */
const mitades = [
	[0, 14],
	[8, 14],
	[8, 10],
	[10, 10]
].flatMap(([desde = 0, hasta = 0], fase, todas): Trazo[] =>
	Array.from({ length: 15 }, (_, k) => ({
		d: barra(k, 8 + k * 3.2, 10.4),
		desde: fase,
		...(fase < todas.length - 1 && { hasta: fase + 1 }),
		clase:
			k < desde || k > hasta
				? ('tenue' as const)
				: fase === 3
					? ('pleno' as const)
					: ('tinte' as const)
	}))
);

/** insercion([5, 2, 4, 6, 1, 3]): la parte ordenada crece por la izquierda. */
const insercion = [
	[5, 2, 4, 6, 1, 3],
	[2, 5, 4, 6, 1, 3],
	[2, 4, 5, 6, 1, 3],
	[1, 2, 4, 5, 6, 3],
	[1, 2, 3, 4, 5, 6]
].flatMap((lista, fase, todas): Trazo[] =>
	lista.map((valor, k) => ({
		d: barra(k, valor * 9, 26),
		desde: fase,
		...(fase < todas.length - 1 && { hasta: fase + 1 }),
		clase: k <= [0, 1, 2, 4, 5][fase]! ? ('tinte' as const) : ('tenue' as const)
	}))
);

/** mergesort([6, 2, 7, 9, 3, 4, 1, 5]): los trozos en orden miden cada vez el doble. */
const mergesort = [
	[6, 2, 7, 9, 3, 4, 1, 5],
	[2, 6, 7, 9, 3, 4, 1, 5],
	[2, 6, 7, 9, 1, 3, 4, 5],
	[1, 2, 3, 4, 5, 6, 7, 9]
].flatMap((lista, fase, todas): Trazo[] =>
	lista.map((valor, k) => {
		const x = k * 16 + Math.floor(k / 2 ** fase) * [0, 10, 24, 0][fase]!;
		return {
			d: caja(x + [16, 3, 4, 16][fase]!, 58 - valor * 6, 12, valor * 6),
			desde: fase,
			...(fase < todas.length - 1 && { hasta: fase + 1 }),
			clase: (['tenue', 'tinte', 'tinte', 'pleno'] as const)[fase]!
		};
	})
);

/** heron(20, 10): el rectángulo mide siempre lo mismo y se vuelve cuadrado. */
const heron = [10, 6, 14 / 3, Math.sqrt(20)].map((lado, i): Trazo => {
	const [ancho, alto] = [lado * 12, (20 / lado) * 12];
	return { d: caja(20, 58 - alto, ancho, alto), desde: i, clase: i < 3 ? 'tenue' : 'tinte' };
});

/** cifras_binarias(1, 10, 6): lo que queda se dobla, y si llega a la raya sale un 1. */
const binarias: Trazo[] = [
	{ d: 'M0 18H160', desde: 0, clase: 'tenue' },
	...[2, 4, 8, 16, 12, 4].flatMap((doble, i): Trazo[] => {
		const [x, llega] = [i * 27, doble >= 10];
		const alto = doble * 2.2;
		const clase = llega ? 'tinte' : 'tenue';
		return [
			{ d: caja(x, 40 - alto, 22, alto), desde: i + 1, clase },
			{ texto: llega ? '1' : '0', x: x + 11, y: 52, desde: i + 1 }
		];
	})
];

/** biseccion, con el termómetro: el tramo en el que cambia de signo se parte por la mitad. */
const grados = (hora: number) => 4 + (4 - (4 - 0.02 * hora ** 3)) * 5;
const biseccion: Trazo[] = [
	{ d: `M0 ${grados(200 ** (1 / 3))}H160`, desde: 0, clase: 'tenue' },
	{
		d: `M${Array.from({ length: 33 }, (_, k) => `${k * 5} ${grados(k / 4).toFixed(1)}`).join('L')}`,
		desde: 0
	},
	...[
		[4, 8],
		[4, 6],
		[5, 6]
	].map(([a = 0, b = 0], i): Trazo => ({
		d: caja(a * 20, 2, (b - a) * 20, 56),
		desde: i + 1,
		...(i < 2 && { hasta: i + 2 }),
		clase: 'tinte'
	})),
	{ d: punto(5.848 * 20, grados(5.848)), desde: 4, clase: 'pleno' }
];

/** Una función dibujada de lado a lado, de punto en punto. */
const trazo = (desde: number, hasta: number, f: (x: number) => number) =>
	`M${Array.from({ length: 33 }, (_, k) => {
		const x = desde + ((hasta - desde) * k) / 32;
		return `${x} ${f(x).toFixed(1)}`;
	}).join('L')}`;

/** derivada: la recta entre dos puntos, cada vez más juntos, hasta ser la cuesta de uno solo. */
const metros = (x: number) => 56 - 0.2 * (x / 40) ** 3 * 4.1;
const derivada: Trazo[] = [
	{ d: trazo(0, 160, metros), desde: 0 },
	...[40, 20, 4].flatMap((h, i): Trazo[] => {
		const cuesta = (metros(80 + h) - metros(80 - h)) / (2 * h);
		const en = (x: number) => (metros(80 + h) + cuesta * (x - 80 - h)).toFixed(1);
		const solo = i < 2 && { hasta: i + 2 };
		return [
			{ d: `M20 ${en(20)}L150 ${en(150)}`, desde: i + 1, ...solo, clase: 'tenue' },
			{ d: punto(80 - h, metros(80 - h)), desde: i + 1, ...solo, clase: 'pleno' },
			{ d: punto(80 + h, metros(80 + h)), desde: i + 1, ...solo, clase: 'pleno' }
		];
	})
];

/** newton, con la batería: cada recta sigue el ritmo de ahora y dice dónde se llega a 0. */
const bateria = (x: number) => 48 - 0.44 * (100 - 20 * (x / 20) + 0.8 * (x / 20) ** 2);
const newton: Trazo[] = [
	{ d: 'M0 48H160', desde: 0, clase: 'tenue' },
	{ d: trazo(0, 160, bateria), desde: 0 },
	{ d: 'M0 4L100 48', desde: 1, hasta: 3, clase: 'tenue' },
	{ d: punto(100, bateria(100)), desde: 2, hasta: 4, clase: 'pleno' },
	{ d: `M60 ${bateria(100) - 0.264 * 40}L${(400 / 3).toFixed(1)} 48`, desde: 3, clase: 'tenue' },
	{ d: punto(6.9098 * 20, 48), desde: 4, clase: 'pleno' }
];

/** trapecio, con el velocímetro: cada trozo se cierra con una recta, y luego hay el doble. */
const velocidad = (x: number) => 54 - 50 * (x / 160) ** 2;
const trapecio: Trazo[] = [
	{ d: 'M0 54H160', desde: 0, clase: 'tenue' },
	...[2, 4].flatMap((n, vez) =>
		Array.from({ length: n }, (_, i): Trazo => {
			const [x, ancho] = [(i * 160) / n, 160 / n];
			return {
				d: `M${x} 54V${velocidad(x)}L${x + ancho} ${velocidad(x + ancho)}V54z`,
				desde: vez + 1,
				...(vez === 0 && { hasta: 2 }),
				clase: 'tinte'
			};
		})
	),
	{ d: trazo(0, 160, velocidad), desde: 0 }
];

/** simpson, con medio tonel: dos rectas por tres puntos, y después un solo arco. */
const rodaja = (x: number) => 54 - 48 * (1 - 0.5556 * ((x - 80) / 80) ** 2) ** 2;
const tresPuntos = [0, 80, 160].map((x) => ({ x, y: rodaja(x) }));
const simpson: Trazo[] = [
	{ d: 'M0 54H160', desde: 0, clase: 'tenue' },
	{
		d: `M${tresPuntos.map(({ x, y }) => `${x} ${y}`).join('L')}`,
		desde: 1,
		hasta: 2,
		clase: 'tenue'
	},
	{
		d: `M0 54V${rodaja(0)}Q80 ${2 * rodaja(80) - rodaja(0)} 160 ${rodaja(160)}V54z`,
		desde: 2,
		clase: 'tinte'
	},
	{ d: trazo(0, 160, rodaja), desde: 0 },
	...tresPuntos.map(({ x, y }): Trazo => ({ d: punto(x, y), desde: 1, clase: 'pleno' }))
];

/** acumular([4, 2, 7, 1, 3]): cada total se apoya en el anterior, y un tramo es una diferencia. */
const acumular: Trazo[] = [
	{ d: 'M0 58H160', desde: 0, clase: 'tenue' },
	...[4, 2, 7, 1, 3].flatMap((x, i, todas): Trazo[] => {
		const antes = todas.slice(0, i).reduce((a, b) => a + b, 0);
		const [abajo, alto] = [58 - antes * 3.2, x * 3.2];
		return [
			{ d: caja(4 + i * 31, abajo, 27, 58 - abajo), desde: i + 1, clase: 'tenue' },
			{ d: caja(4 + i * 31, abajo - alto, 27, alto), desde: i + 1 },
			...(i > 0 && i < 4
				? [{ d: caja(4 + i * 31, abajo - alto, 27, alto), desde: 6, clase: 'pleno' as const }]
				: [])
		];
	})
];

/** mejor_tramo([2, -5, 4, -1, 3, -6, 5, -2]): el tramo de ahora, y el mejor al final. */
const tramo: Trazo[] = [
	{ d: 'M0 30H160', desde: 0, clase: 'tenue' },
	...[2, -5, 4, -1, 3, -6, 5, -2].flatMap((x, i): Trazo[] => {
		const alto = Math.abs(x) * 4.6;
		const d = caja(4 + i * 20, x > 0 ? 30 - alto : 30, 15, alto);
		const fase = [1, 1, 2, 2, 2, 3, 3, 3][i]!;
		return [
			{ d, desde: 0, clase: 'tenue' },
			...([0, 6].includes(i) ? [{ d, desde: fase, hasta: fase + 1, clase: 'tinte' as const }] : []),
			...(i >= 2 && i <= 4
				? [
						{ d, desde: 2, hasta: 4, clase: 'tinte' as const },
						{ d, desde: 4, clase: 'pleno' as const }
					]
				: [])
		];
	})
];

/** factorial(4): cada fila repite la de abajo, una vez por cada cosa que puede ir primero. */
const repetido = [[0], [0, 6], [0, 13, 26], [0, 41, 82, 123]].reduce<number[][]>(
	(filas, copias) => [...filas, copias.flatMap((x) => (filas.at(-1) ?? [0]).map((y) => x + y))],
	[]
);
const factorial = repetido.flatMap((lugares, fila) =>
	lugares.map((x): Trazo => ({
		d: caja(x, 48 - fila * 16, 4.5, 10),
		desde: fila + 1,
		...(fila === 3 ? { clase: 'pleno' } : {})
	}))
);

/** hanoi(3): los de encima al palo de en medio, el grande a su sitio, y los demás otra vez encima. */
const disco = (palo: number, altura: number, medida: number) =>
	caja(27 + palo * 53 - medida * 7, 46 - altura * 11, medida * 14, 9);
const hanoi: Trazo[] = [
	{ d: 'M0 56H160M27 14V56M80 14V56M133 14V56', desde: 0, clase: 'tenue' },
	{ d: disco(0, 0, 3), desde: 0, hasta: 2 },
	{ d: disco(2, 0, 3), desde: 2, hasta: 3 },
	...[2, 1].flatMap((medida, i): Trazo[] => [
		{ d: disco(0, i + 1, medida), desde: 0, hasta: 1 },
		{ d: disco(1, i, medida), desde: 1, hasta: 3, clase: 'tinte' }
	]),
	...[3, 2, 1].map((medida, i): Trazo => ({ d: disco(2, i, medida), desde: 3, clase: 'pleno' }))
];

/** permutaciones([1, 2, 3]): se decide el primero, después el segundo, y salen los seis. */
const permutaciones: Trazo[] = [
	{ d: caja(0, 25, 34, 10), desde: 0 },
	...[0, 1, 2].flatMap((i): Trazo[] => [
		{ d: `M34 30H44V${10 + i * 20}H58`, desde: 1, clase: 'tenue' },
		{ d: caja(58, 5 + i * 20, 34, 10), desde: 1 },
		{ d: caja(58, 5 + i * 20, 11, 10), desde: 1, clase: 'tinte' },
		...[0, 1].flatMap((j): Trazo[] => [
			{ d: `M92 ${10 + i * 20}H104V${5 + i * 20 + j * 10}H118`, desde: 2, clase: 'tenue' },
			{ d: caja(118, 1 + i * 20 + j * 10, 40, 7), desde: 2, clase: 'pleno' }
		])
	])
];

/** subconjuntos([1, 2, 5]): con cada moneda, todas las filas que había se copian. */
const subconjuntos = Array.from({ length: 8 }, (_, fila) => fila).flatMap((fila): Trazo[] =>
	[0, 1, 2].flatMap((columna): Trazo[] => {
		const [x, y] = [44 + columna * 26, fila * 7.4];
		const desde = fila ? Math.floor(Math.log2(fila)) + 1 : 0;
		const entra = Math.floor(fila / 2 ** (2 - columna)) % 2 === 1;
		return [
			{ d: caja(x, y, 20, 5), desde: Math.max(desde, 3 - columna), clase: 'tenue' },
			...(entra ? [{ d: caja(x, y, 20, 5), desde, clase: 'pleno' as const }] : [])
		];
	})
);

/** determinante 3 × 3: con cada número de la primera fila se tapa su columna, y queda una más chica. */
const determinante: Trazo[] = [
	...[0, 1, 2].flatMap((f) =>
		[0, 1, 2].map((c): Trazo => ({
			d: caja(4 + c * 17, 5 + f * 17, 14, 14),
			desde: 0,
			clase: 'tenue'
		}))
	),
	...[0, 1, 2].flatMap((j): Trazo[] => {
		const [desde, hasta] = [j + 1, j < 2 ? j + 2 : Infinity];
		const quedan = [0, 1, 2].filter((c) => c !== j);
		return [
			{ d: caja(4 + j * 17, 5, 14, 14), desde, hasta, clase: 'pleno' },
			...[1, 2].flatMap((f) =>
				quedan.map((c): Trazo => ({
					d: caja(4 + c * 17, 5 + f * 17, 14, 14),
					desde,
					hasta,
					clase: 'tinte'
				}))
			),
			...[0, 1].flatMap((f) =>
				[0, 1].map((c): Trazo => ({ d: caja(70 + j * 32 + c * 13, 17 + f * 13, 11, 11), desde }))
			)
		];
	})
];

/** fibonacci(5): todas las preguntas que habría que hacer, y encendidas las que se hacen. */
const fibonacci = (() => {
	const trazos: Trazo[] = [];
	let renglon = 0;
	const vistos = new Set<number>();
	const preguntar = (n: number, nivel: number, hecha: boolean): number => {
		const sabida = vistos.has(n);
		const hijas = n < 2 ? [] : [n - 1, n - 2].map((k) => preguntar(k, nivel + 1, hecha && !sabida));
		if (hecha) vistos.add(n);
		const y = hijas.length ? (hijas[0]! + hijas[1]!) / 2 : 4 + renglon++ * 7.4;
		const [x, desde] = [6 + nivel * 37, hecha ? nivel + 1 : 0];
		for (const suya of hijas)
			trazos.push({ d: `M${x} ${y}H${x + 18}V${suya}H${x + 37}`, desde: 0, clase: 'tenue' });
		trazos.push({ d: punto(x, y, 2.5), desde, clase: hecha ? 'pleno' : 'tenue' });
		return y;
	};
	preguntar(5, 0, true);
	return trazos;
})();

/** particiones(5, 5): los siete repartos, empezando por la mesa más grande. */
const particiones = [
	[5],
	[4, 1],
	[3, 2],
	[3, 1, 1],
	[2, 2, 1],
	[2, 1, 1, 1],
	[1, 1, 1, 1, 1]
].flatMap((mesas, fila) =>
	mesas.map((mesa, i): Trazo => {
		const antes = mesas.slice(0, i).reduce((suma, otra) => suma + otra, 0);
		const desde = 6 - mesas[0]!;
		return {
			d: caja(antes * 32, fila * 8.8, mesa * 32 - 3, 5.5),
			desde,
			...(!i && { clase: 'tinte' as const })
		};
	})
);

/** monedas(6, [1, 3, 4]): a 6 se llega desde tres casillas, y la mejor es la del medio. */
const monedas: Trazo[] = [
	...Array.from({ length: 7 }, (_, i): Trazo => ({ d: caja(i * 23, 4, 18, 18), desde: 0 })),
	{ d: caja(69, 4, 18, 18), desde: 4, clase: 'tinte' },
	...[0, 1, 2, 1, 1, 2].map((n, i): Trazo => ({ texto: `${n}`, x: i * 23 + 9, y: 13, desde: 0 })),
	...[1, 3, 4].map((valor, i): Trazo => {
		const [de, a] = [(6 - valor) * 23 + 9, 6 * 23 + 9];
		return {
			d: `M${de} 26Q${(de + a) / 2} ${26 + valor * 15} ${a} 26`,
			desde: i + 1,
			...(valor !== 3 && { clase: 'tenue' as const })
		};
	}),
	{ d: caja(138, 4, 18, 18), desde: 4, clase: 'pleno' }
];

/** subsecuencia("ABCD", "BXDA"): las que se quedan, y en el mismo orden. */
const subsecuencia: Trazo[] = [
	...['ABCD', 'BXDA'].flatMap((texto, fila) =>
		[...texto].flatMap((letra, i): Trazo[] => [
			{ d: caja(i * 45 + 2, fila * 41, 20, 19), desde: 0, clase: 'tenue' },
			...('BD'.includes(letra)
				? [{ d: caja(i * 45 + 2, fila * 41, 20, 19), desde: letra === 'B' ? 1 : 2 }]
				: []),
			{ texto: letra, x: i * 45 + 12, y: fila * 41 + 9.5, desde: 0 }
		])
	),
	{ d: 'M57 19L12 41', desde: 1 },
	{ d: 'M147 19L102 41', desde: 2 }
];

/** distancia("cero", "perro"): lo que queda de cada palabra, y el camino que menos cuesta. */
const distancia: Trazo[] = [
	...Array.from({ length: 30 }, (_, i): Trazo => ({
		d: caja(26 + (i % 6) * 19, Math.floor(i / 6) * 12.3, 15, 9),
		desde: 0,
		clase: 'tenue'
	})),
	...[
		[0, 0],
		[1, 1],
		[2, 2],
		[3, 3],
		[3, 4],
		[4, 5]
	].map(([f = 0, c = 0], i): Trazo => ({
		d: caja(26 + c * 19, f * 12.3, 15, 9),
		desde: i,
		clase: i === 5 ? 'pleno' : 'tinte'
	}))
];

/** Fraccion(1, 3) + Fraccion(1, 6): las dos en trozos iguales, y juntas, la mitad. */
const fracciones: Trazo[] = [
	...[
		{ y: 2, den: 3, toma: 1 / 3 },
		{ y: 22, den: 6, toma: 1 / 6 }
	].flatMap(({ y, den, toma }, i): Trazo[] => [
		{ d: caja(1, y, 158, 12), desde: i, clase: 'tenue' },
		{ d: caja(1, y, 158 * toma, 12), desde: i, clase: 'tinte' },
		...Array.from({ length: den - 1 }, (_, k) => k + 1).map((k): Trazo => ({
			d: `M${1 + (158 * k) / den} ${y}v12`,
			desde: i
		})),
		...Array.from({ length: 17 }, (_, k) => k + 1).map((k): Trazo => ({
			d: `M${1 + (158 * k) / 18} ${y}v12`,
			desde: 2,
			clase: 'tenue'
		}))
	]),
	{ d: caja(1, 44, 158, 12), desde: 3, clase: 'tenue' },
	{ d: caja(1, 44, 79, 12), desde: 3, clase: 'pleno' }
];

/** (x + 2)(x + 3): los cuatro productos, cada uno en la columna de su potencia, y la suma. */
const polinomios: Trazo[] = [
	...[
		{ valores: ['1', '3'], columna: 0, y: 2 },
		{ valores: ['2', '6'], columna: 1, y: 20 }
	].flatMap(({ valores, columna, y }, fila): Trazo[] =>
		valores.flatMap((texto, i): Trazo[] => {
			const x = 40 + (columna + i) * 28;
			return [
				{ d: caja(x, y, 24, 15), desde: 0, clase: 'tenue' },
				{ texto, x: x + 12, y: y + 8, desde: fila * 2 + i + 1 }
			];
		})
	),
	{ d: 'M36 39h88', desde: 0 },
	...['1', '5', '6'].flatMap((texto, i): Trazo[] => [
		{ d: caja(40 + i * 28, 43, 24, 15), desde: 5, clase: 'tinte' },
		{ texto, x: 52 + i * 28, y: 51, desde: 5 }
	])
];

/** x² + 5x + 6 entre x + 2: se resta por columnas, y arriba va saliendo el cociente. */
const division: Trazo[] = [
	...['1', '3'].map((texto, i): Trazo => ({ texto, x: 80 + i * 28, y: 6, desde: i + 1 })),
	{ d: 'M40 14h84', desde: 0 },
	...['1', '5', '6'].map((texto, i): Trazo => ({ texto, x: 52 + i * 28, y: 23, desde: 0 })),
	...['1', '2'].map((texto, i): Trazo => ({ texto, x: 52 + i * 28, y: 36, desde: 1 })),
	{ d: 'M40 43h56', desde: 1 },
	...['3', '6'].flatMap((texto, i): Trazo[] => [
		{ d: caja(68 + i * 28, 46, 24, 13), desde: 2, clase: 'tinte' },
		{ texto, x: 80 + i * 28, y: 53, desde: 2 }
	])
];

/** interseccion: cada número cae en el cajón de su última cifra, y se pregunta solo en ese. */
const cajones: Trazo[] = [
	...Array.from({ length: 10 }, (_, c): Trazo[] => [
		{ d: caja(c * 16, 24, 14, 20), desde: 0 },
		{ texto: `${c}`, x: c * 16 + 7, y: 53, desde: 0, clase: 'tenue' }
	]).flat(),
	...[27, 3, 40, 19, 8].flatMap((n, i): Trazo[] => {
		const x = (n % 10) * 16 + 7;
		return [
			{ texto: `${n}`, x, y: 10, desde: i + 1, hasta: i + 2 },
			{ texto: `${n}`, x, y: 34, desde: i + 2 }
		];
	}),
	{ d: caja(7 * 16, 24, 14, 20), desde: 7, clase: 'tinte' },
	{ texto: '27', x: 7 * 16 + 7, y: 34, desde: 7 }
];

/** clases: seis en círculo, con una línea entre los que van juntos. Quedan tres grupos. */
const enCirculo = (i: number) => {
	const giro = (i * Math.PI) / 3;
	return [80 + 62 * Math.cos(giro), 30 + 24 * Math.sin(giro)] as const;
};
const grupos: Trazo[] = [
	...[
		[0, 2],
		[2, 5],
		[5, 0],
		[1, 4]
	].map(([a = 0, b = 0], i): Trazo => {
		const [[x1, y1], [x2, y2]] = [enCirculo(a), enCirculo(b)];
		return { d: `M${x1} ${y1}L${x2} ${y2}`, desde: i < 3 ? 1 : 2 };
	}),
	...[1, 2, 1, 3, 2, 1].map((desde, i): Trazo => {
		const [x, y] = enCirculo(i);
		return { d: punto(x, y, 5), desde, clase: 'pleno' };
	}),
	...Array.from({ length: 6 }, (_, i): Trazo => {
		const [x, y] = enCirculo(i);
		return { d: punto(x, y, 5), desde: 0 };
	})
];

/** De un plano con el este a la derecha y el norte arriba, a un trazo cerrado. */
const enElPlano =
	(x0: number, y0: number, paso: number) =>
	(...puntos: [number, number][]) =>
		`M${puntos.map(([x, y]) => `${x0 + x * paso} ${y0 - y * paso}`).join('L')}z`;

/** determinante_rapido([[4, 2], [2, 3]]): el terreno se desliza hasta que es ancho por alto. */
const terreno: Trazo[] = (() => {
	const plano = enElPlano(46, 58, 11);
	const pasos = [
		plano([0, 0], [4, 2], [6, 5], [2, 3]),
		plano([0, 0], [4, 2], [4, 4], [0, 2]),
		plano([0, 0], [4, 0], [4, 2], [0, 2])
	];
	return [
		...pasos.map((d): Trazo => ({ d, desde: 0, clase: 'tenue' })),
		...pasos.map((d, i): Trazo => ({
			d,
			desde: i,
			hasta: i < 2 ? i + 1 : Infinity,
			clase: 'tinte'
		}))
	];
})();

/** escalonar de cuatro tickets: cada columna se queda con una fila, y dos acaban en ceros. */
const escalones: Trazo[] = [0, 1, 2, 3].flatMap((f): Trazo[] => [
	...[0, 1, 2].flatMap((c): Trazo[] => {
		const d = caja(26 + c * 38, f * 15.5, 32, 11);
		if (f === c && c < 2)
			return [
				{ d, desde: 0 },
				{ d, desde: c + 1, clase: 'pleno' }
			];
		// Se vacía al limpiar su columna, y las dos últimas filas, enteras.
		const vacia = c < 2 ? c + 1 : f > 1 ? 2 : Infinity;
		return [
			{ d, desde: 0, clase: 'tenue' },
			{ d, desde: 0, hasta: vacia }
		];
	}),
	...(f > 1 ? [{ d: `M20 ${f * 15.5 + 5.5}h120`, desde: 3 }] : [])
]);

/** resolver: dos rectas que giran alrededor de su cruce hasta quedar una de pie y otra tumbada. */
const cruce: Trazo[] = [
	{ d: 'M52 2L108 58', desde: 0, hasta: 2 },
	{ d: 'M10 50L150 10', desde: 0, hasta: 1 },
	{ d: 'M10 30H150', desde: 1 },
	{ d: 'M80 1V59', desde: 2 },
	{ d: punto(80, 30, 4), desde: 0, clase: 'pleno' }
];

/** inversa: la foto torcida, a medio enderezar y derecha. */
const foto: Trazo[] = [
	[2, 1, 1, 1],
	[1, 0.5, 0, 0.5],
	[1, 0, 0, 1]
].flatMap(([a = 0, b = 0, c = 0, d = 0], i): Trazo[] => {
	const plano = enElPlano(32, 57, 8);
	const lleva = (...puntos: [number, number][]) =>
		plano(...puntos.map(([x, y]): [number, number] => [a * x + b * y, c * x + d * y]));
	const cuando = { desde: i, ...(i < 2 && { hasta: i + 1 }) };
	return [
		...(i ? [] : [{ d: lleva([0, 0], [4, 0], [4, 3], [0, 3]), desde: 0, clase: 'tenue' as const }]),
		{ d: lleva([0, 0], [4, 0], [4, 3], [0, 3]), ...cuando, clase: 'tinte' },
		{ d: lleva([0.8, 0], [3.2, 0], [3.2, 1.4], [2, 2.5], [0.8, 1.4]), ...cuando }
	];
});

/** potencia_matriz: las bicis de cada sitio que están en el centro tras 1, 2, 4 y 8 noches. */
const reparto: Trazo[] = [
	[80, 30],
	[70, 45],
	[62.5, 56.25],
	[60.2, 59.8]
].flatMap((partes, i): Trazo[] =>
	partes.flatMap((parte, f): Trazo[] => [
		...(i ? [] : [{ d: caja(0, 8 + f * 26, 160, 18), desde: 0, clase: 'tenue' as const }]),
		{
			d: caja(0, 8 + f * 26, parte * 1.6, 18),
			desde: i,
			...(i < 3 && { hasta: i + 1 }),
			clase: 'pleno'
		}
	])
);

/** Un reloj de `horas`, y el lugar de cada una. */
const esfera = (x: number, y: number, radio: number, horas: number) => ({
	borde: punto(x, y, radio),
	en: (hora: number, r = radio): [number, number] => {
		const giro = (2 * Math.PI * hora) / horas;
		return [x + r * Math.sin(giro), y - r * Math.cos(giro)];
	}
});
const de = ([x1, y1]: [number, number], [x2, y2]: [number, number]) => `M${x1} ${y1}L${x2} ${y2}`;

/** cesar: las dos ruedas del alfabeto, y la de dentro que gira tres letras. */
const ruedas: Trazo[] = (() => {
	const { en } = esfera(80, 30, 29, 26);
	const rayas = (r1: number, r2: number, gira: number) =>
		Array.from({ length: 26 }, (_, i) => de(en(i + gira, r1), en(i + gira, r2))).join('');
	return [
		{ d: punto(80, 30, 29), desde: 0 },
		{ d: rayas(29, 25, 0), desde: 0, clase: 'tenue' },
		{ d: punto(80, 30, 20), desde: 0 },
		{ d: rayas(20, 16, 0), desde: 0, clase: 'tenue' },
		{ d: punto(...en(0, 24.5), 2.5), desde: 0, clase: 'pleno' },
		...[0, 1, 2, 3].map((k): Trazo => ({
			d: punto(...en(-k, 11), 2.5),
			desde: k,
			...(k < 3 && { hasta: k + 1 }),
			clase: 'pleno'
		}))
	];
})();

/** euclides_extendido: tres jarras de 5 litros y dos de 7, y lo que queda es el litro. */
const jarras: Trazo[] = [
	...[0, 1, 2].map((k): Trazo => ({ d: caja(5 + k * 50, 8, 50, 18), desde: k })),
	...[0, 1].map((k): Trazo => ({ d: caja(5 + k * 70, 34, 70, 18), desde: k + 3, clase: 'tenue' })),
	{ d: caja(145, 34, 10, 18), desde: 5, clase: 'pleno' }
];

/** inverso(5, 12): saltos de 5 en 5, desde el 0, hasta caer en el 1. */
const saltos: Trazo[] = (() => {
	const { borde, en } = esfera(80, 30, 26, 12);
	return [
		{ d: borde, desde: 0, clase: 'tenue' },
		...Array.from({ length: 12 }, (_, i): Trazo => ({ d: punto(...en(i), 1.5), desde: 0 })),
		...[0, 1, 2, 3, 4].map((k): Trazo => ({ d: de(en(k * 5), en(k * 5 + 5)), desde: k + 1 })),
		{ d: punto(...en(1), 4), desde: 5, clase: 'pleno' }
	];
})();

/** potencia_modular: lo que crecería cada número, y lo que ocupa quitando vueltas. */
const largos: Trazo[] = [10, 20, 40, 80, 156].flatMap((largo, i): Trazo[] => [
	{ d: caja(2, 1 + i * 12.5, largo, 8), desde: i },
	{ d: caja(2, 1 + i * 12.5, i % 2 ? 10 : 5, 8), desde: i, clase: 'pleno' }
]);

/** desde_restos([2, 3, 2], [3, 5, 7]): tres relojes, y cada vez marca su hora uno más. */
const relojes: Trazo[] = [
	{ horas: 3, marca: [2, 2, 2] },
	{ horas: 5, marca: [2, 3, 3] },
	{ horas: 7, marca: [2, 1, 2] }
].flatMap(({ horas, marca }, k): Trazo[] => {
	const { borde, en } = esfera(26 + k * 54, 30, 22, horas);
	return [
		{ d: borde, desde: 0, clase: 'tenue' },
		{ d: borde, desde: k + 1 },
		...Array.from({ length: horas }, (_, i): Trazo => ({ d: punto(...en(i), 1.5), desde: 0 })),
		{ d: de([26 + k * 54, 30], en(0, 15)), desde: 0, hasta: 1 },
		...marca.map((hora, i): Trazo => ({
			d: de([26 + k * 54, 30], en(hora, 15)),
			desde: i + 1,
			...(i < 2 && { hasta: i + 2 })
		})),
		{ d: punto(...en(marca[2]!), 3.5), desde: k + 1, clase: 'pleno' }
	];
});

/** azar(7, 6, 5, 3, 16): cada hora manda a la siguiente. */
const azar: Trazo[] = (() => {
	const { borde, en } = esfera(80, 30, 27, 16);
	const camino = [7, 6, 1, 8, 11, 10, 5];
	return [
		{ d: borde, desde: 0, clase: 'tenue' },
		...Array.from({ length: 16 }, (_, i): Trazo => ({ d: punto(...en(i), 1.5), desde: 0 })),
		...camino.map((hora, i): Trazo => ({ d: punto(...en(hora), 3), desde: i, clase: 'pleno' })),
		...camino.slice(1).map((hora, i): Trazo => ({ d: de(en(camino[i]!), en(hora)), desde: i + 1 }))
	];
})();

/** es_primo_probable(561): el camino llega al 1 sin pasar por la última hora. */
const testigos: Trazo[] = ['263', '166', '67', '1'].flatMap((y, i): Trazo[] => [
	{ d: caja(2 + i * 42, 18, 30, 24), desde: i, clase: i === 3 ? 'tinte' : 'tenue' },
	{ texto: y, x: 17 + i * 42, y: 30, desde: i },
	...(i ? [{ d: `M${-7 + i * 42} 30h6`, desde: i }] : [])
]);

/** crear_claves(3, 11): el 4 se cierra en el 31, y con la otra clave vuelve al 4. */
const candado: Trazo[] = [
	[41, 4, 24],
	[119, 24, 4]
].flatMap(([x = 0, sale = 0, llega = 0], k): Trazo[] => {
	const { borde, en } = esfera(x, 30, 26, 33);
	return [
		{ d: borde, desde: 0 },
		{ d: punto(...en(sale), 3.5), desde: 2 * k, clase: 'pleno' },
		{ d: de(en(sale), en(llega)), desde: 2 * k + 1 },
		{ d: punto(...en(llega), 3.5), desde: 2 * k + 1, clase: 'pleno' }
	];
});

/** equilibrados('[(2+3)*4]'): primero se cierra el de dentro, que fue el último en abrirse. */
const signos: Trazo[] = [
	...[...'[(2+3)*4]'].map((texto, i): Trazo => ({ texto, x: 8 + i * 18, y: 14, desde: 0 })),
	{ d: 'M26 26V36H98V26', desde: 1 },
	{ d: 'M8 26V50H152V26', desde: 2 }
];

/** quien_queda, de 5 y contando 3: se van todos menos uno, y los sitios siguen ahí. */
const corro: Trazo[] = (() => {
	const { borde, en } = esfera(80, 31, 24, 5);
	return [
		{ d: borde, desde: 0, clase: 'tenue' },
		...[2, 0, 4, 1].map((sitio, i): Trazo => ({
			d: punto(...en(sitio), 4.5),
			desde: 0,
			hasta: i + 1,
			clase: 'pleno'
		})),
		{ d: punto(...en(3), 4.5), desde: 0, clase: 'pleno' },
		...[0, 1, 2, 4].map((sitio): Trazo => ({ d: punto(...en(sitio), 4.5), desde: 0 }))
	];
})();

/** ordenar_enlazando([12, 9, 17, 10, 15]): las cajas no se mueven; las flechas dicen el orden. */
const cadena: Trazo[] = [
	...['12', '9', '17', '10', '15'].flatMap((texto, i): Trazo[] => [
		{ d: caja(3 + i * 33, 20, 22, 20), desde: 0 },
		{ texto, x: 14 + i * 33, y: 30, desde: 0 }
	]),
	...[
		[1, 3],
		[3, 0],
		[0, 4],
		[4, 2]
	].map(([de = 0, a = 0], i): Trazo => {
		const [y, sube] = a > de ? [18, -1] : [42, 1];
		const [x1, x2] = [14 + de * 33 - sube * 4, 14 + a * 33 + sube * 4];
		const cima = y + sube * Math.abs(a - de) * 5.5;
		return {
			d: `M${x1} ${y}C${x1} ${cima} ${x2} ${cima} ${x2} ${y}m-2.5 ${3 * sube}l2.5 ${-3 * sube}l2.5 ${3 * sube}`,
			desde: i + 1
		};
	})
];

/** contar: cada palabra cae en su casilla. Dos caen en la misma. */
const casillas: Trazo[] = [
	...[0, 1, 2, 3, 4].map((i): Trazo => ({
		d: `M${4 + i * 32} 8V56h24V8`,
		desde: 0,
		clase: 'tenue'
	})),
	...[
		[4, 0],
		[0, 0],
		[4, 1],
		[2, 0]
	].map(([casilla = 0, piso = 0], i): Trazo => ({
		d: caja(7 + casilla * 32, 40 - piso * 16, 18, 12),
		desde: i + 1,
		clase: 'pleno'
	}))
];

/** ordenar_con_arbol([8, 3, 10, 1, 6, 14]): cada uno se cuelga debajo de otro. */
const arbol: Trazo[] = [
	[92, 8, 92, 8],
	[40, 30, 92, 8],
	[118, 30, 92, 8],
	[14, 52, 40, 30],
	[66, 52, 40, 30],
	[144, 52, 118, 30]
].flatMap(([x = 0, y = 0, x2 = 0, y2 = 0], i): Trazo[] => [
	...(i ? [{ d: `M${x} ${y}L${x2} ${y2}`, desde: i }] : []),
	{ d: punto(x, y, 4), desde: i, clase: 'pleno' }
]);

/** Un montículo: llega un 2 y sube cambiándose con el de encima. */
const monticulo: Trazo[] = (() => {
	const sitios = [
		[80, 9],
		[50, 30],
		[110, 30],
		[35, 51]
	] as const;
	const linea = (a: number, b: number) => {
		const [[x1, y1], [x2, y2]] = [sitios[a]!, sitios[b]!];
		const largo = Math.hypot(x2 - x1, y2 - y1);
		const [dx, dy] = [((x2 - x1) / largo) * 8, ((y2 - y1) / largo) * 8];
		return `M${x1 + dx} ${y1 + dy}L${x2 - dx} ${y2 - dy}`;
	};
	/** Quién está en cada sitio, y desde qué fase hasta cuál. */
	const pasan: [string, number, number, number?][] = [
		['4', 0, 0, 3],
		['7', 1, 0, 2],
		['9', 2, 0],
		['2', 3, 1, 2],
		['7', 3, 2],
		['2', 1, 2, 3],
		['4', 1, 3],
		['2', 0, 3]
	];
	return [
		{ d: linea(0, 1), desde: 0 },
		{ d: linea(0, 2), desde: 0 },
		{ d: linea(1, 3), desde: 1 },
		...pasan.flatMap(([texto, sitio, desde, hasta]): Trazo[] => {
			const [x, y] = sitios[sitio]!;
			const cuando = { desde, ...(hasta !== undefined && { hasta }) };
			return [
				{ d: punto(x, y, 8), ...cuando, clase: texto === '2' ? 'tinte' : 'tenue' },
				{ texto, x, y, ...cuando }
			];
		})
	];
})();

/** reinas(4, []): con la primera en la esquina no salen; una más allá, sí. */
const reinas: Trazo[] = (() => {
	const reina = (fila: number, columna: number, desde: number, hasta?: number): Trazo => ({
		d: punto(54.5 + (columna + 0.5) * 13, 4 + (fila + 0.5) * 13, 4),
		desde,
		...(hasta !== undefined && { hasta }),
		clase: hasta === undefined ? 'pleno' : 'tenue'
	});
	return [
		...[0, 1, 2, 3, 4].flatMap((i): Trazo[] => [
			{ d: `M54.5 ${4 + i * 13}h52`, desde: 0, clase: 'tenue' },
			{ d: `M${54.5 + i * 13} 4v52`, desde: 0, clase: 'tenue' }
		]),
		reina(0, 0, 1, 4),
		reina(1, 2, 2, 3),
		reina(1, 3, 3, 4),
		...[1, 3, 0, 2].map((columna, fila) => reina(fila, columna, 4 + fila))
	];
})();

/** La línea entre dos puntos, sin pisar sus círculos. */
const union = ([x1, y1]: readonly [number, number], [x2, y2]: readonly [number, number], r = 8) => {
	const largo = Math.hypot(x2 - x1, y2 - y1);
	const [dx, dy] = [((x2 - x1) / largo) * r, ((y2 - y1) / largo) * r];
	return `M${x1 + dx} ${y1 + dy}L${x2 - dx} ${y2 - dy}`;
};

/** Una red: cada línea que sale se apunta en dos listas, la de uno y la del otro. */
const red: Trazo[] = (() => {
	const gente = [
		[14, 12],
		[54, 12],
		[14, 48],
		[54, 48]
	] as const;
	const lineas = [
		[0, 1],
		[1, 2],
		[2, 3],
		[0, 2]
	] as const;
	const llevan = [0, 0, 0, 0];
	return [
		...gente.map(([x, y]): Trazo => ({ d: punto(x, y, 5), desde: 0, clase: 'pleno' })),
		...gente.map((_, i): Trazo => ({ d: punto(88, 9 + i * 14, 3), desde: 0, clase: 'pleno' })),
		...lineas.flatMap((pareja, i): Trazo[] => [
			{ d: union(gente[pareja[0]]!, gente[pareja[1]]!, 5), desde: i + 1 },
			...pareja.map((uno): Trazo => ({
				d: caja(98 + 14 * llevan[uno]!++, 4.5 + uno * 14, 9, 9),
				desde: i + 1,
				clase: 'tinte'
			}))
		])
	];
})();

/** La misma red, recorrida de dos maneras: el número dice en qué fase se llega a cada punto. */
const recorrida = (fases: number[], marcas: (string | number)[]): Trazo[] => {
	const puntos = [
		[14, 30],
		[50, 11],
		[50, 49],
		[96, 11],
		[96, 49],
		[136, 30]
	] as const;
	const lineas = [
		[0, 1],
		[0, 2],
		[1, 3],
		[2, 4],
		[3, 5],
		[4, 5]
	] as const;
	return [
		...lineas.map(([a, b]): Trazo => ({ d: union(puntos[a], puntos[b]), desde: 0 })),
		...puntos.flatMap(([x, y], i): Trazo[] => [
			{ d: punto(x, y, 8), desde: 0, hasta: fases[i]!, clase: 'tenue' },
			{ d: punto(x, y, 8), desde: fases[i]!, clase: 'tinte' },
			{ texto: `${marcas[i]}`, x, y, desde: fases[i]! }
		])
	];
};

/** componentes: tres grupos sueltos, y cada uno se ve entero de una vez. */
const sueltos: Trazo[] = [
	[
		[16, 14],
		[46, 10],
		[30, 44]
	],
	[
		[82, 16],
		[82, 48]
	],
	[
		[116, 46],
		[146, 50],
		[132, 14]
	]
].flatMap((grupo, i): Trazo[] => {
	const puntos = grupo as [number, number][];
	return puntos.flatMap((uno, k): Trazo[] => [
		...(k ? [{ d: union(puntos[k - 1]!, uno, 7), desde: 0 }] : []),
		{ d: punto(...uno, 7), desde: 0, hasta: i + 1, clase: 'tenue' },
		{ d: punto(...uno, 7), desde: i + 1, clase: 'tinte' },
		{ texto: `${i + 1}`, x: uno[0], y: uno[1], desde: i + 1 }
	]);
});

/** dijkstra: ir directo cuesta 7, y dando un rodeo, 3 y 2. */
const rodeo: Trazo[] = (() => {
	const [sale, medio, llega] = [
		[16, 14],
		[80, 48],
		[144, 14]
	] as const;
	return [
		{ d: union(sale, llega, 6), desde: 0, clase: 'tenue' },
		{ d: union(sale, medio, 6), desde: 0, hasta: 1, clase: 'tenue' },
		{ d: union(medio, llega, 6), desde: 0, hasta: 2, clase: 'tenue' },
		{ texto: '7', x: 80, y: 6, desde: 0 },
		{ texto: '3', x: 40, y: 39, desde: 0 },
		{ texto: '2', x: 120, y: 39, desde: 0 },
		{ d: punto(...sale, 6), desde: 0, clase: 'pleno' },
		{ d: punto(...medio, 6), desde: 0, hasta: 1, clase: 'tenue' },
		{ d: punto(...llega, 6), desde: 0, hasta: 2, clase: 'tenue' },
		{ d: union(sale, medio, 6), desde: 1, clase: 'tinte' },
		{ d: punto(...medio, 6), desde: 1, clase: 'pleno' },
		{ d: union(medio, llega, 6), desde: 2, clase: 'tinte' },
		{ d: punto(...llega, 6), desde: 2, clase: 'pleno' }
	];
})();

/** calcular("2 + 3 * 4"): el producto va antes, y la suma espera. */
const cuenta: Trazo[] = [
	...[...'2+3*4'].map((texto, i): Trazo => ({ texto, x: 30 + i * 25, y: 8, desde: 0 })),
	{ d: 'M80 16v5h50v-5M105 21v6', desde: 1 },
	{ texto: '12', x: 105, y: 33, desde: 1 },
	{ d: 'M30 16v25h75v-2M67.5 41v4', desde: 2 },
	{ texto: '14', x: 67.5, y: 52, desde: 2 }
];

/** Un árbol pequeño: cada parte con su texto, y la línea que la une con la de arriba. */
interface Rama {
	texto: string;
	en: readonly [number, number];
	de?: readonly [number, number];
	desde: number;
	hasta?: number;
	clase?: Trazo['clase'];
}
const ramas = (partes: Rama[]): Trazo[] =>
	partes.flatMap(({ texto, en, de, desde, hasta, clase = 'tenue' }): Trazo[] => {
		const cuando = { desde, ...(hasta !== undefined && { hasta }) };
		return [
			...(de ? [{ d: union(de, en, 8), ...cuando }] : []),
			{ d: punto(...en, 8), ...cuando, clase },
			{ texto, x: en[0], y: en[1], ...cuando }
		];
	});

/** leer_formula("2 * ( x + 3 )"): se junta primero lo de dentro, y arriba queda lo último. */
const arbolDeFormula: Trazo[] = [
	...ramas([
		{ texto: '2', en: [44, 50], desde: 0 },
		{ texto: 'x', en: [86, 50], desde: 0 },
		{ texto: '3', en: [122, 50], desde: 0 },
		{ texto: '+', en: [104, 30], desde: 1, clase: 'tinte' },
		{ texto: '*', en: [74, 10], desde: 2, clase: 'tinte' }
	]),
	{ d: union([104, 30], [86, 50]), desde: 1 },
	{ d: union([104, 30], [122, 50]), desde: 1 },
	{ d: union([74, 10], [44, 50]), desde: 2 },
	{ d: union([74, 10], [104, 30]), desde: 2 }
];

/** derivar un producto: el huerto crece por dos lados, y lo que gana son dos tiras. */
const tiras: Trazo[] = [
	{ d: caja(40, 4, 68, 38), desde: 0, clase: 'tinte' },
	{ d: caja(111, 4, 10, 38), desde: 1, clase: 'pleno' },
	{ d: caja(40, 45, 68, 10), desde: 2, clase: 'pleno' },
	{ d: caja(111, 45, 10, 10), desde: 2, clase: 'tenue' }
];

/** simplificar("1 * x + 0"): de cada signo queda la x, que sube hasta arriba. */
const encoge: Trazo[] = ramas([
	{ texto: '+', en: [80, 10], desde: 0, hasta: 2 },
	{ texto: '*', en: [56, 30], de: [80, 10], desde: 0, hasta: 1 },
	{ texto: '0', en: [104, 30], de: [80, 10], desde: 0 },
	{ texto: '1', en: [38, 50], de: [56, 30], desde: 0 },
	{ texto: 'x', en: [74, 50], de: [56, 30], desde: 0, clase: 'tinte' },
	{ texto: 'x', en: [56, 30], de: [80, 10], desde: 1, clase: 'tinte' },
	{ texto: 'x', en: [80, 10], desde: 2, clase: 'tinte' }
]);

/** barajar(["A", "B", "C", "D"], 7): de atrás adelante, cada carta se queda fija. */
const hueco = (i: number) => caja(18 + i * 33, 12, 25, 36);
const cartas: Trazo[] = [
	...[0, 1, 2, 3].map((i): Trazo => ({ d: hueco(i), desde: 0, clase: 'tenue' })),
	...[3, 2, 1, 0].map((i, k): Trazo => ({
		d: hueco(i),
		desde: Math.min(k + 1, 3),
		clase: 'tinte'
	})),
	...(
		[
			['A', 0, 0, 2],
			['B', 1, 0],
			['C', 2, 0, 1],
			['D', 3, 0, 1],
			['D', 2, 1, 2],
			['C', 3, 1],
			['D', 0, 2],
			['A', 2, 2]
		] as [string, number, number, number?][]
	).map(([texto, i, desde, hasta]): Trazo => ({
		texto,
		x: 30.5 + i * 33,
		y: 31,
		desde,
		...(hasta && { hasta })
	}))
];

/** quickselect, el tercero de nueve: en cada vuelta quedan menos en juego. */
const descartes = [9, 4, 3, 1].flatMap((quedan, fila): Trazo[] =>
	Array.from({ length: 9 }, (_, i): Trazo => {
		const sigue = quedan === 1 ? i === 2 : i < quedan;
		return {
			d: caja(6 + i * 16.5, 2 + fila * 15, 13, 10),
			desde: fila,
			clase: !sigue ? 'tenue' : quedan === 1 ? 'pleno' : 'tinte'
		};
	})
);

/** estimar_pi: la esquina de la fuente, y las gotas que van cayendo. */
const lluvia: Trazo[] = [
	{ d: caja(51, 2, 56, 56), desde: 0, clase: 'tenue' },
	{ d: 'M51 2A56 56 0 0 1 107 58', desde: 0 },
	...(
		[
			[62, 40, 1],
			[80, 24, 1],
			[101, 9, 1],
			[90, 47, 2],
			[66, 16, 2],
			[74, 50, 2],
			[95, 17, 3],
			[84, 36, 3],
			[57, 27, 3],
			[99, 52, 3]
		] as const
	).map(([x, y, desde]): Trazo => {
		const dentro = (x - 51) ** 2 + (58 - y) ** 2 <= 56 ** 2;
		return { d: punto(x, y, 2), desde, clase: dentro ? 'pleno' : 'tenue' };
	})
];

/** resumir: si uno se aleja, el apoyo se va con él, y el del centro sigue siendo el mismo. */
const apoyo = (x: number) => `M${x} 43l6 11h-12z`;
const balancin: Trazo[] = [
	{ d: 'M8 42H152', desde: 0 },
	...[24, 33, 60].map((x): Trazo => ({ d: punto(x, 35, 5), desde: 0, clase: 'tenue' })),
	{ d: punto(46, 35, 5), desde: 0, clase: 'tinte' },
	{ d: punto(72, 35, 5), desde: 0, hasta: 1, clase: 'tenue' },
	{ d: apoyo(47), desde: 0, hasta: 1, clase: 'pleno' },
	{ d: punto(104, 35, 5), desde: 1, hasta: 2, clase: 'tenue' },
	{ d: apoyo(53), desde: 1, hasta: 2, clase: 'pleno' },
	{ d: punto(142, 35, 5), desde: 2, clase: 'tenue' },
	{ d: apoyo(61), desde: 2, clase: 'pleno' }
];

/** paseo: tres salen de la misma puerta, y cada uno acaba en un sitio. */
const andar = (pasos: string) => {
	let [x, y] = [6, 30];
	return `M6 30${[...pasos].map((uno) => `L${(x += 9)} ${(y += uno === '+' ? -5 : 5)}`).join('')}`;
};
const paseos: Trazo[] = [
	{ d: 'M6 30H154', desde: 0, clase: 'tenue' },
	{ d: andar('-+--+-+---+--+--'), desde: 1, clase: 'tenue' },
	{ d: andar('+-++-+--+-++-+++'), desde: 2, clase: 'tenue' },
	{ d: andar('++-+--+--+-+--+-'), desde: 3 }
];

/** encadenar: detrás de «el» puede venir una u otra, y de ahí se sigue. */
const recuadros = {
	el: [16, 30, 24],
	gato: [80, 12, 48],
	ratón: [80, 48, 48],
	'.': [142, 30, 20]
} as const;
const recuadro = (cual: keyof typeof recuadros, desde: number, clase: Trazo['clase']): Trazo => {
	const [x, y, ancho] = recuadros[cual];
	return { d: caja(x - ancho / 2, y - 9, ancho, 18), desde, clase };
};
const frase: Trazo[] = [
	{ d: 'M28 26L54 16M28 34L54 44M106 16L130 27M106 44L130 33', desde: 0, clase: 'tenue' },
	recuadro('ratón', 0, 'tenue'),
	recuadro('gato', 0, 'tenue'),
	recuadro('.', 0, 'tenue'),
	recuadro('el', 0, 'tinte'),
	{ d: 'M28 26L54 16', desde: 1 },
	recuadro('gato', 1, 'tinte'),
	{ d: 'M106 16L130 27', desde: 2 },
	recuadro('.', 2, 'tinte'),
	...Object.entries(recuadros).map(([texto, [x, y]]): Trazo => ({ texto, x, y: y + 1, desde: 0 }))
];

/** euler, con el café: tres pasos rectos, cada uno con la cuesta de donde empieza. */
const enfria = (x: number) => 54 - 50 * Math.exp(-x / 45);
const rectas = Array.from({ length: 3 }).reduce<[number, number][]>(
	(puntos) => {
		const [x, y] = puntos.at(-1)!;
		return [...puntos, [x + 40, y + (40 * (54 - y)) / 45]];
	},
	[[0, 4]]
);
const cuestas: Trazo[] = [
	{ d: trazo(0, 160, enfria), desde: 0, clase: 'tenue' },
	...rectas.slice(1).map(([x, y], i): Trazo => {
		const [antes, desdeY] = rectas[i]!;
		return { d: `M${antes} ${desdeY.toFixed(1)}L${x} ${y.toFixed(1)}`, desde: i + 1 };
	}),
	...rectas.map(([x, y], i): Trazo => ({ d: punto(Math.max(3, x), y), desde: i, clase: 'pleno' }))
];

/** resolver_estable: la fila con el número más grande sube a la primera línea. */
const filas = (cual: number, y: number, desde: number, hasta?: number): Trazo[] => [
	{ d: caja(38, y, 84, 15), desde, hasta, clase: cual ? 'tinte' : 'tenue' },
	{ d: punto(50, y + 7.5, cual ? 5 : 1.5), desde, hasta, clase: 'pleno' },
	{ d: `M70 ${y + 7.5}h14M96 ${y + 7.5}h14`, desde, hasta }
];
const pivote: Trazo[] = [
	...filas(0, 4, 0, 1),
	...filas(1, 23, 0, 1),
	...filas(1, 4, 1),
	...filas(0, 23, 1),
	{ d: caja(38, 42, 84, 15), desde: 0, clase: 'tenue' },
	{ d: 'M50 49.5h1M70 49.5h14M96 49.5h14', desde: 0 },
	{ d: 'M132 31c10 0 10 -19 0 -19m4 -4l-4 4l4 4', desde: 1 }
];

/** ortogonalizar: a una flecha se le quita su sombra, y lo que queda sale a 90 grados. */
const sombra: Trazo[] = [
	{ d: 'M30 50H134m-6 -4l6 4l-6 4', desde: 0 },
	{ d: 'M30 50L100 10m-7.5 .5l7.5 -.5l-4 6.5', desde: 0, clase: 'tenue' },
	{ d: 'M100 10V50M94 50v-6h6', desde: 1, clase: 'tenue' },
	{ d: 'M30 50H100', desde: 1, clase: 'tinte' },
	{ d: 'M30 50V10m-4 6l4 -6l4 6', desde: 2 },
	{ d: punto(30, 50), desde: 0, clase: 'pleno' }
];

/** minimos_cuadrados: tres medidas que no se cruzan en un punto, y el que menos falla con todas. */
const sinCruce: Trazo[] = [
	{ d: 'M22 12L138 46', desde: 0 },
	{ d: 'M26 52L122 6', desde: 1 },
	{ d: 'M127 4L91 58', desde: 2 },
	{ d: punto(103, 25, 7), desde: 3, clase: 'tenue' },
	{ d: punto(103, 25), desde: 3, clase: 'pleno' }
];

/** ajustar_recta: la recta que pasa más cerca de todos los puntos, y lo que falla en cada uno. */
const medidos = [
	[24, 46],
	[48, 42],
	[70, 29],
	[92, 32],
	[114, 15],
	[138, 14]
] as const;
const cuesta = (x: number) => 53 - 0.3 * x;
const recta: Trazo[] = [
	{ d: `M10 ${cuesta(10)}L150 ${cuesta(150)}`, desde: 1, clase: 'tinte' },
	{ d: medidos.map(([x, y]) => `M${x} ${y}V${cuesta(x).toFixed(1)}`).join(''), desde: 2 },
	...medidos.map(([x, y]): Trazo => ({ d: punto(x, y, 2.5), desde: 0, clase: 'pleno' }))
];

/** autovalor_dominante: muchas flechas que, al empujarlas igual, acaban apuntando al mismo sitio. */
const abanico = [0, 1, 2].flatMap((vueltas) =>
	[-1, 1].flatMap((lado) =>
		[-70, -35, 0, 35, 70].map((grados): Trazo => {
			let [x, y] = [
				lado * Math.cos((grados * Math.PI) / 180),
				lado * Math.sin((grados * Math.PI) / 180)
			];
			for (let i = 0; i < vueltas * 2; i++) {
				[x, y] = [1.6 * x + 0.5 * y, 0.5 * x + 0.5 * y];
				const largo = Math.hypot(x, y);
				[x, y] = [x / largo, y / largo];
			}
			return {
				d: `M80 30L${(80 + 54 * x).toFixed(1)} ${(30 - 27 * y).toFixed(1)}`,
				desde: vueltas,
				hasta: vueltas === 1 ? 2 : undefined,
				clase: vueltas < 2 ? 'tenue' : undefined
			};
		})
	)
);

/** dft: lo que llega es una suma. Debajo, las dos ondas que llevaba dentro. */
const onda = (medio: number, lenta: number, rapida: number) =>
	`M${Array.from({ length: 149 }, (_, i) => {
		const alto = lenta * Math.sin(i / 11.8) + rapida * Math.sin(i / 3.37);
		return `${i + 6} ${(medio - alto).toFixed(1)}`;
	}).join('L')}`;
const ondas: Trazo[] = [
	{ d: onda(14, 6, 5), desde: 0 },
	{ d: onda(37, 6, 0), desde: 1, clase: 'tenue' },
	{ d: onda(53, 0, 5), desde: 2, clase: 'tenue' }
];

/** fft: cada pareja de abajo da dos de arriba, y así piso a piso. */
const pisos: Trazo[] = [1, 2].flatMap((salto, piso): Trazo[] =>
	[0, 1, 2, 3]
		.filter((i) => !(i & salto))
		.map((i) => {
			const [a, b] = [32 + i * 32, 32 + (i + salto) * 32];
			const [abajo, arriba] = [52 - piso * 22, 30 - piso * 22];
			return {
				d: `M${a} ${abajo}V${arriba}M${b} ${abajo}V${arriba}M${a} ${abajo}L${b} ${arriba}M${b} ${abajo}L${a} ${arriba}`,
				desde: piso + 1,
				clase: 'tenue'
			};
		})
);
const mariposas: Trazo[] = [
	...pisos,
	...[0, 1, 2].flatMap((piso) =>
		[0, 1, 2, 3].map((i): Trazo => ({
			d: punto(32 + i * 32, 52 - piso * 22),
			desde: piso,
			clase: piso === 2 ? 'pleno' : 'tinte'
		}))
	)
];

/** runge_kutta: en un solo paso se mira la cuesta al empezar, dos veces en medio y al final. */
const subida = (x: number) => 54 - 46 * (x / 160) ** 2;
const miradas: Trazo[] = [
	{ d: trazo(0, 160, subida), desde: 0, clase: 'tenue' },
	...(
		[
			[8, 52, 0, 1],
			[80, 40, 11, 2],
			[80, 34, 13, 3],
			[152, 10, 17, 4]
		] as const
	).flatMap(([x, y, sube, desde]): Trazo[] => [
		{
			d: `M${x - 20 > 0 ? x - 20 : 0} ${y + sube * (x - 20 > 0 ? 1 : 0.4)}L${Math.min(160, x + 20)} ${y - sube}`,
			desde
		},
		{ d: punto(x, y), desde, clase: 'tinte' }
	]),
	{ d: punto(152, 10, 4), desde: 5, clase: 'pleno' }
];

/** simular: un columpio que va de un lado a otro, con su rastro. */
const colgado = (grados: number) => {
	const giro = (grados * Math.PI) / 180;
	return [80 + 50 * Math.sin(giro), 4 + 46 * Math.cos(giro)] as const;
};
const vaiven: Trazo[] = [
	{ d: 'M62 4H98', desde: 0 },
	...[-62, -30, 0, 30, 62].flatMap((grados, i): Trazo[] => {
		const [x, y] = colgado(grados);
		const [sx, sy] = [x.toFixed(1), y.toFixed(1)];
		return [
			{ d: punto(x, y, 5), desde: i + 1, clase: 'tenue' },
			{ d: `M80 4L${sx} ${sy}`, desde: i, hasta: i < 4 ? i + 1 : undefined },
			{ d: punto(x, y, 5), desde: i, hasta: i < 4 ? i + 1 : undefined, clase: 'pleno' }
		];
	})
];

/** logistico(3.9): dos comienzos casi iguales van juntos unos años, y luego cada uno a lo suyo. */
const anosDe = (x: number) =>
	Array.from({ length: 20 }).reduce<number[]>(
		(todos) => [...todos, 3.9 * todos.at(-1)! * (1 - todos.at(-1)!)],
		[x]
	);
const deAnos = (valores: number[], de: number, a: number) =>
	`M${valores
		.slice(de, a + 1)
		.map((v, i) => `${(de + i) * 8} ${(56 - 52 * v).toFixed(1)}`)
		.join('L')}`;
const gemelos: Trazo[] = [0, 7, 14].flatMap((de, i): Trazo[] => {
	const a = Math.min(de + 7, 20);
	return [
		{ d: deAnos(anosDe(0.206), de, a), desde: i + 1, clase: 'tenue' },
		{ d: deAnos(anosDe(0.2), de, a), desde: i + 1 }
	];
});

/** bifurcacion(2.8, 4): las columnas llegan de izquierda a derecha, y los puntos se multiplican. */
const nube = Array.from({ length: 54 }, (_, columna): { columna: number; d: string } => {
	const r = 2.8 + (1.19 * columna) / 53;
	let x = 0.5;
	for (let i = 0; i < 300; i++) x = r * x * (1 - x);
	const valores = new Set<number>();
	for (let i = 0; i < 14; i++) {
		x = r * x * (1 - x);
		valores.add(Math.round(57 - 54 * x));
	}
	return { columna, d: [...valores].map((y) => `M${columna * 3} ${y}h1.5`).join('') };
});
const ramasDeCaos: Trazo[] = [0, 1, 2, 3].map((fase): Trazo => ({
	d: nube
		.filter(({ columna }) => Math.floor(columna / 13.5) === fase)
		.map(({ d }) => d)
		.join(''),
	desde: fase
}));

/** se_escapa: el mapa, hecho con casillas, y al lado el conjunto de Julia de uno de sus puntos. */
const seQueda = (x: number, y: number, a: number, b: number) => {
	for (let i = 0; i < 40; i++) {
		if (x * x + y * y > 4) return false;
		[x, y] = [x * x - y * y + a, 2 * x * y + b];
	}
	return true;
};
const casillasDe = (izquierda: number, centro: number, queda: (x: number, y: number) => boolean) =>
	Array.from({ length: 19 * 24 }, (_, i) => {
		const [fila, columna] = [Math.floor(i / 24), i % 24];
		return queda(centro + (columna - 11.5) / 8, (9 - fila) / 8)
			? caja(izquierda + columna * 3, 2 + fila * 3, 2, 2)
			: '';
	}).join('');
const mancha: Trazo[] = [
	{ d: casillasDe(4, -0.68, (x, y) => seQueda(0, 0, x, y)), desde: 0, clase: 'pleno' },
	{ d: casillasDe(86, 0, (x, y) => seQueda(x, y, -0.12, 0.74)), desde: 1, clase: 'tenue' }
];

export const esquemas: Record<string, EsquemaDatos> = {
	euler: { fases: 3, trazos: cuestas },
	resolver_estable: { fases: 2, trazos: pivote },
	ortogonalizar: { fases: 3, trazos: sombra },
	minimos_cuadrados: { fases: 4, trazos: sinCruce },
	ajustar_recta: { fases: 3, trazos: recta },
	autovalor_dominante: { fases: 3, trazos: abanico },
	dft: { fases: 3, trazos: ondas },
	fft: { fases: 3, trazos: mariposas },
	runge_kutta: { fases: 5, trazos: miradas },
	simular: { fases: 4, trazos: vaiven },
	logistico: { fases: 3, trazos: gemelos },
	bifurcacion: { fases: 3, trazos: ramasDeCaos },
	se_escapa: { fases: 1, trazos: mancha },
	barajar: { fases: 3, trazos: cartas },
	quickselect: { fases: 3, trazos: descartes },
	estimar_pi: { fases: 3, trazos: lluvia },
	resumir: { fases: 2, trazos: balancin },
	paseo: { fases: 3, trazos: paseos },
	encadenar: { fases: 2, trazos: frase },
	reinas: { fases: 7, trazos: reinas },
	grafo: { fases: 4, trazos: red },
	distancias: { fases: 4, trazos: recorrida([1, 2, 2, 3, 3, 4], [0, 1, 1, 2, 2, 3]) },
	recorrer: { fases: 6, trazos: recorrida([1, 6, 2, 5, 3, 4], [1, 6, 2, 5, 3, 4]) },
	componentes: { fases: 3, trazos: sueltos },
	dijkstra: { fases: 2, trazos: rodeo },
	calcular: { fases: 2, trazos: cuenta },
	leer_formula: { fases: 2, trazos: arbolDeFormula },
	derivar: { fases: 2, trazos: tiras },
	simplificar: { fases: 2, trazos: encoge },
	equilibrados: { fases: 2, trazos: signos },
	quien_queda: { fases: 4, trazos: corro },
	ordenar_enlazando: { fases: 4, trazos: cadena },
	contar: { fases: 4, trazos: casillas },
	ordenar_con_arbol: { fases: 5, trazos: arbol },
	los_menores: { fases: 3, trazos: monticulo },
	factorizar: { fases: 5, trazos: factorizar },
	divisores: { fases: 3, trazos: divisores },
	a_base: { fases: 6, trazos: aBase },
	evaluar: { fases: 4, trazos: evaluar },
	pascal: { fases: 3, trazos: pascal },
	producto_escalar: { fases: 3, trazos: vectores },
	transpuesta: { fases: 4, trazos: transpuesta },
	producto: { fases: 5, trazos: producto },
	vida: { fases: 4, trazos: vida },
	buscar_maximo: { fases: 3, trazos: maximo },
	buscar_ordenada: { fases: 3, trazos: mitades },
	insercion: { fases: 4, trazos: insercion },
	heron: { fases: 3, trazos: heron },
	cifras_binarias: { fases: 6, trazos: binarias },
	biseccion: { fases: 4, trazos: biseccion },
	derivada: { fases: 3, trazos: derivada },
	newton: { fases: 4, trazos: newton },
	trapecio: { fases: 2, trazos: trapecio },
	simpson: { fases: 2, trazos: simpson },
	factorial: { fases: 4, trazos: factorial },
	hanoi: { fases: 3, trazos: hanoi },
	permutaciones: { fases: 2, trazos: permutaciones },
	subconjuntos: { fases: 3, trazos: subconjuntos },
	determinante: { fases: 3, trazos: determinante },
	mergesort: { fases: 3, trazos: mergesort },
	fibonacci: { fases: 5, trazos: fibonacci },
	particiones: { fases: 5, trazos: particiones },
	monedas: { fases: 4, trazos: monedas },
	subsecuencia: { fases: 2, trazos: subsecuencia },
	distancia: { fases: 5, trazos: distancia },
	Fraccion: { fases: 3, trazos: fracciones },
	Polinomio: { fases: 5, trazos: polinomios },
	dividir: { fases: 2, trazos: division },
	interseccion: { fases: 7, trazos: cajones },
	clases: { fases: 3, trazos: grupos },
	determinante_rapido: { fases: 2, trazos: terreno },
	escalonar: { fases: 3, trazos: escalones },
	resolver: { fases: 2, trazos: cruce },
	inversa: { fases: 2, trazos: foto },
	potencia_matriz: { fases: 3, trazos: reparto },
	cesar: { fases: 3, trazos: ruedas },
	euclides_extendido: { fases: 5, trazos: jarras },
	inverso: { fases: 5, trazos: saltos },
	potencia_modular: { fases: 4, trazos: largos },
	desde_restos: { fases: 3, trazos: relojes },
	azar: { fases: 6, trazos: azar },
	es_primo_probable: { fases: 3, trazos: testigos },
	crear_claves: { fases: 3, trazos: candado },
	acumular: { fases: 6, trazos: acumular },
	mejor_tramo: { fases: 4, trazos: tramo }
};
