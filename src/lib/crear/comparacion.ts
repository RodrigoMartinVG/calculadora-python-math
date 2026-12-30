/** Medir dos funciones que hacen lo mismo, con los mismos datos y cada vez con más. */

export type Datos = 'azar' | 'ordenada' | 'reves' | 'buscar' | 'numero';
/** Qué recibe cada función: cómo se preparan los datos y cómo se la llama. */
export const DATOS: Record<Datos, { texto: string; prepara: string; llama: string }> = {
	azar: {
		texto: 'Una lista al azar',
		prepara: '[random.random() for _ in range(n)]',
		llama: '(datos)'
	},
	ordenada: { texto: 'Una lista ordenada', prepara: 'list(range(n))', llama: '(datos)' },
	reves: { texto: 'Una lista al revés', prepara: 'list(range(n, 0, -1))', llama: '(datos)' },
	buscar: {
		texto: 'Una lista ordenada y qué buscar',
		prepara: 'list(range(n))',
		llama: '(datos, n - 1)'
	},
	numero: { texto: 'Un número', prepara: 'n', llama: '(n)' }
};

/** Parejas de las que se ve bien la diferencia. */
export const PAREJAS: { texto: string; dos: [string, string]; datos: Datos; cuantos: string }[] = [
	{ texto: 'Ordenar', dos: ['insercion', 'sorted'], datos: 'azar', cuantos: '200, 400, 800, 1600' },
	{
		texto: 'Buscar',
		dos: ['buscar', 'buscar_ordenada'],
		datos: 'buscar',
		cuantos: '20000, 40000, 80000, 160000'
	},
	{
		texto: 'Raíz cuadrada',
		dos: ['raiz_de_uno_en_uno', 'raiz'],
		datos: 'numero',
		cuantos: '1000000, 100000000, 10000000000'
	}
];

interface Comparacion {
	dos: [string, string];
	datos: Datos;
	cuantos: number[];
	/** Con una gráfica de matplotlib o escrito, línea a línea. */
	grafica: boolean;
}

/** El código que las mide. La lista se copia, por si alguna la ordena en su sitio. */
export function escribirComparacion({ dos, datos, cuantos, grafica }: Comparacion) {
	const { prepara, llama } = DATOS[datos];
	const conLista = datos !== 'numero';
	const lista = `[${cuantos.join(', ')}]`;
	const medir = (guarda: string[]) => [
		`for n in ${grafica ? 'cuantos' : lista}:`,
		...(conLista ? [`    lista = ${prepara}`] : []),
		`    for funcion in [${dos.join(', ')}]:`,
		...(conLista ? ['        datos = list(lista)  # una copia para cada una'] : []),
		'        antes = time.perf_counter()',
		`        funcion${llama}`,
		'        ms = (time.perf_counter() - antes) * 1000',
		...guarda
	];
	if (!grafica) return medir(['        print(n, funcion.__name__, f"{ms:.2f} ms")']).join('\n');
	return [
		`cuantos = ${lista}`,
		`tiempos = {${dos.map((f) => `"${f}": []`).join(', ')}}`,
		...medir(['        tiempos[funcion.__name__].append(ms)']),
		'',
		'for nombre, ms in tiempos.items():',
		'    plt.plot(cuantos, ms, "o-", label=nombre)',
		`plt.xlabel("${conLista ? 'elementos de la lista' : 'n'}")`,
		'plt.ylabel("milisegundos")',
		'plt.legend()',
		'plt.show()'
	].join('\n');
}
