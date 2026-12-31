<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';

	/** ordenar_enlazando: las cajas no se mueven de donde llegaron. Solo cambian las flechas. */
	let { recorrido, actual, dicha, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const numeros = $derived(lista(recorrido.pasos[0]!.variables.numeros));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);

	interface Estado {
		/** A qué caja apunta cada una de las que ya existen. `null` si a ninguna. */
		flechas: (number | null)[];
		primero: number | null;
		nodo: number | null;
		antes: number | null;
	}
	/** Dentro de `poner_en_orden` no se ve el primero de la sala, pero es el mismo que recibió. */
	const estados = $derived(
		recorrido.pasos.map(({ objetos }): Estado => ({
			flechas: (objetos?.todos ?? []).map(({ datos }) =>
				typeof datos.siguiente === 'number' ? datos.siguiente : null
			),
			primero: objetos?.variables.primero ?? null,
			nodo: objetos?.variables.nodo ?? null,
			antes: objetos?.variables.antes ?? null
		}))
	);
	/** El fallo: con el último ya en su caja, primero se cambia la flecha del de delante. */
	let alReves = $derived(recorrido && false);
	const ultimo = $derived(estados.findLastIndex((_, i) => recorrido.pasos[i]!.linea === 13));
	const fallo = $derived.by((): Estado | null => {
		const { flechas, primero, antes } = estados[ultimo] ?? {};
		if (!flechas || antes == null || flechas.length !== numeros.length) return null;
		const nuevo = flechas.length - 1;
		return {
			flechas: flechas.map((a, i) => (i === antes || i === nuevo ? nuevo : a)),
			primero: primero ?? null,
			nodo: null,
			antes: null
		};
	});
	const e = $derived(alReves && fallo ? fallo : estados[actual]!);
	const previo = $derived(alReves ? estados[ultimo]! : (estados[actual - 1] ?? estados[actual]!));
	/** A las que se llega desde el primero. */
	const alcanza = $derived.by(() => {
		const vistas = new Set<number>();
		for (let i = e.primero; i !== null && !vistas.has(i); i = e.flechas[i]!) vistas.add(i);
		return vistas;
	});
	const perdidas = $derived(alReves ? numeros.filter((_, i) => !alcanza.has(i)) : []);
	/** El que se está colocando: ya ha llegado, y aún no tiene caja. */
	const llega = $derived(paso.linea === 26 || alElegir ? null : e.flechas.length);
	const colocando = $derived([27, 8].includes(paso.linea) && !alReves ? llega : null);

	const PASO = 56;
	const LADO = 38;
	const centro = (i: number) => i * PASO + PASO / 2;
	const mayor = $derived(
		Math.max(
			1,
			...estados.flatMap(({ flechas }) => flechas.map((a, i) => (a === null ? 0 : Math.abs(a - i))))
		)
	);
	const alto = $derived((salto: number) => 14 + (salto / mayor) * 34);
	const HUECO = 58;
	/** Hacia la derecha, por arriba. Hacia la izquierda, por abajo. */
	const trazo = $derived((de: number, a: number) => {
		if (de === a) {
			const [x, y] = [centro(de), HUECO];
			return `M${x - 9} ${y}C${x - 22} ${y - 34} ${x + 22} ${y - 34} ${x + 9} ${y - 1}`;
		}
		const [y, sube] = a > de ? [HUECO, -1] : [HUECO + LADO, 1];
		const [x1, x2] = [centro(de) + 8 * -sube, centro(a) - 8 * -sube];
		const cima = y + sube * alto(Math.abs(a - de)) * 1.33;
		return `M${x1} ${y}C${x1} ${cima} ${x2} ${cima} ${x2} ${y + sube}`;
	});
	const ancho = $derived(numeros.length * PASO);
	const altura = HUECO * 2 + LADO + 20;
	const id = $props.id();
	const rotulo = $derived((i: number) =>
		[
			i === e.primero && 'primero',
			!alReves && i === e.antes && 'antes',
			!alReves && i === e.nodo && 'nodo'
		].filter(Boolean)
	);
	const primera = (i: number) =>
		alCambiar?.([`[${[numeros[i], ...numeros.filter((_, k) => k !== i)].join(', ')}]`], fin);
</script>

