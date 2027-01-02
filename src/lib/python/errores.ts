import { DE_ERRORES, LEER_UN_ERROR } from '#lib/consulta/rutas.ts';
import { cifras } from '#lib/figuras/numeros.ts';
import type { ErrorBloque } from './cuaderno.svelte.ts';
import type { Forma, Resumen } from './python.svelte.ts';

/** Lo que suele querer decir cada clase de error. */
const AYUDAS: Record<string, string> = {
	SyntaxError: 'Python no entiende cómo está escrita esa línea.',
	IndentationError: 'Revisa los espacios al comienzo de esa línea: indican qué está dentro de qué.',
	TabError: 'En esa línea se mezclan tabuladores y espacios. Usa solo espacios.',
	NameError:
		'Usas un nombre que no existe. Mira si está bien escrito. Si es un texto, le faltan las comillas.',
	UnboundLocalError:
		'Dentro de la función ese nombre todavía no tiene valor, aunque fuera haya otro igual. Dáselo antes de usarlo, o pásalo como dato.',
	IndexError: 'En esa línea se pide una casilla que la lista no tiene.',
	AttributeError: 'Ese dato no tiene lo que le pides. Mira si está bien escrito.',
	MemoryError: 'No hay memoria para guardar tantos datos.',
	ZeroDivisionError: 'En esa línea se divide entre 0.',
	OverflowError: 'El resultado es demasiado grande para un número con decimales.',
	NonInvertibleMatrixError:
		'Esa matriz no tiene inversa: su determinante es 0. Alguna fila sale de sumar y multiplicar las otras.',
	NonSquareMatrixError: 'Esa cuenta necesita una matriz cuadrada: tantas filas como columnas.',
	ShapeError:
		'Esas dos matrices no encajan. Mira cuántas filas y cuántas columnas tiene cada una, con shape.',
	LinAlgError:
		'Esa cuenta no tiene solución con esa matriz. Lo normal es que su determinante sea 0: alguna fila sale de sumar y multiplicar las otras.',
	ValueError: 'Ese valor no sirve para lo que se le pide.',
	KeyError:
		'Se busca una clave que no está en el diccionario, o una columna que no está en la tabla.',
	RecursionError: 'Una función se llama a sí misma demasiadas veces.',
	ModuleNotFoundError: 'No hay ninguna librería con ese nombre. Mira si está bien escrito.',
	ImportError: 'Ahí dentro no hay nada con ese nombre. Mira si está bien escrito.',
	AssertionError: 'Un assert esperaba algo que no se cumple.',
	StatisticsError: 'No hay datos suficientes para esa cuenta.',
	EOFError: 'Aquí no se puede preguntar con input. Escribe el valor en el código.',
	OSError: 'Aquí no se puede preguntar con input. Escribe el valor en el código.',
	FileNotFoundError:
		'No hay ningún archivo con ese nombre. Mira cómo se llama y si está bien escrito.',
	JSONDecodeError:
		'Ese texto no es JSON. Ahí los textos van con comillas dobles, y detrás de lo último no hay coma.',
	StopIteration: 'Ya no queda ningún valor, y next pide otro.',
	SystemExit: 'El programa ha pedido pararse ahí.',
	InvalidOperation: 'Esa cuenta no se puede hacer con decimales exactos.',
	TypeError: 'Uno de los datos de esa línea no es de la clase que hace falta. Mira qué es cada uno.'
};

