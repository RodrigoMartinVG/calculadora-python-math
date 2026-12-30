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

<p class="nota">Tu reto</p>
<Reto
	clave={id}
	etiqueta="Tu código"
	inicio={bloque.inicio}
	antes={algoritmo.funcion}
	casos={bloque.casos}
	pistas={[bloque.pista]}
	solucion={bloque.solucion}
	resuelto={!!almacen.avance(id).resuelta}
	alResolver={() => almacen.resolver(id)}
>
	<Bloques {id} {algoritmo} bloques={bloque.despues} />
</Reto>
