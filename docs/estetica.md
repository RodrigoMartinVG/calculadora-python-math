# Estética

Profesional y minimalista. El interés visual lo ponen los gráficos, los esquemas y su movimiento, no la decoración.

## Reglas

1. **Un solo color.** El azul señala lo que está pasando ahora, o el resultado. Todo lo demás es blanco, negro y grises. El rojo se reserva para los errores.
2. **Un dibujo enseña algo concreto o no está.** Antes de hacerlo se escribe qué se sabrá explicar después de usarlo, y pide algo a quien lo usa. Cómo, en `docs/plan.md`.
3. **El dibujo sale de la ejecución.** En «Ejecutar» se mueve con los valores que anota Python en cada paso. Solo los esquemas pequeños de la portada son fijos, con el ejemplo de cada ficha.
4. **Código, dibujo y variables, a la vista a la vez.** Se entiende al ver los tres cambiar juntos.
5. **Separar con espacio y líneas finas.** Sin tarjetas, sombras, degradados ni iconos de adorno.

## Colores

Están en `src/lib/estilo.css`, cada uno con su versión clara y oscura. No se escriben colores sueltos en los componentes.

| Nombre | Para qué |
|---|---|
| `--fondo` | La página |
| `--texto` | Lo que se lee, y el botón principal |
| `--gris` | Lo secundario: resúmenes, etiquetas, números de línea |
| `--tenue` | Trazos de un dibujo que ya pasaron |
| `--linea` | Separaciones |
| `--sutil` | Fondo al señalar con el ratón |
| `--acento` | Lo de ahora o el resultado |
| `--tinte` | Relleno suave de lo de ahora, como la línea en curso |
| `--mal` | Errores |

El acento también marca el elemento activo al usar el teclado. Los enlaces van en el color del texto y subrayados.

## Letra

- **Geist** para leer y **Geist Mono** para código, valores y etiquetas de los dibujos.
- Títulos en peso 500. El código no se colorea: las palabras de Python van en negrita.
- Lo que se lee ocupa como mucho 42rem (`.lectura`). Los dibujos y las tablas usan todo el ancho.

## Dibujos

- Trazo de 1 a 1,5 píxeles, sin relleno o con `--tinte`. El relleno `--acento` es para el resultado.
- Las medidas se escriben como en un plano: `a = 48` junto a su lado.
- Se dibujan en píxeles según el ancho disponible, para que la letra mida lo mismo en un teléfono.
- Reservan su alto desde el principio: nada salta al avanzar.
- Cuando el dibujo pregunta, se contesta señalando en él, o con botones si las respuestas son pocas. Lo elegido lleva borde discontinuo, y el azul llega al acertar.
- Si deja cambiar los datos, se vuelve a ejecutar en el momento y el dibujo no se reinicia.
- Mientras hay una pregunta abierta, nada en el dibujo adelanta la respuesta.
- Al comparar métodos, el de la ficha va en azul y los demás en gris, todos en la misma escala.
- Un texto no llama «oscuro» ni «claro» a nada de un dibujo: con el otro tema es al revés. El azul sí se puede nombrar.
- Si con unos números no se entendería, no se dibuja y se dice con cuáles sí.

## Movimiento

- Enseña un cambio: un valor que viaja, un tramo que se parte, unos puntos que se reagrupan. Nada se mueve por adorno.
- Entre 0,3 y 0,8 segundos. Lo que aparece en grupo entra uno detrás de otro.
- Nada se repite sin fin, salvo que se pueda pausar.
- Con «reducir movimiento» activado en el equipo, todo pasa directamente al estado final.
