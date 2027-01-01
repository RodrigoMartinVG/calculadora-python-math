<script lang="ts">
	import type { PropsFigura } from './figuras.ts';
	import {
		altura,
		cambiarSigno,
		colocar,
		escribirFormula,
		esSigno,
		hojas,
		leerFormula,
		type Parte,
		todas
	} from './formula.ts';
	import { sinComillas } from './numeros.ts';
	import Nudos from './Nudos.svelte';

	/** simplificar: el árbol se encoge desde abajo, según termina cada llamada. */
	let { recorrido, actual, alElegir, alCambiar }: PropsFigura = $props();

	const entera = $derived(leerFormula(sinComillas(recorrido.pasos[0]!.variables.e))!);
	const llamadas = $derived(recorrido.llamadas ?? []);
	const paso = $derived(recorrido.pasos[actual]!);
	const fin = $derived(paso.devuelve !== undefined && paso.llamada === 0 && !recorrido.error);

	/** De qué parte se encarga cada llamada: la primera que hace una es su lado izquierdo. */
	const suyas = $derived.by(() => {
		const hechas = llamadas.map(() => 0);
		const partes: Parte[] = [];
		for (const { madre } of llamadas)
			partes.push(madre === null ? entera : partes[madre]!.lados[hechas[madre]!++]!);
		return partes;
	});
	/** Cada parte ya terminada, cambiada por lo que ha quedado de ella. */
	const queda = $derived.by(() => {
		const dio = new Map<number, string>();
		for (const [i, { sale, devuelve }] of llamadas.entries())
			if ((fin || (sale !== null && sale <= actual)) && devuelve !== null)
				dio.set(suyas[i]!.id, sinComillas(devuelve));
		const mirar = (parte: Parte): Parte => {
			const lados = parte.lados.map(mirar);
			const nueva = { ...parte, lados };
			const da = dio.get(parte.id);
			if (da === undefined || !lados.length) return nueva;
			const escrita = leerFormula(da);
			const igual = (otra: Parte) =>
				!!escrita && escribirFormula(otra) === escribirFormula(escrita);
			// O se queda igual, o de los dos lados queda uno, o sale un número nuevo.
			return igual(nueva) ? nueva : (lados.find(igual) ?? { id: parte.id, texto: da, lados: [] });
		};
		return mirar(entera);
	});
	const aqui = $derived(suyas[paso.llamada ?? 0]!.id);
	const ahora = $derived(todas(queda).some(({ id }) => id === aqui));
	const dibujo = $derived(
		colocar(
			queda,
			({ id }) =>
				fin && id === queda.id ? 'resultado' : id === aqui && ahora ? 'ahora' : undefined,
			hojas(entera)
		)
	);
	const antes = $derived(todas(entera).length);
	const despues = $derived(todas(queda).length);
</script>

<Nudos
	nudos={dibujo.nudos}
	uniones={dibujo.uniones}
	pisos={altura(entera)}
	sitios={hojas(entera) * 1.3}
	dice="Queda {escribirFormula(queda)}"
	alTocar={alCambiar && !alElegir && despues === antes
		? (texto, id) => {
				if (esSigno(texto))
					alCambiar([JSON.stringify(escribirFormula(cambiarSigno(entera, id)))], fin);
			}
		: undefined}
/>
<p class="formula">{escribirFormula(queda)}</p>
<p>
	{#if despues < antes}
		Tenía {antes} piezas, y {despues === 1 ? 'queda una' : `quedan ${despues}`}.
	{:else}
		Tiene {antes}
		{antes === 1 ? 'pieza' : 'piezas'}.{alCambiar ? ' Toca un signo para cambiarlo.' : ''}
	{/if}
</p>

<style>
	p {
		margin: 0.25rem 0 0;
		text-align: center;
		font-size: 0.8125rem;
		color: var(--gris);
	}
	.formula {
		margin-top: 1rem;
		font: 500 0.875rem/1.5 var(--mono);
		color: var(--texto);
	}
</style>
