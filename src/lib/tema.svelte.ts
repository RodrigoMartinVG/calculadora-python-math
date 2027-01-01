/** Claro u oscuro: el del equipo, mientras no se elija otro. */
import { MediaQuery } from 'svelte/reactivity';

const CLAVE = 'algoritmos-tema';
type Nombre = 'claro' | 'oscuro';

class Tema {
	#equipo = new MediaQuery('prefers-color-scheme: dark');
	/** El que se eligió a mano. `app.html` lo pone antes de dibujar la página. */
	#elegido = $state<Nombre | undefined>(
		typeof document === 'undefined'
			? undefined
			: (document.documentElement.dataset.tema as Nombre | undefined)
	);

	get oscuro() {
		return this.#elegido ? this.#elegido === 'oscuro' : this.#equipo.current;
	}
	/** Pasa al otro. Si es el del equipo, vuelve a seguirlo. */
	cambiar() {
		const nuevo = !this.oscuro;
		this.#elegido = nuevo === this.#equipo.current ? undefined : nuevo ? 'oscuro' : 'claro';
		if (this.#elegido) document.documentElement.dataset.tema = this.#elegido;
		else delete document.documentElement.dataset.tema;
		try {
			if (this.#elegido) localStorage.setItem(CLAVE, this.#elegido);
			else localStorage.removeItem(CLAVE);
		} catch {
			// sin permiso para guardar: dura hasta cerrar la página
		}
	}
}

export const tema = new Tema();
