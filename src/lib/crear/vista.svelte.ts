/** Pide algo a Python cuando se deja de escribir, y guarda lo último que contestó. */
export function vista<T>(preparar: () => (() => Promise<T>) | null) {
	let dato = $state.raw<T | null>(null);
	let vieja = $state(false);
	$effect(() => {
		const pedir = preparar();
		if (!pedir) return void (vieja = true);
		let vigente = true;
		const reloj = setTimeout(
			() =>
				pedir().then(
					(nuevo) => {
						if (vigente) [dato, vieja] = [nuevo, false];
					},
					() => {} // Python se reinició: ya habrá otra
				),
			150
		);
		return () => {
			vigente = false;
			clearTimeout(reloj);
		};
	});
	return {
		get dato() {
			return dato;
		},
		/** Lo que se ve es de antes de escribir algo que no sirve. */
		get vieja() {
			return vieja;
		}
	};
}
