import { resolve } from '$app/paths';

/** La dirección de una página de Consulta: `math` está en /consulta/libreria/math. */
export const direccion = (ruta: string) => `${resolve('/consulta')}/${ruta}`;

/**
 * Pone la dirección a los enlaces de un texto, que vienen marcados con una @. Los que empiezan con
 * una barra, como `/tour`, salen de Consulta.
 */
export const enlazar = (html: string) =>
	html
		.replaceAll('href="@/', `href="${resolve('/')}`)
		.replaceAll('href="@', `href="${direccion('')}`);

/** Abre lo que se busca dentro de una página, y lo pone a la vista. */
export function abrirAncla(donde: ParentNode, id: string) {
	const hallado = id && donde.querySelector(`#${CSS.escape(id)}`);
	if (!hallado) return;
	const plegado = hallado.closest('details');
	if (plegado) plegado.open = true;
	hallado.scrollIntoView({ block: 'start' });
}
