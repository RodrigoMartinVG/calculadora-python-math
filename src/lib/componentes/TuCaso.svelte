<script lang="ts">
	import Plus from '@lucide/svelte/icons/plus';
	import { tick } from 'svelte';
	import type { CasoPropio } from '#lib/almacen.svelte.ts';
	import { esClase } from '#lib/fichas.ts';
	import { mensajeDe } from '#lib/python/errores.ts';
	import { python, type Mal } from '#lib/python/python.svelte.ts';

	/** Para añadir un caso propio: unos datos y lo que debería salir con ellos. */
	interface Props {
		funcion: string;
		/** Los del reto, y los que ya se añadieron. */
		casos: string;
		propios: CasoPropio[];
		/** La solución: es la que sabe qué pide el enunciado. */
		oficial: string;
		/** Datos ya puestos para el primero. */
		propuesto: string | null;
		alAnadir: (caso: CasoPropio) => void;
	}
	let { funcion, casos, propios, oficial, propuesto, alAnadir }: Props = $props();

	const id = $props.id();
	let abierto = $state(false);
	let datos = $state('');
	let esperado = $state('');
	let ocupado = $state(false);
	let mensaje = $state('');
	/** El caso que se escribió, si no da lo que se esperaba, y cuántas veces se falló. */
	let fallado = $state.raw<CasoPropio | null>(null);
	let fallos = $state(0);
	let campoDatos = $state<HTMLInputElement>();
	let campoEsperado = $state<HTMLInputElement>();

	/** Con una clase no hay una llamada que completar: se escribe la expresión entera. */
	const entera = $derived(esClase(funcion));
	const escrita = (datos: string) => (entera ? datos.trim() : `${funcion}(${datos})`);
	const ejemplo = $derived(entera ? casos.split(' = ')[0]! : datosDe(casos.split(' = ')[0]!));
	/** Con qué datos la llama un caso, aunque sea dentro de otra cuenta: `round(f(1, 2), 1)`. */
	function datosDe(caso: string) {
		const llamada = caso.slice(caso.indexOf(`${funcion}(`) + funcion.length + 1);
		if (caso.startsWith(`${funcion}(`)) return llamada.slice(0, -1);
		let hondo = 1;
		const fin = [...llamada].findIndex((letra) => {
			if ('([{'.includes(letra)) hondo++;
			if (')]}'.includes(letra)) hondo--;
			return !hondo;
		});
		return llamada.slice(0, fin);
	}
	const junto = (texto: string) => texto.replaceAll(' ', '');
	const repetido = (expresion: string) =>
		[...casos.split('; ').map((caso) => caso.split(' = ')[0]!), ...propios.map(([e]) => e)].some(
			(otra) => (entera ? junto(otra) === junto(expresion) : junto(otra).includes(junto(expresion)))
		);

	async function abrir() {
		abierto = true;
		mensaje = '';
		esperado = '';
		fallado = null;
		fallos = 0;
		datos = propuesto && !repetido(escrita(propuesto)) ? propuesto : '';
		await tick();
		(datos ? campoEsperado : campoDatos)?.focus();
	}

	const NO: Record<Mal, () => string> = {
		datos: () =>
			entera
				? `Escribe algo que use ${funcion}, como en los otros casos: ${ejemplo}.`
				: `Eso no son datos para ${funcion}. Escríbelos como en los otros casos: ${ejemplo}.`,
		vale: () => '',
		falla: () => 'Con esos datos tampoco puede la solución. Prueba con otros.',
		tarda: () => 'Con esos datos la solución tarda demasiado. Prueba con otros más pequeños.',
		esperado: () =>
			'Escribe lo que debería salir como lo escribe Python. Los textos van entre comillas, y sí y no son True y False.'
	};

	async function mirar(evento: SubmitEvent) {
		evento.preventDefault();
		if (ocupado) return;
		if (repetido(escrita(datos))) {
			mensaje = 'Ese ya está. Prueba con otros datos.';
			return;
		}
		ocupado = true;
		try {
			const r = await python.pedir('caso', oficial, funcion, datos, esperado);
			if (r.mal !== null) mensaje = NO[r.mal]();
			else if (r.bien) anadir([r.expresion, r.esperado]);
			else {
				const otraVez = fallado?.[0] === r.expresion;
				fallos = otraVez ? fallos + 1 : 1;
				fallado = [r.expresion, r.esperado];
				mensaje =
					fallos > 1
						? `Según el enunciado, es ${r.esperado}. Mira por qué antes de seguir.`
						: 'No es lo que pide el enunciado. Léelo otra vez y haz la cuenta a mano.';
			}
		} catch (error) {
			mensaje = mensajeDe(error);
		}
		ocupado = false;
	}
	function anadir(caso: CasoPropio) {
		alAnadir(caso);
		abierto = false;
		mensaje = `Añadido: ${caso[0]} debe dar ${caso[1]}. Sale en la tabla cada vez que compruebas.`;
	}
</script>

<div class="caso">
	{#if abierto}
		<form onsubmit={mirar}>
			<p id="{id}-que">
				{propuesto && datos === propuesto
					? 'Con estos datos, ¿qué debería salir?'
					: 'Elige unos datos y piensa qué debería salir.'}
				Contesta con el enunciado, no con tu código.
			</p>
			<div class="fila">
				<label class="llamada">
					{#if !entera}<span>{funcion}(</span>{/if}
					<input
						bind:this={campoDatos}
						bind:value={datos}
						aria-label={entera ? 'La operación' : 'Los datos'}
						aria-describedby="{id}-que"
						placeholder={ejemplo}
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
						required
					/>
					{#if !entera}<span>)</span>{/if}
				</label>
				<label>
					debe dar
					<input
						class="da"
						bind:this={campoEsperado}
						bind:value={esperado}
						autocomplete="off"
						autocapitalize="off"
						spellcheck="false"
						required
					/>
				</label>
				<button disabled={ocupado}>Añadir</button>
				<button type="button" class="discreto" onclick={() => (abierto = false)}>Cancelar</button>
			</div>
		</form>
	{:else}
		<button type="button" class="discreto abrir" onclick={abrir}>
			<Plus />Añadir un caso tuyo
		</button>
	{/if}
	<p class={['dicho', { lleno: mensaje }]} role="status">
		{mensaje}
		{#if abierto && fallado && fallos > 1}
			<button type="button" onclick={() => anadir(fallado!)}>Añadirlo así</button>
		{/if}
	</p>
</div>

<style>
	.caso {
		padding: 0.5rem 1rem;
		border-top: 1px solid var(--linea);
	}
	form p {
		margin: 0.25rem 0 0.75rem;
		font-size: 0.9375rem;
	}
	.abrir {
		margin-left: -0.5rem;
		padding-inline: 0.5rem;
	}
	label {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		font-size: 0.9375rem;
	}
	.llamada {
		flex: 1 1 14rem;
		min-width: 0;
		font-family: var(--mono);
	}
	input {
		flex: 1;
		width: 100%;
		min-width: 4rem;
		font-family: var(--mono);
	}
	.da {
		width: 7rem;
	}
	.dicho {
		margin: 0;
		font-size: 0.9375rem;
	}
	.lleno {
		padding: 0.35rem 0;
	}
	.dicho button {
		margin-left: 0.5rem;
	}
</style>
