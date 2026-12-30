/** Qué se puede hacer con algo de la memoria. Cada cosa es un código corto, que se ve. */
import { lista, matriz } from '#lib/figuras/numeros.ts';
import type { Nombre } from '#lib/python/cuaderno.svelte.ts';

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

function conMatriz(una: Nombre, memoria: Nombre[]): Accion[] {
	const [alto, ancho] = medidas(una) as [number, number];
	if (!alto || !ancho) return [];
	const A = una.nombre;
	const otras = memoria.filter((otra) => otra.nombre !== A).toReversed();
	const deAlto = otras.find((otra) => medidas(otra)[0] === ancho)?.nombre;
	const iguales = otras.find((otra) => medidas(otra).join() === [alto, ancho].join())?.nombre;
	const vector = otras.find(
		({ forma, texto }) => forma === 'lista' && lista(texto).length === ancho
	)?.nombre;
	const cuadrada = alto === ancho;
	const conSympy = (que: string) => `from sympy import Matrix\n\nMatrix(${A})${que}`;
	return [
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
					{ texto: 'Determinante', codigo: conSympy('.det()'), etapa: 6 },
					{ texto: 'Inversa', codigo: conSympy('.inv().tolist()'), etapa: 9 }
				]
			: [])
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
]`,
			etapa: 5
		},
		{
			texto: 'Pendiente en un punto',
			codigo: `# Cuánto sube entre dos puntos muy juntos, alrededor de 2.
(${f}(2.001) - ${f}(1.999)) / 0.002`,
			etapa: 5
		},
		{
			texto: 'Área debajo',
			codigo: `# De 0 a 2: mil rectángulos muy finos por unidad.
sum(${f}(k / 1000) for k in range(2000)) / 1000`,
			etapa: 5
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

export function acciones(uno: Nombre, memoria: Nombre[]): Accion[] {
	if (uno.forma === 'matriz') return conMatriz(uno, memoria);
	if (uno.forma === 'lista') return conLista(uno);
	if (uno.tipo === 'int') return conEntero(uno);
	return deUnaVariable(uno) ? conFuncion(uno) : [];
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
