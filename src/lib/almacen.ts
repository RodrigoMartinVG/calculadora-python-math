/** Lo que se guarda en este navegador. Si no hay permiso para guardar, la web funciona igual. */

const clave = (ficha: string) => `codigo:${ficha}`;

export function leerCodigo(ficha: string): string | null {
	try {
		return localStorage.getItem(clave(ficha));
	} catch {
		return null;
	}
}

/** Guarda tu versión del código, o la olvida si es null. */
export function guardarCodigo(ficha: string, codigo: string | null) {
	try {
		if (codigo === null) localStorage.removeItem(clave(ficha));
		else localStorage.setItem(clave(ficha), codigo);
	} catch {
		// sin permiso para guardar
	}
}
