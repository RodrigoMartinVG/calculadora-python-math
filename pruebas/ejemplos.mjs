/**
 * Ejecuta todos los ejemplos de Consulta y de «En la práctica» con el Python de la web, y comprueba
 * que dan lo que dicen. En las fichas comprueba también cuánto se gana y qué pasa con cada límite.
 * Con --escribir pone en cada uno lo que da, y guarda sus gráficas en static/graficas, con los
 * colores del tema claro y con los del oscuro.
 */
import { existsSync, globSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import process from 'node:process';
import { loadPyodide } from 'pyodide';

const escribir = process.argv.includes('--escribir');
const elegidos = process.argv.slice(2).filter((dato) => !dato.startsWith('--'));
const RUTAS = [
	...['temas', 'librerias'].flatMap((carpeta) =>
		readdirSync(`ayuda/${carpeta}`).map((archivo) => `ayuda/${carpeta}/${archivo}`)
	),
	'ayuda/algoritmos.md',
	...globSync('fichas/etapa-*/[0-9]*.md').sort()
].filter((ruta) => !elegidos.length || elegidos.some((parte) => ruta.includes(parte)));

/** Los que cada vez dan otra cosa: solo se mira que no fallen. */
const CAMBIAN = [
	'Comparar dos métodos cuando los datos crecen',
	'Una costumbre: medir antes de cambiar nada',
	'Una costumbre: mirar en qué se va el tiempo'
];

process.on('uncaughtException', (error) => {
	console.log(String(error.message ?? error).slice(-2000));
	process.exit(1);
});

const python = await loadPyodide();
python.FS.mkdir('algoritmos');
for (const archivo of readdirSync('algoritmos').filter((nombre) => nombre.endsWith('.py')))
	python.FS.writeFile(`algoritmos/${archivo}`, readFileSync(`algoritmos/${archivo}`, 'utf8'));
for (const archivo of readdirSync('src/lib/python').filter((nombre) => nombre.endsWith('.py')))
	python.FS.writeFile(archivo, readFileSync(`src/lib/python/${archivo}`, 'utf8'));
const { atender } = python.pyimport('cuaderno');

/** Cada página de la web tiene su propio Python: lo que define una no lo ve la siguiente. */
const deCero = () =>
	python.runPython(`import cuaderno
cuaderno.ambiente.clear()
cuaderno.ambiente["__name__"] = "__main__"
exec(cuaderno.INICIO, cuaderno.ambiente)`);

let ejecutados = 0;
let ejemplos = 0;
const fallos = [];

const descargar = (codigo) => python.loadPackagesFromImports(codigo, { messageCallback: () => {} });
const pedir = (orden, ...datos) => JSON.parse(atender(orden, JSON.stringify(datos)));

async function ejecutar(codigo, archivos, oscuro = false) {
	await descargar(codigo);
	return pedir('ejecutar', codigo, ++ejecutados, archivos, oscuro);
}

/** Los bloques de una clase que hay en un texto. */
const bloques = (texto, clase) =>
	[...texto.matchAll(new RegExp(`^\`\`\`${clase}\\n([\\s\\S]*?)\\n\`\`\`$`, 'gm'))].map(
		([, contenido]) => contenido
	);

/** «En la práctica»: cuánto se gana, qué pasa con cada límite y qué ocurre al cambiar un ejemplo. */
async function comprobarPractica(texto, fallar) {
	const codigos = bloques(texto, 'python');
	const importa = codigos
		.flatMap((codigo) => codigo.match(/^(?:import|from) .+$/gm) ?? [])
		.join('\n');
	await descargar(importa);
	const traen = [importa, 'from algoritmos.variantes import *'];

	for (const ventaja of bloques(texto, 'ventaja')) {
		const todas = (clave) =>
			ventaja
				.split('\n')
				.filter((linea) => linea.startsWith(`${clave}: `))
				.map((linea) => linea.slice(clave.length + 2));
		const llamadas = [...todas('una'), ...todas('otra')];
		const [trae, prepara] = [todas('importa').join('\n'), todas('prepara').join('\n')];
		const [compara] = todas('compara');
		traen.push(trae);
		const [desde, hasta] = todas('da')[0].split(' a ').map(Number);
		const [crece] = todas('al crecer');
		await descargar(trae);

		/** Cuántas veces gana la segunda con cada tamaño, o qué falla. */
		const medir = () => {
			const veces = [];
			for (const n of todas('con')[0].split(', ').map(Number)) {
				const r = pedir('cronometrar', trae, prepara, llamadas, n);
				if (r.error) return { falla: `con ${n}, ${r.error.tipo}: ${r.error.mensaje}` };
				const dan = `${trae}\nn = ${n}\n${prepara}\nuna, otra = ${llamadas.join(', ')}`;
				const iguales = compara ? pedir('mirar', dan, compara).valor === 'True' : r.iguales;
				if (!iguales) return { falla: `con ${n} no dan lo mismo` };
				veces.push(r.tiempos[0] / r.tiempos[1]);
			}
			const [antes, final] = veces.slice(-2);
			const cumple = {
				undefined: true,
				'se detiene': final < antes * 2,
				'se dispara': final > veces[0] * 5,
				'pierde siempre': veces.every((una) => una < 1)
			}[crece];
			const dice = veces.map((una) => una.toFixed(2)).join(', ');
			if (!cumple) return { falla: `no «${crece}»: ${dice}` };
			if (!(final >= desde && final <= hasta))
				return { falla: `no da ${desde} a ${hasta}: ${dice}` };
			return { dice };
		};
		// Si el ordenador está ocupado, una medida sale mal. Solo falla si sale mal tres veces.
		let medida = medir();
		for (let vez = 1; medida.falla && vez < 3; vez++) medida = medir();
		const cuales = llamadas.join('  |  ');
		if (medida.falla) fallar(`${cuales}: ${medida.falla}`);
		else console.log(`  ${cuales}, veces: ${medida.dice}`);
		ejemplos++;
	}

	for (const linea of bloques(texto, 'destinos').flatMap((bloque) => bloque.split('\n'))) {
		const ahora = linea.split(' | ')[0].split(' → ').at(-1);
		const corte = ahora.lastIndexOf(' = ');
		const [expresion, espera] = [ahora.slice(0, corte), ahora.slice(corte + 3)];
		const { valor, error } = pedir('mirar', traen.join('\n'), expresion);
		if ((error?.tipo ?? valor) !== espera)
			fallar(`${expresion} da ${error?.tipo ?? valor}, y no ${espera}`);
		ejemplos++;
	}

	// «Cambia `x = 1` por `x = 2`»: se cambia en el último ejemplo de antes. Si nombra un error, falla.
	for (const parrafo of texto.matchAll(/^.*Cambia `(.+?)` por `(.+?)`.*$/gim)) {
		const [entero, viejo, nuevo] = parrafo;
		const codigo = bloques(texto.slice(0, parrafo.index), 'python').at(-1);
		if (!codigo?.includes(viejo)) fallar(`no está «${viejo}» para cambiarlo`);
		const r = await ejecutar(codigo.replace(viejo, nuevo), {});
		const espera = /`(\w+Error)`/.exec(entero)?.[1];
		if (r.error?.tipo !== espera) fallar(`al poner «${nuevo}» da ${r.error?.tipo ?? 'un valor'}`);
		ejemplos++;
	}
}

const enOscuro = (nombre) => nombre.replace('.png', '-oscuro.png');
const guardar = (nombre, imagen) =>
	writeFileSync(`static/graficas/${nombre}`, Buffer.from(imagen, 'base64'));

/** Un bloque de código, lo que da y sus gráficas. */
const EJEMPLO =
	/^```python\n([\s\S]*?)^```\n(?:\n```salida\n([\s\S]*?)^```\n)?((?:\n!\[.+\]\(.+\)\n)*)/gm;

for (const ruta of RUTAS) {
	const texto = readFileSync(ruta, 'utf8');
	deCero();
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
		const error = r.error && `${r.error.tipo}: ${r.error.mensaje}\n`;
		// Si un ejemplo falla a propósito, su salida acaba con el error.
		if (error && !/^\w+Error: .+\n$/m.test(salida ?? '')) fallar(error);
		const da = [r.salida, r.valor && `${r.valor}\n`, error].filter(Boolean).join('');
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
	const practica =
		ruta.startsWith('fichas') && texto.split(/^## /m).find((p) => /^En la p/.test(p));
	if (practica) await comprobarPractica(practica, (que) => fallos.push(`${ruta}: ${que}`));
}

console.log(fallos.join('\n\n'));
console.log(`${ejemplos} ejemplos, ${fallos.length} con fallos`);
process.exit(fallos.length ? 1 : 0);
