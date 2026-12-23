"""Agrupa las preguntas de cada tarjeta que preguntan el mismo dato con otras palabras.
La app exige acertar datos distintos (no solo preguntas distintas) para dar una tarjeta por dominada."""
import re, unicodedata

def norm(s):
    s = ''.join(c for c in unicodedata.normalize('NFD', s.lower()) if unicodedata.category(c) != 'Mn')
    return re.sub(r'\s+', ' ', re.sub(r'[^a-z0-9, ]', ' ', s)).strip()

VACIAS = set('que cual cuales cuanto cuanta como segun el la los las de del en un una es se por para a al y o con su lo unos unas aproximadamente art articulo temario'.split())

def raices(s):
    return {w[:6] for w in norm(s).split() if w not in VACIAS}

def grupos(preguntas):
    """Devuelve una lista con el número de grupo de cada pregunta."""
    n = len(preguntas); g = list(range(n))
    r = [(raices(q[0]), raices(q[1][q[2]])) for q in preguntas]
    for a in range(n):
        for b in range(a + 1, n):
            (pa, ra), (pb, rb) = r[a], r[b]
            if not ra or not rb or 'correc' in ra | rb:
                continue
            # cifras distintas, o respuestas muy cortas que no coinciden del todo («grave» y «muy grave»): son datos distintos
            na, nb = set(re.findall(r'\d+', norm(preguntas[a][1][preguntas[a][2]]))), set(re.findall(r'\d+', norm(preguntas[b][1][preguntas[b][2]])))
            if na and nb and not (na <= nb or nb <= na):
                continue
            if max(len(ra), len(rb)) <= 2 and ra != rb:
                continue
            if len(ra & rb) / min(len(ra), len(rb)) >= .8 and len(pa & pb) / max(1, min(len(pa), len(pb))) >= .5:
                viejo, nuevo = g[b], g[a]
                g = [nuevo if x == viejo else x for x in g]
    orden = {}
    return [orden.setdefault(x, len(orden)) for x in g]
