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
