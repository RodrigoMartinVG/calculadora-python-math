import type { Paso } from '#lib/python/python.svelte.ts';
import { entero } from './numeros.ts';

/**
 * Cuenta con palabras lo que está por hacer cada línea, con los valores del momento.
 * Si no hay nada mejor que decir, devuelve null y se nombra la línea.
 */
type Frase = (linea: number, v: Record<string, string>) => string | null;

const veces = (n: number) => (n === 1 ? 'una vez' : `${n} veces`);

const frases: Record<string, Frase> = {
	mcd(linea, { a, b, resto }) {
		const [x, y] = [entero(a), entero(b)];
		switch (linea) {
			case 2:
				return b === '0'
					? 'b vale 0: el bucle termina.'
					: `b vale ${b}. No es 0, así que se da una vuelta.`;
			case 3:
				if (x === null || y === null || x <= 0 || y <= 0)
					return `Se calcula el resto de ${a} entre ${b}.`;
				return x < y
					? `${y} no cabe en ${x}: sobra todo.`
					: `${y} cabe ${veces(Math.floor(x / y))} en ${x}. Se calcula lo que sobra.`;
			case 4:
				return `El resto es ${resto}. Ahora a toma el valor de b.`;
			case 5:
				return `a ya vale ${a}. Ahora b toma el valor de resto.`;
			case 6:
				return `El resultado está en a: ${a}.`;
		}
		return null;
	},
	multiplicar(linea, { a, b, total }) {
		const [x, y] = [entero(a), entero(b)];
		switch (linea) {
			case 2:
				return 'Se prepara total, donde se irá sumando.';
			case 3:
				return x !== null && x > 0
					? `a vale ${a}. Es mayor que 0, así que se da una vuelta.`
					: `a vale ${a}: el bucle termina.`;
			case 4:
				if (x === null) return null;
				return x % 2
					? `${a} es impar, así que b se suma.`
					: `${a} es par: esta vez no se suma nada.`;
			case 5:
				return `A total, que vale ${total}, se le suma ${b}.`;
			case 6:
				return x === null ? null : `a pasa a su mitad: de ${a} a ${Math.floor(x / 2)}.`;
			case 7:
				return y === null ? null : `b pasa a su doble: de ${b} a ${2 * y}.`;
			case 8:
				return `El resultado está en total: ${total}.`;
		}
		return null;
	},
	potencia(linea, { base, exp, total }) {
		const x = entero(exp);
		switch (linea) {
			case 2:
				return 'Se prepara total, donde se irá multiplicando.';
			case 3:
				return x !== null && x > 0
					? `exp vale ${exp}. Es mayor que 0, así que se da una vuelta.`
					: `exp vale ${exp}: el bucle termina.`;
			case 4:
				if (x === null) return null;
				return x % 2
					? `${exp} es impar, así que la base se usa.`
					: `${exp} es par: esta vez la base no se usa.`;
			case 5:
				return `Se multiplica total, que vale ${total}, por ${base}.`;
			case 6:
				return x === null ? null : `exp pasa a su mitad: de ${exp} a ${Math.floor(x / 2)}.`;
			case 7:
				return `La base se eleva al cuadrado: ${base} × ${base}.`;
			case 8:
				return `El resultado está en total: ${total}.`;
		}
		return null;
	},
	es_primo(linea, variables) {
		const [n, d] = [entero(variables.n), entero(variables.d)];
		if (n === null) return null;
		if (linea === 2)
			return n < 2 ? `${n} es menor que 2.` : `${n} no es menor que 2: hay que probar.`;
		if (linea === 3) return 'Los números menores que 2 no son primos.';
		if (linea === 4) return 'El primer divisor que se prueba es el 2.';
		if (linea === 9) return `Ningún número lo ha dividido: ${n} es primo.`;
		if (d === null) return null;
		switch (linea) {
			case 5:
				return d * d <= n
					? `${d} × ${d} = ${d * d}, que no se pasa de ${n}. Se prueba con ${d}.`
					: `${d} × ${d} = ${d * d}, que se pasa de ${n}. No hace falta probar más.`;
			case 6:
				return n % d
					? `Al repartir ${n} en grupos de ${d}, ${n % d === 1 ? 'sobra 1' : `sobran ${n % d}`}.`
					: `Al repartir ${n} en grupos de ${d}, no sobra nada.`;
			case 7:
				return `${d} divide a ${n}: no es primo.`;
			case 8:
				return `${d} no sirve. Se pasa al siguiente.`;
		}
		return null;
	},
	raiz(linea, variables) {
		const { bajo, alto, medio } = variables;
		const [n, m] = [entero(variables.n), entero(medio)];
		switch (linea) {
			case 2:
				return 'El extremo de abajo empieza en 0.';
			case 3:
				return n === null
					? null
					: `El extremo de arriba empieza en ${n + 1}, que seguro que se pasa.`;
			case 4:
				return Number(alto) - Number(bajo) > 1
					? `Entre ${bajo} y ${alto} todavía hay números por descartar.`
					: `Entre ${bajo} y ${alto} ya no queda ninguno: el bucle termina.`;
			case 5:
				return `Se busca el punto medio entre ${bajo} y ${alto}.`;
			case 6:
				if (n === null || m === null || !Number.isSafeInteger(m * m)) return null;
				return `${m} × ${m} = ${m * m}, que ${m * m <= n ? 'no se pasa' : 'se pasa'} de ${n}.`;
			case 7:
				return `La respuesta es ${medio} o algo mayor. Sube el extremo de abajo.`;
			case 9:
				return `La respuesta es menor que ${medio}. Baja el extremo de arriba.`;
			case 10:
				return `El resultado está en bajo: ${bajo}.`;
		}
		return null;
	}
};

export function contar(funcion: string, paso: Paso) {
	if (paso.devuelve !== undefined) return `Devuelve ${paso.devuelve}.`;
	return (
		frases[funcion]?.(paso.linea, paso.variables) ?? `Está por ejecutar la línea ${paso.linea}.`
	);
}
