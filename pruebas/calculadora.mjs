/**
 * Hace cuentas con la Calculadora, con el Python de la web: de cada operación, un caso corriente,
 * uno sin solución, uno con decimales y uno grande. Lo que da cada una está calculado a mano.
 */
import process from 'node:process';
import { calcular, deArea, leerCampos, leerMatriz } from '../src/lib/calculadora/calcular.ts';
import { cuentaLibre } from '../src/lib/calculadora/matrices.ts';
import { leer, letras } from '../src/lib/calculadora/papel.ts';
import { python } from './encender.mjs';
import { Escritor } from '../src/lib/calculadora/escribir.ts';
import { comoDato } from '../src/lib/calculadora/usar.ts';
import { CASOS, PAPEL } from './calculadora.casos.mjs';

let fallos = 0;

for (const [escrito, esperado] of Object.entries(PAPEL)) {
	let suyo;
	try {
		suyo = new Escritor().formula(leer(escrito));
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
console.log(`${Object.keys(PAPEL).length} formas de escribir`);

const soloEste = process.argv[2];
await python.loadPackage(['sympy', 'numpy', 'matplotlib'], { messageCallback: () => {} });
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
const dicho = ({ frase, partes, notas }) =>
	[
		frase,
		...partes.map((p) =>
			[
				p.nombre && `${p.nombre} =`,
				p.texto ?? p.formula,
				p.decimal && `≈ ${p.decimal}`,
				p.largo && '(largo)'
			]
				.filter(Boolean)
				.join(' ')
		),
		...notas
	]
		.filter(Boolean)
		.join(' | ');

let hechos = 0;
for (const { area, operacion: id, datos, campos = {}, da, sin, en } of CASOS) {
	if (soloEste && soloEste !== id && soloEste !== area) continue;
	if (!da.length) throw new Error(`${id}: falta decir qué tiene que dar`);
	const nombres = area === 'matrices' ? ['A', 'B'] : ['f', 'g'];
	const nombre = `${id}(${[...datos, ...Object.values(campos)].join(' | ')})`;
	hechos++;
	const empieza = performance.now();
	vaciar();
	try {
		const operacion =
			id === 'libre'
				? cuentaLibre(en, leer(en, { matrices: nombres }))
				: deArea(area).find((o) => o.id === id && o);
		const leidos = {
			matrices: area === 'matrices' ? datos.map((d, i) => leerMatriz(nombres[i], enFilas(d))) : [],
			formulas:
				area === 'formulas' ? datos.map((d, i) => ({ nombre: nombres[i], nodo: leer(d) })) : [],
			campos: leerCampos(operacion, {
				...Object.fromEntries((operacion.campos ?? []).map(({ id, de }) => [id, de])),
				...campos
			}),
			x: ''
		};
		const suyas = letras(...leidos.formulas.map(({ nodo }) => nodo));
		leidos.x = suyas.includes('x') ? 'x' : (suyas[0] ?? 'x');
		const no = operacion.no?.(leidos);
		const hecha = no ? null : await calcular(operacion, leidos, deWeb);
		// Lo que sale tiene que poder volver a entrar, salvo lo que no es una fórmula corriente.
		for (const parte of hecha?.respuesta.partes ?? []) {
			const especial = /CRootOf|ImageSet|Eq\(|erf|harmonic/.test(parte.texto ?? '');
			if (parte.texto && !especial && !comoDato(parte))
				throw new Error(`«${parte.texto}» no se puede usar como dato`);
		}
		const suyo = no ? `NO: ${no}` : dicho(hecha.respuesta) || `${graficas} gráfica`;
		const segundos = (performance.now() - empieza) / 1000;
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
console.log(`${hechos} cuentas, ${fallos} con fallos`);
process.exit(fallos ? 1 : 0);
