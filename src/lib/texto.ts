/** Sin tildes ni mayúsculas, para que «busqueda» encuentre «búsqueda». */
export const plano = (texto: string) =>
	texto
		.normalize('NFD')
		.replace(/\p{Diacritic}/gu, '')
		.toLowerCase();

/** Si todas las palabras que se buscan están en alguno de los textos. */
export function encaja(busca: string, ...textos: string[]) {
	const donde = plano(textos.join(' '));
	return plano(busca)
		.split(/\s+/)
		.every((palabra) => donde.includes(palabra));
}

/** En un Mac los atajos son con ⌘. Solo se sabe en el navegador. */
export const enMac = () => /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Un título como dirección: «Contar cuántas veces» es «contar-cuantas-veces». */
export const ancla = (texto: string) =>
	plano(texto)
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '') || 'signo';
