/** El icono de cada tema, por el nombre de su archivo en `ayuda/temas`. */
import Activity from '@lucide/svelte/icons/activity';
import AudioLines from '@lucide/svelte/icons/audio-lines';
import Calculator from '@lucide/svelte/icons/calculator';
import ChartColumn from '@lucide/svelte/icons/chart-column';
import ChartSpline from '@lucide/svelte/icons/chart-spline';
import Code from '@lucide/svelte/icons/code';
import Dices from '@lucide/svelte/icons/dices';
import Divide from '@lucide/svelte/icons/divide';
import Grid from '@lucide/svelte/icons/grid-3x3';
import ListOrdered from '@lucide/svelte/icons/list-ordered';
import Shapes from '@lucide/svelte/icons/shapes';
import Variable from '@lucide/svelte/icons/variable';
import Waypoints from '@lucide/svelte/icons/waypoints';

const ICONOS: Record<string, typeof Shapes> = {
	numeros: Calculator,
	primos: Divide,
	listas: ListOrdered,
	matrices: Grid,
	redes: Waypoints,
	azar: Dices,
	funciones: ChartSpline,
	formulas: Variable,
	movimiento: Activity,
	senales: AudioLines,
	datos: ChartColumn,
	python: Code
};
export const iconoDe = (tema: string) => ICONOS[tema] ?? Shapes;
