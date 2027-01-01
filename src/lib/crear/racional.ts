/** Números exactos: con ellos, 0.1 + 0.2 da 0.3, y lo que se escribe en el código no se redondea. */
export interface Racional {
	n: bigint;
	/** Siempre positivo. */
	d: bigint;
}

function racional(n: bigint, d = 1n): Racional {
	let [a, b] = [n < 0n ? -n : n, d < 0n ? -d : d];
	while (b) [a, b] = [b, a % b];
	const signo = d < 0n ? -1n : 1n;
	return { n: (signo * n) / (a || 1n), d: (signo * d) / (a || 1n) };
}
export const CERO = racional(0n);
export const UNO = racional(1n);

export const sumar = (a: Racional, b: Racional) => racional(a.n * b.d + b.n * a.d, a.d * b.d);
export const por = (a: Racional, b: Racional) => racional(a.n * b.n, a.d * b.d);
export const entre = (a: Racional, b: Racional) => racional(a.n * b.d, a.d * b.n);
export const opuesto = ({ n, d }: Racional): Racional => ({ n: -n, d });

/** Un número como se escribe a mano: `-3`, `0,5`, `2.25` o `1/3`. Null si no es ninguno. */
export function leerNumero(texto: string): Racional | null {
	const limpio = texto.trim().replace('−', '-');
	const partes = /^([-+]?)(\d+)(?:[.,](\d+))?(?:\s*\/\s*(\d+)(?:[.,](\d+))?)?$/.exec(limpio);
	if (!partes) return null;
	const [, signo, entera, decimales = '', abajo, susDecimales = ''] = partes;
	const arriba = racional(BigInt(entera + decimales), 10n ** BigInt(decimales.length));
	const divisor = abajo
		? racional(BigInt(abajo + susDecimales), 10n ** BigInt(susDecimales.length))
		: UNO;
	if (!divisor.n) return null;
	const valor = entre(arriba, divisor);
	return signo === '-' ? opuesto(valor) : valor;
}

/** Como se escribe en Python: `3`, `0.25` o, si no acaba nunca, `1/3`. */
export function escribirNumero({ n, d }: Racional): string {
	let cifras = 0;
	while (cifras <= 6 && 10n ** BigInt(cifras) % d) cifras++;
	if (cifras > 6) return `${n}/${d}`;
	const [signo, valor] = n < 0n ? ['-', -n] : ['', n];
	const texto = String((valor * 10n ** BigInt(cifras)) / d).padStart(cifras + 1, '0');
	return signo + (cifras ? `${texto.slice(0, -cifras)}.${texto.slice(-cifras)}` : texto);
}