<div class="rueda">
	<div class="cadena" style:width="{ancho}px" style:height="{altura}px">
		<svg width={ancho} height={altura} aria-hidden="true">
			<defs>
				{#each ['punta', 'punta-ahora'] as cual (cual)}
					<marker
						id="{id}-{cual}"
						class={cual}
						viewBox="0 0 6 6"
						refX="5"
						refY="3"
						markerWidth="7"
						markerHeight="7"
						orient="auto"
					>
						<path d="M0 0L6 3L0 6z" />
					</marker>
				{/each}
			</defs>
			{#each e.flechas as a, i (i)}
				{#if a !== null}
					{@const nueva = i >= previo.flechas.length || previo.flechas[i] !== a}
					{#key a}
						<path
							class={['flecha', { nueva: nueva && !fin, suelta: !alcanza.has(i) && alReves }]}
							d={trazo(i, a)}
							marker-end="url(#{id}-{nueva && !fin ? 'punta-ahora' : 'punta'})"
						/>
					{/key}
				{/if}
			{/each}
		</svg>
		{#each numeros as numero, i (i)}
			{@const hay = i < e.flechas.length}
			{@const toca = alElegir ? hay : !!alCambiar && i > 0}
			<svelte:element
				this={toca ? 'button' : 'span'}
				type={toca ? 'button' : undefined}
				role={toca ? 'button' : undefined}
				tabindex={toca ? 0 : undefined}
				class={[
					'caja',
					{
						hay,
						mira: hay && i === e.nodo && !alReves,
						viene: i === colocando,
						dicha: !!alElegir && numero === dicha,
						perdida: alReves && !alcanza.has(i)
					}
				]}
				style:left="{centro(i) - LADO / 2}px"
				style:top="{HUECO}px"
				aria-label={alElegir ? numero : toca ? `Que el ${numero} llegue el primero` : undefined}
				onclick={toca ? () => (alElegir ? alElegir(numero) : primera(i)) : undefined}
			>
				{numero}
				{#if hay && e.flechas[i] === null}<i title="No apunta a nadie"></i>{/if}
			</svelte:element>
			{#if rotulo(i).length}
				<code style:left="{centro(i)}px" style:top="{HUECO + LADO + 3}px">
					{#each rotulo(i) as nombre (nombre)}<span>{nombre}</span>{/each}
				</code>
			{/if}
		{/each}
	</div>
</div>
<p>
	{#if alReves && fallo}
		{#if perdidas.length}
			A {perdidas.join(', ')} ya no {perdidas.length === 1 ? 'lo' : 'los'} apunta nadie: están perdidos.
			Y el {numeros.at(-1)} se apunta a sí mismo.
		{:else}
			El {numeros.at(-1)} se apunta a sí mismo: quien siga las flechas no acabará nunca.
		{/if}
	{:else if alElegir}
		Toca el que va justo delante.
	{:else if fin}
		Sigue las flechas desde <code class="dentro">primero</code>: están en orden.
	{:else}
		Por arriba, las flechas que van hacia la derecha. Por abajo, las que vuelven.
	{/if}
</p>
{#if fin && fallo}
	<div class="orden">
		<button type="button" aria-pressed={alReves} onclick={() => (alReves = !alReves)}>
			{alReves ? 'Volver al orden bueno' : 'Cambiar las dos flechas en el otro orden'}
		</button>
	</div>
{/if}

<style>
	.rueda {
		overflow-x: auto;
	}
	.cadena {
		position: relative;
		margin-inline: auto;
	}
	svg {
		position: absolute;
		inset: 0;
	}
	.flecha {
		fill: none;
		stroke: var(--gris);
		stroke-width: 1.25;
		animation: aparecer 0.4s;
	}
	.flecha.nueva {
		stroke: var(--acento);
		stroke-width: 1.75;
	}
	.flecha.suelta {
		stroke: var(--mal);
		stroke-dasharray: 4 3;
	}
	marker {
		fill: var(--gris);
	}
	.punta-ahora {
		fill: var(--acento);
	}
	.caja {
		position: absolute;
		display: grid;
		place-items: center;
		width: 38px;
		height: 38px;
		min-height: 0;
		padding: 0;
		font: 500 0.875rem var(--mono);
		color: var(--gris);
		background: none;
		border: 1px dashed var(--tenue);
		border-radius: 6px;
		transition:
			background 0.3s,
			border-color 0.3s,
			color 0.3s;
	}
	.hay {
		color: var(--texto);
		background: var(--papel);
		border: 1px solid var(--gris);
	}
	button.caja:hover {
		border-color: var(--acento);
	}
	.viene {
		color: var(--texto);
		border-color: var(--acento);
	}
	.mira {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.dicha {
		border: 1.5px dashed var(--acento);
	}
	.perdida {
		color: var(--mal);
		border: 1px dashed var(--mal);
	}
	/* La última de la cadena: su flecha no va a ningún sitio. */
	i {
		position: absolute;
		right: -7px;
		width: 6px;
		height: 14px;
		border: solid var(--gris);
		border-width: 0 1.5px 0 0;
	}
	i::before {
		content: '';
		position: absolute;
		top: 6px;
		width: 6px;
		border-top: 1.5px solid var(--gris);
	}
	code {
		position: absolute;
		display: grid;
		justify-items: center;
		padding: 0 0.125rem;
		font-size: 0.6875rem;
		line-height: 1.15;
		color: var(--texto);
		background: var(--papel);
		transform: translateX(-50%);
	}
	code.dentro {
		position: static;
		display: inline;
		transform: none;
	}
	p {
		min-height: 2.625rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.orden {
		display: flex;
		justify-content: center;
		margin-top: 0.5rem;
	}
	.orden button {
		font-size: 0.8125rem;
	}
	@keyframes aparecer {
		from {
			opacity: 0;
		}
	}
</style>
