/** Lo que se gana con una librería: cómo se dice, y el código para medirlo en el laboratorio. */
import type { Ventaja } from './fichas.ts';

/** Lo que se puede apostar, y entre qué veces se da por buena cada apuesta. */
export const APUESTAS: { texto: string; desde: number; hasta: number }[] = [
	{ texto: 'Más lenta', desde: 0, hasta: 0.8 },
	{ texto: 'Parecida', desde: 0.5, hasta: 2.5 },
	{ texto: 'Unas 10 veces', desde: 2, hasta: 50 },
	{ texto: 'Unas 100 veces', desde: 20, hasta: 500 },
	{ texto: '1000 veces o más', desde: 200, hasta: Infinity }
];

/** Con dos cifras basta: la tercera cambia cada vez que se mide. */
const redondo = (n: number) =>
	n
		.toLocaleString('es', { maximumSignificantDigits: 2, useGrouping: 'min2' })
		.replaceAll('.', '\u00a0');

export const enMs = redondo;

/** «36 veces más rápida», «4 veces más lenta» o «igual de rápida». */
export function decirVeces(veces: number) {
	if (veces > 0.8 && veces < 1.25) return 'igual de rápida';
	return veces > 1 ? `${redondo(veces)} veces más rápida` : `${redondo(1 / veces)} veces más lenta`;
}

/** Lo mismo que hace la ficha, en Python y para cambiarlo. */
export function escribirMedida({ una, otra, importa, prepara, crece, con }: Ventaja) {
	const sangrar = (lineas: string) => lineas.replace(/^/gm, '    ');
	// Si la ficha trae una función escrita, va detrás de todo lo que se importa.
	const [trae, ...funciones] = importa.split(/\n(?=def )/);
	return [
		...(trae ? [trae] : []),
		'from timeit import Timer',
		...funciones.flatMap((funcion) => ['', '', funcion]),
		'',
		'',
		'def ms(hacer):',
		'    """Los milisegundos que tarda. Lo repite hasta que se pueda medir bien."""',
		'    veces, segundos = Timer(hacer).autorange()',
		'    return segundos / veces * 1000',
		'',
		'',
		`print("${crece} | ${una} | ${otra} | veces")`,
		`for n in [${con.join(', ')}]:`,
		...(prepara ? [sangrar(prepara)] : []),
		`    una = ms(lambda: ${una})`,
		`    otra = ms(lambda: ${otra})`,
		'    print(f"{n} | {una:.5f} ms | {otra:.5f} ms | {una / otra:.1f}")'
	].join('\n');
}
