/**
 * Lo que se guarda en este navegador: tu código y tu avance.
 * Si no hay permiso para guardar, la web funciona igual hasta que se cierra.
 */
import { alEmpezar, sonCalculos, type Calculos } from './calculadora/guardado.ts';
import { DE_LEER, PASOS, type CierreBreve, type FichaBreve, type Paso } from './fichas.ts';
import { claveDe } from './tour/tour.ts';

/** Cuándo vuelve la pregunta de una ficha. */
interface Repaso {
	toca: string;
	/** Los días que se esperó. Al acertar se doblan. */
	espera: number;
	/** Las veces que se contestó, para no repetir los números. */
	veces: number;
}
interface Avance {
	/** El último paso que se abrió. */
	paso?: Paso;
	/** Todos los que se han abierto. */
	vistos?: Paso[];
	/** El día en que se abrió el último que faltaba por leer. Para eso no hay que escribir código. */
	leida?: string;
	/** El día en que se resolvió el reto. */
	resuelta?: string;
	repaso?: Repaso;
	/** Los problemas resueltos, por el nombre de su función. */
	problemas?: string[];
}
/** Un bloque de un cuaderno: código o, si es una nota, texto. */
export interface Trozo {
	id: number;
	codigo: string;
	nota?: boolean;
}
export interface Cuaderno {
	id: number;
	nombre: string;
	/** En orden. Sus números no se repiten dentro del cuaderno. */
	bloques: Trozo[];
}
/** Los archivos de quien escribe: su nombre y lo que tienen dentro. */
export type Archivos = Record<string, string>;
/** Una librería que se trajo de PyPI, y con qué nombres se importa. */
export interface Libreria {
	nombre: string;
	version: string;
	modulos: string[];
}
/** Una llamada y lo que debería dar. */
export type CasoPropio = [expresion: string, esperado: string];
export interface Guardado {
	formato: number;
	/** Tu versión del código de cada reto. */
	codigos: Record<string, string>;
	/** Los casos que añadiste a cada reto. */
	casos: Record<string, CasoPropio[]>;
	fichas: Record<string, Avance>;
	/** La última ficha que se abrió. */
	ultima: string | null;
	/** Siempre hay al menos uno. */
	cuadernos: Cuaderno[];
	/** El número del que está abierto. */
	abierto: number;
	archivos: Archivos;
	librerias: Libreria[];
	/** La etapa cuyo problema de cierre está a la vista en el laboratorio. */
	problema: number | null;
	/** Lo de la Calculadora. */
	calculos: Calculos;
	/** Del tour de Python, la última página que se abrió y las hechas. De sus otras tareas, `nombres/2`. */
	tour: { ultima: string | null; hechas: string[] };
}

const CLAVE = 'algoritmos';
const FORMATO = 3;
/** Los días que pasan antes del primer repaso. */
const ESPERA = 3;

const vacio = (): Guardado => ({
	formato: FORMATO,
	codigos: {},
	casos: {},
	fichas: {},
	ultima: null,
	cuadernos: [{ id: 1, nombre: 'Cuaderno 1', bloques: [] }],
	abierto: 1,
	archivos: {},
	librerias: [],
	problema: null,
	calculos: alEmpezar(),
	tour: { ultima: null, hechas: [] }
});
/** Una fecha como `2026-12-30`. Escritas así, se comparan como textos. */
const hoy = () => new Date().toLocaleDateString('sv');
function sumarDias(fecha: string, dias: number) {
	const dia = new Date(`${fecha}T12:00`);
	dia.setDate(dia.getDate() + dias);
	return dia.toLocaleDateString('sv');
}
/** El primer número que nadie usa. */
const siguiente = (cosas: { id: number }[]) => Math.max(0, ...cosas.map(({ id }) => id)) + 1;

/** Al principio cada código iba suelto, con la clave `codigo:euclides`. */
function reunirSueltos(): Guardado {
	const datos = vacio();
	for (const clave of Object.keys(localStorage)) {
		if (!clave.startsWith('codigo:')) continue;
		datos.codigos[clave.slice('codigo:'.length)] = localStorage.getItem(clave) ?? '';
		localStorage.removeItem(clave);
	}
	return datos;
}

