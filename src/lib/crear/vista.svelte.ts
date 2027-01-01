/** Pide algo a Python cuando se deja de escribir, y guarda lo último que contestó. */
export function vista<T>(preparar: () => (() => Promise<T>) | null) {
	let dato = $state.raw<T | null>(null);
	$effect(() => {
		const pedir = preparar();
		if (!pedir) return;
		let vigente = true;
		const reloj = setTimeout(
			() =>
				pedir().then(
					(nuevo) => {
						if (vigente) dato = nuevo;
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
		}
	};
}
