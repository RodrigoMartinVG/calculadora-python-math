<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { cifras, elevar } from './numeros.ts';
	import Reloj, { type Marca } from './Reloj.svelte';
	import Tamano from './Tamano.svelte';

	/** crear_claves: las dos claves, y un número que se cierra con una y se abre con la otra. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const fin = $derived(paso.devuelve !== undefined);
	const [p, q] = $derived([Number(primero.p), Number(primero.q)]);
	const [n, e, d] = $derived([v.n, v.e, v.d]);
	const horas = $derived(Number(n ?? p * q));

	let numero = $state(4);
	/** Con cuál se abre: la privada, o la pública, para ver que no vale. */
	let conPublica = $state(false);
	const dentro = $derived(numero % horas);
	const cerrado = $derived(
		fin && e ? Number(elevar(BigInt(dentro), BigInt(e), BigInt(horas))) : null
	);
	const abre = $derived(conPublica ? e : d);
	const abierto = $derived(
		cerrado !== null && abre ? Number(elevar(BigInt(cerrado), BigInt(abre), BigInt(horas))) : null
	);
	const marcas = (de: number, a: number | null) =>
		new Map<number, Marca>([
			[de, 'vista'],
			...(a === null ? [] : [[a, 'ahora'] as [number, Marca]])
		]);
	const sabe = $derived([
		{ que: 'El reloj', cuanto: n, quien: 'público' },
		{ que: 'Cierra', cuanto: e, quien: 'público' },
		{ que: 'Abre', cuanto: d, quien: 'solo tú' },
		{ que: 'La vuelta', cuanto: v.vuelta, quien: 'se borra' }
	]);
</script>

<dl>
	{#each sabe as { que, cuanto, quien } (que)}
		<div class={{ secreto: quien === 'solo tú' && cuanto && !alElegir }}>
			<dt>{que}</dt>
			<dd>{cuanto === undefined ? '—' : cifras(Number(cuanto))}</dd>
			<dd class="quien">{cuanto === undefined || alElegir ? '' : quien}</dd>
		</div>
	{/each}
</dl>

<div class="relojes">
	<div class="uno">
		<p class="titulo">Cerrar{fin ? `: elevar a ${cifras(Number(e))}` : ''}</p>
		<Reloj
			{horas}
			dice={cerrado === null
				? `Un reloj de ${horas} horas`
				: `El ${dentro} se cierra en el ${cerrado}`}
			lado={250}
			marcas={fin ? marcas(dentro, cerrado) : new Map()}
			saltos={cerrado === null ? [] : [{ de: dentro, a: cerrado, ahora: true }]}
			alTocar={fin && horas <= 40 ? (hora) => (numero = hora) : undefined}
		/>
		<p>{cerrado === null ? '' : `${cifras(dentro)} → ${cifras(cerrado)}`}</p>
	</div>
	<div class="uno">
		<p class="titulo">Abrir{fin ? `: elevar a ${cifras(Number(abre))}` : ''}</p>
		<Reloj
			{horas}
			dice={abierto === null
				? `Un reloj de ${horas} horas`
				: `El ${cerrado} se abre en el ${abierto}`}
			lado={250}
			marcas={fin ? marcas(cerrado!, abierto) : new Map()}
			saltos={abierto === null ? [] : [{ de: cerrado!, a: abierto, ahora: true }]}
		/>
		<p class={{ mal: abierto !== null && abierto !== dentro }}>
			{#if abierto !== null}
				{cifras(cerrado!)} → {cifras(abierto)}. {abierto === dentro
					? 'Ha vuelto.'
					: 'No es lo que había.'}
			{/if}
		</p>
	</div>
</div>
{#if fin}
	<div class="mandos">
		<Tamano
			que="Número"
			tamanos={[2, 4, 5, 11, 30]}
			elegido={dentro}
			alElegir={(cual) => (numero = cual)}
		/>
		<Tamano
			que="Abrir con la"
			tamanos={[0, 1]}
			elegido={Number(conPublica)}
			escribir={(cual) => (cual ? 'pública' : 'privada')}
			alElegir={(cual) => (conPublica = cual === 1)}
		/>
	</div>
{:else if alCambiar}
	<p>Con las dos claves hechas, aquí se cierra un número y se vuelve a abrir.</p>
{/if}

<style>
	dl {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 0.375rem;
		margin: 0 0 0.875rem;
	}
	dl div {
		min-width: 0;
		padding: 0.375rem 0.5rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.secreto {
		border-color: var(--acento);
	}
	dd {
		margin: 0;
		overflow-wrap: anywhere;
		font: 500 0.875rem var(--mono);
	}
	dt,
	.quien {
		font-size: 0.6875rem;
		color: var(--gris);
	}
	.quien {
		min-height: 1.5em;
		font-family: inherit;
		font-weight: 400;
		line-height: 1.5;
	}
	.secreto dd {
		color: var(--acento);
	}
	.relojes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
		gap: 0.75rem;
	}
	.uno {
		min-width: 0;
		padding: 0.625rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.titulo {
		min-height: 0;
		margin: 0 0 0.5rem;
		font-size: 0.75rem;
		font-weight: 500;
		text-align: center;
		color: var(--gris);
	}
	p {
		min-height: 1.25rem;
		margin: 0.5rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.mal {
		color: var(--mal);
	}
	.mandos {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		column-gap: 1.5rem;
	}
</style>
