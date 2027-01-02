/** Las palabras que se entienden al escribir una cuenta como en papel. */

/** Las letras griegas, por su nombre. */
export const GRIEGAS: Record<string, string> = {
	alpha: 'α',
	beta: 'β',
	gamma: 'γ',
	delta: 'δ',
	epsilon: 'ε',
	zeta: 'ζ',
	eta: 'η',
	theta: 'θ',
	lambda: 'λ',
	lamda: 'λ',
	mu: 'μ',
	nu: 'ν',
	xi: 'ξ',
	rho: 'ρ',
	sigma: 'σ',
	tau: 'τ',
	phi: 'φ',
	chi: 'χ',
	psi: 'ψ',
	omega: 'ω'
};

/** Cada función, por su nombre en `sympy`, y cuántos datos lleva. */
export const FUNCIONES: Record<string, [minimo: number, maximo: number]> = {
	sin: [1, 1],
	cos: [1, 1],
	tan: [1, 1],
	cot: [1, 1],
	sec: [1, 1],
	csc: [1, 1],
	asin: [1, 1],
	acos: [1, 1],
	atan: [1, 1],
	sinh: [1, 1],
	cosh: [1, 1],
	tanh: [1, 1],
	asinh: [1, 1],
	acosh: [1, 1],
	atanh: [1, 1],
	exp: [1, 1],
	log: [1, 2],
	sqrt: [1, 1],
	Abs: [1, 1],
	sign: [1, 1],
	floor: [1, 1],
	ceiling: [1, 1],
	factorial: [1, 1],
	binomial: [2, 2],
	Max: [2, 9],
	Min: [2, 9],
	erf: [1, 1],
	gamma: [1, 1],
	zeta: [1, 1],
	gcd: [2, 9],
	lcm: [2, 9],
	Mod: [2, 2],
	arg: [1, 1],
	re: [1, 1],
	im: [1, 1],
	conjugate: [1, 1],
	/** `V(10, 3)`: 10 · 9 · 8. */
	ff: [2, 2]
};
/** Solo llevan enteros: en `mcd(12,18)` la coma separa siempre. */
export const DE_ENTEROS = /^(gcd|lcm|binomial|ff|Mod)$/;
/** Sin un paréntesis detrás son letras: `re^(iθ)` es r por e^(iθ). */
export const CON_PARENTESIS = /^(re|im)$/;

/** Palabras cortas que quieren decir algo que aquí no se escribe, y dónde se hace. */
export const EN_OTRO_SITIO: Record<string, string> = {
	lim: 'Un límite se pide con su botón, «Límite en…», en Fórmulas.',
	int: 'Una integral se pide con su botón, en Fórmulas: aquí va solo la función.',
	sum: 'Una suma se pide con su botón, «Sumar de… a…», en Fórmulas.',
	det: 'El determinante está en Matrices.',
	div: 'El cociente entero está en Números: «Cociente y resto». O escribe floor(17/5).',
	var: 'No conozco «var». Si son letras que se multiplican, sepáralas: v a r.'
};

/** Lo que significa `sin^-1 x`. */
export const INVERSAS: Record<string, string> = {
	sin: 'asin',
	cos: 'acos',
	tan: 'atan',
	sinh: 'asinh',
	cosh: 'acosh',
	tanh: 'atanh'
};

/** En minúscula. En mayúscula son letras: la energía en E = m c², la intensidad en I = V/R. */
export const CONSTANTES: Record<string, string> = {
	e: 'E',
	i: 'I',
	π: 'pi',
	oo: 'oo'
};

/** Las formas de escribir cada cosa, en español, en inglés y en Python. */
export const PALABRAS: Record<string, string> = {
	...Object.fromEntries(
		Object.keys(FUNCIONES)
			.filter((nombre) => nombre !== 'ff')
			.map((nombre) => [nombre, nombre])
	),
	...GRIEGAS,
	// Con un paréntesis detrás son funciones, y sin él, letras: se decide al leer.
	gamma: 'gamma',
	zeta: 'zeta',
	pi: 'π',
	oo: 'oo',
	inf: 'oo',
	infinito: 'oo',
	sen: 'sin',
	seno: 'sin',
	coseno: 'cos',
	tangente: 'tan',
	tg: 'tan',
	cotg: 'cot',
	ctg: 'cot',
	cotan: 'cot',
	cotangente: 'cot',
	secante: 'sec',
	cosec: 'csc',
	cosecante: 'csc',
	arcsen: 'asin',
	arcsin: 'asin',
	arcseno: 'asin',
	arcoseno: 'asin',
	asen: 'asin',
	arccos: 'acos',
	arccoseno: 'acos',
	arcocoseno: 'acos',
	arctan: 'atan',
	arctg: 'atan',
	arctangente: 'atan',
	arcotangente: 'atan',
	atg: 'atan',
	senh: 'sinh',
	tgh: 'tanh',
	ln: 'log',
	logaritmo: 'log',
	raiz: 'sqrt',
	raíz: 'sqrt',
	abs: 'Abs',
	sgn: 'sign',
	signo: 'sign',
	ceil: 'ceiling',
	max: 'Max',
	min: 'Min',
	mcd: 'gcd',
	mcm: 'lcm',
	mod: 'Mod',
	conjugado: 'conjugate'
};
/** «arc sen x», en dos palabras. */
export const ARCO = /(?<!\p{L})arco?\s+(?=(?:sen|sin|cos|tan|tg)(?:o|eno|gente)?(?!\p{L}))/giu;
/** `Cos`, `SEN` o `PI` son las mismas que en minúscula. `Xi` y `Mu`, no: pueden ser letras. */
export function comoSiempre(palabra: string) {
	const suya = palabra.toLowerCase();
	const entera = palabra === palabra.toUpperCase() || palabra.slice(1) === suya.slice(1);
	const conocida = suya in PALABRAS && (!(suya in GRIEGAS) || suya === 'pi');
	return suya.length > 1 && !(palabra in PALABRAS) && entera && conocida ? suya : palabra;
}
