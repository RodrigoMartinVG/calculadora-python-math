import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import type { Tabla } from '../leerDatos.ts';
import { claseDe, entreComillas } from '../tablas.ts';
import { enNombre, hacer, si, type Accion } from './escribir.ts';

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

const contarFilas = (t: string, grupo: string, filas: string, trae?: string) =>
	hacer(`Cuántas filas hay de cada ${grupo}`, filas, { trae, da: `${t}_por_${enNombre(grupo)}` });

export function conTabla({ nombre: t }: Nombre, tabla: Tabla): Accion[] {
	const { primera, numero, grupo } = columnasDe(tabla);
	const una = numero ?? primera;
	const de = (columna: { nombre: string }) => `fila[${entreComillas(columna.nombre)}]`;
	const hay = numero && !numero.entera ? ` if ${de(numero)} is not None` : '';
	const suma = numero && grupo && `${t}_${enNombre(numero.nombre)}_por_${enNombre(grupo.nombre)}`;
	return [
		hacer(`La columna ${una.nombre}`, `[${de(una)} for fila in ${t}]`, {
			da: `${t}_${enNombre(una.nombre)}`
		}),
		...(numero
			? [hacer(`Sumar ${numero.nombre}`, `sum(${de(numero)} for fila in ${t}${hay})`)]
			: []),
		...si(
			una.entera,
			hacer(`Ordenar por ${una.nombre}`, `sorted(${t}, key=lambda fila: ${de(una)})`, {
				da: `${t}_en_orden`
			})
		),
		...(numero && grupo
			? [
					{
						texto: `Sumar ${numero.nombre} por ${grupo.nombre}`,
						codigo: `# get da 0 la primera vez que sale cada uno.
${suma} = {}
for fila in ${t}:${hay ? `\n    if ${de(numero)} is None:\n        continue` : ''}
    ${suma}[${de(grupo)}] = ${suma}.get(${de(grupo)}, 0) + ${de(numero)}
${suma}`,
						da: suma
					}
				]
			: []),
		...(grupo
			? [
					contarFilas(
						t,
						grupo.nombre,
						`Counter(${de(grupo)} for fila in ${t})`,
						'from collections import Counter'
					)
				]
			: []),
		hacer('Pasarla a pandas', `pd.DataFrame(${t})`, {
			trae: 'import pandas as pd',
			da: `${t}_pandas`
		})
	];
}

/** Con pandas, cada cosa es un método. Los nombres de las columnas se saben si está escrita aquí. */
export function conPandas({ nombre: t }: Nombre, tabla: Tabla | undefined): Accion[] {
	const { numero, grupo } = tabla ? columnasDe(tabla) : {};
	const de = (columna: { nombre: string }) => `[${entreComillas(columna.nombre)}]`;
	return [
		hacer('Resumen de los números', `${t}.describe()`),
		...(numero
			? [
					hacer(`Sumar ${numero.nombre}`, `${t}${de(numero)}.sum()`),
					hacer(
						`Ordenar por ${numero.nombre}`,
						`${t}.sort_values(${entreComillas(numero.nombre)})`,
						{ da: `${t}_en_orden` }
					)
				]
			: []),
		...(numero && grupo
			? [
					hacer(
						`Sumar ${numero.nombre} por ${grupo.nombre}`,
						`${t}.groupby(${entreComillas(grupo.nombre)})${de(numero)}.sum()`,
						{ da: `${t}_${enNombre(numero.nombre)}_por_${enNombre(grupo.nombre)}` }
					)
				]
			: []),
		...(grupo ? [contarFilas(t, grupo.nombre, `${t}${de(grupo)}.value_counts()`)] : [])
	];
}
