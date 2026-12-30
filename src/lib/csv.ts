/** Lee un `.csv`. Las casillas son las mismas que da el módulo `csv` de Python. */

const SEPARADORES = ['\t', ';', ','];

/** El primero que aparezca en la primera línea. Con `;`, las comas suelen ser decimales. */
const separadorDe = (texto: string) => {
	const primera = /^.*$/m.exec(texto.trimStart())?.[0].replace(/"[^"]*"/g, '') ?? '';
	return SEPARADORES.find((separador) => primera.includes(separador)) ?? ',';
};

const esNumero = (casilla: string) =>
	/^\s*[-+]?[\d.,]*\d[\d.,]*(e[-+]?\d+)?\s*%?\s*$/i.test(casilla);

export function leerCsv(texto: string) {
	const separador = separadorDe(texto);
	// Una casilla y lo que la termina. Entre comillas puede llevar separadores y saltos de línea.
	const casilla = new RegExp(
		`(?:"((?:[^"]|"")*)"?([^${separador}\\r\\n]*)|([^${separador}\\r\\n]*))(${separador}|\\r?\\n|\\r|$)`,
		'y'
	);
	const filas: string[][] = [];
	let fila: string[] = [];
	while (casilla.lastIndex < texto.length) {
		const [, entre, detras = '', suelta = '', fin] = casilla.exec(texto)!;
		fila.push(entre === undefined ? suelta : entre.replaceAll('""', '"') + detras);
		if (fin === separador) continue;
		filas.push(fila);
		fila = [];
	}
	if (fila.length) filas.push([...fila, '']); // acababa en un separador
	const llenas = filas.filter((fila) => fila.length > 1 || fila[0]);

	// Los nombres de las columnas, si la primera fila los tiene. Pandas deja uno vacío.
	const [primera = []] = llenas;
	const conNombres = llenas.length > 1 && !primera.some(esNumero) && primera.some((n) => n.trim());
	const datos = conNombres ? llenas.slice(1) : llenas;
	const ancho = Math.max(0, ...llenas.slice(0, 1000).map((fila) => fila.length));
	const columnas = Array.from({ length: ancho }, (_, j) => {
		const suyas = datos.map((fila) => fila[j] ?? '').filter((casilla) => casilla.trim());
		return {
			nombre: conNombres ? (primera[j] ?? '') : String(j),
			numero: suyas.length > 0 && suyas.every(esNumero)
		};
	});
	return { separador, conNombres, columnas, filas: datos };
}
