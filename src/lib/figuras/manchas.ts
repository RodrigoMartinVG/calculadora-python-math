/**
 * Cuándo se escapa cada punto de una hoja, pintado en un lienzo. Lo usan el mapa de Mandelbrot y
 * los conjuntos de Julia: en el primero todos empiezan en 0, y en los segundos se suma siempre lo mismo.
 */
const VUELTAS = 90;
/** Hasta dónde se espera: más lejos de 2, las franjas salen sin escalones. */
const LEJOS = 1e4;

/** Cuánto ha tardado en escaparse, entre 0 y 1. Si se queda, 1. */
function tarda(x: number, y: number, a: number, b: number, vueltas = VUELTAS) {
	for (let i = 0; i < vueltas; i++) {
		const lejos = x * x + y * y;
		if (lejos > LEJOS) {
			const suave = i - Math.log2(Math.log(lejos) / Math.log(LEJOS));
			return Math.max(0, Math.min(0.99, suave / VUELTAS));
		}
		[x, y] = [x * x - y * y + a, 2 * x * y + b];
	}
	return 1;
}

export interface Hoja {
	/** Lo que mide, en las unidades de los números. */
	ancho: number;
	alto: number;
	/** El número que se suma a todos. Sin él, a cada punto se le suma él mismo. */
	c?: [number, number];
}

/** Con el color del lienzo, los que se quedan. Con el de su borde, los que tardan. */
export function pintar(lienzo: HTMLCanvasElement, { ancho, alto, c }: Hoja) {
	const pincel = lienzo.getContext('2d');
	if (!pincel) return;
	const { color, outlineColor } = getComputedStyle(lienzo);
	const [dentro, fuera] = [color, outlineColor].map((cual) => {
		pincel.fillStyle = cual;
		pincel.fillRect(0, 0, 1, 1);
		return pincel.getImageData(0, 0, 1, 1).data;
	}) as [Uint8ClampedArray, Uint8ClampedArray];
	// Si `c` se escapa, todos se escapan, aunque alguno tarde más de lo que aquí se espera.
	const polvo = !!c && tarda(0, 0, ...c, 5000) < 1;
	const foto = pincel.createImageData(lienzo.width, lienzo.height);
	for (let fila = 0, i = 0; fila < lienzo.height; fila++) {
		const y = alto * (0.5 - (fila + 0.5) / lienzo.height);
		for (let columna = 0; columna < lienzo.width; columna++, i += 4) {
			const x = ancho * ((columna + 0.5) / lienzo.width - 0.5);
			const espera = c ? tarda(x, y, ...c) : tarda(0, 0, x, y);
			const cuanto = polvo ? Math.min(0.99, espera) : espera;
			const [r, v, a] = cuanto === 1 ? dentro : fuera;
			foto.data[i] = r!;
			foto.data[i + 1] = v!;
			foto.data[i + 2] = a!;
			foto.data[i + 3] = cuanto === 1 ? 255 : 235 * Math.sqrt(cuanto);
		}
	}
	pincel.putImageData(foto, 0, 0);
}
