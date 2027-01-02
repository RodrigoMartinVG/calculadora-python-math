/**
 * Hace cuentas con la Calculadora, con el Python de la web: de cada operación, un caso corriente,
 * uno sin solución, uno con decimales y uno grande. Lo que da cada una está calculado a mano.
 */
import process from 'node:process';
import {
	AREAS,
	calcular,
	deArea,
	leerCampos,
	leerDatos,
	letraPara
} from '../src/lib/calculadora/calcular.ts';
import { porQueNo } from '../src/lib/calculadora/operacion.ts';
import { codigoDePrueba, leerPrueba, pruebaDe } from '../src/lib/calculadora/comprobar.ts';
import { cuentaLibre } from '../src/lib/calculadora/matrices.ts';
import { entender } from '../src/lib/calculadora/linea.ts';
import { leer, leerRelaciones } from '../src/lib/calculadora/papel.ts';
import { python } from './encender.mjs';
import { Escritor } from '../src/lib/calculadora/escribir.ts';
import { comoDato } from '../src/lib/calculadora/usar.ts';
import { CASOS, LINEAS, PAPEL, RELACIONES } from './calculadora.casos.mjs';

let fallos = 0;

const enUna = (escrito) => new Escritor().formula(leer(escrito));
const enVarias = (escrito) =>
	leerRelaciones(escrito)
		.map((una) => new Escritor().relacion(una))
		.join(' | ');
/** Lo que entiende la línea para todo: a qué área va cada cosa que puede ser, y qué hace Intro. */
const enLinea = (escrito) => {
	const { ideas, duda } = entender(escrito);
	for (const { area, ofrece, campos = {} } of ideas)
		for (const id of [...ofrece, ...Object.keys(campos)])
			if (id !== 'libre' && !deArea(area).some((una) => una.id === id))
				throw new Error(`no existe ${area}.${id}`);
	const todas = ideas.map(({ area, escrito, libre, ofrece, pedida, campos, buscar }) => {
		const leidos = leerDatos(area, escrito, '');
		const sePuede = (id) =>
			!porQueNo(
				deArea(area).find((una) => una.id === id),
				leidos
			);
		const primera = pedida ?? (libre === undefined ? ofrece.find(sePuede) : 'libre');
		const datos = Object.values(escrito).map((d) =>
			typeof d === 'string' ? d : d.map((fila) => fila.join(' ')).join('; ')
		);
		const dichos = Object.values(campos ?? {}).flatMap((suyos) => Object.values(suyos));
		return [`${area}.${primera}(${libre ?? datos.join(' | ')})`, ...dichos, buscar]
			.filter(Boolean)
			.join(' ');
	});
	return (duda ? '¿? ' : '') + todas.join(' o ');
};
const ESCRITAS = [
	...Object.entries(PAPEL).map((una) => [...una, enUna]),
	...Object.entries(RELACIONES).map((una) => [...una, enVarias]),
	...Object.entries(LINEAS).map((una) => [...una, enLinea])
];
for (const [escrito, esperado, escribir] of ESCRITAS) {
	let suyo;
	try {
		suyo = escribir(escrito);
	} catch (error) {
		suyo = `✗ ${error.message}`;
	}
	const bien = esperado.startsWith('✗')
		? suyo.startsWith('✗') && suyo.includes(esperado.slice(2))
		: suyo === esperado;
	if (bien) continue;
	fallos++;
	console.log(`✗ «${escrito}»\n    espera: ${esperado}\n    da:     ${suyo}`);
}
console.log(`${ESCRITAS.length} formas de escribir`);

const soloEste = process.argv[2];
await python.loadPackage(['sympy', 'numpy', 'matplotlib', 'networkx'], {
	messageCallback: () => {}
});
python.runPython(
	'import json, sys\nsys.path.insert(0, ".")\nimport cuaderno, sympy, numpy\ninicio = dict(cuaderno.ambiente)'
);
/** Cada bloque tiene que bastarse solo: nada de lo que definió el anterior. */
const vaciar = () =>
	python.runPython('cuaderno.ambiente.clear(); cuaderno.ambiente.update(inicio)');
const atender = python.globals.get('cuaderno').atender;
const pedir = (orden, ...argumentos) => JSON.parse(atender(orden, JSON.stringify(argumentos)));
let numero = 0;
let graficas = 0;
const deWeb = {
	mirar: async (antes, expresion) => pedir('mirar', antes, expresion).valor,
	async ejecutar(codigo) {
		const dado = pedir('ejecutar', codigo, ++numero, {}, false, true);
		graficas = dado.graficas.length;
		return dado;
	}
};

const enFilas = (texto) => texto.split(';').map((fila) => fila.trim().split(/\s+/));
const dicho = ({ frase, partes, lista, tabla, notas, filas = [] }) =>
	[
		frase,
		...partes.map((p) =>
			[
				p.nombre && `${p.nombre} ${p.signo ?? '='}`,
				p.texto ?? p.formula,
				p.decimal && `≈ ${p.decimal}`,
				p.largo && '(largo)'
			]
				.filter(Boolean)
				.join(' ')
		),
		lista?.join(' '),
		tabla && [tabla.cabeza, ...tabla.filas].map((fila) => fila.join(' ')).join(' / '),
		...filas.map(({ que, respuesta }) => `[${que}] ${dicho(respuesta)}`),
		// Con espacios corrientes: los que no se parten también lo son.
		...notas.map((nota) => nota.replaceAll('\u00a0', ' '))
	]
		.filter(Boolean)
		.join(' | ');

