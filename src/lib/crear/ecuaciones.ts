/** Ecuaciones como se escriben en un papel: `2x + y = 5`. */
import {
	CERO,
	entre,
	escribirNumero,
	leerNumero,
	opuesto,
	por,
	sumar,
	UNO,
	type Racional
} from './racional.ts';

/** Una suma de letras, cada una por un número, y un número suelto. */
interface Suma {
	letras: Map<string, Racional>;
	suelto: Racional;
}
export interface Sistema {
	incognitas: string[];
	/** Los números de cada ecuación, en el orden de las incógnitas, como se escriben en Python. */
	filas: string[][];
	resultados: string[];
}

/** Lo que tiene de malo una ecuación, contado para arreglarlo. */
class Mal extends Error {}

const TROZO = /\s*(?:(\d+(?:[.,]\d+)?)|(\p{L}+\d*)|(\*\*|[-+−*·×/÷()^²³]))/uy;

function trocear(texto: string) {
	const trozos: { numero?: string; letra?: string; signo?: string }[] = [];
	TROZO.lastIndex = 0;
	while (texto.slice(TROZO.lastIndex).trim()) {
		const desde = TROZO.lastIndex;
		const [, numero, letra, signo] = TROZO.exec(texto) ?? [];
		if (!numero && !letra && !signo)
			throw new Mal(`No se entiende «${texto.slice(desde).trim()}».`);
		if (letra && letra.replace(/\d+$/, '').length === 2)
			throw new Mal(
				`«${letra}» no se entiende. Una incógnita es una letra, como x, o una palabra de tres o más.`
			);
		if (signo && /^(\*\*|[\^²³])$/.test(signo))
			throw new Mal(
				'Aquí las incógnitas van sin potencias. Si las lleva, no es un sistema lineal.'
			);
		trozos.push({
			numero,
			letra,
			signo: signo?.replace('−', '-').replace(/[·×]/, '*').replace('÷', '/')
		});
	}
	return trozos;
}

/** Un lado de la ecuación. */
function leerLado(texto: string): Suma {
	const trozos = trocear(texto);
	if (!trozos.length) throw new Mal('Falta algo a un lado del igual.');
	let i = 0;
	const veces = (a: Suma, k: Racional): Suma => ({
		letras: new Map([...a.letras].map(([letra, c]) => [letra, por(c, k)])),
		suelto: por(a.suelto, k)
	});
	const mas = (a: Suma, b: Suma): Suma => {
		const letras = new Map(a.letras);
		for (const [letra, c] of b.letras) letras.set(letra, sumar(letras.get(letra) ?? CERO, c));
		return { letras, suelto: sumar(a.suelto, b.suelto) };
	};

	function suma(): Suma {
		let total = producto();
		while (trozos[i]?.signo === '+' || trozos[i]?.signo === '-') {
			const resta = trozos[i++]!.signo === '-';
			total = mas(total, veces(producto(), resta ? opuesto(UNO) : UNO));
		}
		return total;
	}
	function producto(): Suma {
		let total = factor();
		for (let trozo = trozos[i]; trozo; trozo = trozos[i]) {
			const { signo } = trozo;
			if (signo && !['*', '/', '('].includes(signo)) break;
			if (signo === '*' || signo === '/') i++;
			const otro = factor();
			if (signo === '/') {
				if (otro.letras.size) throw new Mal('No se puede dividir entre una incógnita.');
				if (!otro.suelto.n) throw new Mal('No se puede dividir entre 0.');
				total = veces(total, entre(UNO, otro.suelto));
			} else if (!otro.letras.size) total = veces(total, otro.suelto);
			else if (!total.letras.size) total = veces(otro, total.suelto);
			else {
				const [una, dos] = [[...total.letras.keys()][0], [...otro.letras.keys()][0]];
				throw new Mal(
					`${una} por ${dos} no vale: cada incógnita solo puede ir multiplicada por un número.`
				);
			}
		}
		return total;
	}
	function factor(): Suma {
		const trozo = trozos[i++];
		if (!trozo) throw new Mal('La ecuación está a medias.');
		if (trozo.numero) return { letras: new Map(), suelto: leerNumero(trozo.numero)! };
		if (trozo.letra) return { letras: new Map([[trozo.letra, UNO]]), suelto: CERO };
		if (trozo.signo === '-') return veces(factor(), opuesto(UNO));
		if (trozo.signo === '+') return factor();
		if (trozo.signo !== '(') throw new Mal(`Sobra un «${trozo.signo}».`);
		const dentro = suma();
		if (trozos[i++]?.signo !== ')') throw new Mal('Falta cerrar un paréntesis.');
		return dentro;
	}

	const total = suma();
	if (i < trozos.length) throw new Mal(`Sobra un «${trozos[i]!.signo}».`);
	return total;
}

const enOrden = (a: string, b: string) => a.localeCompare(b, 'es', { numeric: true });

/** Lee las ecuaciones, una por línea. Si alguna está mal, dice cuál y por qué. */
export function leerSistema(texto: string): Sistema | { fallo: string } {
	const lineas = texto.split('\n').filter((linea) => linea.trim());
	if (!lineas.length) return { fallo: 'Falta escribir las ecuaciones.' };
	const leidas: Suma[] = [];
	for (const [i, linea] of lineas.entries()) {
		const donde = lineas.length > 1 ? `Ecuación ${i + 1}. ` : '';
		const lados = linea.split(/==?/);
		if (lados.length !== 2) return { fallo: `${donde}Lleva un igual, y solo uno.` };
		try {
			const [uno, otro] = lados.map((lado) => leerLado(lado)) as [Suma, Suma];
			const letras = new Map(uno.letras);
			for (const [letra, c] of otro.letras)
				letras.set(letra, sumar(letras.get(letra) ?? CERO, opuesto(c)));
			if (!letras.size) return { fallo: `${donde}No tiene ninguna incógnita.` };
			leidas.push({ letras, suelto: sumar(otro.suelto, opuesto(uno.suelto)) });
		} catch (error) {
			if (error instanceof Mal) return { fallo: donde + error.message };
			throw error;
		}
	}
	const incognitas = [...new Set(leidas.flatMap(({ letras }) => [...letras.keys()]))].sort(enOrden);
	return {
		incognitas,
		filas: leidas.map(({ letras }) =>
			incognitas.map((letra) => escribirNumero(letras.get(letra) ?? CERO))
		),
		resultados: leidas.map(({ suelto }) => escribirNumero(suelto))
	};
}

/** Las ecuaciones de unos números, ordenadas y sin lo que sobra: `x - 3y = 2`. */
export function escribirSistema({ incognitas, filas, resultados }: Sistema): string[] {
	return filas.map((fila, i) => {
		let lado = '';
		for (const [j, numero] of fila.entries()) {
			if (numero === '0') continue;
			const negativo = numero.startsWith('-');
			const valor = numero.replace('-', '');
			lado += lado ? (negativo ? ' - ' : ' + ') : negativo ? '-' : '';
			lado += `${valor === '1' ? '' : valor + (valor.includes('/') ? ' ' : '')}${incognitas[j]}`;
		}
		return `${lado || `0${incognitas[0]}`} = ${resultados[i]}`;
	});
}
