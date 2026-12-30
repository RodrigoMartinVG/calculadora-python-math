# Estética

La de un buen programa de trabajo: precisa, compacta y ordenada. Se ve qué es cada cosa, qué va junto y qué botón es el principal. El interés visual lo ponen los gráficos, los esquemas y su movimiento, no la decoración.

## Reglas

1. **Cuatro niveles de fondo.** De más hundido a más cercano: los lados y la barra, el centro, una pieza y su resultado. Los separan el tono y un borde fino. Sin sombras ni degradados.
2. **Lo que va junto es una sola pieza.** Un bloque de código y lo que da son una pieza con dos partes, no dos cosas sueltas.
3. **Un botón azul por pantalla,** el que hace lo principal. Los demás llevan borde, o nada.
4. **Cada color significa algo.** Están en la tabla de abajo, y ninguno se usa de adorno.
5. **Icono y nombre.** Un icono va solo cuando se entiende en cualquier programa: ejecutar, añadir, cerrar, plegar y «•••». Aun así dice su nombre al pasar el ratón y a quien no ve la pantalla.
6. **Solo se subrayan los enlaces dentro de un texto.** Un botón se reconoce por su borde, su icono o su sitio.
7. **Un dibujo enseña algo concreto o no está.** Antes de hacerlo se escribe qué se sabrá explicar después de usarlo, y pide algo a quien lo usa. Cómo, en `docs/plan.md`.
8. **El dibujo sale de la ejecución.** En «Ejecutar» se mueve con los valores que anota Python en cada paso. Solo los esquemas pequeños de la portada son fijos, con el ejemplo de cada ficha.
9. **Código, dibujo y variables, a la vista a la vez.** Se entiende al ver los tres cambiar juntos.
10. **Lo que se lee no va en cajas.** El texto de una ficha sigue suelto, en una columna estrecha.

## Colores

Están en `src/lib/estilo.css`, cada uno con su versión clara y oscura. No se escriben colores sueltos en los componentes. La web empieza con el tema del equipo, y se cambia con el botón de arriba a la derecha.

| Nombre | Para qué |
|---|---|
| `--lado` | La barra de arriba y los lados: el nivel más hundido |
| `--fondo` | El centro, y la página |
| `--pieza` | Un bloque, un panel, un menú |
| `--resultado` | La parte de una pieza que contesta |
| `--linea` | Bordes y separaciones |
| `--tenue` | Bordes de lo que se escribe, y trazos de un dibujo que ya pasaron |
| `--sutil` | Al señalar con el ratón |
| `--texto` | Lo que se lee |
| `--gris` | Lo secundario: resúmenes, etiquetas, números de línea |
| `--acento` | Dónde estás, lo que está pasando ahora y, en un dibujo, el resultado |
| `--tinte` | Relleno suave de lo de ahora, como la línea en curso |
| `--principal` | El botón principal |
| `--bien` | Terminó bien, o está listo |
| `--ojo` | Lo que ves ya no corresponde al código |
| `--mal` | Errores |

El acento también marca el elemento activo al usar el teclado.

**En el código**, tres colores más: `--palabra` para las palabras de Python, `--numero` para los números, `True`, `False` y `None`, y `--cadena` para los textos. Los comentarios van en gris. Son los mismos en las fichas, en Consulta y en el laboratorio. Ninguno es azul: en una ficha, el azul marca la línea que se está ejecutando.

## Letra

- **Geist** para leer y **Geist Mono** para código, valores y etiquetas de los dibujos.
- Títulos en peso 500. Los nombres de grupo de un lado, en mayúsculas pequeñas y grises.
- Lo que se lee ocupa como mucho 42rem (`.lectura`). Los dibujos y las tablas usan todo el ancho.
- En el laboratorio la letra es algo más pequeña y va más junta: ahí importa ver varios bloques a la vez.

## Iconos y etiquetas

- Los iconos son de [Lucide](https://lucide.dev), de línea fina. Miden 16 píxeles, con un trazo de algo más de 1.
- Una etiqueta es un dato corto con borde: un tipo, un tiempo, un atajo. No se pulsa.

## Dibujos

- Trazo de 1 a 1,5 píxeles, sin relleno o con `--tinte`. El relleno `--acento` es para el resultado.
- Las medidas se escriben como en un plano: `a = 48` junto a su lado.
- Se dibujan en píxeles según el ancho disponible, para que la letra mida lo mismo en un teléfono.
- Reservan su alto desde el principio: nada salta al avanzar.
- Cuando el dibujo pregunta, se contesta señalando en él, o con botones si las respuestas son pocas. Lo elegido lleva borde discontinuo, y el azul llega al acertar.
- Si deja cambiar los datos, se vuelve a ejecutar en el momento y el dibujo no se reinicia.
- Mientras hay una pregunta abierta, nada en el dibujo adelanta la respuesta.
- Al comparar métodos, el de la ficha va en azul y los demás en gris, todos en la misma escala.
- Las gráficas de `matplotlib` usan los colores de la pantalla. Solo cambian los colores: lo demás es lo que dibuja en cualquier equipo.
- Un texto no llama «oscuro» ni «claro» a nada de un dibujo: con el otro tema es al revés. El azul sí se puede nombrar.
- Si con unos números no se entendería, no se dibuja y se dice con cuáles sí.

## Movimiento

- Enseña un cambio: un valor que viaja, un tramo que se parte, unos puntos que se reagrupan. Nada se mueve por adorno.
- Entre 0,3 y 0,8 segundos. Lo que aparece en grupo entra uno detrás de otro.
- Nada se repite sin fin, salvo que se pueda pausar.
- Con «reducir movimiento» activado en el equipo, todo pasa directamente al estado final.
