/** Ecuaciones con derivadas: lo que se busca es una función. Las usa Ecuaciones, con sus botones. */
import { variable, type Escritor } from './escribir.ts';
import {
	frase,
	parte,
	textoDe,
	trozos,
	type Codigo,
	type Datos,
	type Lectura,
	type Parte,
	type Respuesta
} from './operacion.ts';
import { curvas } from './funcion.ts';
import { ladosDe, laFuncion, letras, todos } from './papel.ts';

const relaciones = (d: Datos) => d.ecuaciones.flatMap((una) => una.relaciones);
export const esDiferencial = (d: Datos) => !!laFuncion(relaciones(d));
const condiciones = (d: Datos) => relaciones(d).filter(({ condicion }) => condicion);
/** Cuántas veces se deriva, como mucho: son las condiciones que hacen falta para que quede una. */
const orden = (d: Datos) =>
	Math.max(
		...ladosDe(relaciones(d).filter(({ condicion }) => !condicion))
			.flatMap((lado) => [...todos(lado)])
			.map((nodo) => (nodo.que === 'derivada' ? nodo.veces : 0))
	);

/** La llamada que la resuelve, y antes de ella las condiciones, si las hay. */
function llamada(d: Datos, escritor: Escritor) {
	const { nombre } = d.ecuaciones[0]!;
	const y = variable(laFuncion(relaciones(d))!.nombre);
	const suyas = condiciones(d).map(
		({ a, b }) => `${escritor.escribir(a)}: ${escritor.escribir(b)}`
	);
	return {
		antes: suyas.length ? ['# De dónde sale.', `inicio = {${suyas.join(', ')}}`] : [],
		cuenta: `dsolve(${nombre}, ${y}${suyas.length ? ', ics=inicio' : ''})`
	};
}
export function resolverDiferencial(d: Datos, escritor: Escritor): Codigo {
	const { antes, cuenta } = llamada(d, escritor);
	return { de: ['dsolve'], lineas: [...antes, cuenta] };
}

/** `Eq(y(x), C1*exp(x))`: a la izquierda, su nombre, y a la derecha, lo que se puede usar. */
function despejada(lectura: Lectura): Parte {
	const suya = parte(lectura);
	const texto = /^Eq\(\w+\(\w+\), (.*)\)$/u.exec(suya.texto ?? '')?.[1];
	const corte = suya.formula.indexOf(' = ');
	// Sin despejar: la cumplen las funciones que hacen verdad esa igualdad.
	if (!texto || corte < 0) return { ...suya, nombre: '\\text{Cumple}', signo: ':' };
	return {
		nombre: suya.formula.slice(0, corte).replace(/[{}]/g, ''),
		formula: suya.formula.slice(corte + 3),
		texto
	};
}
/** Para que no se parta al final de un renglón. */
const junto = (texto: string) => texto.replaceAll(' ', '\u00a0');
export function leerDiferencial(lectura: Lectura, d: Datos): Respuesta {
	const { nombre: y } = laFuncion(relaciones(d))!;
	const partes = trozos(lectura).map(despejada);
	const constantes = [...new Set(textoDe(lectura).match(/\bC\d+\b/g) ?? [])].sort();
	const notas: string[] = [];
	if (partes.some(({ signo }) => signo)) notas.push('sympy no sabe despejarla.');
	if (constantes.length)
		notas.push(
			constantes.length > 1
				? `C₁ y C₂ pueden ser cualquier número. Para que quede una sola función, di de dónde sale: añade ${junto(`; ${y}(0) = 1; ${y}'(0) = 0`)}.`
				: `C₁ puede ser cualquier número. Para que quede una sola función, di de dónde sale: añade ${junto(`; ${y}(0) = 1`)}.`
		);
	if (/LambertW/.test(textoDe(lectura)))
		notas.push('W es la función de Lambert, la que deshace x eˣ: si w eʷ = x, entonces W(x) = w.');
	if (/\bI\b/.test(textoDe(lectura)))
		notas.push('Con i en el exponente son senos y cosenos: e^(ix) es cos x + i sin x.');
	return partes.length ? { partes, notas } : frase('No hay ninguna que cumpla esas condiciones.');
}
export const fallaDiferencial = () =>
	'sympy no sabe encontrar esa función. Con decimales se puede: la ficha de Runge-Kutta 4 lo hace.';

/** Lo que impide dibujarla. */
export function noSeDibuja(d: Datos) {
	const { nombre, respecto } = laFuncion(relaciones(d))!;
	const cuantas = orden(d);
	if (condiciones(d).length < cuantas)
		return `Para dibujarla hay que saber de dónde sale. Añade: ; ${nombre}(0) = 1${cuantas > 1 ? `; ${nombre}'(0) = 0` : ''}.`;
	const otras = letras(...ladosDe(relaciones(d))).filter(
		(letra) => letra !== nombre && letra !== respecto
	);
	return otras.length ? `Para dibujarla, ${otras.join(' y ')} tiene que ser un número.` : '';
}
export function dibujarDiferencial(d: Datos, escritor: Escritor): Codigo {
	const { nombre, respecto } = laFuncion(relaciones(d))!;
	const { antes, cuenta } = llamada(d, escritor);
	const [a, b] = [escritor.escribir(d.campos.a!), escritor.escribir(d.campos.b!)];
	const dibuja = curvas('funciones', variable(respecto), a, b, { conVentana: true });
	return {
		de: ['dsolve', ...dibuja.de!],
		trae: dibuja.trae!,
		lineas: [
			...antes,
			`solucion = ${cuenta}`,
			'# A veces hay más de una.',
			'todas = solucion if isinstance(solucion, list) else [solucion]',
			`funciones = [una.rhs for una in todas if una.lhs == ${variable(nombre)}]`,
			...dibuja.lineas
		]
	};
}
