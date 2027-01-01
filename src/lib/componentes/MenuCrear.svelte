<script lang="ts">
	import ChartSpline from '@lucide/svelte/icons/chart-spline';
	import Dices from '@lucide/svelte/icons/dices';
	import Equal from '@lucide/svelte/icons/equal';
	import Grid from '@lucide/svelte/icons/grid-3x3';
	import List from '@lucide/svelte/icons/list';
	import Plus from '@lucide/svelte/icons/plus';
	import SquareFunction from '@lucide/svelte/icons/square-function';
	import Superscript from '@lucide/svelte/icons/superscript';
	import Table from '@lucide/svelte/icons/table';
	import Timer from '@lucide/svelte/icons/timer';
	import Waypoints from '@lucide/svelte/icons/waypoints';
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

	const GRUPOS: [grupo: string, [string, Component, Que, string][]][] = [
		[
			'Datos',
			[
				['Matriz', Grid, 'matriz', '[[2, 1], [1, 3]]'],
				['Lista', List, 'lista', '[3, 8, 1]'],
				['Tabla de datos', Table, 'tabla', '[{"día": "lunes"}]'],
				['Red', Waypoints, 'red', '{"A": ["B", "C"]}'],
				['Datos al azar', Dices, 'azar', 'random.randint(1, 6)']
			]
		],
		[
			'Funciones y ecuaciones',
			[
				['Función matemática', SquareFunction, 'funcion', 'def f(x)'],
				['Polinomio', Superscript, 'polinomio', '[1, -3, 2]'],
				['Sistema de ecuaciones', Equal, 'sistema', '2x + y = 5']
			]
		],
		[
			'Ver y comparar',
			[
				['Gráfica', ChartSpline, 'grafica', 'plt.plot(…)'],
				['Comparar dos funciones', Timer, 'comparacion', 'time.perf_counter()']
			]
		]
	];
	const acciones = $derived([
		...GRUPOS.flatMap(([grupo, suyos]) =>
			suyos.map(([texto, Icono, que, detalle], i) => ({
				texto,
				Icono,
				detalle,
				grupo: i ? undefined : grupo,
				hacer: () => crear(que, lugar)
			}))
		),
		...TROZOS.map(({ texto, detalle, codigo }, i) => ({
			texto,
			detalle,
			grupo: i ? undefined : 'Trozos de Python',
			hacer: () => insertar(codigo, lugar)
		}))
	]);
</script>

<Menu {texto} {etiqueta} {tabindex} Icono={Plus} {acciones} clase="" />
