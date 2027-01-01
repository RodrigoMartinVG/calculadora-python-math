/**
 * Resuelve todos los retos y problemas con el Python de la web, que es más lento que el del
 * ordenador y redondea distinto. Cada solución tiene que pasar sus casos antes de que la web la pare.
 */
import { globSync, readFileSync } from 'node:fs';
import process from 'node:process';
import { python } from './encender.mjs';

/** La web detiene lo que pasa de diez segundos, y un teléfono tarda más que esto. */
const SEGUNDOS = 5;
const elegidos = process.argv.slice(2);
const rutas = globSync('fichas/etapa-*/*.md')
	.sort()
	.filter((ruta) => !elegidos.length || elegidos.some((parte) => ruta.includes(parte)));
const { atender } = python.pyimport('motor');

const fallos = [];
const tiempos = [];
for (const ruta of rutas) {
	// Cada trozo empieza en los casos y llega hasta el problema siguiente.
	for (const trozo of readFileSync(ruta, 'utf8')
		.split(/^(?=```(?:problema|cambiar)\n)/m)
		.slice(1)) {
		const casos = /^casos: (.*)$/m.exec(trozo)?.[1];
		const solucion = /^```(?:resuelto|solucion)\n([\s\S]*?)\n```$/m.exec(trozo)?.[1];
		if (!casos || !solucion) {
			fallos.push(`${ruta}: un problema sin casos o sin solución`);
			continue;
		}
		const antes = performance.now();
		const probados = JSON.parse(atender('casos', JSON.stringify([solucion, casos])));
		const tarda = (performance.now() - antes) / 1000;
		const cual = `${ruta}, ${probados[0].expresion}`;
		tiempos.push({ cual, tarda });
		if (tarda > SEGUNDOS) fallos.push(`${cual}: tarda ${tarda.toFixed(1)} s`);
		const mal = probados.find(({ bien }) => !bien);
		if (mal)
			fallos.push(
				`${ruta}, ${mal.expresion}: da ${mal.error?.mensaje ?? mal.resultado}, y no ${mal.esperado}`
			);
	}
}

for (const { cual, tarda } of tiempos.sort((a, b) => b.tarda - a.tarda).slice(0, 3))
	console.log(`  ${tarda.toFixed(1)} s: ${cual}`);
if (!tiempos.length) fallos.push('no hay ningún problema que resolver');
console.log(fallos.join('\n'));
console.log(`${tiempos.length} problemas, ${fallos.length} con fallos`);
process.exit(fallos.length ? 1 : 0);
