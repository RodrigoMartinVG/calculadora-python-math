"""Mira qué trae cada librería. Lo ejecuta `nombres.mjs` con el Python de la web."""

import importlib
import inspect
import json
import re
import warnings

warnings.simplefilter("ignore")
explicado = json.loads(explicado)  # noqa: F821, lo pone quien lo llama

MODULOS = """builtins math cmath statistics random itertools functools collections fractions decimal
heapq bisect operator string time json csv re difflib datetime sympy numpy numpy.linalg numpy.random
numpy.fft scipy scipy.optimize scipy.integrate scipy.stats scipy.linalg matplotlib matplotlib.pyplot
pandas networkx gmpy2 algoritmos algoritmos.variantes""".split()

# Uno de cada clase, para ver qué tiene.
CLASES = {
    "list": "[1]",
    "dict": "{1: 2}",
    "str": "''",
    "set": "{1}",
    "tuple": "(1,)",
    "int": "1",
    "float": "1.5",
    "complex": "1j",
    "fractions.Fraction": "fractions.Fraction(1, 2)",
    "decimal.Decimal": "decimal.Decimal(1)",
    "collections.Counter": "collections.Counter()",
    "collections.deque": "collections.deque()",
    "statistics.NormalDist": "statistics.NormalDist()",
    "sympy.Matrix": "sympy.Matrix([[2, 1], [1, 3]])",
    "sympy.Set": "sympy.FiniteSet(1, 2)",
    "sympy.Eq": "sympy.Eq(sympy.Symbol('x'), 1)",
    "sympy.Poly": "sympy.Poly(sympy.Symbol('x') ** 2)",
    "sympy.Expr": "sympy.Symbol('x') ** 2 + 1",
    "numpy.ndarray": "numpy.array([[2.0, 1.0], [1.0, 3.0]])",
    "pandas.DataFrame": "pandas.DataFrame({'a': [1, 2]})",
    "pandas.Series": "pandas.Series([1, 2])",
    "networkx.Graph": "networkx.Graph([(1, 2)])",
}
# Qué da cada función, ejecutándola una vez.
DAN = {
    "builtins": """abs(1) complex(1,2) dict() divmod(7,2) float(1) input int(1) len([]) list()
        round(1.5,1) set() sorted([2,1]) str() sum([1]) tuple()""",
    "math": """sqrt(2) isqrt(9) gcd(4,6) lcm(4,6) factorial(3) comb(4,2) perm(4,2) floor(1.5)
        ceil(1.5) sin(1) cos(1) tan(1) exp(1) log(2) log10(2) log2(2) hypot(3,4) radians(90)
        degrees(1) atan2(1,1) pi e inf fsum([1]) dist([0],[1])""",
    "cmath": "exp(1j) sqrt(-1) rect(1,1) polar(1j) phase(1j)",
    "statistics": "mean([1.5,2]) stdev([1,2,3]) pstdev([1,2,3]) quantiles([1,2,3]) NormalDist()",
    "random": "random() randint(1,2) uniform(0,1) gauss(0,1) sample([1,2],1) choices([1,2])",
    "collections": "Counter() deque()",
    "fractions": "Fraction(1,2)",
    "decimal": "Decimal(1)",
    "sympy": """symbols('x') Symbol('x') Abs(x) Derivative(x**2,x) E Eq(x,1) FiniteSet(1) I
        Integral(x,x) Interval(0,1) Matrix([[1]]) Mod(7,2) N(pi) Piecewise((x,x<0),(1,True)) Poly(x)
        Rational(1,3) S(1) Integer(1) Sum(x,(x,1,3)) acos(x) apart(1/x) arg(I) asin(x) atan(x)
        binomial(4,2) cancel(x/x) ceiling(x) collect(x,x) conjugate(x) cos(x) diag(1,2) diff(x**2,x)
        divisors(6) dsolve(Derivative(Function('f')(x),x)-1) exp(x) expand(x) eye(2) factor(x)
        factorial(3) factorint(6) fibonacci(5) floor(x) gcd(x,x**2) hessian(x**2,[x]) im(x)
        integrate(x,x) latex(x) lcm(x,x**2) limit(x,x,0) linsolve([x-1],[x]) log(x)
        mod_inverse(3,7) nextprime(3) nsolve(x-1,x,0) ones(2) oo pi product(x,(x,1,3)) re(x)
        real_root(-8,3) root(x,3) roots(x**2-1) series(x,x) simplify(x) sin(x) solve(x-1,x)
        solveset(x-1,x) sqrt(2) summation(x,(x,1,3)) tan(x) together(x) totient(6) trigsimp(x)
        zeros(2) asinh(x) acosh(x) atanh(x) sinh(x) cosh(x) tanh(x) gamma(x) expand_trig(x) sec(x)
        csc(x) cot(x) sympify('x') Min(x,1) Max(x,1) sign(x) Heaviside(x) erf(x)""",
    "sympy.Expr": """diff(x) subs(x,1) expand() factor() simplify() integrate(x) limit(x,0)
        series(x) evalf() apart() cancel() together() collect(x) coeff(x,2) conjugate() doit() n()
        rewrite(sympy.exp) trigsimp() nsimplify() replace(x,x) free_symbols args as_real_imag()""",
    "sympy.Matrix": """T inv() det() rank() transpose() adjugate() applyfunc(abs) charpoly(x)
        col(0) row(0) cross(sympy.Matrix([1,2,3])) dot eigenvals() eigenvects() evalf() exp()
        nullspace() columnspace() norm() shape simplify() singular_values() subs(x,1) tolist()
        trace() LUsolve(sympy.Matrix([1,2])) copy() diff(x) pinv() H expand() rref()""",
    "sympy.Set": "union({3}) intersect(sympy.S.Reals) complement(sympy.S.Reals)",
    "sympy.Eq": "lhs rhs subs(x,1) doit()",
    "numpy": """abs(a) arange(3) argsort(a) array([1]) column_stack([a,a]) concatenate([a,a])
        corrcoef(a) cos(a) cross(a[0],a[0]) cumsum(a) diag(a) diff(a) dot(a,a) exp(a) eye(2)
        full(2,1) linspace(0,1) log(a) ones(2) outer(a,a) polyfit([1,2],[1,2],1) polyval([1],a)
        round(a) sin(a) sort(a) sqrt(a) tan(a) unique(a) vstack([a,a]) hstack([a,a]) zeros(2)
        where(a>1,a,0) transpose(a) asarray(a) matmul(a,a) meshgrid pi e random""",
    "numpy.linalg": """inv(a) solve(a,a[0]) matrix_power(a,2) eigvals(a) pinv(a)""",
    "numpy.ndarray": """T reshape(4) astype(int) copy() cumsum() dot(a) flatten() ravel() round()
        transpose() tolist() diagonal() shape""",
    "pandas": "DataFrame() Series([1]) read_csv",
    "pandas.DataFrame": """head() tail() copy() describe() dropna() fillna(0) mean() sum() max()
        min() sort_values('a') T reset_index() median() std() shape""",
    "pandas.Series": """head() tail() copy() dropna() fillna(0) to_list() value_counts()
        sort_values() astype(int) cumsum() abs()""",
    "networkx": "Graph() DiGraph() shortest_path(red,1,2) minimum_spanning_tree(red) path_graph(3)",
    "networkx.Graph": "copy() to_directed()",
    "fractions.Fraction": "limit_denominator() numerator denominator",
    "str": """split() lower() upper() strip() replace('a','b') join([]) format() count('a')
        find('a') title() capitalize()""",
    "list": "copy() count(1) index(1)",
    "dict": "copy()",
    "set": "union({2}) intersection({2}) difference({2}) symmetric_difference({2}) copy()",
    "complex": "real imag conjugate()",
}


