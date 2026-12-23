#!/usr/bin/env python3
"""Monta la app a partir de fuente/ y deja los archivos publicables en la raíz del repositorio.

    python3 herramientas/montar.py

Revisa las tarjetas antes de escribir nada: si algo está mal, avisa y no toca la app.
"""
import glob, json, os, re, shutil, sys
sys.path.insert(0, os.path.dirname(__file__))
from hechos import grupos

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
F = lambda *p: os.path.join(RAIZ, 'fuente', *p)
lee = lambda p: open(p, encoding='utf-8').read()
js = lambda x: json.dumps(x, ensure_ascii=False, separators=(',', ':'))

ver = json.loads(lee(F('version.json')))
temas = [json.loads(lee(f)) for f in sorted(glob.glob(F('temas', 't*.json')))]
datos = {n: json.loads(lee(F('datos', n + '.json'))) for n in ('tablas', 'trucos', 'paginas', 'mapas', 'guias')}

# ---- comprobaciones
fallos, hechos, ids, nq = [], {}, set(), 0
for t in temas:
    for li, l in enumerate(t['L']):
        for ci, c in enumerate(l['c']):
            i = f"{t['id']}-{li}-{ci}"; ids.add(i); vistos = set()
            if not c.get('t') or not c.get('x') or not c.get('q'): fallos.append(f'{i}: falta título, texto o preguntas')
            if c.get('i') and not os.path.exists(os.path.join(RAIZ, c['i'])): fallos.append(f"{i}: no existe la imagen {c['i']}")
            for k in ('b', 'i', 'u', 'ul', 'li', 'table', 'tr', 'td', 'th'):
                if len(re.findall(rf'<{k}[ >]', c['x'])) != c['x'].count(f'</{k}>'): fallos.append(f'{i}: etiqueta <{k}> sin cerrar')
            for n, q in enumerate(c['q']):
                nq += 1
                if len(q[1]) < 3 or not 0 <= q[2] < len(q[1]): fallos.append(f'{i}/{n}: opciones o respuesta mal')
                if re.search(r'[\x00-\x08\x0b-\x1f\x7f-\x9f]', q[0] + ''.join(q[1])) or max(map(len, q[1])) > 520: fallos.append(f'{i}/{n}: opción demasiado larga o con caracteres raros (¿basura del PDF?)')
                if len({x.strip() for x in q[1]}) < len(q[1]): fallos.append(f'{i}/{n}: opciones repetidas')
                if q[0].strip() in vistos: fallos.append(f'{i}/{n}: pregunta repetida en la tarjeta')
                vistos.add(q[0].strip())
            g = grupos(c['q'])
            if len(set(g)) < len(g): hechos[i] = g
for n in ('paginas', 'guias'):
    for k in datos[n]:
        if k not in ids: fallos.append(f'{n}: la tarjeta {k} no existe')
for i in ids:
    if i not in datos['guias']: fallos.append(f'guias: falta la guía de {i}')
if fallos:
    print('\n'.join(fallos)); sys.exit(f'{len(fallos)} fallos: no se ha montado nada')

# ---- salida
v = ver['version']
paquete = js({'T': temas, 'TB': datos['tablas'], 'MN': datos['trucos'], 'CPG': datos['paginas'], 'TMAP': datos['mapas'], 'GUIA': datos['guias'], 'QF': hechos})
literal = "'" + paquete.replace('\\', '\\\\').replace("'", "\\'").replace('\u2028', '\\u2028').replace('\u2029', '\\u2029') + "'"
sal = {
    'datos.js': f'const {{T,TB,MN,CPG,TMAP,GUIA,QF}}=JSON.parse({literal});\n',
    'app.js': lee(F('app.js')).replace('/*VERSION*/', v).replace('/*FECHA*/', ver['fecha']),
    'index.html': lee(F('index.html')).replace('/*CSS*/', lee(F('app.css')).rstrip()).replace('/*VERSION*/', v),
}
for n, s in sal.items():
    open(os.path.join(RAIZ, n), 'w', encoding='utf-8').write(s)
shutil.copytree(F('estatico'), os.path.join(RAIZ, 'estatico'), dirs_exist_ok=True)
fijos = sorted(os.path.relpath(p, RAIZ) for p in glob.glob(os.path.join(RAIZ, 'estatico', '**', '*'), recursive=True) if p.endswith(('.woff2', '.js')))
lista = ['./', './index.html', f'./app.js?v={v}', f'./datos.js?v={v}', './manifest.webmanifest', './icon-192.png', './icon-512.png'] + ['./' + p for p in fijos]
open(os.path.join(RAIZ, 'sw.js'), 'w', encoding='utf-8').write(lee(F('sw.js')).replace('/*VERSION*/', v).replace('/*LISTA*/[]', js(lista)))
print(f"v{v}: {len(ids)} tarjetas, {nq} preguntas, {len(hechos)} tarjetas con datos repetidos agrupados")
