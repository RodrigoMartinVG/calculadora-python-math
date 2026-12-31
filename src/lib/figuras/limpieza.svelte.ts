import { untrack } from 'svelte';
import { prefersReducedMotion } from 'svelte/motion';
import type { Limpio } from './limpiar.ts';

/**
 * Lo que `escalonar` hace en una sola línea, contado poco a poco. Al llegar a ella avanza solo,
 * y después se puede ir y volver.
 */
export class Limpieza {
	#pasos: () => Limpio[];
	#limpia: () => boolean;
	/** Dónde está. Sin nada, al final. */
	#ver = $state<number | null>(null);
	#reloj: ReturnType<typeof setInterval> | undefined;

	constructor(pasos: () => Limpio[], limpia: () => boolean) {
		this.#pasos = pasos;
		this.#limpia = limpia;
		$effect(() => {
			if (!limpia() || prefersReducedMotion.current) return;
			untrack(() => {
				this.#ver = 0;
				// Con muchos cambios va más deprisa: todo, en unos cinco segundos.
				const cada = Math.min(900, 5000 / Math.max(1, this.ultimo));
				this.#reloj = setInterval(() => this.#seguir(), cada);
			});
			return () => {
				clearInterval(this.#reloj);
				this.#ver = null;
			};
		});
	}

	get ultimo() {
		return this.#pasos().length - 1;
	}
	get k() {
		return this.#limpia() ? Math.min(this.#ver ?? this.ultimo, this.ultimo) : 0;
	}
	get ahora() {
		return this.#pasos()[this.k]!;
	}
	/** Si ya ha terminado de limpiarla. */
	get acabada() {
		return this.#limpia() && this.k === this.ultimo;
	}

	#seguir() {
		if (this.k >= this.ultimo) clearInterval(this.#reloj);
		else this.#ver = this.k + 1;
	}
	ir(k: number) {
		clearInterval(this.#reloj);
		this.#ver = k;
	}
}