/** Para cambiar lo que se guarda: subir FORMATO y añadir aquí cómo pasar del anterior. */
const CONVERTIR: Record<number, (datos: any) => any> = {
	// Había un solo cuaderno, sin nombre.
	1: ({ cuaderno, ...datos }) => ({
		...datos,
		formato: 2,
		cuadernos: [{ id: 1, nombre: 'Cuaderno 1', bloques: cuaderno ?? [] }],
		abierto: 1
	}),
	// De cada ficha solo se guardaba el último paso, y se terminaba al llegar a los límites.
	2: ({ fichas, ...datos }) => ({
		...datos,
		formato: 3,
		fichas: Object.fromEntries(
			Object.entries<any>(fichas ?? {}).map(([id, { repasada, ...avance }]) => {
				const llego = PASOS.findIndex((paso) => paso.id === avance.paso);
				if (llego >= 0) avance.vistos = PASOS.slice(0, llego + 1).map((paso) => paso.id);
				if (avance.resuelta && llego >= 5) avance.leida = avance.resuelta;
				if (repasada)
					avance.repaso = { toca: sumarDias(repasada, ESPERA), espera: ESPERA, veces: 1 };
				return [id, avance];
			})
		)
	})
};

function ponerAlDia(datos: any): Guardado {
	while (datos.formato < FORMATO) datos = CONVERTIR[datos.formato]!(datos);
	return { ...vacio(), ...datos };
}

const sinRepetir = (cosas: { id: number }[]) =>
	cosas.every((cosa) => Number.isInteger(cosa?.id)) &&
	new Set(cosas.map(({ id }) => id)).size === cosas.length;
const esCuaderno = ({ nombre, bloques }: Cuaderno) =>
	typeof nombre === 'string' &&
	Array.isArray(bloques) &&
	sinRepetir(bloques) &&
	bloques.every(({ codigo }) => typeof codigo === 'string');

/** Lee un archivo de copia. Da null si no lo es, o si es de una versión más nueva de la web. */
export function leerCopia(texto: string): Guardado | null {
	try {
		const escrito = JSON.parse(texto);
		if (!Number.isInteger(escrito.formato) || escrito.formato < 1 || escrito.formato > FORMATO)
			return null;
		// Las copias de antes se ponen al día, y con eso se comprueban todas igual.
		const datos = ponerAlDia(escrito);
		const esObjeto = (valor: unknown) => typeof valor === 'object' && valor !== null;
		const bien =
			esObjeto(datos.fichas) &&
			Object.values(datos.fichas).every(esObjeto) &&
			esObjeto(datos.codigos) &&
			Object.values(datos.codigos).every((codigo) => typeof codigo === 'string') &&
			Object.values(datos.casos)
				.flat(2)
				.every((texto) => typeof texto === 'string') &&
			Array.isArray(datos.cuadernos) &&
			sinRepetir(datos.cuadernos) &&
			datos.cuadernos.every(esCuaderno) &&
			datos.cuadernos.some(({ id }) => id === datos.abierto) &&
			Object.values(datos.archivos).every((contenido) => typeof contenido === 'string') &&
			datos.librerias.every((l) => typeof l?.nombre === 'string' && Array.isArray(l.modulos)) &&
			sonCalculos(datos.calculos) &&
			Array.isArray(datos.tour.hechas) &&
			datos.tour.hechas.every((pagina) => typeof pagina === 'string');
		return bien ? datos : null;
	} catch {
		return null;
	}
}

class Almacen {
	#datos = $state<Guardado>(vacio());
	#abierto = $state(false);
	/** No queda sitio en el navegador, y lo último que se escribió no está guardado. */
	lleno = $state(false);
	/** Lo último que se escribió está guardado. */
	guardado = $state(true);

	/** Antes de abrirlo no se sabe qué hay: lo que depende de ello espera. */
	get abierto() {
		return this.#abierto;
	}

