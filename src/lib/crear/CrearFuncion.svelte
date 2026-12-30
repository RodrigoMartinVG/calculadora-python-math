<script lang="ts">
	import { DE_CREAR } from '#lib/consulta/rutas.ts';
	import Curva from '#lib/figuras/Curva.svelte';
	import { mesa } from '#lib/laboratorio.svelte.ts';
	import { enCurso } from '#lib/python/cuaderno.svelte.ts';
	import { conocidos } from './conocidos.svelte.ts';
	import Creador from './Creador.svelte';
	import { nombresDe } from './leer.ts';
	import Elegir from './Elegir.svelte';
	import Formula from './Formula.svelte';
	import { falloDe, importes, libre, malNombre, sinDefinir, unir } from './python.ts';
	import { vista } from './vista.svelte.ts';

	/** Una función de una variable, con una fórmula o con una distinta en cada trozo. */
	const hallada = mesa.creando?.editar?.hallado;
	const inicial = hallada?.que === 'funcion' ? hallada : null;

	const cuaderno = $derived(enCurso());
	const sabidos = $derived(conocidos());

	let nombre = $state(inicial?.nombre ?? libre([...'fghpqr'], conocidos()));
	const letra = inicial?.letra ?? 'x';
	let trozos = $state(inicial?.trozos.map((t) => ({ ...t })) ?? [{ si: '', valor: 'x**2 - 3' }]);
	/** Lo que vale cada letra de más, tal como se escribe en el código. */
	let ajustes = $state<Record<string, string>>({ ...inicial?.ajustes });
	let desde = $state(-5);
	let hasta = $state(5);

	const TECLAS: [string, string, string][] = [
		['x²', '**2', 'Al cuadrado'],
		['xⁿ', '**', 'Potencia'],
		['√', 'sqrt()', 'Raíz cuadrada'],
		['|x|', 'abs()', 'Valor absoluto'],
		['sen', 'sin()', 'Seno'],
		['cos', 'cos()', 'Coseno'],
		['eˣ', 'exp()', 'Exponencial'],
		['ln', 'log()', 'Logaritmo natural'],
		['π', 'pi', 'Pi']
	];

	const expresiones = $derived(trozos.flatMap(({ si, valor }) => (si ? [si, valor] : [valor])));
	/** Las que se usan como función no son números: nadie las ha definido. */
	const llamadas = $derived(
		expresiones.flatMap((e) => Array.from(e.matchAll(/([\p{L}_][\p{L}\d_]*)\s*\(/gu), (m) => m[1]!))
	);
	/** Las letras de más, que llevan un mando cada una. */
	const letras = $derived.by(() => {
		const usadas = new Set(expresiones.flatMap((e) => nombresDe(e) ?? []));
		const nuevas = sinDefinir(expresiones, [...sabidos, letra, ...llamadas]);
		return [...usadas].filter((n) => n in ajustes || nuevas.includes(n));
	});
	const fallo = $derived.by(() => {
		const conMandos = [...sabidos, letra, ...letras];
		for (const [i, { si, valor }] of trozos.entries()) {
			const donde = trozos.length > 1 ? `Trozo ${i + 1}. ` : '';
			const ultimo = i === trozos.length - 1;
			const mal = (!ultimo && falloDe(si, conMandos)) || falloDe(valor, conMandos);
			if (mal) return donde + mal;
		}
		return letras.some((l) => !Number.isFinite(Number(ajustes[l] ?? '1')) || ajustes[l] === '')
			? 'Falta un número en uno de los mandos.'
			: '';
	});

	const lineas = $derived.by(() => {
		if (trozos.length === 1) return [`    return ${trozos[0]!.valor.trim()}`];
		return trozos.flatMap(({ si, valor }, i) => [
			i === trozos.length - 1 ? '    else:' : `    ${i ? 'elif' : 'if'} ${si.trim()}:`,
			`        return ${valor.trim()}`
		]);
	});
	const obra = $derived(
		fallo
			? null
			: {
					importa: importes(expresiones, cuaderno.definido.nombres),
					codigo: [
						...letras.map((l) => `${l} = ${ajustes[l] ?? 1}`),
						...(letras.length ? [''] : []),
						`def ${nombre}(${letra}):`,
						...lineas
					].join('\n')
				}
	);

	const intervalo = $derived(Number.isFinite(desde) && Number.isFinite(hasta) && desde < hasta);
	const dibujo = vista(() => {
		if (!obra || malNombre(nombre) || !intervalo) return null;
		const [codigo, suyo, a, b] = [unir(obra), nombre, desde, hasta];
		return () => cuaderno.python.pedir('curva', codigo, suyo, a, b, 400);
	});
	const puntos = $derived(dibujo.dato?.puntos ?? []);
	const problema = $derived(dibujo.dato?.error);

	function partir() {
		const [unico] = trozos;
		trozos = [
			{ si: `${letra} < 0`, valor: unico!.valor },
			{ si: '', valor: '0' }
		];
	}
	const PLANTILLA = $derived({ si: `${letra} < 2`, valor: '1' });
	const redondo = (n: number) => String(Number(n.toFixed(2)));
	/** El mando llega más lejos si el número escrito no cabe. */
	const limite = (valor: string) => Math.max(10, Math.ceil(Math.abs(Number(valor)) || 0));
</script>

<Creador
	titulo={inicial ? `Editar la función ${inicial.nombre}` : 'Crear una función'}
	bind:nombre
	{obra}
	{fallo}
	ayuda={DE_CREAR.funcion}
>
	<Elegir
		titulo="Fórmula"
		opciones={[
			{ id: 'una', texto: 'Una sola', hacer: () => (trozos = [trozos[0]!]) },
			{
				id: 'trozos',
				texto: 'A trozos',
				hacer: () => trozos.length === 1 && partir()
			}
		]}
		valor={trozos.length > 1 ? 'trozos' : 'una'}
	/>
	{#if trozos.length === 1}
		<Formula
			bind:valor={trozos[0]!.valor}
			antes="{nombre}({letra}) ="
			etiqueta="La fórmula"
			teclas={TECLAS}
			primero
		/>
	{:else}
		<ol>
			{#each trozos as trozo, i (trozo)}
				<li>
					{#if i < trozos.length - 1}
						<Formula bind:valor={trozo.si} etiqueta="Si" primero={i === 0} />
					{:else}
						<span class="resto">En los demás casos</span>
					{/if}
					<Formula bind:valor={trozo.valor} etiqueta="vale" />
					{#if i < trozos.length - 1 && trozos.length > 2}
						<button
							type="button"
							class="discreto"
							aria-label="Quitar el trozo {i + 1}"
							onclick={() => trozos.splice(i, 1)}
						>
							Quitar
						</button>
					{/if}
				</li>
			{/each}
		</ol>
		<div class="atajos">
			<button type="button" onclick={() => trozos.splice(-1, 0, { ...PLANTILLA })}>
				Añadir un trozo
			</button>
		</div>
		<p class="nota">Se miran en orden, y vale el primero que se cumple.</p>
	{/if}

	{#each letras as l (l)}
		{const valor = $derived(ajustes[l] ?? '1')}
		{const tope = $derived(limite(valor))}
		<div class="mando">
			<code>{l}</code>
			<input
				type="range"
				min={-tope}
				max={tope}
				step="0.1"
				aria-label="Mando de {l}"
				value={valor}
				oninput={({ currentTarget }) => (ajustes[l] = redondo(currentTarget.valueAsNumber))}
				style:--lleno="{((Number(valor) + tope) / (2 * tope)) * 100}%"
			/>
			<input
				type="text"
				inputmode="decimal"
				aria-label="Valor de {l}"
				value={valor}
				oninput={({ currentTarget }) => (ajustes[l] = currentTarget.value.trim())}
			/>
		</div>
	{/each}

	<div class="vista">
		{#if puntos.some(([, y]) => y !== null)}
			<Curva curvas={[{ nombre, puntos }]} />
		{:else if problema}
			<p class="nota">
				{problema.tipo === 'NameError'
					? 'Para ver la curva, ejecuta antes el bloque que define lo que usa.'
					: `${nombre} no da ningún número entre ${desde} y ${hasta}.`}
			</p>
		{:else}
			<p class="nota espera">Aquí se dibuja la curva.</p>
		{/if}
		<div class="fila intervalo">
			<label>Ver desde <input type="number" step="any" bind:value={desde} /></label>
			<label>hasta <input type="number" step="any" bind:value={hasta} /></label>
		</div>
	</div>
</Creador>

<style>
	ol {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0.35rem 0.75rem;
		align-items: flex-start;
		padding: 0.5rem 0;
		border-top: 1px solid var(--linea);
	}
	.resto {
		flex: 1;
		min-width: min(100%, 14rem);
		align-self: center;
	}
	.mando {
		display: grid;
		grid-template-columns: 2rem minmax(4rem, 20rem) 5rem;
		gap: 0.75rem;
		align-items: center;
	}
	.mando input[type='text'] {
		width: 100%;
		text-align: right;
	}
	.nota {
		margin: 0.25rem 0;
		font-size: 0.9375rem;
	}
	/* Reserva el sitio de la curva, para que nada salte al aparecer. */
	.espera {
		height: 170px;
	}
	.intervalo {
		margin-top: 0.5rem;
	}
</style>
