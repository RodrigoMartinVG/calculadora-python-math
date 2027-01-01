/** Qué se puede hacer con algo de la memoria. Cada cosa es un código corto, que se ve. */
import { lista, matriz } from '#lib/figuras/numeros.ts';
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { hallar, type Hallado } from './leer.ts';
import type { Red, Tabla } from './leerDatos.ts';
import { libre } from './python.ts';
import { enPython } from './redes.ts';
import { claseDe, entreComillas } from './tablas.ts';

export interface Accion {
	texto: string;
	codigo: string;
	/** Cuando lo hace una librería: la etapa en la que se construye. */
	etapa?: number;
}

export const deUnaVariable = ({ tipo, texto }: Nombre) =>
	tipo === 'function' && /^[^(]+\([\p{L}_][\p{L}\d_]*\)$/u.test(texto);

const medidas = ({ forma, texto }: Nombre) => {
	const filas = forma === 'matriz' ? matriz(texto) : [];
	const ancho = filas[0]?.length ?? 0;
	return filas.every((fila) => fila.length === ancho) ? [filas.length, ancho] : [0, 0];
};
const conDecimales = ({ texto }: Nombre) => /\d(\.|e[+-])/.test(texto);

/**
 * Una cuenta exacta con matrices. Un 0.1 no es una décima justa, y con él se dan por buenas una
 * inversa que no existe o una sola solución donde hay infinitas. Antes se pasa a fracción.
 */
function exacta(datos: Nombre[], trae: string[], cuenta: (matrices: string) => string) {
	const matrices = datos.map(({ nombre }) => `Matrix(${nombre})`).join(', ');
	const varias = datos.length > 1 ? `(${matrices})` : matrices;
	if (!datos.some(conDecimales)) return `from sympy import ${trae.join(', ')}\n\n${cuenta(varias)}`;
	return `from sympy import ${[...trae, 'nsimplify'].join(', ')}

# Los decimales se pasan a fracciones, para que la cuenta sea exacta.
${cuenta(`nsimplify(${varias}, rational=True)`)}`;
}

function conMatriz(una: Nombre, memoria: Nombre[], escrita?: Hallado): Accion[] {
	const [alto, ancho] = medidas(una) as [number, number];
	if (!alto || !ancho) return [];
	const A = una.nombre;
	const otras = memoria.filter((otra) => otra.nombre !== A).toReversed();
	const deAlto = otras.find((otra) => medidas(otra)[0] === ancho)?.nombre;
	const iguales = otras.find((otra) => medidas(otra).join() === [alto, ancho].join())?.nombre;
	const vector = otras.find(
		({ forma, texto }) => forma === 'lista' && lista(texto).length === ancho
	)?.nombre;
	const suyos = escrita?.que === 'sistema' && escrita.nombreResultados;
	const resultados = otras.find(
		({ nombre, forma, texto }) =>
			forma === 'lista' && lista(texto).length === alto && (!suyos || nombre === suyos)
	);
	const cuadrada = alto === ancho;
	const resolver: Accion[] = resultados
		? [
				{
					texto: `Resolver el sistema con ${resultados.nombre}`,
					codigo: exacta([una, resultados], ['Matrix', 'linsolve'], (dos) => `linsolve(${dos})`)
				}
			]
		: [];
	const suya = (que: string) => exacta([una], ['Matrix'], (matriz) => `${matriz}${que}`);
	return [
		...(suyos ? resolver : []),
		{ texto: 'Trasponer', codigo: `transpuesta(${A})` },
		...(cuadrada ? [{ texto: 'Multiplicar por sí misma', codigo: `producto(${A}, ${A})` }] : []),
		...(deAlto
			? [{ texto: `Multiplicar por ${deAlto}`, codigo: `producto(${A}, ${deAlto})` }]
			: []),
		...(iguales
			? [
					{
						texto: `Sumar con ${iguales}`,
						codigo: `[[x + y for x, y in zip(f, g)] for f, g in zip(${A}, ${iguales})]`
					}
				]
			: []),
		{
			texto: `Aplicarla a ${vector ?? 'un vector'}`,
			codigo: `[producto_escalar(fila, ${vector ?? `[${Array(ancho).fill('1').join(', ')}]`}) for fila in ${A}]`
		},
		...(cuadrada
			? [
					{ texto: 'Determinante', codigo: suya('.det()') },
					{ texto: 'Inversa', codigo: suya('.inv().tolist()') }
				]
			: []),
		...(suyos ? [] : resolver)
	];
}

function conFuncion({ nombre: f }: Nombre): Accion[] {
	return [
		{ texto: 'Su valor en un punto', codigo: `${f}(2)` },
		{ texto: 'Tabla de valores', codigo: `[(x, ${f}(x)) for x in range(1, 11)]` },
		{
			texto: 'Dónde vale cero',
			codigo: `# Entre dos puntos donde cambia de signo, vale 0 en alguno.
[
    (k / 10, (k + 1) / 10)
    for k in range(-50, 50)
    if ${f}(k / 10) * ${f}((k + 1) / 10) <= 0
]`
		},
		{
			texto: 'Pendiente en un punto',
			codigo: `# Cuánto sube entre dos puntos muy juntos, alrededor de 2.
(${f}(2.001) - ${f}(1.999)) / 0.002`
		},
		{
			texto: 'Área debajo',
			codigo: `# De 0 a 2: mil rectángulos muy finos por unidad.
sum(${f}(k / 1000) for k in range(2000)) / 1000`
		}
	];
}

function conLista({ nombre: v, texto }: Nombre): Accion[] {
	const primero = lista(texto)[0];
	if (primero === undefined) return [];
	return [
		{ texto: 'Ordenar', codigo: `insercion(${v})` },
		{ texto: 'Dónde está el mayor', codigo: `buscar_maximo(${v})` },
		{
			texto: `Dónde aparece ${primero}`,
			codigo: `[i for i, x in enumerate(${v}) if x == ${primero}]`
		},
		{ texto: 'Sumas acumuladas', codigo: `acumular(${v})` },
		{ texto: 'El mejor tramo', codigo: `mejor_tramo(${v})` },
		{
			texto: 'Cuántos, mínimo, máximo y media',
			codigo: `len(${v}), min(${v}), max(${v}), sum(${v}) / len(${v})`
		},
		contar(v)
	];
}
const contar = (v: string): Accion => ({
	texto: 'Cuántas veces sale cada uno',
	codigo: `from collections import Counter\n\nCounter(${v})`
});

function conPolinomio({ nombre: p }: Nombre, memoria: Nombre[]): Accion[] {
	const f = libre(
		[...'fgh'],
		memoria.map(({ nombre }) => nombre)
	);
	return [
		{ texto: 'Su valor en un punto', codigo: `evaluar(${p}, 2)` },
		{
			texto: `Convertirlo en la función ${f}`,
			codigo: `def ${f}(x):\n    return evaluar(${p}, x)`
		},
		{
			texto: 'Derivarlo',
			codigo: `# Cada número se multiplica por su potencia, que baja uno. El suelto desaparece.
[c * (len(${p}) - 1 - i) for i, c in enumerate(${p}[:-1])]`
		},
		{
			texto: 'Raíces: dónde vale cero',
			codigo: `import numpy as np\n\nnp.roots(${p})`
		}
	];
}

/** Las columnas de una tabla: la primera de números, la primera de textos y si falta algo. */
function columnasDe({ columnas, filas }: Tabla) {
	const todas = columnas.map(({ nombre, comoTexto }, j) => {
		const suyas = filas.map((fila) => fila[j]!);
		return { nombre, clase: claseDe(suyas, comoTexto), entera: suyas.every(Boolean) };
	});
	// Con un hueco no se puede sumar ni ordenar: antes, una que esté completa.
	const buscar = (clase: string) =>
		todas.find((c) => c.clase === clase && c.entera) ?? todas.find((c) => c.clase === clase);
	return { primera: todas[0]!, numero: buscar('números'), grupo: buscar('textos') };
}

function conTabla({ nombre: t }: Nombre, tabla: Tabla, memoria: Nombre[]): Accion[] {
	const { primera, numero, grupo } = columnasDe(tabla);
	const una = numero ?? primera;
	const de = (columna: { nombre: string }) => `fila[${entreComillas(columna.nombre)}]`;
	const hay = numero && !numero.entera ? ` if ${de(numero)} is not None` : '';
	const total = libre(
		['total', 'suma', 'total_2'],
		memoria.map(({ nombre }) => nombre)
	);
	return [
		{ texto: `La columna ${una.nombre}`, codigo: `[${de(una)} for fila in ${t}]` },
		...(numero
			? [{ texto: `Sumar ${numero.nombre}`, codigo: `sum(${de(numero)} for fila in ${t}${hay})` }]
			: []),
		...(una.entera
			? [
					{
						texto: `Ordenar por ${una.nombre}`,
						codigo: `sorted(${t}, key=lambda fila: ${de(una)})`
					}
				]
			: []),
		...(numero && grupo
			? [
					{
						texto: `Sumar ${numero.nombre} por ${grupo.nombre}`,
						codigo: `# get da 0 la primera vez que sale cada uno.
${total} = {}
for fila in ${t}:${hay ? `\n    if ${de(numero)} is None:\n        continue` : ''}
    ${total}[${de(grupo)}] = ${total}.get(${de(grupo)}, 0) + ${de(numero)}
${total}`
					}
				]
			: []),
		...(grupo
			? [
					{
						texto: `Cuántas filas hay de cada ${grupo.nombre}`,
						codigo: `from collections import Counter\n\nCounter(${de(grupo)} for fila in ${t})`
					}
				]
			: []),
		{ texto: 'Pasarla a pandas', codigo: `import pandas as pd\n\npd.DataFrame(${t})` }
	];
}

/** Con pandas, cada cosa es un método. Los nombres de las columnas se saben si está escrita aquí. */
function conPandas({ nombre: t }: Nombre, tabla: Tabla | undefined): Accion[] {
	const { numero, grupo } = tabla ? columnasDe(tabla) : {};
	const de = (columna: { nombre: string }) => `[${entreComillas(columna.nombre)}]`;
	return [
		{ texto: 'Resumen de los números', codigo: `${t}.describe()` },
		...(numero
			? [
					{ texto: `Sumar ${numero.nombre}`, codigo: `${t}${de(numero)}.sum()` },
					{
						texto: `Ordenar por ${numero.nombre}`,
						codigo: `${t}.sort_values(${entreComillas(numero.nombre)})`
					}
				]
			: []),
		...(numero && grupo
			? [
					{
						texto: `Sumar ${numero.nombre} por ${grupo.nombre}`,
						codigo: `${t}.groupby(${entreComillas(grupo.nombre)})${de(numero)}.sum()`
					}
				]
			: []),
		...(grupo
			? [
					{
						texto: `Cuántas filas hay de cada ${grupo.nombre}`,
						codigo: `${t}${de(grupo)}.value_counts()`
					}
				]
			: [])
	];
}

function conRed({ nombre: red }: Nombre, { puntos, lineas, dirigida, pesada }: Red): Accion[] {
	const primero = puntos.find((punto) => lineas.some(({ de }) => de === punto))!;
	const vistos = [primero];
	for (const punto of vistos)
		for (const { de, a } of lineas) {
			const otro = de === punto ? a : !dirigida && a === punto ? de : null;
			if (otro && !vistos.includes(otro)) vistos.push(otro);
		}
	const ultimo = vistos.at(-1)!;
	const Tipo = dirigida ? 'DiGraph' : 'Graph';
	// networkx quiere cada número con su nombre: {"A": {"B": {"weight": 4}}}.
	const suya = pesada
		? `nx.${Tipo}({p: {v: {"weight": n} for v, n in vecinos.items()} for p, vecinos in ${red}.items()})`
		: `nx.${Tipo}(${red})`;
	return [
		{ texto: `Los vecinos de ${primero}`, codigo: `${red}[${enPython(primero)}]` },
		{
			texto: 'Cuántas uniones tiene cada uno',
			codigo: `{punto: len(vecinos) for punto, vecinos in ${red}.items()}`
		},
		{
			texto: `Hasta dónde se llega desde ${primero}`,
			codigo: `# De cada punto se apuntan los vecinos que aún no se habían visto.
vistos = [${enPython(primero)}]
for punto in vistos:
    for vecino in ${red}[punto]:
        if vecino not in vistos:
            vistos.append(vecino)
vistos`
		},
		{
			texto: `El camino ${pesada ? 'que menos cuesta' : 'más corto'} de ${primero} a ${ultimo}`,
			codigo: `import networkx as nx

nx.shortest_path(
    ${suya},
    ${enPython(primero)},
    ${enPython(ultimo)},${pesada ? '\n    weight="weight",' : ''}
)`
		},
		{
			texto: 'Dibujarla',
			codigo: `import matplotlib.pyplot as plt
import networkx as nx

dibujo = nx.${Tipo}(${red})
nx.draw_circular(dibujo, with_labels=True, node_size=900, font_color="white", edge_color="gray")
plt.show()`
		}
	];
}

function conEntero({ nombre: n, texto }: Nombre): Accion[] {
	const valor = Number(texto);
	// Más grande, tantear divisores tarda demasiado.
	if (!Number.isInteger(valor) || valor < 2 || valor > 1e12) return [];
	return [
		{ texto: 'Factores primos', codigo: `factorizar(${n})` },
		{ texto: 'Si es primo', codigo: `es_primo(${n})` },
		...(valor <= 1e6 ? [{ texto: 'Divisores', codigo: `divisores(${n})` }] : []),
		{ texto: 'En base 2', codigo: `a_base(${n}, 2)` }
	];
}

/** Una tabla o una red, por lo que valen. De una tabla larga, que llega cortada, la primera fila. */
function leerValor({ tipo, texto }: Nombre) {
	if (tipo !== 'dict' && !(tipo === 'list' && texto.startsWith('[{'))) return undefined;
	const primera = `${texto.slice(0, texto.indexOf('}, {') + 1)}]`;
	return [texto, primera].flatMap((valor) => hallar(`valor = ${valor}`))[0];
}

/** Lo que es algo de la memoria. De eso depende qué se puede hacer con ello. */
export type Clase =
	'matriz' | 'lista' | 'polinomio' | 'entero' | 'pandas' | 'tabla' | 'red' | 'textos' | 'funcion';

/** `escrito` es lo que se sabe por el código en el que se define, si se reconoce. */
export function claseDeNombre(uno: Nombre, escrito?: Hallado): Clase | null {
	if (uno.forma === 'matriz') return 'matriz';
	if (uno.forma === 'lista')
		return escrito?.que === 'polinomio' && escrito.coeficientes.length === lista(uno.texto).length
			? 'polinomio'
			: 'lista';
	if (uno.tipo === 'int') return 'entero';
	if (uno.tipo === 'DataFrame') return 'pandas';
	const valor = leerValor(uno)?.que;
	if (valor === 'tabla' || valor === 'red') return valor;
	if (uno.tipo === 'list' && /^\[["']/.test(uno.texto)) return 'textos';
	return deUnaVariable(uno) ? 'funcion' : null;
}

export function acciones(uno: Nombre, memoria: Nombre[], escrito?: Hallado): Accion[] {
	switch (claseDeNombre(uno, escrito)) {
		case 'matriz':
			return conMatriz(uno, memoria, escrito);
		case 'polinomio':
			return conPolinomio(uno, memoria);
		case 'lista':
			return conLista(uno);
		case 'entero':
			return conEntero(uno);
		case 'pandas':
			return conPandas(uno, escrito?.que === 'tabla' ? escrito : undefined);
		case 'tabla':
			return conTabla(uno, leerValor(uno) as Tabla, memoria);
		case 'red':
			return conRed(uno, leerValor(uno) as Red);
		case 'textos':
			return [contar(uno.nombre)];
		case 'funcion':
			return conFuncion(uno);
		default:
			return [];
	}
}

/** Trozos de Python que funcionan tal cual, para cambiarlos. */
export const TROZOS = [
	{
		texto: 'Función con pasos',
		detalle: 'def',
		codigo: `def cuadrado_mas_uno(n):
    resultado = n * n
    resultado = resultado + 1
    return resultado

cuadrado_mas_uno(5)`
	},
	{
		texto: 'Repetir para cada uno',
		detalle: 'for',
		codigo: `for n in range(1, 6):
    print(n, n * n)`
	},
	{
		texto: 'Repetir mientras',
		detalle: 'while',
		codigo: `n = 100
while n > 1:
    print(n)
    n = n // 2`
	},
	{
		texto: 'Decidir',
		detalle: 'if',
		codigo: `n = 7
if n % 2 == 0:
    print("es par")
else:
    print("es impar")`
	}
];
