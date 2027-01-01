<script lang="ts">
	import { almacen } from '#lib/almacen.svelte.ts';
	import type { Algoritmo, Bloque } from '#lib/fichas.ts';
	import Bloques from './Bloques.svelte';
	import Reto from './Reto.svelte';

	interface Props {
		id: string;
		algoritmo: Algoritmo;
		bloque: Extract<Bloque, { tipo: 'cambiar' }>;
	}
	let { id, algoritmo, bloque }: Props = $props();
</script>

<Reto
	clave={id}
	titulo="Tu reto"
	etiqueta="Tu código"
	funcion={bloque.funcion}
	inicio={bloque.inicio}
	antes={algoritmo.funcion}
	casos={bloque.casos}
	pistas={[bloque.pista]}
	solucion={bloque.solucion}
	oficial={bloque.oficial}
	tuyo={bloque.tuyo}
	resuelto={!!almacen.avance(id).resuelta}
	alResolver={() => almacen.resolver(id)}
>
	<Bloques {id} {algoritmo} bloques={bloque.despues} />
</Reto>
