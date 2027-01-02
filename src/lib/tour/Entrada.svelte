<script lang="ts">
	import ArrowRight from '@lucide/svelte/icons/arrow-right';
	import Check from '@lucide/svelte/icons/check';
	import Signpost from '@lucide/svelte/icons/signpost';
	import { resolve } from '$app/paths';
	import { almacen } from '#lib/almacen.svelte.ts';
	import { porDonde, porPartes, type BloqueBreve } from './tour.ts';

	/** La puerta del tour, igual en la portada y en Aprender. */
	let { bloques }: { bloques: BloqueBreve[] } = $props();

	const paginas = $derived(bloques.flatMap(({ paginas }) => paginas));
	const sigue = $derived(porDonde(paginas, almacen.tour));
	const empezado = $derived(!!almacen.tour.ultima);
	const partes = $derived(
		porPartes(bloques).map(({ parte, bloques }) => {
			const suyas = bloques.flatMap(({ paginas }) => paginas);
			const van = suyas.filter(({ id }) => almacen.tour.hechas.includes(id)).length;
			return { parte, van, son: suyas.length };
		})
	);
</script>

{#if sigue}
	<section class="pieza" aria-label="El tour de Python">
		<div class="cuenta">
			<p class="zona"><Signpost />Tour</p>
			<h2>{empezado || almacen.ultima ? 'El tour de Python' : '¿No has programado nunca?'}</h2>
			<p>
				{#if empezado}
					Una idea por página, con un código que se ejecuta ahí mismo y una sola cosa que hacer.
				{:else}
					El <strong>tour de Python</strong> te enseña desde cero, una idea por página. Cada una trae
					un código que se ejecuta ahí mismo, y cada bloque acaba con un programa que escribes tú.
				{/if}
			</p>
			<ul>
				{#each partes as { parte, van, son } (parte)}
					<li>
						<span>{parte}</span>
						<span class="van">
							{#if van === son}<Check />Hecho
							{:else}{van ? `${van} de ` : ''}{son} páginas{/if}
						</span>
					</li>
				{/each}
			</ul>
			<div class="fila">
				<a class="boton" href={resolve('/tour/[pagina]', { pagina: sigue.id })}>
					<span>
						{#if empezado}Seguir con <b>{sigue.titulo}</b>{:else}Empezar el tour{/if}
					</span>
					<ArrowRight />
				</a>
				<a class="todas" href={resolve('/tour')}>Ver todas las páginas</a>
			</div>
		</div>
		<!-- Una página en pequeño: lo que se lee, lo que se ejecuta y lo que se pide. -->
		<div class="muestra" aria-hidden="true">
			<div class="pieza">
				<code><i>segundos</i> = <b>500</b></code>
				<code><i>minutos</i> = <i>segundos</i> // <b>60</b></code>
				<code><i>segundos</i> = <i>segundos</i> % <b>60</b></code>
				<code>print(<i>minutos</i>, <i>segundos</i>)</code>
				<p>¿Qué va a salir?</p>
				<div class="opciones">
					<span>8 500</span><span class="elegida">8 20</span><span>0 20</span>
				</div>
			</div>
		</div>
	</section>
{:else}
	<p class="nota hecho">
		<Check />Has hecho <a href={resolve('/tour')}>el tour de Python</a>. Sus páginas siguen ahí para
		repasar.
	</p>
{/if}

<style>
	section {
		display: grid;
		grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr);
		margin-top: clamp(2rem, 5vh, 3rem);
		overflow: clip;
	}
	.cuenta {
		padding: 1.25rem 1.5rem 1.5rem;
	}
	.zona {
		display: flex;
		gap: 0.4rem;
		align-items: center;
		margin: 0;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.zona > :global(.lucide-icon) {
		color: var(--acento);
	}
	h2 {
		margin: 0.35rem 0 0;
		font-size: 1.375rem;
	}
	h2 + p {
		max-width: 34rem;
		margin: 0.5rem 0 0;
	}
	ul {
		margin: 1rem 0 0;
		padding: 0;
		list-style: none;
	}
	li {
		display: flex;
		flex-wrap: wrap;
		gap: 0 1rem;
		justify-content: space-between;
		padding: 0.45rem 0;
		font-size: 0.9375rem;
		border-top: 1px solid var(--linea);
	}
	.van {
		display: flex;
		gap: 0.3rem;
		align-items: center;
		color: var(--gris);
	}
	.van > :global(.lucide-icon),
	.hecho > :global(.lucide-icon) {
		color: var(--bien);
	}
	.fila {
		gap: 0.5rem 1.25rem;
		margin-top: 1rem;
	}
	.todas {
		padding: 0.5rem 0;
		font-size: 0.9375rem;
	}
	.muestra {
		display: grid;
		place-items: center;
		padding: 1.5rem;
		background: var(--resultado);
		border-left: 1px solid var(--linea);
	}
	.muestra .pieza {
		width: min(100%, 17rem);
		padding: 0.9rem 1rem 1rem;
	}
	.muestra code {
		display: block;
		font-size: 0.875rem;
		line-height: 1.7;
	}
	.muestra i {
		font-style: normal;
	}
	.muestra b {
		font-weight: 400;
		color: var(--numero);
	}
	.muestra p {
		margin: 0.75rem 0 0.5rem;
		font-size: 0.875rem;
	}
	.opciones {
		display: flex;
		gap: 0.4rem;
		font: 0.875rem var(--mono);
	}
	.opciones span {
		padding: 0.3rem 0.7rem;
		border: 1px solid var(--linea);
		border-radius: 6px;
	}
	.opciones .elegida {
		background: var(--tinte);
		border-color: var(--acento);
	}
	.hecho {
		display: flex;
		gap: 0.4rem;
		align-items: baseline;
		margin-top: 1.5rem;
	}
	.hecho > :global(.lucide-icon) {
		align-self: center;
	}
	@media (max-width: 48rem) {
		section {
			grid-template-columns: minmax(0, 1fr);
		}
		.cuenta {
			padding: 1.1rem 1.25rem 1.25rem;
		}
		.muestra {
			display: none;
		}
	}
</style>
