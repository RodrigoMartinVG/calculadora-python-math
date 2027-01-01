<script lang="ts" module>
	export interface Flecha {
		uno: string;
		otro: string;
		/** Cuántas veces: cuantas más, más gorda. */
		peso: number;
		ahora?: boolean;
	}
</script>

<script lang="ts">
	import type { Sitio } from './sitios.ts';

	/** Las flechas de una red en la que el sentido importa. Las de ida y vuelta se curvan. */
	let { flechas, sitioDe }: { flechas: Flecha[]; sitioDe: (nombre: string) => Sitio } = $props();

	/** Lo que mide un nombre, del centro al borde, con algo de aire. */
	const mitad = (nombre: string) => ({ x: Math.max(40, nombre.length * 7.8 + 18) / 2 + 2, y: 16 });
	/** Por dónde sale del recuadro quien va desde el centro hacia un punto. */
	function borde(nombre: string, hacia: Sitio): Sitio {
		const centro = sitioDe(nombre);
		const [dx, dy] = [hacia.x - centro.x, hacia.y - centro.y];
		const medio = mitad(nombre);
		const parte = Math.min(medio.x / (Math.abs(dx) || 1e-6), medio.y / (Math.abs(dy) || 1e-6), 1);
		return { x: centro.x + dx * parte, y: centro.y + dy * parte };
	}
	const trazos = $derived(
		flechas.map(({ uno, otro, peso, ahora }) => {
			const grueso = Math.min(4.5, 0.75 + peso);
			const [a, b] = [sitioDe(uno), sitioDe(otro)];
			if (uno === otro) {
				const { x, y } = mitad(uno);
				const [de, a2] = [
					{ x: a.x + x - 16, y: a.y - y + 2 },
					{ x: a.x + x, y: a.y - 4 }
				];
				return {
					grueso,
					ahora,
					d: `M${de.x} ${de.y}C${de.x + 2} ${de.y - 22} ${a2.x + 26} ${a2.y - 14} ${a2.x} ${a2.y}`,
					punta: a2,
					giro: 155
				};
			}
			const vuelve = flechas.some((f) => f.uno === otro && f.otro === uno);
			const largo = Math.hypot(b.x - a.x, b.y - a.y) || 1;
			const comba = vuelve ? 16 : 0;
			const medio = {
				x: (a.x + b.x) / 2 - ((b.y - a.y) / largo) * comba,
				y: (a.y + b.y) / 2 + ((b.x - a.x) / largo) * comba
			};
			const [de, hasta] = [borde(uno, medio), borde(otro, medio)];
			const giro = (Math.atan2(hasta.y - medio.y, hasta.x - medio.x) * 180) / Math.PI;
			return {
				grueso,
				ahora,
				d: `M${de.x} ${de.y}Q${medio.x} ${medio.y} ${hasta.x} ${hasta.y}`,
				punta: hasta,
				giro
			};
		})
	);
</script>

{#each trazos as { d, punta, giro, grueso, ahora }, i (i)}
	<g class={{ ahora }}>
		<path {d} stroke-width={grueso} />
		<path
			class="punta"
			d="M1 0l-9 {3 + grueso}v-{6 + 2 * grueso}z"
			transform="translate({punta.x} {punta.y}) rotate({giro})"
		/>
	</g>
{/each}

<style>
	path {
		fill: none;
		stroke: var(--tenue);
		transition: stroke 0.3s;
	}
	.punta {
		fill: var(--gris);
		stroke: none;
	}
	.ahora path {
		stroke: var(--acento);
	}
	.ahora .punta {
		fill: var(--acento);
		stroke: none;
	}
</style>