/** Python dice con cuidado qué le extraña, y con eso se puede concretar más. */
const SEGUN: Record<string, [RegExp, string][]> = {
	SyntaxError: [
		[
			/cannot assign to (True|False|None)/,
			'True, False y None son de Python, y no se les puede dar otro valor.'
		],
		[
			/cannot assign/,
			'A la izquierda del = va un nombre, y a la derecha, lo que se guarda en él. Para preguntar si dos cosas son iguales se escribe ==.'
		],
		[
			/'=='/,
			'Para preguntar si dos cosas son iguales se escribe ==, con dos signos. Uno solo guarda un valor.'
		],
		[/after dictionary key/, 'En un diccionario, cada clave lleva detrás dos puntos y su valor.'],
		[
			/expected ':'/,
			'Faltan los dos puntos del final. Si ya están, sobra algo: else no lleva pregunta, y para hacer otra se escribe elif.'
		],
		[/expecting '}'/, 'En un texto con f se abre una llave que no se cierra.'],
		[/was never closed/, 'Se abre un paréntesis o un corchete que no se cierra.'],
		[
			/unmatched|does not match/,
			'Se cierra un paréntesis o un corchete que no es el que se abrió.'
		],
		[/unterminated/, 'A un texto le falta una de sus dos comillas.'],
		[/Missing parentheses/, 'Lo que se le da a una función va entre paréntesis: print("hola").'],
		[/forgot a comma/, 'Entre dos cosas falta algo: una coma, un signo o unas comillas.'],
		[
			/character '[“”‘’«»]/,
			'Esas comillas son de texto impreso. Las de Python son rectas: " o \'.'
		],
		[/character '[²³⁰¹⁴-⁹]/, 'Para elevar se escribe **, como en 3**2.'],
		[/character '[×·÷−]/, 'Las cuentas se escriben con *, / y -, los del teclado.'],
		[/invalid character/, 'Hay un signo que no es de Python.'],
		[
			/non-printable/,
			'Hay un espacio especial, copiado de un texto. Bórralo y escríbelo otra vez.'
		],
		[
			/decimal literal/,
			'Un nombre no empieza por una cifra. Si es una multiplicación, falta el *.'
		],
		[/leading zeros/, 'Un número entero no empieza por 0.'],
		[
			/outside function/,
			'Esa línea tiene que ir dentro de una función. Revisa los espacios del comienzo.'
		]
	],
	IndentationError: [
		[/expected an indented block/, 'Lo que va dentro empieza con cuatro espacios.'],
		[/unexpected indent/, 'Esa línea tiene espacios de más al comienzo.'],
		[
			/unindent does not match/,
			'Esa línea no queda a la altura de ninguna de las de arriba. Revisa los espacios del comienzo.'
		]
	],
	TypeError: [
		[
			/returned non-string/,
			'El texto que enseña un objeto lo da su __repr__, y tiene que ser un texto. Mira si tiene su return.'
		],
		[
			/'NoneType'/,
			'Ahí hay un None, que es nada. Suele venir de una función que no devuelve ningún valor, como sort, append o una sin return.'
		],
		[
			/takes .* but .* given|argument \([2-9]\d* given\)/,
			'Se le dan más datos de los que recibe. Si es una función de una clase, mira si le falta self.'
		],
		[/missing \d+ required|\(0 given\)/, 'A esa función le falta algún dato de los que recibe.'],
		[/unexpected keyword/, 'Esa función no recibe ningún dato con ese nombre.'],
		[
			/not supported between/,
			'Esos dos datos no se pueden comparar ni ordenar, porque son de clases distintas.'
		],
		[
			/concatenate str|'(?:int|float)' and 'str'|'str' and '(?:int|float)'/,
			'Se mezclan un texto y un número. Para hacer una cuenta, int o float. Para juntarlos, un texto con f.'
		],
		[
			/^unsupported operand|can only concatenate/,
			'En esa línea se mezclan datos que no se pueden operar juntos.'
		],
		[
			/indices must be integers/,
			'Entre los corchetes va el lugar de la casilla, que es un número entero.'
		],
		[
			/interpreted as an integer/,
			'Ahí hace falta un número entero. Al dividir, / da siempre decimales, y // no.'
		],
		[
			/does not support item (assignment|deletion)/,
			'Un texto o una tupla no se pueden cambiar por dentro. Haz otro nuevo, o usa una lista.'
		],
		[
			/unhashable/,
			'Una lista o un diccionario no pueden ser clave ni ir en un conjunto, porque cambian. Una tupla sí.'
		],
		[/has no len\(\)/, 'len cuenta lo que hay en una lista o en un texto, y eso es un solo valor.'],
		[/expected str instance/, 'join solo junta textos. Pasa antes cada dato a texto, con str.'],
		[
			/not callable/,
			'Hay un paréntesis detrás de algo que no es una función. Si es una multiplicación, falta el *. Si es una lista, van corchetes.'
		],
		[/not subscriptable/, 'Hay corchetes detrás de algo que no tiene casillas.'],
		[
			/not iterable/,
			'Eso es un solo valor, y no se puede recorrer. Para repetir varias veces está range.'
		]
	],
	AttributeError: [
		[
			/'NoneType'/,
			'Ahí hay un None, que es nada. Suele venir de una función que no devuelve ningún valor, como sort, append o una sin return.'
		]
	],
	ValueError: [
		[/for int\(\)/, 'Ese texto no es un número entero.'],
		[/string to float/, 'Ese texto no es un número. Los decimales van con punto.'],
		[/too many values/, 'Hay más valores que nombres.'],
		[/not enough values/, 'Hay más nombres que valores.'],
		[/not in list/, 'Ese valor no está en la lista. Antes de buscarlo, pregunta con in.'],
		[
			/nonnegative|expected a positive|math domain/,
			'Esa función no admite ese número. La raíz lo pide de 0 en adelante, y el logaritmo, mayor que 0.'
		],
		[/^(day|month|year|hour|minute|second)\b/, 'Esa fecha o esa hora no existen.'],
		[
			/broadcast|mismatch in its core|not aligned/,
			'Esos dos arrays no encajan. Mira cuántas filas y cuántas columnas tiene cada uno, con shape.'
		],
		[/inhomogeneous/, 'Las filas no tienen todas el mismo largo.'],
		[
			/for integer string conversion/,
			'Python no escribe números de más de 4300 cifras. La cuenta está hecha: lo que no se puede es enseñarla entera.'
		],
		[/empty/, 'Ahí no hay ningún dato.']
	],
	ImportError: [
		[
			/is required/,
			'A esa función le hace falta otra librería. Tráela antes, con import: su nombre está en el mensaje.'
		]
	],
	LinAlgError: [[/square/, 'Esa cuenta necesita una matriz cuadrada: tantas filas como columnas.']],
	InvalidOperation: [
		[/ConversionSyntax/, 'Ese texto no es un número. Los decimales van con punto.']
	],
	RuntimeError: [
		[
			/changed size|mutated/,
			'No se puede añadir ni quitar algo mientras se recorre. Recorre una copia, con list.'
		]
	],
	UnsupportedOperation: [
		[
			/not writable/,
			'Ese archivo está abierto para leer. Para escribir en él se abre con "a", que añade, o con "w", que empieza de cero.'
		],
		[
			/not readable/,
			'Ese archivo está abierto para escribir. Para leerlo se abre solo con su nombre.'
		]
	]
};

function ayuda(tipo: string, mensaje: string) {
	if (tipo === 'NameError' && mensaje.includes("'___'")) return 'Queda un hueco ___ por rellenar.';
	return SEGUN[tipo]?.find(([parte]) => parte.test(mensaje))?.[1] ?? AYUDAS[tipo] ?? '';
}

/** Cuenta en español por qué un cálculo no dio resultado. */
export function explicar(r: Resumen, funcion: string): string {
	if (r.detenido) {
		return `Se detuvo después de ${cifras(r.limite)} líneas ejecutadas. O el cálculo es enorme, o hay un bucle que nunca termina.`;
	}
	if (!r.error) return '';
	const { tipo, mensaje, linea } = r.error;
	if (mensaje.includes("'___'")) return `Línea ${linea}. ${ayuda(tipo, mensaje)}`;
	if (tipo === 'NameError' && linea === null) {
		return `No encuentro la función ${funcion}. Tiene que seguir llamándose así.`;
	}
	// Aquí no se cargan librerías: que una falte no quiere decir que esté mal escrita.
	const porque =
		tipo === 'ModuleNotFoundError'
			? 'Aquí solo está lo que trae Python. Las demás librerías, en el laboratorio.'
			: ayuda(tipo, mensaje);
	const partes = [linea ? `Línea ${linea}.` : '', porque];
	const original = [tipo, mensaje].filter(Boolean).join(': ');
	return [...partes, `Python dice: ${original}`].filter(Boolean).join(' ');
}

/** Lo mismo para el laboratorio, donde el fallo puede estar en otro bloque o en un archivo. */
export function explicarBloque(
	{ tipo, mensaje, linea, bloque, archivo, dentro, tapada, reservada }: ErrorBloque,
	numero: number | null,
	/** Fuera del cuaderno no hay otros bloques. */
	enCuaderno = true
) {
	const donde = [
		linea ? `Línea ${linea}` : '',
		archivo ? ` de ${archivo}` : bloque === numero ? '' : ` del bloque [${bloque}]`,
		dentro ? `, dentro de ${dentro}` : ''
	].join('');
	// En el cuaderno, un nombre también puede faltar porque su bloque está sin ejecutar.
	const porEjecutar =
		!enCuaderno || mensaje.includes("'___'")
			? ''
			: tipo === 'NameError' && !dentro && !archivo
				? 'O ejecuta antes el bloque que lo define.'
				: tipo === 'NameError' && archivo
					? 'Un archivo no ve lo que hay en el cuaderno: tiene que definirlo o importarlo.'
					: tipo === 'ModuleNotFoundError'
						? 'Si es un archivo tuyo, no está entre tus funciones.'
						: '';
	const suya = tapada
		? `${tapada} es ahora una variable tuya, y tapa la función de Python. Cámbiale el nombre y reinicia.`
		: reservada
			? `${reservada} es una palabra de Python, y no sirve como nombre.`
			: ayuda(tipo, mensaje);
	return {
		explicacion: [donde && `${donde}.`, suya, porEjecutar].filter(Boolean).join(' '),
		original: [tipo, mensaje].filter(Boolean).join(': '),
		/** La página de Consulta que lo explica. */
		tema: DE_ERRORES[tipo] ?? LEER_UN_ERROR,
		/** La librería que falta, si es eso. */
		falta: tipo === 'ModuleNotFoundError' ? (/named '(\w+)/.exec(mensaje)?.[1] ?? '') : ''
	};
}

/** Cuenta por qué no se pudo traer una librería de PyPI. */
export function explicarLibreria(nombre: string, fallo: string) {
	const culpable = /pure Python 3 wheel for '([\w.-]+)/.exec(fallo)?.[1];
	if (culpable)
		return culpable.toLowerCase() === nombre.toLowerCase()
			? `${nombre} no se puede usar aquí: tiene partes que no están escritas en Python.`
			: `${nombre} no se puede usar aquí: necesita ${culpable}, que tiene partes que no están escritas en Python.`;
	if (fallo.includes("Can't fetch metadata"))
		return `No encuentro ${nombre} en PyPI. Mira si está bien escrito y si hay conexión.`;
	return `No se pudo traer ${nombre}. Prueba otra vez y, si sigue igual, es que no funciona en el navegador.`;
}

const FORMAS: Record<Forma, string> = {
	numero: 'no es un número. Escribe algo como 48 o 0.5, con punto.',
	complejo: 'no es un número. Escribe algo como -1 o 0.3+0.5j, con la jota pegada.',
	lista: 'no es una lista de números. Escribe algo como [3, 1, 2], con corchetes y comas.',
	matriz: 'no es una matriz. Escribe una lista de filas, como [[1, 2], [3, 4]].',
	funcion: 'no es una función de un dato. Escribe algo como lambda x: x**2 - 2.',
	relacion: 'no es una función de dos datos. Escribe algo como lambda x, y: x < y.',
	texto: 'no es un texto. Escríbelo entre comillas, como "A".',
	textos: 'no es una lista de textos. Escribe algo como ["Ana", "Leo"], cada uno entre comillas.',
	parejas: 'no es una lista de parejas. Escribe algo como [["Ana", "Leo"], ["Leo", "Eva"]].',
	tramos:
		'no es una lista de tramos. Escribe algo como [["A", "B", 5], ["B", "C", 3]], con un número al final de cada uno.',
	diccionario: 'no es un diccionario. Para empezar con uno vacío, escribe {}.'
};

/** Cuenta por qué no se pudo leer lo que se escribió como entrada. */
export const explicarEntrada = (escrita: string, forma: Forma) => `«${escrita}» ${FORMAS[forma]}`;

/** «1.500» es mil quinientos en un texto, y uno y medio en Python. Se calcula igual, pero se avisa. */
export function avisarDeMiles(escritas: string[]) {
	const dudosa = escritas.find((escrita) => /^\s*-?[1-9]\d{0,2}(\.\d{3})+\s*$/.test(escrita));
	if (!dudosa) return '';
	const [numero, entero] = [dudosa.trim(), dudosa.trim().replaceAll('.', '')];
	return `En Python el punto separa los decimales. Si con ${numero} querías decir ${cifras(Number(entero))}, escribe ${entero}.`;
}

export const mensajeDe = (error: unknown) =>
	error instanceof Error ? error.message : String(error);
