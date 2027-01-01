/** Lo que propone el editor del laboratorio, con lo que hay en el cuaderno y en los archivos. */
import type { CompletionSource } from '@codemirror/autocomplete';
import { almacen } from '#lib/almacen.svelte.ts';
import { tipoYMedida } from '#lib/figuras/numeros.ts';
import { enCurso } from '#lib/python/cuaderno.svelte.ts';
import donde from './nombres.json?url';
import { proponer } from './proponer.ts';
import type { Librerias } from './saber.ts';

let pedidas: Promise<Librerias> | undefined;
/** La lista de nombres se descarga aparte, para que el editor no la espere. */
const librerias = () =>
	(pedidas ??= fetch(donde)
		.then((respuesta): Promise<Librerias> => respuesta.json())
		.catch(() => {
			pedidas = undefined; // sin conexión: se vuelve a intentar con la próxima palabra
			return { modulos: {}, clases: {} };
		}));
librerias();

/** En un bloque se ve lo que ya se ejecutó y lo que ponen los demás, del más cercano al más lejano. */
export const enBloque =
	(id: number): CompletionSource =>
	async (contexto) => {
		const { bloques, archivos } = almacen;
		const lugar = bloques.findIndex((bloque) => bloque.id === id);
		const otros = [...bloques.slice(0, lugar).reverse(), ...bloques.slice(lugar + 1)];
		const { nombres } = enCurso().definido;
		const suyos = nombres.filter(({ traido }) => !traido);
		return proponer(
			contexto,
			{
				librerias: await librerias(),
				otros: otros.filter(({ nota }) => !nota).map(({ codigo }) => codigo),
				memoria: Object.fromEntries(
					suyos.map(({ nombre, clases = [], texto, tipo, forma }) => [
						nombre,
						// Lo que ocupa varias líneas, como una tabla, no se entiende en una.
						{ clases, texto: texto.includes('\n') ? tipoYMedida(tipo, forma, texto) : texto }
					])
				),
				archivos,
				enteras: nombres.flatMap(({ traido }) => traido ?? []),
				puestas: ['algoritmos']
			},
			(nombre) => enCurso().completar(nombre)
		);
	};

/** Un archivo va por su cuenta: solo ve lo que importa. */
export const enArchivo: CompletionSource = async (contexto) =>
	proponer(
		contexto,
		{
			librerias: await librerias(),
			otros: [],
			memoria: {},
			archivos: almacen.archivos,
			enteras: [],
			puestas: []
		},
		async () => []
	);