	/**
	 * Lee lo guardado. Se llama ya en el navegador, para que la primera imagen sea igual que la del
	 * servidor, y siempre antes de guardar algo, para no borrar lo que hubiera.
	 */
	abrir() {
		if (this.#abierto) return;
		this.#abierto = true;
		this.#leer();
		// Si hay otra pestaña abierta, lo que se guarda en ella también llega aquí.
		// El cuaderno que se está viendo no cambia: cada pestaña tiene el suyo.
		window.addEventListener('storage', ({ key }) => {
			if (key !== CLAVE) return;
			const { abierto } = this.#datos;
			this.#leer();
			if (this.cuadernos.some(({ id }) => id === abierto)) this.#datos.abierto = abierto;
		});
	}

	#leer() {
		try {
			const escrito = localStorage.getItem(CLAVE);
			this.#datos = escrito ? ponerAlDia(JSON.parse(escrito)) : reunirSueltos();
			if (!escrito) this.#guardar();
		} catch {
			// sin permiso, o algo que no se entiende: se empieza en blanco
		}
	}

	#guardar() {
		// Lo que guardó una versión más nueva de la web no se toca.
		if (this.#datos.formato > FORMATO) return void (this.guardado = false);
		try {
			localStorage.setItem(CLAVE, JSON.stringify(this.#datos));
			this.lleno = false;
			this.guardado = true;
		} catch (error) {
			this.guardado = false;
			// Sin permiso para guardar no se avisa: la web funciona igual hasta que se cierra.
			this.lleno = error instanceof DOMException && error.name === 'QuotaExceededError';
		}
	}

	copia() {
		this.abrir();
		return JSON.stringify(this.#datos, null, '\t');
	}
	reemplazar(datos: Guardado) {
		this.abrir();
		this.#datos = datos;
		this.#guardar();
	}

	codigo(ficha: string): string | null {
		return this.#datos.codigos[ficha] ?? null;
	}

	/** Guarda tu versión del código, o la olvida si es null. */
	guardarCodigo(ficha: string, codigo: string | null) {
		this.abrir();
		if (codigo === null) delete this.#datos.codigos[ficha];
		else this.#datos.codigos[ficha] = codigo;
		this.#guardar();
	}

	/** Los casos que añadiste a un reto. */
	casosDe(clave: string): CasoPropio[] {
		return this.#datos.casos[clave] ?? [];
	}
	ponerCaso(clave: string, caso: CasoPropio) {
		this.abrir();
		this.#datos.casos[clave] = [...this.casosDe(clave), caso];
		this.#guardar();
	}
	quitarCaso(clave: string, expresion: string) {
		this.#datos.casos[clave] = this.casosDe(clave).filter(([suya]) => suya !== expresion);
		this.#guardar();
	}

	#leida = ({ id }: { id: string }) => !!this.avance(id).leida;

	/** La primera que falta por leer. */
	falta(fichas: FichaBreve[]) {
		return fichas.find((ficha) => !this.#leida(ficha));
	}

	/**
	 * Por dónde seguir: la última ficha o, si ya está leída, la siguiente que falta. Al acabar una
	 * etapa, su problema de cierre. Una ficha que solo se abrió para mirarla no cuenta. Con todo
	 * leído, los cierres que se dejaron.
	 */
	siguiente(fichas: FichaBreve[], cierres: CierreBreve[]): FichaBreve | CierreBreve | undefined {
		const lugar = fichas.findIndex(({ id }) => id === this.ultima);
		const ultima = fichas[lugar];
		const falta = this.falta(fichas);
		if (!ultima) return falta;
		if (!this.#leida(ultima))
			return ultima === falta || (this.avance(ultima.id).vistos?.length ?? 0) > 1 ? ultima : falta;
		const cierre = cierres.find(({ etapa }) => etapa === ultima.etapa);
		const acabada = fichas.every((ficha) => ficha.etapa !== ultima.etapa || this.#leida(ficha));
		const pendiente = ({ etapa }: CierreBreve) => !this.avance(`cierre-${etapa}`).resuelta;
		if (cierre && acabada && pendiente(cierre)) return cierre;
		return this.falta(fichas.slice(lugar)) ?? falta ?? cierres.find(pendiente);
	}

	/** El paso en el que se dejó una ficha o, si era el último, el primero que falta por leer. */
	pasoDe(ficha: string): Paso {
		const { paso = 'a-mano', vistos = [] } = this.avance(ficha);
		if (paso !== 'resolver') return paso;
		return DE_LEER.find((id) => !vistos.includes(id)) ?? paso;
	}

	get ultima() {
		return this.#datos.ultima;
	}

	avance(ficha: string): Avance {
		return this.#datos.fichas[ficha] ?? {};
	}

	#anotar(ficha: string, avance: Avance) {
		this.#datos.fichas[ficha] = { ...this.avance(ficha), ...avance };
		this.#guardar();
	}
	visitar(ficha: string, paso: Paso) {
		this.abrir();
		this.#datos.ultima = ficha;
		const { vistos = [], leida } = this.avance(ficha);
		const ahora = vistos.includes(paso) ? vistos : [...vistos, paso];
		const entera = DE_LEER.every((id) => ahora.includes(id));
		this.#anotar(ficha, {
			paso,
			vistos: ahora,
			...(entera && { leida: leida ?? hoy() })
		});
	}
	resolver(ficha: string) {
		this.#anotar(ficha, { resuelta: hoy() });
	}
	resolverProblema(ficha: string, funcion: string) {
		const { problemas = [] } = this.avance(ficha);
		if (!problemas.includes(funcion)) this.#anotar(ficha, { problemas: [...problemas, funcion] });
	}

	/** Cuándo toca repasar una ficha. Nunca, si no se ha leído ni se ha resuelto su reto. */
	tocaRepasar(ficha: string) {
		const { repaso, leida, resuelta } = this.avance(ficha);
		const desde = leida ?? resuelta;
		return repaso?.toca ?? (desde ? sumarDias(desde, ESPERA) : null);
	}
	/** Las que se pueden repasar, primero lo que hace más que tocaba, y cuántas tocan ya. */
	porRepasar<Ficha extends { id: string }>(fichas: Ficha[]) {
		const orden = fichas
			.flatMap((ficha) => {
				const toca = this.tocaRepasar(ficha.id);
				return toca ? [{ ficha, toca }] : [];
			})
			.sort((a, b) => a.toca.localeCompare(b.toca));
		return { orden, tocan: orden.filter(({ toca }) => toca <= hoy()).length };
	}
	/** Si se acierta a la primera, tarda el doble en volver. Si no, vuelve al día siguiente. */
	repasar(ficha: string, acierto: boolean) {
		const { espera = ESPERA, veces = 0 } = this.avance(ficha).repaso ?? {};
		const nueva = acierto ? espera * 2 : 1;
		this.#anotar(ficha, {
			repaso: { toca: sumarDias(hoy(), nueva), espera: nueva, veces: veces + 1 }
		});
	}

	get tour() {
		return this.#datos.tour;
	}
	visitarTour(pagina: string) {
		this.abrir();
		this.#datos.tour.ultima = pagina;
		this.#guardar();
	}
	/** Hacer una tarea da por hechas las de antes, que son más fáciles. */
	hacerTour(pagina: string, tarea = 1) {
		const { hechas } = this.#datos.tour;
		for (let n = 1; n <= tarea; n++)
			if (!hechas.includes(claveDe(pagina, n))) hechas.push(claveDe(pagina, n));
		this.#guardar();
	}

	get problema() {
		return this.#datos.problema;
	}

	get cuadernos(): Cuaderno[] {
		return this.#datos.cuadernos;
	}
	/** El cuaderno abierto. */
	get cuaderno(): Cuaderno {
		const { cuadernos, abierto } = this.#datos;
		return cuadernos.find(({ id }) => id === abierto) ?? cuadernos[0]!;
	}
	get bloques(): Trozo[] {
		return this.cuaderno.bloques;
	}
	abrirCuaderno(id: number) {
		this.#datos.abierto = id;
		this.#guardar();
	}

	/** Un nombre que no tenga otro cuaderno: «Primos», «Primos 2»… */
	nombreLibre(nombre: string) {
		const usados = this.cuadernos.map((cuaderno) => cuaderno.nombre);
		let libre = nombre;
		for (let n = 2; usados.includes(libre); n++) libre = `${nombre} ${n}`;
		return libre;
	}
	/** Crea un cuaderno vacío y lo abre. */
	crearCuaderno() {
		this.abrir();
		const id = siguiente(this.cuadernos);
		let n = this.cuadernos.length + 1;
		while (this.cuadernos.some(({ nombre }) => nombre === `Cuaderno ${n}`)) n++;
		this.#datos.cuadernos.push({ id, nombre: `Cuaderno ${n}`, bloques: [] });
		this.abrirCuaderno(id);
	}
	/** Pone un cuaderno ya escrito en el que está abierto, que estaba vacío. */
	llenarCuaderno(nombre: string, bloques: Omit<Trozo, 'id'>[]) {
		this.cuaderno.bloques = bloques.map((bloque, i) => ({ ...bloque, id: i + 1 }));
		this.renombrarCuaderno(this.nombreLibre(nombre));
	}
	/** Copia un cuaderno, y abre la copia. */
	duplicarCuaderno(id: number) {
		const { nombre, bloques } = $state.snapshot(this.#cual(id));
		this.crearCuaderno();
		this.cuaderno.bloques = bloques;
		const sinCopia = nombre.replace(/ \(copia(?: \d+)?\)$/, '');
		let nuevo = `${sinCopia} (copia)`;
		for (let n = 2; this.nombreLibre(nuevo) !== nuevo; n++) nuevo = `${sinCopia} (copia ${n})`;
		this.renombrarCuaderno(nuevo);
	}
	renombrarCuaderno(nombre: string, id = this.cuaderno.id) {
		this.#cual(id).nombre = nombre;
		this.#guardar();
	}
	#cual(id: number) {
		return this.cuadernos.find((cuaderno) => cuaderno.id === id) ?? this.cuaderno;
	}
	/** Quita un cuaderno. Si era el abierto, se abre el de encima. Da cómo devolverlo. */
	quitarCuaderno(id: number) {
		const { cuadernos } = this.#datos;
		const quitado = this.#cual(id);
		const estabaAbierto = quitado === this.cuaderno;
		const lugar = cuadernos.indexOf(quitado);
		const { calculos } = this.#datos;
		const esDeCuentas = calculos.cuaderno === quitado.id;
		if (esDeCuentas) calculos.cuaderno = null;
		cuadernos.splice(lugar, 1);
		if (!cuadernos.length) this.crearCuaderno();
		else if (estabaAbierto) this.abrirCuaderno(cuadernos[Math.max(0, lugar - 1)]!.id);
		else this.#guardar();
		return () => {
			// Mientras tanto otro cuaderno pudo coger su número.
			const id = cuadernos.some((c) => c.id === quitado.id) ? siguiente(cuadernos) : quitado.id;
			cuadernos.splice(lugar, 0, { ...quitado, id });
			if (esDeCuentas && calculos.cuaderno === null) calculos.cuaderno = id;
			if (estabaAbierto) this.abrirCuaderno(id);
			else this.#guardar();
		};
	}

	/** Pone un bloque nuevo en un lugar, o al final, y da su número. */
	insertar(codigo = '', lugar = this.bloques.length, nota = false) {
		this.abrir();
		const id = siguiente(this.bloques);
		this.bloques.splice(lugar, 0, nota ? { id, codigo, nota } : { id, codigo });
		this.#guardar();
		return id;
	}

	/** Lleva código al cuaderno abierto y da el número de su bloque. Si ya estaba, no lo repite. */
	llevar(codigo: string) {
		this.abrir();
		const igual = this.bloques.find((b) => !b.nota && b.codigo.trim() === codigo.trim());
		if (igual) return igual.id;
		const ultimo = this.bloques.at(-1);
		if (!ultimo || ultimo.nota || ultimo.codigo.trim()) return this.insertar(codigo);
		this.escribir(ultimo.id, codigo);
		return ultimo.id;
	}
	escribir(id: number, codigo: string) {
		const bloque = this.bloques.find((bloque) => bloque.id === id);
		if (bloque) bloque.codigo = codigo;
		this.#guardar();
	}
	/** Cambia un bloque por el de encima, con −1, o por el de debajo, con 1. */
	mover(lugar: number, pasos: number) {
		const [bloque] = this.bloques.splice(lugar, 1);
		if (bloque) this.bloques.splice(lugar + pasos, 0, bloque);
		this.#guardar();
	}
	quitar(id: number) {
		this.cuaderno.bloques = this.bloques.filter((bloque) => bloque.id !== id);
		this.#guardar();
	}

	get calculos(): Calculos {
		return this.#datos.calculos;
	}
	cambiarCalculos(cambio: (calculos: Calculos) => void) {
		this.abrir();
		cambio(this.#datos.calculos);
		this.#guardar();
	}
	/** Crea un cuaderno sin abrirlo: el que está abierto en el laboratorio se queda como está. */
	crearAparte(nombre: string) {
		this.abrir();
		const id = siguiente(this.cuadernos);
		this.#datos.cuadernos.push({ id, nombre: this.nombreLibre(nombre), bloques: [] });
		this.#guardar();
		return id;
	}
	/** El código de un bloque de un cuaderno, esté abierto o no. */
	leerBloque(cuaderno: number | null, bloque: number | null) {
		const suyo = this.cuadernos.find(({ id }) => id === cuaderno);
		return suyo?.bloques.find(({ id }) => id === bloque)?.codigo ?? null;
	}
	/** Escribe un bloque de un cuaderno que puede no estar abierto. Si no existe, lo pone al final. */
	escribirBloque(cuaderno: number, bloque: number | null, codigo: string) {
		const { bloques } = this.#cual(cuaderno);
		const suyo = bloques.find(({ id }) => id === bloque);
		const id = suyo?.id ?? siguiente(bloques);
		if (suyo) suyo.codigo = codigo;
		else bloques.push({ id, codigo });
		this.#guardar();
		return id;
	}
	quitarBloque(cuaderno: number, bloque: number) {
		const suyo = this.#cual(cuaderno);
		suyo.bloques = suyo.bloques.filter(({ id }) => id !== bloque);
		this.#guardar();
	}

	get archivos(): Archivos {
		return this.#datos.archivos;
	}
	get librerias(): Libreria[] {
		return this.#datos.librerias;
	}

	/** Crea o cambia un archivo, o lo borra si es null. */
	guardarArchivo(nombre: string, contenido: string | null) {
		this.abrir();
		if (contenido === null) delete this.#datos.archivos[nombre];
		else this.#datos.archivos[nombre] = contenido;
		this.#guardar();
	}
	/** Crea los archivos que falten. Los que ya están no se tocan: da los que son distintos. */
	completarArchivos(archivos: Archivos) {
		const distintos: string[] = [];
		for (const [nombre, contenido] of Object.entries(archivos))
			if (!(nombre in this.archivos)) this.guardarArchivo(nombre, contenido);
			else if (this.archivos[nombre] !== contenido) distintos.push(nombre);
		return distintos;
	}
	renombrarArchivo(antes: string, ahora: string) {
		this.#datos.archivos = Object.fromEntries(
			Object.entries(this.#datos.archivos).map(([n, contenido]) => [
				n === antes ? ahora : n,
				contenido
			])
		);
		this.#guardar();
	}
	apuntarLibreria(libreria: Libreria) {
		this.quitarLibreria(libreria.nombre);
		this.#datos.librerias.push(libreria);
		this.#guardar();
	}
	quitarLibreria(nombre: string) {
		this.#datos.librerias = this.#datos.librerias.filter((l) => l.nombre !== nombre);
		this.#guardar();
	}

	abrirProblema(etapa: number | null) {
		this.abrir();
		this.#datos.problema = etapa;
		this.#guardar();
	}
}

export const almacen = new Almacen();