def traer(nombre):
    return importlib.import_module(nombre)


sitio = {n: traer(n) for n in MODULOS if "." not in n}
traer("matplotlib").use("agg")
for n in MODULOS:
    traer(n)
warnings.simplefilter("ignore")
uno = {clase: eval(ejemplo, sitio) for clase, ejemplo in CLASES.items()}


def clase_de(valor):
    for clase in CLASES:
        suya = type(uno[clase])
        if clase.startswith("sympy."):
            suya = {"sympy.Matrix": sitio["sympy"].MatrixBase, "sympy.Eq": sitio["sympy"].Rel}.get(
                clase, getattr(sitio["sympy"], clase[6:])
            )
        if type(valor) is suya or ("." in clase and isinstance(valor, suya)):
            return clase
    return None


def firma(funcion, nombre):
    """Lo que pide, sin las clases: (a, b=2, *resto). Lo de antes de la barra no lleva nombre."""
    try:
        datos = inspect.signature(funcion).parameters.values()
    except TypeError, ValueError:
        if nin := getattr(funcion, "nin", None):  # una función de numpy, casilla a casilla
            return "(x, /)" if nin == 1 else "(x1, x2, /)"
        # Las escritas en C no lo dicen, pero su ayuda empieza así: range(start, stop[, step]).
        ayuda = getattr(funcion, "__doc__", None) or ""
        halladas = re.findall(rf"^{nombre}\(([^()]*)\)", ayuda, re.M)
        if not halladas:
            return ""
        larga = re.sub(r"\s*\[,?\s*", ", ", max(halladas, key=len)).replace("]", "")
        larga = re.sub(r"=(obj|func)\b", "", re.sub(r"(,\s*)+", ", ", larga)).strip(", ")
        sueltos, con_nombre, resto = larga.partition("*, ")
        sueltos = sueltos.rstrip(", ")
        return (
            f"({sueltos}, /{', ' + con_nombre + resto if con_nombre else ''})" if sueltos else "()"
        )
    partes, antes = [], None
    for dato in datos:
        if antes is dato.POSITIONAL_ONLY is not dato.kind:
            partes.append("/")
        if dato.kind is dato.KEYWORD_ONLY and antes not in (dato.KEYWORD_ONLY, dato.VAR_POSITIONAL):
            partes.append("*")
        antes = dato.kind
        escrito = {dato.VAR_POSITIONAL: "*", dato.VAR_KEYWORD: "**"}.get(antes, "") + dato.name
        if dato.default is not dato.empty:
            valor = repr(dato.default)
            escrito += "=" + (valor if len(valor) < 13 and "<" not in valor else "…")
        partes.append(escrito)
    if partes and antes is inspect.Parameter.POSITIONAL_ONLY:
        partes.append("/")
    return f"({', '.join(partes)})"


