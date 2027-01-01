/**
 * Lo que trae cada librería, mirado en el Python de la web: sus nombres, lo que piden y qué dan. Con
 * `--escribir` lo guarda para el autocompletar. Sin él, dice si lo guardado ya no es verdad.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { python } from './encender.mjs';

const DONDE = 'src/lib/completar/nombres.json';

await python.loadPackage(['numpy', 'sympy', 'scipy', 'pandas', 'matplotlib', 'networkx', 'gmpy2'], {
	messageCallback: () => {}
});

/** Los de cada apartado de `ayuda/nombres.md`, con lo que dice de cada uno. */
const explicado = {};
let apartado = '';
for (const linea of readFileSync('ayuda/nombres.md', 'utf8').split('\n')) {
	if (linea.startsWith('## ')) explicado[(apartado = linea.slice(3))] = {};
	const [, nombre, texto] = /^- ([\w]+): (.+)$/.exec(linea) ?? [];
	if (nombre) explicado[apartado][nombre] = texto;
}

let salida;
try {
	salida = python.runPython(readFileSync('pruebas/nombres.py', 'utf8'), {
		globals: python.toPy({ explicado: JSON.stringify(explicado) })
	});
} catch (fallo) {
	console.error(fallo.message.trim().split('\n').at(-1));
	process.exit(1);
}
const { modulos, clases } = JSON.parse(salida);
const filas = (grupo) =>
	Object.entries(grupo)
		.map(([nombre, suyos]) => `\t\t${JSON.stringify(nombre)}: ${JSON.stringify(suyos)}`)
		.join(',\n');
// Una línea por librería: si cambia una, se ve cuál.
const escrito = `{\n\t"modulos": {\n${filas(modulos)}\n\t},\n\t"clases": {\n${filas(clases)}\n\t}\n}\n`;
const cuantos = [modulos, clases].map((g) =>
	Object.values(g).reduce((suma, suyos) => suma + Object.keys(suyos).length, 0)
);

if (process.argv.includes('--escribir')) writeFileSync(DONDE, escrito);
else if (readFileSync(DONDE, 'utf8') !== escrito) {
	const guardado = JSON.parse(readFileSync(DONDE, 'utf8'));
	const distintos = Object.entries({ modulos, clases }).flatMap(([grupo, todos]) =>
		Object.entries(todos).flatMap(([quien, suyos]) => {
			const antes = guardado[grupo][quien] ?? {};
			return Object.keys({ ...antes, ...suyos })
				.filter((nombre) => JSON.stringify(antes[nombre]) !== JSON.stringify(suyos[nombre]))
				.map((nombre) => `${quien}.${nombre}`);
		})
	);
	console.error(`${DONDE} no está al día: npm run nombres -- --escribir`);
	console.error(distintos.slice(0, 20).join('\n') || 'Solo cambia el orden.');
	process.exit(1);
}
console.log(`${cuantos[0]} nombres de librerías y ${cuantos[1]} de lo que dan.`);
process.exit(0);
