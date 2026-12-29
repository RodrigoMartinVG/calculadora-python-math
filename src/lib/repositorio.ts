export const REPOSITORIO = 'https://github.com/RodrigoMartinVG/calculadora-python-math';

/** Abre un issue con la ficha y el paso ya escritos. */
export function enlaceNoEntendi(ficha: string, paso: string) {
	const datos = new URLSearchParams({
		template: 'no-entendi.yml',
		title: `No entendí: ${ficha}, ${paso}`,
		ficha,
		paso
	});
	return `${REPOSITORIO}/issues/new?${datos}`;
}