def de_clase(clase):
    """Lo que tiene un objeto de una clase de los algoritmos, sin crear ninguno."""
    nombres = {}
    for nombre, valor in vars(clase).items():
        if nombre.startswith("_"):
            continue
        if callable(valor):
            pide = re.sub(r"^\((self|cls)(, )?", "(", firma(valor, nombre))
            dice = (inspect.getdoc(valor) or "").split("\n")[0]
            nombres[nombre] = ["f", pide, dice] if dice else ["f", pide]
        else:
            nombres[nombre] = ["v"]
    suyos = re.findall(r"self\.([^\W_]\w*) = ", inspect.getsource(clase))
    return nombres | {nombre: ["v"] for nombre in suyos if nombre not in nombres}


def mirar(objeto, quien):
    """Cada nombre: la letra de lo que es, lo que pide, lo que se dice de él y lo que da."""
    dan = {}
    x = sitio["sympy"].Symbol("x")
    dentro = {"x": x, "a": uno["numpy.ndarray"], "red": uno["networkx.Graph"]} | sitio
    if quien in MODULOS:
        dentro |= {n: getattr(objeto, n) for n in dir(objeto) if n not in ("x", "a", "red")}
    for prueba in re.findall(
        r"\w+(?:\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))?", DAN.get(quien, "")
    ):
        nombre = prueba.split("(")[0]
        try:
            valor = eval(prueba if quien in MODULOS else f"uno.{prueba}", dentro | {"uno": objeto})
        except Exception as fallo:
            # Uno que no vale con este ejemplo, como un producto vectorial de dos por dos.
            if nombre not in ("cross", "dot"):
                raise ValueError(f"{quien}: {prueba}: {fallo}") from fallo
            continue
        if clase := clase_de(valor):
            dan[nombre] = clase
    nombres = {}
    suyos = explicado.get(quien, {})
    todos = objeto.__all__ if quien.startswith("algoritmos") else dir(objeto)
    # Delante, los que tienen explicación, en su orden.
    for nombre in sorted(
        todos, key=lambda n: (list(suyos).index(n) if n in suyos else len(suyos), n)
    ):
        if nombre.startswith("_"):
            continue
        with warnings.catch_warnings(record=True) as avisos:
            warnings.simplefilter("always")
            try:
                valor = getattr(objeto, nombre)
            except Exception:
                if quien in MODULOS:
                    continue
                valor = None  # lo tiene, aunque con este ejemplo no dé nada
        # Lo que ya no se recomienda lo dice al tocarlo, con su nombre. No se propone.
        if any(nombre in str(aviso.message) for aviso in avisos):
            continue
        entero = f"{quien}.{nombre}"
        if inspect.ismodule(valor):
            if entero in MODULOS:
                nombres[nombre] = ["m"]
            continue
        que = "c" if inspect.isclass(valor) else "f" if callable(valor) else "v"
        if quien == "sympy" and que == "c" and nombre[0].islower():
            que = "f"  # sin, cos… son clases, pero se usan como funciones
        suya = suyos.get(nombre, "")
        if quien.startswith("algoritmos") and que != "v":
            suya = (inspect.getdoc(valor) or "").split("\n")[0]
        fila = [que, firma(valor, nombre) if que != "v" else "", suya, dan.get(nombre, "")]
        while fila[-1] == "":
            fila.pop()
        nombres[nombre] = fila
    faltan = suyos.keys() - nombres.keys()
    if faltan:
        raise ValueError(f"ayuda/nombres.md: {quien} no tiene {', '.join(sorted(faltan))}")
    return nombres


de_mas = explicado.keys() - set(MODULOS) - CLASES.keys()
if de_mas:
    raise ValueError(f"ayuda/nombres.md: no se sabe qué es {', '.join(sorted(de_mas))}")
suyas = {
    f"{n}.{nombre}": de_clase(getattr(traer(n), nombre))
    for n in ("algoritmos", "algoritmos.variantes")
    for nombre in traer(n).__all__
    if inspect.isclass(getattr(traer(n), nombre))
}
json.dumps(
    {
        "modulos": {n: mirar(traer(n), n) for n in MODULOS},
        "clases": {c: mirar(uno[c], c) for c in CLASES} | suyas,
    },
    ensure_ascii=False,
    separators=(",", ":"),
)
