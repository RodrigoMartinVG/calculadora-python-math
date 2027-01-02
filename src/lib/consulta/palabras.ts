/** Cómo se parecen las palabras: su raíz, las que no cuentan y las que dicen lo mismo. */
import { plano } from '#lib/texto.ts';

/** Lo que se escribe al preguntar y no dice qué se busca. */
const RELLENO = new Set(
	`a al algo alguna alguno cada como con cual cuando de del desde donde e el ella en entre es esta este
	esto hacer hace hago hay la las le lo los mas me mi mis mucho muy no o para pero poder por puedo que
	quiero se ser si sin sobre son su sus tener tengo todo todos u un una unas uno unos usar y ya
	calcular calculo encontrar hallar obtener sacar saber vengo ver`.split(/\s+/)
);

// De la más larga a la más corta. Las largas dejan al menos cuatro letras, y las cortas, tres:
// «solución» no se queda en «sol», como «solo».
const FINALES = `amientos imientos amiento imiento aciones iciones uciones idades acion icion ucion
	iendo adores adoras idad ador ando adas ados idas idos ales ada ado ida ido al ar er ir a e o`.split(
	/\s+/
);

/** Las que no van de lo que parece por su raíz: la complejidad no es de los números complejos. */
const SIN_RAIZ = new Set(['complejidad']);

/** Lo que comparten «derivar», «derivada» y «derivadas». */
export function raiz(palabra: string) {
	let suya = palabra;
	if (/\d/.test(suya) || SIN_RAIZ.has(suya)) return suya;
	if (/.{3}ces$/.test(suya)) suya = `${suya.slice(0, -3)}z`;
	else if (/.{2}[^aeiou]es$/.test(suya)) suya = suya.slice(0, -2);
	else if (/.{2}[aeiou]s$/.test(suya)) suya = suya.slice(0, -1);
	const final = FINALES.find(
		(uno) => suya.endsWith(uno) && suya.length - uno.length >= (uno.length > 2 ? 4 : 3)
	);
	return final ? suya.slice(0, -final.length) : suya;
}

/** Las palabras de un texto, sin tildes. `np.linalg.eig` son tres. */
export const trocear = (texto: string) => plano(texto).match(/[\p{L}\d]+/gu) ?? [];

/** Las que dicen qué se busca. Si todas son de relleno, todas. */
export function importantes(texto: string) {
	const todas = trocear(texto);
	const utiles = todas.filter((palabra) => !RELLENO.has(palabra));
	return utiles.length ? utiles : todas;
}

/** Cada línea, palabras con las que se pide lo mismo. */
const IGUALES = `
	invertir inversa inverso vuelta reves
	raiz cero solucion
	resolver solucion despejar
	camino ruta
	media promedio mean average
	mediana median
	moda mode
	desviacion varianza variar stdev
	ordenar orden clasificar sort
	borrar quitar eliminar
	añadir agregar append
	maximo mayor grande max
	minimo menor pequeño min
	regresion ajustar recta
	integral area primitiva
	derivada pendiente derivative
	grafica dibujar plot curva representar
	trasponer traspuesta transpuesta
	red grafo
	punto nodo vertice
	tipo type
	limite limit
	archivo fichero
	csv excel hoja
	azar aleatorio random
	dado azar
	probabilidad probable
	texto cadena string
	letra caracter
	lista arreglo array vector
	diccionario dict dictionary
	conjunto set
	clase objeto class
	bucle repetir for while loop
	condicion if decidir
	error fallo excepcion
	potencia elevar exponente
	logaritmo log
	seno sin
	coseno cos
	tangente tan
	division dividir cociente
	resto modulo
	producto multiplicar
	suma sumar total
	binario base binary
	buscar search
	cifrar secreto clave
	complejo imaginario
	simplificar reducir
	factorizar factor descomponer
	medir medida tiempo tardar
	crear creado nuevo
	redondear decimal
	combinacion combinar
	permutacion orden
	autovalor eigenvalor eigenvalue propio eig
	autovector eigenvector
	recursion recursivo recursividad
	complejidad crecer crecen
	histograma histogram hist
	percentil cuartil percentile quantile
	juntar unir pegar concatenar join
	convertir pasar cambiar
	porcentaje porciento percent
	instalar install pip traer paquete
	input pedir preguntar
	sangria indentacion
	primo prime
	matriz matrix
	funcion function def
	ecuacion equation
	variable nombre
`
	.trim()
	.split('\n')
	.map((linea) =>
		linea
			.trim()
			.split(' ')
			.map((palabra) => raiz(plano(palabra)))
	);

/** Las raíces que dicen lo mismo que una, sin contarla. */
export const parecidas = (suya: string) =>
	new Set(
		IGUALES.filter((grupo) => grupo.includes(suya))
			.flat()
			.filter((otra) => otra !== suya)
	);

/** Si dos palabras se llevan como mucho una letra: una de más, una de menos, otra o dos cambiadas. */
export function casi(una: string, otra: string) {
	if (Math.abs(una.length - otra.length) > 1) return false;
	let i = 0;
	while (i < una.length && una[i] === otra[i]) i++;
	const [a, b] = [una.slice(i), otra.slice(i)];
	return (
		a.slice(1) === b.slice(1) ||
		a.slice(1) === b ||
		a === b.slice(1) ||
		(a[0] === b[1] && a[1] === b[0] && a.slice(2) === b.slice(2))
	);
}
