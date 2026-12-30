/**
 * Ejecuta todos los ejemplos de Consulta con el Python de la web, y comprueba que dan lo que dicen.
 * Con --escribir pone en cada uno lo que da, y guarda sus gráficas en static/graficas, con los
 * colores del tema claro y con los del oscuro.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { loadPyodide } from 'pyodide';

const escribir = process.argv.includes('--escribir');
const elegidos = process.argv.slice(2).filter((dato) => !dato.startsWith('--'));
const RUTAS = [
	...['temas', 'librerias'].flatMap((carpeta) =>
		readdirSync(`ayuda/${carpeta}`).map((archivo) => `ayuda/${carpeta}/${archivo}`)
	),
	'ayuda/algoritmos.md'
].filter((ruta) => !elegidos.length || elegidos.some((parte) => ruta.includes(parte)));

/** Los que cada vez dan otra cosa: solo se mira que no fallen. */
const CAMBIAN = ['Comparar dos métodos cuando los datos crecen'];

process.on('uncaughtException', (error) => {
	console.log(String(error.message ?? error).slice(-2000));
	process.exit(1);
});

const python = await loadPyodide();
python.FS.mkdir('algoritmos');
for (const archivo of readdirSync('algoritmos').filter((nombre) => nombre.endsWith('.py')))
	python.FS.writeFile(`algoritmos/${archivo}`, readFileSync(`algoritmos/${archivo}`, 'utf8'));
for (const modulo of [
	'carpeta',
	'colores',
	'pasar',
	'motor',
	'pasos',
	'vistas',
	'_dibujar',
	'cuaderno'
])
	python.FS.writeFile(`${modulo}.py`, readFileSync(`src/lib/python/${modulo}.py`, 'utf8'));
const { atender } = python.pyimport('cuaderno');

let ejecutados = 0;
let ejemplos = 0;
const fallos = [];

async function ejecutar(codigo, archivos, oscuro = false) {
	await python.loadPackagesFromImports(codigo, { messageCallback: () => {} });
	return JSON.parse(atender('ejecutar', JSON.stringify([codigo, ++ejecutados, archivos, oscuro])));
}

const enOscuro = (nombre) => nombre.replace('.png', '-oscuro.png');
const guardar = (nombre, imagen) =>
	writeFileSync(`static/graficas/${nombre}`, Buffer.from(imagen, 'base64'));

/** Un bloque de código, lo que da y sus gráficas. */
const EJEMPLO =
	/^```python\n([\s\S]*?)^```\n(?:\n```salida\n([\s\S]*?)^```\n)?((?:\n!\[.+\]\(.+\)\n)*)/gm;

for (const ruta of RUTAS) {
	const texto = readFileSync(ruta, 'utf8');
	let nuevo = '';
	let hasta = 0;
	for (const hallado of texto.matchAll(EJEMPLO)) {
		const [entero, codigo, salida, imagenes = ''] = hallado;
		const antes = texto.slice(0, hallado.index);
		const titulo = antes.slice(antes.lastIndexOf('\n#') + 1).split('\n')[0];
		const archivos = Object.fromEntries(
			[
				...antes.slice(antes.lastIndexOf('\n#')).matchAll(/^```archivo (.+)\n([\s\S]*?)^```$/gm)
			].map(([, nombre, contenido]) => [nombre, contenido])
		);
		const fallar = (que) => fallos.push(`${ruta}, «${titulo}»: ${que}`);

		ejemplos++;
		const r = await ejecutar(codigo, archivos);
		if (r.error) fallar(`${r.error.tipo}: ${r.error.mensaje}`);
		const da = [r.salida, r.valor && `${r.valor}\n`].filter(Boolean).join('');
		const cambia = CAMBIAN.some((nombre) => titulo.endsWith(nombre));
		if (!escribir && !cambia && da !== (salida ?? ''))
			fallar(`da\n${da}y pone\n${salida ?? 'nada\n'}`);

		const nombres = [...imagenes.matchAll(/\((.+)\)/g)].map(([, nombre]) => nombre);
		if (nombres.length !== r.graficas.length)
			fallar(`dibuja ${r.graficas.length} gráficas y enseña ${nombres.length}`);
		else if (!escribir) {
			for (const nombre of nombres.flatMap((nombre) => [nombre, enOscuro(nombre)]))
				if (!existsSync(`static/graficas/${nombre}`)) fallar(`falta la imagen ${nombre}`);
		} else if (nombres.length) {
			mkdirSync('static/graficas', { recursive: true });
			const oscuras = await ejecutar(codigo, archivos, true);
			nombres.forEach((nombre, i) => {
				guardar(nombre, r.graficas[i].png);
				guardar(enOscuro(nombre), oscuras.graficas[i].png);
			});
		}

		const bloque = da && !cambia ? `\n\`\`\`salida\n${da}\`\`\`\n` : '';
		nuevo +=
			texto.slice(hasta, hallado.index) + `\`\`\`python\n${codigo}\`\`\`\n${bloque}${imagenes}`;
		hasta = hallado.index + entero.length;
	}
	if (escribir) writeFileSync(ruta, nuevo + texto.slice(hasta));
}

console.log(fallos.join('\n\n'));
console.log(`${ejemplos} ejemplos, ${fallos.length} con fallos`);
process.exit(fallos.length ? 1 : 0);
