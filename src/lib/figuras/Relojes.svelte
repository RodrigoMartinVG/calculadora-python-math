<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import { lista } from './numeros.ts';
	import Reloj, { type Marca } from './Reloj.svelte';

	/** desde_restos: un reloj por condición. Los ya arreglados dan vueltas enteras y no se mueven. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const paso = $derived(recorrido.pasos[actual]!);
	const v = $derived(paso.variables);
	const primero = $derived(recorrido.pasos[0]!.variables);
	const horas = $derived(lista(primero.modulos).map(Number));
	const restos = $derived(
		lista(primero.restos).map((resto, k) => ((Number(resto) % horas[k]!) + horas[k]!) % horas[k]!)
	);
	const x = $derived(Number(v.x ?? 0));
	const fin = $derived(paso.devuelve !== undefined && !recorrido.error);
	/** El que no se puede arreglar: no hay inverso, y la cuenta se detiene. */
	const roto = $derived(paso.devuelve !== undefined && !!recorrido.error);
	/** Las horas por las que pasa un reloj con esos saltos. */
	const pasa = $derived((k: number) =>
		Array.from({ length: horas[k]! }, (_, i) => (x + i * Number(v.salto)) % horas[k]!)
	);
	/** Los que ya marcan su hora y no se van a volver a mover. */
	const hechos = $derived(
		recorrido.pasos.slice(0, actual).filter(({ linea }) => linea === 6).length
	);
	const marcas = $derived((k: number) => {
		const [hora, meta] = [x % horas[k]!, restos[k]!];
		return new Map<number, Marca>([
			[meta, 'meta'],
			...(roto && k === hechos ? pasa(k).map((h): [number, Marca] => [h, 'vista']) : []),
			...(hora === meta || k < hechos ? [] : [[hora, 'vista'] as [number, Marca]]),
			...(hora === meta ? [[hora, 'ahora'] as [number, Marca]] : [])
		]);
	});
	const poner = (k: number, hora: number) =>
		alCambiar?.(
			[`[${restos.map((resto, i) => (i === k ? hora : resto)).join(', ')}]`, primero.modulos!],
			fin
		);
</script>

<div class="cuenta">
	<span>x = <b>{x}</b></span>
	<span>
		salta de <b>{alElegir ? '?' : (v.salto ?? 1)}</b> en <b>{alElegir ? '?' : (v.salto ?? 1)}</b>
	</span>
</div>
<div class="relojes" style:--minimo="{Math.max(...horas) > 9 ? 9 : 5.75}rem">
	{#each horas as cuantas, k (k)}
		<div class={['uno', { hecho: k < hechos || fin, toca: k === hechos && !fin }]}>
			<Reloj
				horas={cuantas}
				dice="Reloj de {cuantas} horas: marca {x % cuantas} y tiene que marcar {restos[k]}"
				lado={150}
				marcas={marcas(k)}
				aguja={x}
				alTocar={alCambiar && ((hora) => poner(k, hora))}
			/>
			<span>de {cuantas}</span>
		</div>
	{/each}
</div>
<p>
	{#if fin}
		Todos marcan lo suyo.
	{:else if roto}
		En el de {horas[hechos]}, con saltos de {v.salto},
		{#if pasa(hechos).includes(restos[hechos]!)}
			sí se pasa por el {restos[hechos]}, pero la cuenta no lo encuentra: en ese reloj no se puede
			dividir entre {v.salto}.
		{:else}
			no se pasa nunca por el {restos[hechos]}.
		{/if}
	{/if}
	{#if alCambiar}Toca una hora para cambiar la que tiene que marcar.{/if}
</p>

<style>
	.cuenta {
		display: flex;
		justify-content: center;
		gap: 1.5rem;
		margin-bottom: 0.875rem;
		font: 0.8125rem var(--mono);
		color: var(--gris);
	}
	b {
		font-weight: 500;
		color: var(--texto);
	}
	.relojes {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(var(--minimo), 1fr));
		gap: 0.5rem;
	}
	.uno {
		padding: 0.5rem;
		text-align: center;
		border: 1px solid var(--linea);
		border-radius: 6px;
		transition: border-color 0.3s;
	}
	.uno > span {
		font-size: 0.75rem;
		color: var(--gris);
	}
	.toca {
		border-color: var(--gris);
	}
	.hecho {
		border-color: var(--acento);
	}
	p {
		min-height: 2.625rem;
		margin: 0.75rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
</style>
