/** El icono de cada clase de documento. */
import FileCode from '@lucide/svelte/icons/file-code-2';
import FileText from '@lucide/svelte/icons/file-text';
import Notebook from '@lucide/svelte/icons/notebook-text';
import Table from '@lucide/svelte/icons/table-2';
import { esCodigo } from '#lib/archivos.ts';

/** El de un archivo o, sin nombre, el de un cuaderno. */
export function iconoDe(archivo: string | null) {
	if (archivo === null) return Notebook;
	if (esCodigo(archivo)) return FileCode;
	return archivo.endsWith('.csv') ? Table : FileText;
}
