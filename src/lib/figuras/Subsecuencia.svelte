<script lang="ts">
	import Cuadricula, { type Celda, type Lugar } from './Cuadricula.svelte';
	import type { PropsFigura } from './figuras.ts';
	import { matriz, sinComillas } from './numeros.ts';

	/** subsecuencia: la tabla se rellena, y después se vuelve por ella para saber qué letras son. */
	let { recorrido, actual }: PropsFigura = $props();

	let ancho = $state(0);
	const paso = $derived(recorrido.pasos[actual]!);
	const [a, b] = $derived.by(() => {
		const { a, b } = recorrido.pasos[0]!.variables;
		return [[...sinComillas(a)], [...sinComillas(b)]] as const;
	});
	const fin = $derived(paso.devuelve !== undefined);
	const vuelve = $derived(fin || paso.linea >= 10);
	const lugar = ({ i, j }: Record<string, string>): Lugar => [Number(i), Number(j)];

	const celdas = $derived.by(() => {
		const largo = matriz(paso.variables.largo);
		const tabla = Array.from({ length: a.length + 1 }, (_, i) =>
			Array.from({ length: b.length + 1 }, (_, j): Celda =>
				(largo.length && (!i || !j)) || vuelve ? { texto: largo[i]?.[j], estado: 'hecha' } : {}
			)
		);
		const poner = ([i, j]: Lugar, estado: Celda['estado']) => {
			tabla[i]![j] = { texto: largo[i]?.[j], estado };
		};
		if (!vuelve)
			for (const { linea, variables } of recorrido.pasos.slice(0, actual))
				if (linea === 6 || linea === 8) poner(lugar(variables), 'hecha');
		for (const [i, j] of quedan) poner([i, j], 'resultado');
		const { linea, variables } = paso;
		const [i, j] = lugar(variables);
		if (linea === 6) poner([i - 1, j - 1], 'usada');
		if (linea === 8 || linea === 15) {
			poner([i - 1, j], 'usada');
			poner([i, j - 1], 'usada');
		}
		if ([5, 6, 8].includes(linea)) tabla[i]![j] = { estado: 'ahora' };
		if (linea >= 10 && linea < 19) poner([i, j], linea === 14 ? 'resultado' : 'ahora');
		return tabla;
	});

	/** Los pasos de la vuelta que ya se han dado. */
	const vuelta = $derived(recorrido.pasos.slice(0, actual + 1).filter(({ linea }) => linea >= 10));
	const camino = $derived(
		vuelta.filter(({ linea }) => linea === 11).map(({ variables }) => lugar(variables))
	);
	const quedan = $derived(
		vuelta.filter(({ linea }) => linea === 14).map(({ variables }) => lugar(variables))
	);
	/** Lo que se escribe al volver, del final al principio: qué se queda, qué sobra y qué es nuevo. */
	const cambios = $derived.by(() => {
		const marcas: { signo: string; letra: string }[] = [];
		const poner = (signo: string, letra: string | undefined) =>
			marcas.unshift({ signo, letra: letra ?? '' });
		for (const { linea, variables } of vuelta) {
			const [i, j] = lugar(variables);
			if (linea === 14) poner(' ', a[i - 1]);
			if (linea === 16) poner('−', a[i - 1]);
			if (linea === 18) poner('+', b[j - 1]);
		}
		if (vuelta.some(({ linea }) => linea === 19)) {
			const [i, j] = lugar(paso.variables);
			for (let k = j; k > 0; k--) poner('+', b[k - 1]);
			for (let k = i; k > 0; k--) poner('−', a[k - 1]);
		}
		return marcas;
	});
	const comun = $derived(sinComillas(recorrido.pasos.at(-1)!.variables.comun));
	const renglones = $derived(
		Math.ceil(((a.length + b.length - comun.length) * 26) / Math.max(26, ancho))
	);
</script>

<div
	bind:clientWidth={ancho}
	role="img"
	aria-label="Tabla con una fila por letra de «{a.join('')}» y una columna por letra de «{b.join(
		''
	)}». {vuelve
		? `Al volver ha escrito: ${cambios.map(({ signo, letra }) => `${signo.trim()}${letra}`).join(' ')}`
		: `Casillas rellenas: ${celdas.flat().filter(({ texto }) => texto).length}`}."
>
	<Cuadricula
		filas={['·', ...a]}
		columnas={['·', ...b]}
		{celdas}
		deFilas="a"
		deColumnas="b"
		{camino}
		{ancho}
	/>
	<div class="cambios" style:min-height="{renglones * 32}px">
		{#each cambios as { signo, letra }, k (cambios.length - k)}
			<span class={{ sale: signo === '−', entra: signo === '+' }}>
				<small>{signo}</small>{letra}
			</span>
		{/each}
	</div>
</div>

<style>
	.cambios {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 4px;
		margin-top: 0.75rem;
	}
	span {
		display: grid;
		justify-items: center;
		width: 22px;
		height: 28px;
		font: 500 0.8125rem/1 var(--mono);
		white-space: pre;
		color: var(--sobre-acento);
		background: var(--acento);
		border: 1px solid var(--acento);
		border-radius: 4px;
	}
	small {
		font: 500 0.6875rem/0.75rem var(--mono);
	}
	.sale {
		color: var(--gris);
		background: none;
		border-color: var(--linea);
	}
	.entra {
		color: var(--texto);
		background: none;
		border-color: var(--texto);
	}
</style>