let hechos = 0;
let comprobadas = 0;
/** Cada operación tiene que tener sus casos. */
const probadas = new Set(CASOS.map(({ area, operacion }) => `${area}.${operacion}`));
for (const area of Object.keys(AREAS))
	for (const { id } of deArea(area))
		if (!probadas.has(`${area}.${id}`)) {
			fallos++;
			console.log(`✗ ${area}.${id} no tiene ningún caso`);
		}
for (const { area, operacion: id, datos, campos = {}, buscar, da, sin, en } of CASOS) {
	if (soloEste && soloEste !== id && soloEste !== area) continue;
	if (!da.length) throw new Error(`${id}: falta decir qué tiene que dar`);
	const { nombres } = AREAS[area];
	const nombre = `${id}(${[...datos, ...Object.values(campos)].join(' | ')})`;
	hechos++;
	graficas = 0;
	const empieza = performance.now();
	vaciar();
	try {
		const operacion =
			id === 'libre'
				? cuentaLibre(en, leer(en, { matrices: nombres }))
				: deArea(area).find((o) => o.id === id && o);
		const escrito = Object.fromEntries(
			datos.map((d, i) => [nombres[i], area === 'matrices' ? enFilas(d) : d])
		);
		const leidos = {
			...leerDatos(area, escrito, letraPara(area, escrito, buscar)),
			campos: leerCampos(operacion, {
				...Object.fromEntries((operacion.campos ?? []).map(({ id, de }) => [id, de])),
				...campos
			})
		};
		const no = porQueNo(operacion, leidos);
		const hecha = no ? null : await calcular(operacion, leidos, deWeb);
		// Lo que sale tiene que poder volver a entrar, salvo lo que no es una fórmula corriente.
		for (const parte of hecha?.respuesta.partes ?? []) {
			const especial = /CRootOf|ImageSet|Interval|Eq\(|erf|harmonic|LambertW/.test(
				parte.texto ?? ''
			);
			if (parte.texto && !especial && !comoDato(parte))
				throw new Error(`«${parte.texto}» no se puede usar como dato`);
			if (parte.como) leerDatos(parte.como, { [AREAS[parte.como].nombres[0]]: parte.texto }, '');
		}
		const segundos = (performance.now() - empieza) / 1000;
		// Cada resultado se comprueba por otro camino, si lo tiene: tiene que salir bien.
		const prueba =
			hecha &&
			!hecha.fallida &&
			!operacion.junta &&
			pruebaDe(area, id, { datos: leidos, respuesta: hecha.respuesta, lineas: hecha.cuenta });
		if (prueba) {
			const codigo = codigoDePrueba(hecha.codigo, prueba);
			const corte = codigo.lastIndexOf('\n');
			const { valor, error } = pedir('mirar', codigo.slice(0, corte), codigo.slice(corte + 1));
			const leida = leerPrueba(prueba, valor);
			comprobadas++;
			if (!leida.bien || process.env.VER === '3') {
				if (!leida.bien) fallos++;
				console.log(`${leida.bien ? '·' : '✗'} Comprobar ${nombre}: ${leida.texto}`);
				if (error) console.log(`    ${error.tipo}: ${error.mensaje}`);
				if (!leida.bien) console.log(codigo.replace(/^/gm, '      '));
			}
		}
		const suyo = no
			? `NO: ${no}`
			: [dicho(hecha.respuesta), graficas && `${graficas} gráfica`].filter(Boolean).join(' | ');
		const faltan = (Array.isArray(da) ? da : [da]).filter((trozo) => !suyo.includes(trozo));
		const sobran = ['Python no ha podido', sin ?? []]
			.flat()
			.filter((trozo) => suyo.includes(trozo));
		if (faltan.length || sobran.length || segundos > 5 || process.env.VER) {
			if (faltan.length || sobran.length || segundos > 5) fallos++;
			console.log(
				`${faltan.length || sobran.length ? '✗' : '·'} ${nombre}  ${segundos.toFixed(1)} s`
			);
			if (faltan.length) console.log(`    falta: ${faltan.join('  y  ')}`);
			if (sobran.length) console.log(`    sobra: ${sobran.join('  y  ')}`);
			console.log(`    da:    ${suyo}`);
			if (hecha && process.env.VER === '2') console.log(hecha.codigo.replace(/^/gm, '      '));
		}
	} catch (error) {
		fallos++;
		console.log(`✗ ${nombre}\n    ${String(error.message).trim().split('\n').at(-1)}`);
	}
}
console.log(`${hechos} cuentas, ${comprobadas} comprobadas por otro camino, ${fallos} con fallos`);
process.exit(fallos ? 1 : 0);
