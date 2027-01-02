# Pila
con: Pila
funcion: equilibrados
entradas: texto = "[(2+3)*4]"
columnas: letra, abiertos.datos
resumen: Dice si cada paréntesis, corchete o llave se cierra con su pareja y en el orden que toca.
aprendes: a guardar cosas de manera que la última que entra sea la primera que sale.
siguiente: En una pila, quien llegó antes espera hasta el final. Para una pila de platos está bien. Para gente que hace cola, no. En la próxima sale quien lleva más tiempo esperando.

## A mano

Vas a gastar una broma: un regalo dentro de una caja, dentro de otra caja, dentro de otra. Las abres sobre la mesa. Primero la grande; dentro está la mediana, y dentro, la pequeña. Ahora tienes que dejarlas como estaban. **¿Cuál cierras primero?** La pequeña, que es la última que abriste. Hasta que no esté cerrada, no cabe en la mediana.

Con los paréntesis pasa igual. En `[(2+3)*4]` se abre un corchete, y dentro, un paréntesis. Para saber si está bien escrito, apunta cada uno en un papel cuando se abre, y ponlo **encima** de los que ya tenías:

1. Llega `[`. Lo apuntas. Montón: `[`.
2. Llega `(`. Lo pones encima. Montón: `[` `(`.
3. `2+3` no abre ni cierra nada.
4. Llega `)`. Miras el papel de arriba: es `(`, su pareja. Lo quitas. Montón: `[`.
5. `*4` tampoco.
6. Llega `]`. Arriba está `[`. Lo quitas, y no queda ninguno: **está bien**.

Nunca has buscado en el montón. Solo has mirado el papel de arriba.

**Ahora tú.** En `{[(a]})` se abren tres y se cierran tres. ¿Está bien?

