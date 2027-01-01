<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { sinComillas } from './numeros.ts';

	/** cesar: el alfabeto por fuera y, por dentro, el mismo alfabeto girado. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const LETRAS = [...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'];
	const paso = $derived(recorrido.pasos[actual]!);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const texto = $derived([...sinComillas(primero.texto)]);
	const clave = $derived(Number(primero.clave));
	const nuevo = $derived([...sinComillas(paso.variables.cifrado)]);
	const fin = $derived(paso.devuelve !== undefined);
	/** Por qué letra va: las que ya ha puesto dicen cuál es la siguiente. */
	const va = $derived(paso.linea > 3 && paso.linea < 8 ? nuevo.length : -1);
	const fuera = $derived(LETRAS.indexOf(texto[va] ?? ''));
	const dentro = $derived(fuera < 0 ? -1 : (((fuera + clave) % 26) + 26) % 26);
	const giro = (n: number) => (n * 360) / 26;
	/** Por el camino más corto, sin dar vueltas de más. */
	const girada = $derived(giro(clave));
	const girar = (cuanto: number) => alCambiar?.([primero.texto!, `${clave + cuanto}`], fin);
</script>

<div class="todo">
	<svg
		viewBox="0 0 240 240"
		role="img"
		aria-label="La A de fuera tiene enfrente la {LETRAS[((clave % 26) + 26) % 26]}"
	>
		<circle cx="120" cy="120" r="118" />
		<circle cx="120" cy="120" r="92" />
		<circle cx="120" cy="120" r="66" />
		{#if fuera >= 0}
			<path
				class="junta"
				d="M120 5V{alElegir ? 26 : 53}"
				transform="rotate({giro(fuera)} 120 120)"
			/>
		{/if}
		{#each LETRAS as letra, i (letra)}
			<text class={{ toca: i === fuera }} x="120" y="15" transform="rotate({giro(i)} 120 120)">
				{letra}
			</text>
		{/each}
		<g class="dentro" style:transform="rotate({-girada}deg)">
			{#each LETRAS as letra, i (letra)}
				<text
					class={{ toca: i === dentro && !alElegir }}
					x="120"
					y="41"
					transform="rotate({giro(i)} 120 120)"
				>
					{alElegir ? '·' : letra}
				</text>
			{/each}
		</g>
		<text class="clave" x="120" y="121">{clave < 0 ? `−${-clave}` : `+${clave}`}</text>
	</svg>
	<div class="mandos" role="group" aria-label="Girar la rueda de dentro">
		<button type="button" disabled={!alCambiar} onclick={() => girar(-1)}>← Girar</button>
		<button type="button" disabled={!alCambiar} onclick={() => girar(1)}>Girar →</button>
	</div>
</div>

<div class="mensaje">
	{#each [texto, nuevo] as fila, f (f)}
		<div>
			{#each texto as _, i (i)}
				<span class={{ hueco: fila[i] === undefined, toca: i === va, nueva: f === 1 }}>
					{fila[i] ?? ''}
				</span>
			{/each}
		</div>
	{/each}
</div>

<style>
	.todo {
		display: grid;
		justify-items: center;
		gap: 0.75rem;
	}
	svg {
		width: min(100%, 300px);
	}
	circle {
		fill: none;
		stroke: var(--linea);
	}
	text {
		font: 500 11px var(--mono);
		text-anchor: middle;
		dominant-baseline: central;
		fill: var(--gris);
	}
	.dentro {
		transform-origin: 120px 120px;
		transition: transform 0.6s var(--curva);
	}
	.dentro text {
		fill: var(--texto);
	}
	.junta {
		stroke: var(--tinte);
		stroke-width: 20;
		stroke-linecap: round;
	}
	text.toca {
		fill: var(--acento);
		font-weight: 700;
	}
	.clave {
		font-size: 22px;
		fill: var(--texto);
	}
	.mandos {
		display: flex;
		gap: 0.5rem;
	}
	.mandos button {
		min-height: 2.25rem;
		padding: 0 0.75rem;
		font-size: 0.8125rem;
	}
	.mensaje {
		display: grid;
		gap: 0.375rem;
		margin-top: 1rem;
	}
	.mensaje div {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 3px;
	}
	span {
		display: grid;
		place-items: center;
		width: 1.5rem;
		height: 1.625rem;
		font: 500 0.8125rem var(--mono);
		border: 1px solid var(--tenue);
		border-radius: 4px;
	}
	.nueva {
		color: var(--acento);
	}
	.hueco {
		border-style: dashed;
		border-color: var(--linea);
	}
	span.toca {
		border-color: var(--acento);
		background: var(--tinte);
	}
</style>
