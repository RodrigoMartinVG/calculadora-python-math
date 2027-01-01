<script lang="ts">
	import Undo from '@lucide/svelte/icons/undo-2';
	import Nudos, { type Nudo, type Union } from './Nudos.svelte';

	/** El camino de los carteles, para colgar unos cuantos antes de ver el código. */
	const PUESTOS = [8, 3, 10, 1, 6];
	const LLEGAN = [14, 7, 2, 9];

	let colgados = $state(0);
	let aviso = $state('');
	let fallo = $state(false);
	const numeros = $derived([...PUESTOS, ...LLEGAN.slice(0, colgados)]);
	const llega = $derived(LLEGAN[colgados]);

	/** Cada número y cada hueco, de izquierda a derecha: entre dos números hay siempre uno. */
	const arbol = $derived.by(() => {
		const nudos: Nudo[] = [];
		const uniones: Union[] = [];
		const ancho = numeros.length * 2 + 1;
		let huecos = 0;
		const colgar = (suyos: number[], piso: number, madre: Nudo | null): Nudo => {
			const arriba = suyos[0];
			const nudo: Nudo = { id: 0, texto: '', x: 0, piso };
			const guardar = () => {
				nudo.x = (nudos.length + 0.5) / ancho;
				nudos.push(nudo);
			};
			if (arriba === undefined) {
				Object.assign(nudo, { id: 100 + huecos++, estado: 'hueco' });
				guardar();
			} else {
				Object.assign(nudo, { id: arriba, texto: `${arriba}`, fijo: true });
				colgar(
					suyos.filter((n) => n < arriba),
					piso + 1,
					nudo
				);
				guardar();
				colgar(
					suyos.filter((n) => n > arriba),
					piso + 1,
					nudo
				);
			}
			if (madre) uniones.push({ de: madre, a: nudo, estado: nudo.texto ? undefined : 'fuera' });
			return nudo;
		};
		colgar(numeros, 0, null);
		return { nudos, uniones, ancho, pisos: Math.max(...nudos.map(({ piso }) => piso)) + 1 };
	});

	function tocar(_: string, id: number) {
		if (llega === undefined) return;
		const cual = arbol.nudos.findIndex((nudo) => nudo.id === id);
		const [antes, despues] = [arbol.nudos[cual - 1]?.texto, arbol.nudos[cual + 1]?.texto];
		if ((antes && llega < +antes) || (despues && llega > +despues)) {
			const quien =
				antes && despues
					? `uno entre el ${antes} y el ${despues}`
					: antes
						? `uno mayor que ${antes}`
						: `uno menor que ${despues}`;
			aviso = `Ahí iría ${quien}, y llega el ${llega}. Empieza por el 8.`;
			fallo = true;
			return;
		}
		aviso = `Eso es: el ${llega} se queda ahí.`;
		fallo = false;
		colgados++;
	}
</script>

<p aria-live="polite">
	{aviso}
	{#if fallo}
		<!-- Ya lo dice el aviso. -->
	{:else if llega !== undefined}
		Llega el <b>{llega}</b>. Toca el hueco donde pone su cartel.
	{:else}
		Ya están todos. Léelos de izquierda a derecha.
	{/if}
</p>
<Nudos
	nudos={arbol.nudos}
	uniones={arbol.uniones}
	pisos={arbol.pisos}
	sitios={arbol.ancho * 0.75}
	dice="Un árbol con el {numeros.join(', el ')}"
	alTocar={llega === undefined ? undefined : tocar}
/>
<div class="mandos">
	<button
		type="button"
		disabled={!colgados && !aviso}
		onclick={() => {
			colgados = 0;
			aviso = '';
			fallo = false;
		}}
	>
		<Undo />Empezar de nuevo
	</button>
</div>

<style>
	p {
		min-height: 2.75rem;
		margin: 0 0 0.75rem;
		text-align: center;
		font-size: 0.875rem;
	}
	b {
		font: 500 1em var(--mono);
	}
	.mandos {
		display: flex;
		justify-content: center;
		margin-top: 0.5rem;
	}
</style>
