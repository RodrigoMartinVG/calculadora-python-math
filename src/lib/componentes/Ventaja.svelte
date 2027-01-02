<script lang="ts">
	import FlaskConical from '@lucide/svelte/icons/flask-conical';
	import type { Ventaja } from '#lib/fichas.ts';
	import { cifras } from '#lib/figuras/numeros.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { aparte } from '#lib/python/aparte.svelte.ts';
	import { explicarBloque, mensajeDe } from '#lib/python/errores.ts';
	import { APUESTAS, decirVeces, enMs, escribirMedida } from '#lib/ventaja.ts';

	/** Cuánto más rápida es la de la librería: primero se apuesta, y después se mide aquí mismo. */
	let { ventaja }: { ventaja: Ventaja } = $props();
	const id = $props.id();

	let apuesta = $state.raw<(typeof APUESTAS)[number] | null>(null);
	let medido = $state(false);
	let filas = $state.raw<{ n: number; tiempos: [number, number]; veces: number }[]>([]);
	let ocupado = $state(false);
	let fallo = $state('');
	let otro = $state<number | null>(null);

	const Crece = $derived(ventaja.crece.charAt(0).toUpperCase() + ventaja.crece.slice(1));
	const mayor = $derived(Math.max(1, ...filas.map(({ veces }) => veces)));
	/** Se apuesta sobre el tamaño más grande de los que trae la ficha. */
	const decisiva = $derived(filas.find(({ n }) => n === ventaja.con.at(-1))?.veces);
	const veredicto = $derived.by(() => {
		if (!medido || decisiva === undefined) return '';
		const real = `Aquí es ${decirVeces(decisiva)}.`;
		if (!apuesta) return real;
		return decisiva >= apuesta.desde && decisiva <= apuesta.hasta
			? `Buena apuesta. ${real}`
			: `${real} Tú dijiste «${apuesta.texto.toLowerCase()}».`;
	});

	async function medir(tamanos: number[]) {
		ocupado = true;
		fallo = '';
		const { importa, prepara, una, otra } = ventaja;
		try {
			await aparte.pedir('preparar', importa, {}, []);
			for (const n of tamanos) {
				const r = await aparte.pedir('cronometrar', importa, prepara, [una, otra], n);
				if (r.error) {
					const { explicacion, original } = explicarBloque(r.error, null);
					fallo = `${explicacion} Python dice: ${original}`;
					break;
				}
				const fila = { n, tiempos: r.tiempos, veces: r.tiempos[0] / r.tiempos[1] };
				filas = [...filas.filter((otra) => otra.n !== n), fila].sort((a, b) => a.n - b.n);
			}
		} catch (error) {
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}

	async function apostar(elegida: typeof apuesta) {
		apuesta = elegida;
		await medir(ventaja.con);
		medido = !fallo;
	}

	function medirOtro(evento: SubmitEvent) {
		evento.preventDefault();
		if (otro) void medir([otro]);
	}
</script>

<section class="pieza">
	<div class="pregunta" role="group" aria-labelledby={id}>
		<p {id}>{@html ventaja.pregunta}</p>
		<div class="atajos">
			{#each APUESTAS as opcion (opcion.texto)}
				<button
					type="button"
					aria-pressed={apuesta === opcion}
					disabled={ocupado || medido}
					onclick={() => apostar(opcion)}
				>
					{opcion.texto}
				</button>
			{/each}
			{#if !medido}
				<button type="button" class="discreto" disabled={ocupado} onclick={() => apostar(null)}>
					Medir sin apostar
				</button>
			{/if}
		</div>
	</div>
	<div class={{ responde: ocupado || fallo || veredicto }} aria-live="polite">
		{#if fallo}
			<p class="aviso">{fallo}</p>
		{:else if veredicto}
			<p class="veredicto">{veredicto}</p>
			<p>{@html ventaja.explicacion}</p>
		{:else if ocupado}
			<p>{aparte.aviso || 'Midiendo…'}</p>
		{/if}
	</div>
	{#if filas.length}
		<dl>
			<div>
				<dt>La primera</dt>
				<dd><code>{ventaja.una}</code></dd>
			</div>
			<div>
				<dt>La segunda</dt>
				<dd><code>{ventaja.otra}</code></dd>
			</div>
		</dl>
		<div class="rueda">
			<table>
				<caption class="oculto">Lo que tarda cada una con datos cada vez más grandes</caption>
				<thead>
					<tr>
						<th scope="col">{Crece}</th>
						<th scope="col">La primera, en ms</th>
						<th scope="col">La segunda, en ms</th>
						<th scope="col">La segunda es</th>
					</tr>
				</thead>
				<tbody>
					{#each filas as { n, tiempos, veces } (n)}
						<tr>
							<th scope="row">{cifras(n)}</th>
							{#each tiempos as ms, i (i)}<td>{enMs(ms)}</td>{/each}
							<td class="veces">
								{decirVeces(veces)}
								<i style:--parte={veces / mayor}></i>
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/if}
	{#if medido}
		<form class="fila" onsubmit={medirOtro}>
			<label>
				{Crece}
				<input type="number" min="1" max={ventaja.hasta} required bind:value={otro} />
			</label>
			<button disabled={ocupado}>Medir</button>
			<button
				type="button"
				class="discreto"
				onclick={() => llevarAlLaboratorio(escribirMedida(ventaja))}
			>
				<FlaskConical />Llevar la medida al laboratorio
			</button>
		</form>
	{/if}
</section>

<style>
	section {
		margin: 1.25rem 0;
	}
	.pregunta,
	form {
		padding: 1rem;
	}
	.pregunta p {
		margin: 0 0 0.85rem;
		font-size: 1.0625rem;
		font-weight: 500;
	}
	.atajos {
		margin: 0;
	}
	/* La que se eligió se sigue viendo después de medir. */
	.atajos button[aria-pressed='true']:disabled {
		opacity: 1;
	}
	.responde {
		border-radius: 0;
	}
	.rueda {
		margin: 0;
	}
	dl {
		display: grid;
		gap: 0.25rem;
		margin: 0;
		padding: 1rem 1rem 0.5rem;
		border-top: 1px solid var(--linea);
	}
	dl div {
		display: flex;
		flex-wrap: wrap;
		gap: 0 0.75rem;
	}
	dt {
		min-width: 5.5rem;
		color: var(--gris);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
	}
	thead th {
		min-width: 7.5rem;
		white-space: normal;
	}
	thead th:first-child {
		min-width: 0;
	}
	tbody th {
		font-weight: 400;
	}
	:is(th, td):first-child {
		padding-left: 1rem;
	}
	tr:last-child > * {
		border-bottom: 0;
	}
	td {
		white-space: nowrap;
	}
	td i {
		display: block;
		width: calc(var(--parte) * 100%);
		min-width: 2px;
		height: 3px;
		margin-top: 0.35rem;
		background: var(--acento);
		animation: crecer 0.5s var(--curva);
	}
	.veces {
		width: 100%;
		min-width: 11rem;
	}
	@media (max-width: 34rem) {
		.veces {
			white-space: normal;
			min-width: 6.5rem;
		}
		thead th {
			min-width: 0;
		}
		:is(th, td) {
			padding-right: 0.5rem;
		}
	}
	form {
		gap: 0.5rem 1rem;
		border-top: 1px solid var(--linea);
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	input {
		width: 7rem;
	}
	form .discreto {
		margin-left: auto;
		padding-inline: 0;
	}
	@keyframes crecer {
		from {
			width: 0;
		}
	}
</style>
