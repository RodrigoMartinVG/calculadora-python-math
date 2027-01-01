<script lang="ts">
	import CopyPlus from '@lucide/svelte/icons/copy-plus';
	import Download from '@lucide/svelte/icons/download';
	import NotebookText from '@lucide/svelte/icons/notebook-text';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash from '@lucide/svelte/icons/trash-2';
	import { bajarlo, bajarParaJupyter, borrar, duplicar, type Documento } from '#lib/documentos.ts';
	import Menu from './Menu.svelte';

	/** El «•••» de un cuaderno o de un archivo: el mismo en su cabecera y en el explorador. */
	interface Props {
		documento: Documento;
		nombre: string;
		funciones: { nombre: string; codigo: string }[];
		alRenombrar: () => void;
	}
	let { documento, nombre, funciones, alRenombrar }: Props = $props();

	const acciones = $derived([
		{ texto: 'Cambiar el nombre', Icono: Pencil, hacer: alRenombrar },
		...(typeof documento === 'number'
			? [{ texto: 'Duplicar', Icono: CopyPlus, hacer: () => duplicar(documento) }]
			: []),
		{ texto: 'Bajar', Icono: Download, hacer: () => void bajarlo(documento, funciones) },
		...(typeof documento === 'number'
			? [
					{
						texto: 'Bajar para Jupyter',
						Icono: NotebookText,
						hacer: () => void bajarParaJupyter(documento, funciones)
					}
				]
			: []),
		{ texto: 'Borrar', Icono: Trash, hacer: () => borrar(documento), corte: true }
	]);
</script>

<Menu
	etiqueta="Opciones para {typeof documento === 'number' ? 'el cuaderno' : 'el archivo'} {nombre}"
	{acciones}
/>
