<script lang="ts">
	import Copy from '@lucide/svelte/icons/copy';
	import Download from '@lucide/svelte/icons/download';
	import Pencil from '@lucide/svelte/icons/pencil';
	import Trash from '@lucide/svelte/icons/trash-2';
	import { bajarlo, borrar, duplicar, type Documento } from '#lib/documentos.ts';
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
			? [{ texto: 'Duplicar', Icono: Copy, hacer: () => duplicar(documento) }]
			: []),
		{ texto: 'Bajar', Icono: Download, hacer: () => void bajarlo(documento, funciones) },
		{ texto: 'Borrar', Icono: Trash, hacer: () => borrar(documento), corte: true }
	]);
</script>

<Menu
	etiqueta="Opciones para {typeof documento === 'number' ? 'el cuaderno' : 'el archivo'} {nombre}"
	{acciones}
/>
