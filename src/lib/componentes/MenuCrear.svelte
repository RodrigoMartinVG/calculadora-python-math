<script lang="ts">
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import List from '@lucide/svelte/icons/list';
	import Plus from '@lucide/svelte/icons/plus';
	import SquareFunction from '@lucide/svelte/icons/square-function';
	import type { Component } from 'svelte';
	import { TROZOS } from '#lib/crear/hacer.ts';
	import { crear, insertar, type Que } from '#lib/laboratorio.svelte.ts';
	import Menu from './Menu.svelte';

	/** Lo que se puede crear, en un lugar del cuaderno. */
	interface Props {
		lugar: number;
		texto?: string;
		etiqueta?: string;
		tabindex?: number;
	}
	let { lugar, texto = 'Crear', etiqueta, tabindex }: Props = $props();

	const OBJETOS: [string, Component, Que, string][] = [
		['Matriz', Grid, 'matriz', '[[2, 1], [1, 3]]'],
		['Función matemática', SquareFunction, 'funcion', 'def f(x)'],
		['Lista', List, 'lista', '[3, 8, 1]'],
		['Gráfica', ChartSpline, 'grafica', 'plt.plot(…)']
	];
	const acciones = $derived([
		...OBJETOS.map(([texto, Icono, que, detalle], i) => ({
			texto,
			Icono,
			detalle,
			grupo: i ? undefined : 'Objetos',
			hacer: () => crear(que, lugar)
		})),
		...TROZOS.map(({ texto, detalle, codigo }, i) => ({
			texto,
			detalle,
			grupo: i ? undefined : 'Trozos de Python',
			hacer: () => insertar(codigo, lugar)
		}))
	]);
</script>

<Menu {texto} {etiqueta} {tabindex} Icono={Plus} {acciones} clase="" />
