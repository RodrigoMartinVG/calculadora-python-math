/** El Python de la web, encendido en la terminal, con la librería y el motor. */
import { readdirSync, readFileSync } from 'node:fs';
import { loadPyodide } from 'pyodide';

export const python = await loadPyodide();

const llevar = (carpeta, destino) => {
	for (const archivo of readdirSync(carpeta).filter((nombre) => nombre.endsWith('.py')))
		python.FS.writeFile(destino + archivo, readFileSync(`${carpeta}/${archivo}`, 'utf8'));
};
python.FS.mkdir('algoritmos');
llevar('algoritmos', 'algoritmos/');
llevar('src/lib/python', '');
