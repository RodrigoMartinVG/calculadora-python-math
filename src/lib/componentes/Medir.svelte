<script lang="ts">
	import { untrack } from 'svelte';
	import { esClase, llenar, type Predecir, type Variante } from '#lib/fichas.ts';
	import { cifras, diferencia, resumir } from '#lib/figuras/numeros.ts';
	import { llevarAlLaboratorio } from '#lib/llevar.ts';
	import { avisarDeMiles, explicarEntrada, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Comparacion } from '#lib/python/python.svelte.ts';
	import Prediccion from './Prediccion.svelte';
	import PorFilas from './PorFilas.svelte';

	/** Una pregunta sobre la variante y, después, cuánto trabaja cada una con los mismos datos. */
	interface Props {
		variante: Variante;
		predecir: Predecir;
	}
	let { variante, predecir }: Props = $props();

	const NOMBRES = ['El algoritmo', 'La variante'];
	const metodos = $derived([variante.oficial, variante.otra]);
	const ejemplos = $derived(variante.entradas.map(({ valor }) => valor));

	let valores = $state(untrack(() => variante.entradas.map(({ valor }) => valor)));
	let filas = $state.raw<Comparacion[]>([]);
	let ocupado = $state(false);
	let fallo = $state('');
	let miles = $state('');

	/** Con una clase, los datos sueltos no dicen nada: se escribe lo que se hace con ellos. */
	const escritos = (datos: string[]) =>
		esClase(variante.oficial.funcion) ? llenar(variante.oficial.llamada, datos) : datos.join(', ');

	async function medir(tandas: string[][]) {
		ocupado = true;
		fallo = '';
		try {
			for (const entradas of tandas) {
				const pedidos = metodos.map(({ fuente, llamada, cuenta }): [string, string, number[]] => [
					fuente,
					llamada,
					cuenta
				]);
				const r = await python.pedir('comparar', pedidos, entradas, ejemplos);
				if ('entrada_mala' in r) fallo = explicarEntrada(r.entrada_mala, r.forma);
				else filas = [...filas.filter(({ datos }) => escritos(datos) !== escritos(r.datos)), r];
			}
		} catch (error) {
			fallo = mensajeDe(error);
		}
		ocupado = false;
	}

	function medirOtros(evento: SubmitEvent) {
		evento.preventDefault();
		const suyos = $state.snapshot(valores);
		miles = avisarDeMiles(suyos);
		void medir([suyos]);
	}

	/** Lo que da una de las dos, o por qué no da nada. */
	const dice = ({ resultado, error }: Comparacion['medidas'][number]) =>
		resultado !== null ? resumir(resultado) : error ? `falla: ${error.tipo}` : 'no terminó';

	function llevar() {
		const datos = filas.at(-1)?.datos ?? variante.datos[0]!;
		const llamadas = metodos.map(({ llamada }) => llenar(llamada, datos)).join(', ');
		return llevarAlLaboratorio(
			`from algoritmos.variantes import ${variante.otra.funcion}\n\n${llamadas}`
		);
	}
</script>

<div class="lectura">
	<Prediccion
		bloque={predecir}
		fuente={variante.otra.fuente}
		alContestar={() => void (filas.length || medir(variante.datos))}
	/>
</div>

{#if !filas.length}
	<div class="fila medir">
		<button type="button" disabled={ocupado} onclick={() => medir(variante.datos)}>
			Medir las dos
		</button>
	</div>
{:else}
	<div class="pieza">
		<div class="rueda">
			<table>
				<caption class="oculto">El trabajo de las dos con los mismos datos</caption>
				<thead>
					<tr>
						<th scope="col">Con</th>
						{#each metodos as { mide }, i (i)}
							<th scope="col"><span>{NOMBRES[i]}</span><br />{mide}</th>
						{/each}
						<th scope="col">Dan</th>
					</tr>
				</thead>
				<tbody>
					{#each filas as { datos, medidas } (escritos(datos))}
						{const mayor = $derived(Math.max(1, ...medidas.map(({ cuenta }) => cuenta)))}
						{const [una, otra] = $derived(medidas)}
						<tr>
							<td class="datos"><code><PorFilas texto={escritos(datos)} /></code></td>
							{#each medidas as { cuenta, detenido }, i (i)}
								<td class={{ propia: i === 0 }}>
									{detenido ? 'más de ' : ''}{cifras(cuenta)}
									<i style:--parte={cuenta / mayor}></i>
								</td>
							{/each}
							<td>
								{#if una && otra && una.resultado !== null && una.resultado === otra.resultado}
									<code>{dice(una)}</code>
								{:else if una?.resultado && otra?.resultado && dice(una) === dice(otra)}
									<code>{dice(una)}</code>
									<div>{diferencia(una.resultado, otra.resultado)}</div>
								{:else}
									{#each medidas as medida, i (i)}
										<div>{NOMBRES[i]}: {dice(medida)}</div>
									{/each}
								{/if}
							</td>
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
		<form class="fila responde" onsubmit={medirOtros}>
			{#each variante.entradas as { nombre, valor }, i (nombre)}
				<label>
					<code>{nombre}</code>
					<input
						bind:value={valores[i]}
						size={Math.min(24, Math.max(9, valor.length))}
						autocomplete="off"
						spellcheck="false"
					/>
				</label>
			{/each}
			<button disabled={ocupado}>
				Medir con {variante.entradas.length > 1 ? 'estos' : 'este'}
			</button>
			<button type="button" class="discreto" onclick={llevar}>Llevar las dos al laboratorio</button>
		</form>
	</div>
{/if}
<div aria-live="polite">
	{#if ocupado}<p class="nota">Ejecutando…</p>{/if}
	{#if miles}<p class="nota">{miles}</p>{/if}
	{#if fallo}<p class="aviso">{fallo}</p>{/if}
</div>

<style>
	.medir {
		margin: 1.5rem 0;
	}
	label {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}
	.pieza {
		margin: 1rem 0 1.5rem;
	}
	label,
	input {
		min-width: 0;
		max-width: 100%;
	}
	form {
		gap: 0.5rem 1rem;
	}
	form .discreto {
		margin-left: auto;
		padding-inline: 0;
	}
	.rueda {
		margin: 0;
	}
	:is(th, td):first-child {
		padding-left: 1rem;
	}
	tr:last-child td {
		border: 0;
	}
	th {
		white-space: normal;
	}
	th span {
		color: var(--texto);
		white-space: nowrap;
	}
	td i {
		display: block;
		width: calc(var(--parte) * clamp(3rem, 12vw, 11rem));
		min-width: 2px;
		height: 3px;
		margin-top: 0.35rem;
		background: var(--tenue);
		animation: crecer 0.5s var(--curva);
	}
	.propia i {
		background: var(--acento);
	}
	@keyframes crecer {
		from {
			width: 0;
		}
	}
</style>
