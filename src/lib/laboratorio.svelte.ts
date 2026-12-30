/** Qué se está viendo en el laboratorio. No se guarda: al volver, se empieza por el cuaderno. */
type Consulta = 'definido' | 'ayuda' | 'librerias';

class Mesa {
	/** El archivo abierto a la izquierda, o null si es el cuaderno. */
	archivo = $state<string | null>(null);
	/** Lo que se consulta a la derecha. */
	consulta = $state<Consulta>('definido');
	/** Lo que se busca en la ayuda, y la librería que se quiere traer. */
	busca = $state('');
	traer = $state('');

	buscar(texto: string) {
		this.consulta = 'ayuda';
		this.busca = texto;
	}
	pedirLibreria(nombre: string) {
		this.consulta = 'librerias';
		this.traer = nombre;
	}
}

export const mesa = new Mesa();