```respuesta
**No.** Cuando llega `]`, arriba está `(`, que no es su pareja. Contar cuántas se abren y cuántas se cierran no basta: importa también el orden.
```

```datos
equilibrados("[(2+3)*4]") = True
equilibrados("{[(a]})") = False
```

## Predecir

Un montón en el que solo se toca lo de arriba se llama **pila**. Aquí es una clase que sabe hacer dos cosas, `poner` y `quitar`. La función de abajo la usa sin saber cómo está hecha.

```partes
2-3: Una pila nueva, vacía
5-6: Poner algo encima
8-9: Quitar lo de arriba
11-12: Cuántas cosas hay
15-16: Quién cierra a quién, y la pila de los abiertos
18-19: Si se abre, encima de la pila
20-22: Si se cierra, tiene que ser la pareja del de arriba
23: Al final no puede quedar ninguno abierto
```

```predecir
pregunta: Se han leído ya las siete primeras letras de `{[(a)(b])}`. ¿Cuántos hay en la pila?
respuesta: 3
comprobar: da sum((c in "([{") - (c in ")]}") for c in "{[(a)(b])}"[:7])
si 4: Se han abierto cuatro, pero uno ya se ha cerrado.
si 2: El segundo paréntesis se ha abierto, y todavía no se ha cerrado.
pista: Escribe las siete primeras: `{[(a)(b`. ¿Cuáles siguen abiertos?
explicacion: Quedan `{`, `[` y el segundo `(`. Lo siguiente es un `]`, y arriba hay un `(`: ahí se verá que está mal.
```

```predecir
pregunta: ¿Cuántas letras mira `equilibrados("(]()()")` antes de contestar?
respuesta: 2
comprobar: veces 18 equilibrados("(]()()")
si 6: Mira la línea 22. ¿Qué pasa en cuanto uno no encaja?
si 1: Con una sola no hay nada mal: un paréntesis abierto todavía se puede cerrar.
pista: ¿En qué letra se sabe ya que está mal?
explicacion: En la segunda llega un `]`, y arriba hay un `(`. Ya no tiene arreglo, venga lo que venga detrás.
```

```repaso
pregunta: ¿Cuántas cosas llega a haber a la vez en la pila con `equilibrados({texto})`?
comprobar: da max(sum((c in "([{") - (c in ")]}") for c in {texto}[:i]) for i in range(len({texto}) + 1))
con: "(())"; "()()()"; "[({})]"; "a+b"; "((((()))))"; "[()(())]"; "{[()()][((()))]}"
pista: Sube uno cada vez que se abre, y baja uno cada vez que se cierra. ¿Hasta dónde llega?
explicacion: Es lo hondo que se llega a estar: cuántas cajas hay abiertas en el peor momento. Dos seguidas no se suman, porque la primera ya se ha cerrado.
```

## Ejecutar

El texto, con una marca en la letra que toca, y la pila. Cuando algo se cierra, una línea lo une con su pareja.

```frases
15: Apunta quién cierra a quién. El `)` cierra al `(`.
16: Hace una pila vacía. Todavía no se ha abierto nada.
17 si veces[17] > len(texto): No quedan letras.
17: Coge la siguiente letra: `{texto[veces[17] - 1]}`.
18 si letra in "([{": `{letra}` abre.
18: `{letra}` no abre nada.
19: Pone `{letra}` encima de la pila.
20 si letra in pareja: `{letra}` cierra. Hay que mirar arriba.
20: `{letra}` tampoco cierra. Pasa a la siguiente.
21 si len(abiertos.datos) == 0: La pila está vacía: no hay nada que cerrar.
21 si abiertos.datos[-1] == pareja[letra]: Quita el de arriba, `{abiertos.datos[-1]}`. Es la pareja de `{letra}`: encajan.
21: Quita el de arriba, `{abiertos.datos[-1]}`. No es la pareja de `{letra}`.
22: Ya está mal. Contesta sin leer más.
23 si len(abiertos.datos) == 0: La pila está vacía: todo lo que se abrió se ha cerrado.
23: Queda algo en la pila. Se abrió, y nadie lo cerró.
fin si valor: Devuelve {valor}. Se han cerrado al revés de como se abrieron, igual que las cajas.
fin: Devuelve {valor}. Algo se ha quedado sin cerrar, o se ha cerrado algo que no tocaba.
```

```pregunta
17 si veces[17] <= len(texto) and len(set(abiertos.datos)) > 1 and pareja.get(texto[veces[17] - 1]) == abiertos.datos[-1]: En la pila hay {len(abiertos.datos)}. Si ahora se cierra uno, ¿cuál tiene que ser?
opciones: {sorted(set(abiertos.datos))}
respuesta: {abiertos.datos[-1]}
comprobar: {pareja[luego(20)["letra"]]}
acierto: Sí. Es el último que se abrió, y los de debajo ni se miran.
fallo: Ese está debajo. No se puede cerrar una caja con otra abierta dentro.
```

Escribe un texto en el que se abran tres seguidos. Después cambia de sitio dos de los que cierran. ¿En qué letra se da cuenta?

## Entender

**Por qué basta con el último.** Lo que se abre después está *dentro* de lo que se abrió antes. Y lo de dentro tiene que terminar primero. Así que el único que puede cerrarse en cada momento es el último que se abrió. Los demás esperan, y no hace falta mirarlos.

**Ya habías usado una sin saberlo.** Cuando una función se llama a sí misma, Python deja la primera a medias y empieza la segunda. La que acaba antes es la última que empezó. Las guarda en una pila, y se llama justo así: *pila de llamadas*. Aquel «no puede haber más de mil» de la etapa 6 es lo alta que Python deja que sea.

**Y la usas a diario.** «Deshacer» quita lo último que hiciste. El botón de volver del navegador, la última página.

**Rápida siempre.** Poner y quitar tocan solo la última casilla de una lista. Con diez cosas o con un millón, cuesta lo mismo.

```lineas
1: Una clase nueva: una pila.
2: Lo que se hace al crear una. No hay que darle nada.
3: Por dentro es una lista. El final de la lista es la parte de arriba.
5: Poner algo encima.
6: Lo añade al final.
8: Quitar lo de arriba.
9: `.pop()` quita el último de la lista, y lo devuelve.
11: Lo que contesta cuando le preguntan `len(pila)`.
12: Tantas como haya en la lista.
14: Define la función. Recibe un texto.
15: Un diccionario: para cada uno que cierra, el que lo abre.
16: La pila de los que se han abierto y siguen sin cerrar.
17: Recorre el texto, letra a letra.
18: ¿Es de los que abren?
19: Encima de la pila.
20: Si no, ¿es de los que cierran? `in` busca entre las claves del diccionario.
21: Está mal si no hay ninguno abierto, o si el de arriba no es su pareja. Al preguntarlo, lo quita.
22: No hace falta seguir.
23: Está bien si no queda ninguno abierto.
```

```python-nuevo
`.pop()`: Quita el último elemento de una lista y lo devuelve. Ya ha salido con los palos de Hanói. Con `[3, 5, 8]`, devuelve `8` y la lista se queda en `[3, 5]`.
`__len__`: Si una clase lo tiene, se le puede preguntar `len(…)`, como a una lista.
```

En la línea 21, el orden importa. Python lee el `or` de izquierda a derecha, y si lo primero ya es cierto, no mira lo segundo. Así no intenta quitar nada de una pila vacía.

## Cambiar

«Está mal» no ayuda mucho en un texto de cien líneas. Escribe `donde_falla`, que dice en qué lugar está el problema, contando desde 0:

- Si uno cierra mal, el suyo.
- Si queda alguno sin cerrar, el del último que se abrió.
- Si está todo bien, `None`.

```cambiar
funcion: donde_falla
pista: Cuando el fallo se ve al final, hace falta saber dónde se abrió. En la pila se puede poner lo que se quiera: también una pareja con la letra y su lugar.
casos: donde_falla("[(2+3)*4]") = None; donde_falla("(a]") = 2; donde_falla("[a)") = 2; donde_falla("(a(b)") = 0; donde_falla("a)") = 1; donde_falla("[(") = 1; donde_falla("") = None
```

```inicio
def donde_falla(texto):
    pareja = {")": "(", "]": "[", "}": "{"}
    abiertos = Pila()
    for i, letra in enumerate(texto):
        if letra in "([{":
            abiertos.poner(letra)
        elif letra in pareja:
            if len(abiertos) == 0 or abiertos.quitar() != pareja[letra]:
                return i
    return None
```

```solucion
def donde_falla(texto):
    pareja = {")": "(", "]": "[", "}": "{"}
    abiertos = Pila()
    for i, letra in enumerate(texto):
        if letra in "([{":
            abiertos.poner((letra, i))
        elif letra in pareja:
            if len(abiertos) == 0 or abiertos.quitar()[0] != pareja[letra]:
                return i
    if len(abiertos) > 0:
        return abiertos.quitar()[1]
    return None
```

Es lo que hace Python cuando se queja de un paréntesis: `'(' was never closed`, y te señala dónde se abrió.

## Llevar al límite

```limite
equilibrados("") = True | Correcto. No se ha abierto nada, así que no falta nada por cerrar.
equilibrados("(" * 10000 + ")" * 10000) = True | Correcto. Diez mil cajas, una dentro de otra. Si la función se llamara a sí misma en cada una, no pasaría de mil.
equilibrados(")") = False | Correcto. Llega uno que cierra y la pila está vacía. Quitar algo de ahí daría un error: por eso la línea 21 pregunta antes.
equilibrados('print(":)")') = False | Falla. Está bien escrito, pero la carita va entre comillas: es un texto, no un paréntesis.
```

```arreglo
caso: equilibrados('print(":)")')
pista: Al leer una comilla cambia lo que significa todo lo que viene después. ¿Hasta cuándo?
idea: Recordar si se está entre comillas, y con cuáles se abrieron. Mientras tanto, no mirar nada más que la comilla que las cierra.
prueba: equilibrados_en_codigo('print(":)")') = True; equilibrados_en_codigo("a = (')'") = False; equilibrados_en_codigo("f('(', \"it's\")") = True; equilibrados_en_codigo("print('hola)") = False
cuesta: Sigue sin entender los comentarios ni las comillas triples. Para leer Python de verdad hace falta conocer todas sus reglas.
```

```arreglado
equilibrados_en_codigo
```

**Ya sabes** reconocer cuándo hace falta una pila: cuando algo se queda a medias porque ha empezado otra cosa dentro.

**Hoy** lo hace cada editor de código. Pones el cursor al lado de un paréntesis y se ilumina su pareja.

## Variantes

La primera es la misma, sin la clase. La segunda no usa ninguna pila.

### Con una lista, sin más

Una lista de Python ya sabe poner y quitar por el final. Se puede usar tal cual.

```variante
funcion: equilibrados_con_lista
tipo: Escrita de otra forma
mide: letras miradas = 18; letras miradas = 5
datos: "[(2+3)*4]"; "(]()()"; "((((()))))"
iguales: True
```

```predecir
pregunta: ¿Cuántas letras mira `equilibrados_con_lista(")((((")`?
respuesta: 1
comprobar: veces 5 equilibrados_con_lista(")((((")
si 5: Mira qué pasa si llega uno que cierra y la lista está vacía.
pista: ¿Qué hay en la lista cuando llega el primero?
explicacion: Una. Lo primero que llega cierra, y no hay nada abierto. Contesta igual que la oficial, y en el mismo momento.
```

Hace lo mismo, y es más corta. La diferencia es para quien lee: `abiertos` es una lista, y a una lista se le puede hacer de todo. Con `Pila` solo hay dos cosas posibles, y no hay que comprobar que nadie quita uno del medio.

### Borrar las parejas

Si en el texto hay un `()` junto, está bien cerrado y se puede borrar. Al borrarlo, quizá se junten otros dos. Se repite hasta que no cambie nada. Si queda algo, estaba mal.

```variante
funcion: equilibrados_borrando
tipo: Otra idea
mide: letras miradas = 18; repasos al texto entero = 7
datos: "[(2+3)*4]"; "()()()()()"; "((((()))))"
iguales: True
```

```predecir
pregunta: Hay 100 paréntesis que se abren y después 100 que se cierran. ¿Cuántas veces empieza el `while`, contando la última, en la que ya no cambia nada?
respuesta: 101
comprobar: veces 5 equilibrados_borrando("(" * 100 + ")" * 100)
si 1: Al principio solo hay una pareja junta: la del centro.
si 100: Faltaría una: hasta que no se da una vuelta sin cambios, no se sabe que ha terminado.
pista: En cada vuelta solo desaparece la pareja del centro.
explicacion: Una por pareja, y otra para ver que ya no cambia nada. Y en cada vuelta se lee todo tres veces.
```

Es la que mejor explica por qué funciona: siempre se cierra lo de dentro primero. Y para textos cortos sobra. Con diez mil, uno dentro de otro, daría diez mil vueltas a un texto larguísimo.

### Cuál usar

| Si… | Usa |
|---|---|
| Quieres que se lea qué se hace | `equilibrados` |
| Es un programa corto y tuyo | `equilibrados_con_lista` |
| Necesitas decir dónde está el error | `donde_falla`, la de «Cambiar» |
| Quieres entender por qué funciona | `equilibrados_borrando` |
| Hay comillas por medio | `equilibrados_en_codigo`, el arreglo de «Llevar al límite» |
| Son datos o código de verdad | `json.loads` o `ast.parse`: lo que sigue, «En la práctica» |

## En la práctica

En Python nadie escribe una clase `Pila`: la lista ya lo es. Y casi nadie comprueba paréntesis a mano, porque quien lee un texto con paréntesis quiere también lo que hay dentro.

### Lo que se usa

```python
import json

texto = '{"nombre": "Ana :)", "notas": [7, [8, 9]]}'
datos = json.loads(texto)
print(datos["nombre"], datos["notas"][1])
```

```salida
Ana :) [8, 9]
```

```python-nuevo
`json.loads()`: Lee un texto en formato JSON y lo convierte en listas y diccionarios. JSON es como se pasan los datos casi todas las páginas y aplicaciones.
```

Si algo no se cierra bien, dice qué esperaba y dónde:

```python
import json

json.loads('{"notas": [7, 8}')
```

```salida
JSONDecodeError: Expecting ',' delimiter: line 1 column 16 (char 15)
```

Esperaba una coma, porque detrás del 8 solo puede venir otra cosa de la lista, o un `]`. Se ha encontrado con un `}`.

### Qué hace distinto

Comprueba y construye a la vez. Cuando se abre un corchete empieza una lista; cuando se cierra, la termina y la mete en la de fuera. También usa una pila, aunque no se ve: cada corchete es una función que llama a otra, y la pila es la de llamadas.

Para código de Python está `ast.parse`, que hace lo mismo con todas las reglas del lenguaje:

```python
import ast

leido = ast.parse('print(":)")')
len(leido.body)
```

```salida
1
```

```python-nuevo
`ast.parse()`: Lee código de Python sin ejecutarlo.
`.body`: Las instrucciones que ha leído, en una lista.
```

### Cuánto se gana

```ventaja
pregunta: Con una lista de 10 000 frases, ¿cuánto más rápido será `json.loads`?
una: equilibrados(texto)
otra: bool(json.loads(texto))
crece: frases
con: 10, 1000, 10000
hasta: 20000
importa: import json
prepara: texto = json.dumps(["esto es una frase de ejemplo, ni corta ni larga"] * n)
da: 5 a 200
explicacion: Decenas de veces, y además te da la lista hecha. No es otra idea: los dos leen el texto una vez, de principio a fin. Pero la tuya va letra a letra en Python, y dentro de unas comillas `json` va de un salto hasta la siguiente.
```

### Qué límites quita

```destinos
equilibrados('print(":)")') = False → len(ast.parse('print(":)")').body) = 1 | Desaparece | Sabe lo que son unas comillas. Ha leído una instrucción, sin quejarse.
json.loads("(1)") = JSONDecodeError | Aparece | Cada uno entiende solo su idioma. En JSON no hay paréntesis.
```

### Una costumbre: poner nombre a lo que se hace, no a cómo está hecho

Los métodos se llaman `poner` y `quitar`, no `añadir_al_final_de_la_lista`. Parece un detalle. Pero quien usa la pila escribe `abiertos.poner(letra)`, y no sabe que debajo hay una lista. Así que se puede cambiar por dentro sin tocar nada más. Por ejemplo, para saber hasta dónde ha llegado:

```python
class PilaConMarca:
    def __init__(self):
        self.datos = []
        self.mas_alta = 0

    def poner(self, dato):
        self.datos.append(dato)
        self.mas_alta = max(self.mas_alta, len(self.datos))

    def quitar(self):
        return self.datos.pop()


abiertos = PilaConMarca()
for letra in "((a)(b(c)))":
    if letra == "(":
        abiertos.poner(letra)
    elif letra == ")":
        abiertos.quitar()

abiertos.mas_alta
```

```salida
3
```

El `for` es el de siempre. Ni se ha enterado del cambio.

### Cuándo escribir la tuya

La clase, casi nunca: con `append` y `pop` basta. La función, cuando el texto no sea de un formato conocido: unas etiquetas tuyas, o las fórmulas de una hoja de cálculo. Para datos en JSON o código en Python, siempre lo que ya existe.

## Resolver

Cuatro problemas, de menos a más, y al final una función con un fallo, para romperla. No hacen falta para seguir.

En alguno se mira `.datos` para ver el de arriba sin quitarlo. Es saltarse la costumbre que acabas de leer: una pila de verdad tendría un método para eso.

### La calculadora sin paréntesis

Hay calculadoras en las que la operación se escribe **después** de los números: `3 4 +` es 3 + 4. Con `3 4 + 2 *` se suma primero y luego se multiplica por 2. Nunca hacen falta paréntesis. Escribe `calcular_al_reves`, que recibe la cuenta como texto y da el resultado. Solo hay sumas, restas y multiplicaciones.

Cada número se pone en una pila. Cada operación quita dos, y pone el resultado.

```problema
clase: Usarlo
casos: calcular_al_reves("3 4 +") = 7; calcular_al_reves("3 4 + 2 *") = 14; calcular_al_reves("10 4 -") = 6; calcular_al_reves("7") = 7; calcular_al_reves("20 2 3 * -") = 14; calcular_al_reves("5 1 2 + 4 * + 3 -") = 14
pista: Con las sumas acierta y con las restas no. En `10 4 -`, ¿cuál sale primero de la pila?
pista: El 4, que es el último que entró. Es el segundo de la resta, y no el primero.
```

```empieza
def calcular_al_reves(cuenta):
    numeros = Pila()
    for parte in cuenta.split():
        if parte in "+-*":
            a = numeros.quitar()
            b = numeros.quitar()
            if parte == "+":
                numeros.poner(a + b)
            elif parte == "-":
                numeros.poner(a - b)
            else:
                numeros.poner(a * b)
        else:
            numeros.poner(int(parte))
    return numeros.quitar()
```

```resuelto
def calcular_al_reves(cuenta):
    numeros = Pila()
    for parte in cuenta.split():
        if parte in "+-*":
            b = numeros.quitar()
            a = numeros.quitar()
            if parte == "+":
                numeros.poner(a + b)
            elif parte == "-":
                numeros.poner(a - b)
            else:
                numeros.poner(a * b)
        else:
            numeros.poner(int(parte))
    return numeros.quitar()
```

Las cosas salen de una pila al revés de como entraron. Es el fallo más corriente al usarlas. Las calculadoras científicas de HP funcionaron así durante décadas. Y Python también, por dentro: antes de ejecutar `a + b`, lo convierte en «pon `a`, pon `b`, suma».

### La ruta más corta

En un ordenador, `..` quiere decir «la carpeta de fuera», y `.`, «esta misma». Así que `/casa/fotos/../musica` es lo mismo que `/casa/musica`. Escribe `ruta_corta`, que recibe una ruta y la devuelve sin rodeos. Si ya estás en la primera, `..` no hace nada.

```problema
clase: Usarlo
casos: ruta_corta("/casa/fotos/../musica") = "/casa/musica"; ruta_corta("/casa/./musica/") = "/casa/musica"; ruta_corta("/a/b/../../c") = "/c"; ruta_corta("/../a") = "/a"; ruta_corta("/a/..") = "/"; ruta_corta("/") = "/"
pista: Este código se salta los puntos y deja los dobles. ¿Qué carpeta tiene que desaparecer cuando llega un `..`?
pista: La última en la que has entrado, que es la de arriba de la pila. Pregunta antes si queda alguna.
```

```empieza
def ruta_corta(ruta):
    carpetas = Pila()
    for parte in ruta.split("/"):
        if parte not in ["", "."]:
            carpetas.poner(parte)
    return "/" + "/".join(carpetas.datos)
```

```resuelto
def ruta_corta(ruta):
    carpetas = Pila()
    for parte in ruta.split("/"):
        if parte == "..":
            if len(carpetas) > 0:
                carpetas.quitar()
        elif parte not in ["", "."]:
            carpetas.poner(parte)
    return "/" + "/".join(carpetas.datos)
```

Entrar en una carpeta es abrir una caja, y `..` es cerrarla. Quien programa una web tiene que hacer esto siempre: si no, alguien puede pedir `/fotos/../../claves` y salirse de donde debía.

### ¿Cuánto falta para que haga más calor?

Tienes la temperatura de cada día. Escribe `hasta_que_suba`, que dice para cada uno cuántos días hay que esperar hasta uno más caluroso. Si no llega ninguno, 0. Tiene que poder con 3000 días.

```problema
clase: Darle la vuelta
casos: hasta_que_suba([20, 22, 19, 18, 23]) = [1, 3, 2, 1, 0]; hasta_que_suba([20, 20, 21]) = [2, 1, 0]; hasta_que_suba([20, 18, 19]) = [0, 1, 0]; hasta_que_suba([5, 4, 3]) = [0, 0, 0]; hasta_que_suba([]) = []; sum(hasta_que_suba(list(range(3000, 0, -1)) + [5000])) = 4501500
pista: Este código va bien, pero desde cada día vuelve a mirar todos los que siguen. Los días que todavía esperan uno más caluroso, ¿están en algún orden?
pista: Cada uno que espera es igual o más caluroso que el que llegó después: si no, ya no esperaría. Guárdalos en una pila. Cuando llega un día, quita todos los que son más fríos que él: ya tienen su respuesta.
```

```empieza
def hasta_que_suba(grados):
    faltan = [0] * len(grados)
    for i in range(len(grados)):
        for j in range(i + 1, len(grados)):
            if grados[j] > grados[i]:
                faltan[i] = j - i
                break
    return faltan
```

```resuelto
def hasta_que_suba(grados):
    faltan = [0] * len(grados)
    esperan = Pila()
    for i in range(len(grados)):
        while len(esperan) > 0 and grados[esperan.datos[-1]] < grados[i]:
            dia = esperan.quitar()
            faltan[dia] = i - dia
        esperan.poner(i)
    return faltan
```

Hay un `while` dentro de un `for`, y aun así es rápido: cada día entra en la pila una vez y sale como mucho una. Con 3000 días bajando y uno alto al final, la de antes hace cuatro millones y medio de comparaciones. Esta, unas seis mil.

### Deshacer y rehacer

Escribe `deshacer_y_rehacer`, que recibe lo que alguien va haciendo en un editor y devuelve las palabras que quedan. Cada cosa es una palabra, que se añade; un `"<"`, que quita la última, o un `">"`, que vuelve a poner lo que se acaba de quitar.

Si después de deshacer se escribe algo nuevo, lo deshecho se pierde. Si no hay nada que deshacer o rehacer, no pasa nada.

```problema
clase: Combinarlo
casos: deshacer_y_rehacer(["sol", "mar", "<", "luz"]) = ["sol", "luz"]; deshacer_y_rehacer(["sol", "mar", "<", "<", ">"]) = ["sol"]; deshacer_y_rehacer(["a", "b", "c", "<", "<", ">", ">"]) = ["a", "b", "c"]; deshacer_y_rehacer(["<", ">", "sol"]) = ["sol"]; deshacer_y_rehacer(["sol", "<", "mar", ">"]) = ["mar"]; deshacer_y_rehacer(["1", "2", "<", "3"]) = ["1", "3"]; deshacer_y_rehacer([]) = []
pista: Lo que se quita no se puede tirar. ¿Dónde lo dejarías para que lo último deshecho sea lo primero que vuelve?
pista: En otra pila. `<` pasa una palabra de la primera a la segunda, y `>`, al revés. Al escribir algo nuevo, la segunda se vacía: se crea otra.
```

```empieza
def deshacer_y_rehacer(ordenes):
    hechas = Pila()
    for orden in ordenes:
        if orden == "<":
            if len(hechas) > 0:
                hechas.quitar()
        elif orden != ">":
            hechas.poner(orden)
    return hechas.datos
```

```resuelto
def deshacer_y_rehacer(ordenes):
    hechas = Pila()
    deshechas = Pila()
    for orden in ordenes:
        if orden == "<":
            if len(hechas) > 0:
                deshechas.poner(hechas.quitar())
        elif orden == ">":
            if len(deshechas) > 0:
                hechas.poner(deshechas.quitar())
        else:
            hechas.poner(orden)
            deshechas = Pila()
    return hechas.datos
```

Dos pilas, una enfrente de otra. Así funcionan también las flechas de atrás y adelante del navegador. Y por eso, si vuelves atrás y entras en otra página, la flecha de adelante se apaga.

### Que cierre lo que haya

Quien la escribió pensó que bastaba con contar: uno que abre, encima; uno que cierra, fuera el de arriba. En los tres casos de abajo acierta.

```rompe
casos: equilibrados("[(2+3)*4]") = True; equilibrados("((1)") = False; equilibrados(")(") = False
rompe: "(]"
vale: isinstance(texto, str) | Tiene que ser un texto.
pista: ¿Qué hace con lo que quita de la pila?
pista: Nada: no lo mira. Prueba a cerrar uno con la pareja de otro.
```

```rota
def equilibrados(texto):
    abiertos = Pila()
    for letra in texto:
        if letra in "([{":
            abiertos.poner(letra)
        elif letra in ")]}":
            if len(abiertos) == 0:
                return False
            abiertos.quitar()
    return len(abiertos) == 0
```

Si solo hubiera paréntesis, sería correcta, y ni siquiera haría falta la pila: con un contador bastaría. **La pila hace falta cuando importa cuál era.** Al probar algo que trabaja con varias clases de cosas, mézclalas: con una sola clase, muchos fallos no se ven.
