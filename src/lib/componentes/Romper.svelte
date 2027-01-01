<script lang="ts">
	import { esClase, type Rompible } from '#lib/fichas.ts';
	import { explicar, mensajeDe } from '#lib/python/errores.ts';
	import { python, type Caso, type Mal } from '#lib/python/python.svelte.ts';
	import Codigo from './Codigo.svelte';
	import Pruebas from './Pruebas.svelte';
	import SeguirCaso from './SeguirCaso.svelte';

	/** Una función que acierta en unos casos. Se buscan datos con los que falle. */
	interface Props {
		romper: Rompible;
		resuelto: boolean;
		alRomper: () => void;
	}
	let { romper, resuelto, alRomper }: Props = $props();

	const { funcion, casos, candidatos, vale, aviso, rompe, pistas, fuente, lineas, oficial } =
		$derived(romper);
	const id = $props.id();
	/** Las llamadas en las que se sabe que acierta. */
	const acierta = $derived(
		casos.split('; ').map((caso): Caso => {
			const [expresion = '', esperado = ''] = caso.split(' = ');
			return {
				expresion,
				esperado,
				resultado: esperado,
				bien: true,
				error: null,
				detenido: false,
				limite: 0
			};
		})
	);
	const primera = $derived(acierta[0]!.expresion);
	/** De una clase se prueba una expresión entera. Y con `yield`, también: `list(recorrer(…))`. */
	const entera = $derived(esClase(funcion) || !primera.startsWith(`${funcion}(`));
	const ejemplo = $derived(entera ? primera : primera.slice(funcion.length + 1, -1));

	let datos = $state('');
	let ocupado = $state(false);
	let probados = $state.raw<Caso[]>([]);
	let mensaje = $state('');
	let seguido = $state<string | null>(null);

	const NO: Record<Mal, () => string> = {
		datos: () =>
			entera
				? `Escribe algo que use ${funcion}, como en los otros casos: ${ejemplo}.`
				: `Eso no son datos para ${funcion}. Escríbelos como en los otros casos: ${ejemplo}.`,
		vale: () => aviso,
		falla: () => `Con esos datos tampoco puede la ${funcion} de la ficha. Prueba con otros.`,
		tarda: () => 'Con esos datos tarda demasiado. Prueba con otros más pequeños.',
		esperado: () => ''
	};

	async function probar(suyos: string) {
		if (ocupado) return;
		ocupado = true;
		mensaje = '';
		seguido = null;
		try {
			const r = await python.pedir('romper', fuente, oficial, funcion, suyos, vale);
			if (r.mal !== null) mensaje = NO[r.mal]();
			else {
				const { expresion, bien, resultado } = r;
				if (![...acierta, ...probados].some((caso) => caso.expresion === expresion))
					probados = [...probados, r];
				if (bien) mensaje = `Aguanta: con ${expresion} da lo que debe.`;
				else {
					mensaje =
						resultado === null
							? `¡Rota! Con ${expresion} falla. ${explicar(r, funcion)}`
							: `¡Rota! Con ${expresion} da ${resultado}, y debe ${
									/^\w+Error$/.test(r.esperado) ? 'detenerse con' : 'dar'
								} ${r.esperado}.`;
					alRomper();
				}
			}
		} catch (error) {
			mensaje = mensajeDe(error);
		}
		ocupado = false;
	}
</script>

<div class="pieza">
	<Codigo {lineas} titulo="Tiene un fallo" suelto />
	<div class="tabla">
		<Pruebas
			probados={[...acierta, ...probados]}
			alSeguir={({ expresion }) => (seguido = expresion)}
		/>
	</div>
	{#if candidatos.length}
		<div class="prueba" role="group" aria-labelledby="{id}-que">
			<p id="{id}-que">¿Con cuál de estos falla?</p>
			<div class="fila">
				{#each candidatos as suyos (suyos)}
					<button type="button" disabled={ocupado} onclick={() => probar(suyos)}>
						<code>{entera ? suyos : `${funcion}(${suyos})`}</code>
					</button>
				{/each}
			</div>
		</div>
	{:else}
		<form
			class="prueba"
			onsubmit={(evento) => {
				evento.preventDefault();
				probar(datos);
			}}
		>
			<label for="{id}-datos">¿Con {entera ? 'qué operación' : 'qué datos'} falla?</label>
			<div class="fila">
				<span class="llamada">
					{entera ? '' : `${funcion}(`}<input
						id="{id}-datos"
						bind:value={datos}
						placeholder={ejemplo}
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
						required
					/>{entera ? '' : ')'}
				</span>
				<button class="principal" disabled={ocupado}>Probar</button>
			</div>
		</form>
	{/if}
	<p class={['dicho', { lleno: mensaje }]} role="status">{mensaje}</p>
</div>

{#if seguido}
	{#key seguido}
		<SeguirCaso
			codigo={fuente}
			{funcion}
			llamada={seguido}
			titulo="La que falla"
			alCerrar={() => (seguido = null)}
		/>
	{/key}
{/if}

{#if resuelto}
	{@html romper.despues}
{:else}
	{#each pistas as pista, i (i)}
		<details>
			<summary>{i ? 'Otra pista' : 'Una pista'}</summary>
			<p>{@html pista}</p>
		</details>
	{/each}
	<details>
		<summary>Ver unos datos que la rompen</summary>
		<p>
			<code>{funcion}({rompe})</code>
			<button type="button" class="discreto" disabled={ocupado} onclick={() => probar(rompe)}>
				Probarlos
			</button>
		</p>
	</details>
{/if}

<style>
	.pieza {
		margin: 1rem 0;
	}
	.tabla {
		padding: 0 1rem 0.5rem;
		border-top: 1px solid var(--linea);
	}
	.prueba {
		padding: 0.75rem 1rem;
		border-top: 1px solid var(--linea);
	}
	.prueba p,
	label {
		display: block;
		margin: 0 0 0.5rem;
		font-size: 0.9375rem;
	}
	.llamada {
		display: flex;
		flex: 1 1 14rem;
		gap: 0.25rem;
		align-items: center;
		min-width: 0;
		font: 0.9375rem var(--mono);
	}
	input {
		flex: 1;
		width: 100%;
	}
	.dicho {
		margin: 0;
	}
	.lleno {
		padding: 0.75rem 1rem;
		font-weight: 500;
		background: var(--sutil);
		border-top: 1px solid var(--linea);
	}
	details {
		margin-top: 1rem;
	}
	summary {
		color: var(--gris);
	}
</style>
