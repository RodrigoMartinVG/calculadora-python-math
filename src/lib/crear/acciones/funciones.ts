import type { Nombre } from '#lib/python/cuaderno.svelte.ts';
import { hacer, type Accion } from './escribir.ts';

export const deUnaVariable = ({ tipo, texto }: Nombre) =>
	tipo === 'function' && /^[^(]+\([\p{L}_][\p{L}\d_]*\)$/u.test(texto);

export const conFuncion = ({ nombre: f }: Nombre): Accion[] => [
	hacer('Su valor en un punto', `${f}(2)`),
	hacer('Tabla de valores', `[(x, ${f}(x)) for x in range(1, 11)]`, { da: `${f}_tabla` }),
	hacer(
		'Dónde vale cero',
		`[
    (k / 10, (k + 1) / 10)
    for k in range(-50, 50)
    if ${f}(k / 10) * ${f}((k + 1) / 10) <= 0
]`,
		{ nota: 'Entre dos puntos donde cambia de signo, vale 0 en alguno.' }
	),
	hacer('Pendiente en un punto', `(${f}(2.001) - ${f}(1.999)) / 0.002`, {
		nota: 'Cuánto sube entre dos puntos muy juntos, alrededor de 2.',
		da: `${f}_pendiente`
	}),
	hacer('Área debajo', `sum(${f}(k / 1000) for k in range(2000)) / 1000`, {
		nota: 'De 0 a 2: mil rectángulos muy finos por unidad.',
		da: `${f}_area`
	})
];
