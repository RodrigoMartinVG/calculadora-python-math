import type { Entrada } from '#lib/server/consulta.ts';
import { encaja, plano } from '#lib/texto.ts';

/** Lo que se busca, con lo que más se parece delante. */
export function buscarEn(indice: Entrada[], busca: string) {
	const buscado = plano(busca.trim());
	if (!buscado) return [];
	const lejos = ({ texto, nombres = [] }: Entrada) => {
		const suyo = plano(texto);
		if (suyo === buscado || nombres.some((nombre) => plano(nombre) === buscado)) return 0;
		if (suyo.startsWith(buscado)) return 1;
		return encaja(busca, texto) ? 2 : 3;
	};
	return indice
		.filter(({ texto, que, de, claves }) => encaja(busca, texto, que, de, claves))
		.map((entrada) => ({ entrada, lejos: lejos(entrada) }))
		.sort((a, b) => a.lejos - b.lejos)
		.map(({ entrada }) => entrada);
}

const escapar = (texto: string) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * La página de lo que hay debajo del cursor, si es un algoritmo o algo de una librería.
 * `codigo` es todo lo escrito: ahí se ve qué se importó y con qué nombre.
 */
export function paginaDe(indice: Entrada[], palabra: string, codigo: string) {
	if (!palabra) return '';
	const [cabeza = '', ...resto] = palabra.split('.');
	const librerias = indice.filter(({ que }) => que === 'Librería');
	const deLibreria = (nombre: string, funcion: string) =>
		indice.find(
			({ ruta, nombres }) => ruta.startsWith(`libreria/${nombre}#`) && nombres?.includes(funcion)
		)?.ruta ?? `libreria/${nombre}`;

	const importada = librerias.find(({ texto }) =>
		new RegExp(
			`^\\s*import .*\\b${texto}\\b` +
				(cabeza === texto ? '' : `[\\w.]*\\s+as\\s+${escapar(cabeza)}\\b`),
			'm'
		).test(codigo)
	);
	if (importada && cabeza) {
		const { texto, corto } = importada;
		return deLibreria(texto, [corto || texto, ...resto].join('.'));
	}
	const traida = librerias.find(({ texto }) =>
		new RegExp(
			`^\\s*from\\s+${texto}\\b[\\w.]*\\s+import\\b(?:[^(\\n]*|\\s*\\([^)]*)\\b${escapar(cabeza)}\\b`,
			'm'
		).test(codigo)
	);
	if (traida) return deLibreria(traida.texto, cabeza);
	if (librerias.some(({ texto }) => texto === palabra)) return `libreria/${palabra}`;
	return (
		indice.find(
			({ que, texto }) => (que === 'Algoritmo' || que === 'Variante') && texto === palabra
		)?.ruta ?? ''
	);
}
