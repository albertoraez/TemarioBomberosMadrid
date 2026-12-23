#!/usr/bin/env python3
"""Pruebas de la app en un navegador real (Playwright). Montar antes con montar.py.

    python3 herramientas/pruebas.py [carpeta para capturas]
"""
import asyncio, functools, http.server, os, sys, threading
from playwright.async_api import async_playwright

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Mudo(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Mudo, directory=RAIZ))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f'http://127.0.0.1:{srv.server_port}/index.html'
CAP = sys.argv[1] if len(sys.argv) > 1 else None
bien, mal = 0, []

def si(nombre, cond, info=''):
    global bien
    if cond: bien += 1
    else: mal.append(f'{nombre} {info}')

# progreso inventado: 300 tarjetas vistas en 40 días, con aciertos, fallos, atrasos y algún test
SEMILLA = """()=>{S=JSON.parse(JSON.stringify(DEF));const d=today();const rnd=(s=>()=>(s=(s*16807)%2147483647)/2147483647)(7);
 const orden=[1,9,2,10,3,11,4,12].flatMap(t=>CARDS.filter(c=>c.tema===t)).slice(0,300);
 orden.forEach((c,i)=>{const seen=d-40+Math.floor(i/7.5),s=.6+rnd()*30,lr=d-Math.floor(rnd()*Math.min(12,d-seen));
  S.cards[c.id]={seen,ok:0,ko:0,qi:1,v:1,s,d:3+rnd()*5,lr,n:2+Math.floor(rnd()*5),l:i%37===0?5:0,st:stOf(s),due:lr+Math.max(1,Math.round(s)),at:Date.now()-1e6,qk:[0]};
  c.q.slice(0,3).forEach(q=>S.qs[q.qid]={ok:Math.floor(rnd()*4),ko:rnd()<.3?1:0});S.maps[c.tema]={at:1};S.mq[c.tema]={done:1,at:1}});
 for(let i=0;i<20;i++){S.rs[d-i]=[30,26];S.time[d-i]={x:{h:1500,t:300,p:60}}}
 S.streak={last:d-1,n:12};S.tests=[{at:Date.now()-3*864e5,n:30,a:20,f:8,b:2,nota:5.8,temas:[1,9]}];S.set.cur=12;S.set.snd=0;save();}"""

async def pagina(nav, ancho=390, alto=844, semilla=True, oscuro=False, movil=True):
    ctx = await nav.new_context(viewport={'width': ancho, 'height': alto}, color_scheme='dark' if oscuro else 'light', has_touch=movil, device_scale_factor=2 if movil else 1)
    p = await ctx.new_page(); p.errores = []
    # sin cuenta: se corta la biblioteca de Supabase y se simula que ya había una sesión para que no pida iniciarla
    await p.route('**/supabase-*.js', lambda r: r.abort())
    await ctx.add_init_script("localStorage.setItem('sb-prueba-auth-token','x')")
    p.on('pageerror', lambda e: p.errores.append(str(e)))
    p.on('console', lambda m: p.errores.append(m.text) if m.type == 'error' and 'ERR_' not in m.text else None)
    await p.goto(URL)
    if semilla:
        await p.evaluate(SEMILLA); await p.reload()
    await p.wait_for_timeout(900)
    return p

async def cap(p, n):
    if CAP: await p.screenshot(path=os.path.join(CAP, n + '.png'))

async def contenido(p):
    si('989 tarjetas', await p.evaluate('CARDS.length') == 989)
    si('ids únicos', await p.evaluate('new Set(QS.map(q=>q.qid)).size===QS.length'))
    si('preguntas de examen', await p.evaluate("QS.filter(q=>q.ex).length") == 170)
    r = await p.evaluate("""()=>{const x=[];QS.forEach(q=>{for(let k=0;k<4;k++){const it=mkQ(q.card,q.qi,'mc');if(it.opts.length!==3||it.opts[it.corr]!==q.o[q.c]||new Set(it.opts).size!==3)x.push(q.qid)}});return x}""")
    si('cada pregunta sale con 3 opciones y la correcta bien marcada', not r, r[:5])
    r = await p.evaluate("""()=>{const n=[0,0,0];let N=0;QS.forEach(q=>{if(q.o.some(o=>REFOP.test(o.trim())))return;for(let k=0;k<3;k++){n[mkQ(q.card,q.qi,'mc').corr]++;N++}});return n.map(x=>x/N)}""")
    si('la correcta cae por igual en A, B y C', all(.31 < x < .36 for x in r), r)
    r = await p.evaluate("QS.filter(q=>q.o.length>3&&q.o.some(o=>/ninguna|todas las/i.test(o))).every(q=>{const s=new Set();for(let i=0;i<60;i++)s.add(mkQ(q.card,q.qi,'mc').corr);return s.size>1})")
    si('ninguna pregunta de 4 opciones deja siempre la correcta en la A', r)

async def motor(p):
    r = await p.evaluate("""()=>{const id=Object.keys(QF)[0],g=QF[id];let a=-1,b=-1;for(let i=0;i<g.length&&a<0;i++)for(let j=i+1;j<g.length;j++)if(g[i]===g[j]){a=i;b=j;break}
      const s={s:60,n:9,rc:1,qk:[a,b]};return [nFacts(id),factsOk(s,id).size,isDom(s,id)]}""")
    si('dos preguntas del mismo dato cuentan como una', r[1] == 1 and r[2] is False, r)
    si('todas las tarjetas se pueden dominar', await p.evaluate("CARDS.every(c=>isDom({s:60,n:9,rc:1,qk:c.q.map((_,i)=>i)},c.id))"))
    si('segunda pregunta: dato distinto', await p.evaluate("CARDS.filter(c=>nFacts(c.id)>1).every(c=>factOf(c.id,secondQi(c))!==factOf(c.id,0))"))
    si('reintento: mismo dato', await p.evaluate("CARDS.every(c=>c.q.every((_,i)=>factOf(c.id,retryQi(c,i))===factOf(c.id,i)))"))
    r = await p.evaluate("""()=>{const q=simQs(),t={};q.forEach(x=>t[x.card.tema]=(t[x.card.tema]||0)+1);return [q.length,q.filter(x=>x.card.tema<9).length,Object.keys(t).length,new Set(q.map(x=>x.card.id)).size,Math.max(...Object.values(t))]}""")
    si('simulacro: 90 preguntas, 18 comunes, los 35 temas y sin repetir tarjeta', r[:4] == [90, 18, 35, 90] and r[4] <= 3, r)
    r = await p.evaluate("estN()"); si('nota estimada razonable', 0 <= r <= 10, r)
    r = await p.evaluate("""()=>{const a=JSON.parse(JSON.stringify(S)),b=JSON.parse(JSON.stringify(DEF));b.rst=Date.now();const x=mergeS(b,a),y=mergeS(a,b);
      const c=JSON.parse(JSON.stringify(a));c.vu={n:3,at:1};c.set.npd=15;c.sat=Date.now()+5;c.at=1;const z=mergeS(a,c);
      return [Object.keys(x.cards).length,Object.keys(y.cards).length,Object.keys(z.cards).length,z.vu.n,z.set.npd]}""")
    si('unión de dispositivos: borrado, vueltas y ajustes', r == [0, 0, await p.evaluate('Object.keys(S.cards).length'), 3, 15], r)

async def sesion(p):
    await p.click('#b-study'); await p.wait_for_timeout(150); await cap(p, 'hoy-sesion')
    pasos = 0; formas = set()
    while pasos < 400:
        pasos += 1
        st = await p.evaluate("()=>{if(!SES)return null;const it=SES.Q[SES.i];return it?[it.k,it.form||'',SES.ans]:null}")
        if not st: break
        formas.add(st[0] + st[1])
        await p.evaluate("""n=>{const g=document.querySelector('#go')||document.querySelector('#hy-show')||document.querySelector('#fc-show')||document.querySelector('#mq-skip')||document.querySelector('#rr-show');
          if(g){g.click();return}const o=[...document.querySelectorAll('#st-panel .opt')];const it=SES.Q[SES.i];
          if(it.form==='mc'&&it.Qi){o[n%4===0?(it.Qi.corr+1)%3:it.Qi.corr].click()}else o[o.length-1].click()}""", pasos)
    si('la sesión llega al final', await p.evaluate("SES===null&&!document.querySelector('#cele').hidden"), (pasos, formas))
    await p.wait_for_timeout(300); await cap(p, 'hoy-final')
    await p.click('#cele-x')

async def teclado(p):
    await p.evaluate("""()=>{const c=CARDS.find(c=>cs(c.id));SES=null;buildSession({items:[{card:c,qi:0}]});SES.Q[0].form='tc';document.body.classList.add('studying');showView('study');renderItem()}""")
    await cap(p, 'tarjeta-completa')
    await p.keyboard.press('Space'); si('espacio destapa la tarjeta completa', await p.evaluate("!document.querySelector('.tc-a').hidden"))
    await p.keyboard.press('s'); si('tecla S contesta', await p.evaluate('SES.ans!==null'))
    await p.evaluate("()=>{SES=null;saveSES();document.body.classList.remove('studying');go('home')}")

async def tests(p):
    await p.click('[data-tab=pl]'); await p.wait_for_timeout(100); await cap(p, 'practicar')
    si('aparecen las tarjetas que se resisten', await p.is_visible('#p-lee'))
    await p.click('#tt-sim'); await p.wait_for_timeout(100)
    for i in range(3): await p.click('#tr-panel .opt >> nth=1'); await p.click('#tr-panel [data-cf=s]')
    await cap(p, 'simulacro')
    await p.reload(); await p.wait_for_timeout(700)
    si('tras cerrar la app se ofrece seguir', await p.is_visible('#tasks [data-res]')); await cap(p, 'hoy-seguir-test')
    await p.click('#tasks [data-res]')
    si('el test sigue donde estaba', await p.evaluate('TR.i===3&&TR.items.filter(x=>x.a!==null).length===3&&!TR.pau'))
    await p.click('#tr-exit'); await cap(p, 'salir-test'); await p.click('#lt-p')
    si('dejarlo para luego vuelve atrás', await p.evaluate("CURV!=='test'&&TR&&TR.pau===1"))
    await p.click('[data-tab=prog]'); si('otra pestaña no pierde el test', await p.evaluate('!!TR'))
    await p.click('[data-tab=pl]'); await p.click('#pl-res [data-res]'); await p.click('#tr-exit'); await p.click('#lt-c')
    await p.wait_for_timeout(100); si('corregir lo que llevo', await p.evaluate('TR.done===true')); await cap(p, 'resultado')
    await p.click('#tq-out')
    si('al terminar no queda guardado', await p.evaluate("localStorage.getItem('temario-test')===null"))
    await p.click('[data-tab=pl]'); await p.click('#pl-test'); await p.click('#tt-src [data-v=ex]'); await cap(p, 'test-medida')
    si('filtro de examen', await p.evaluate('testPool().length') == 170)
    await p.click('#tt-src [data-v=all]')

async def atras(p):
    await p.evaluate("go('home')"); await p.evaluate('armBack()'); await p.wait_for_timeout(150)
    await p.click('[data-tab=temario]'); await p.click('#tm-list .zone >> nth=8'); await p.click('#tm-tabs4 [data-v=cards]'); await p.wait_for_timeout(80); await cap(p, 'tema-tarjetas')
    await p.click('#tm-body .ficha.tap >> nth=0'); await p.wait_for_timeout(80); await cap(p, 'tarjeta')
    vistas = []
    for _ in range(3):
        await p.go_back(); await p.wait_for_timeout(200)
        vistas.append(await p.evaluate("[!!VW,CURV,TMV]"))
    si('atrás: tarjeta → tema → temario → Hoy', vistas == [[False, 'temario', 9], [False, 'temario', None], [False, 'home', None]], vistas)
    await p.click('#b-study'); await p.wait_for_timeout(120); await p.go_back(); await p.wait_for_timeout(200)
    si('atrás en una sesión la deja a medias', await p.evaluate("CURV==='home'&&SES!==null&&document.querySelector('#b-study').textContent==='Continuar sesión'"))
    await p.evaluate("()=>{SES=null;saveSES();renderHome()}")

async def pantallas(p, pre):
    for t in ('home', 'pl', 'temario', 'prog'):
        await p.evaluate(f"go('{t}')"); await p.wait_for_timeout(120); await cap(p, f'{pre}-{t}')
        d = await p.evaluate("document.documentElement.scrollWidth-innerWidth"); si(f'{pre} {t}: sin desbordar a lo ancho', d <= 0, d)
        d = await p.evaluate("""()=>{const w=innerWidth;return [...document.querySelectorAll('.view.on *')].filter(e=>{const r=e.getBoundingClientRect();return r.width&&r.right>w+1&&!e.closest('svg')}).map(e=>e.className||e.tagName).slice(0,4)}""")
        si(f'{pre} {t}: nada se sale', not d, d)
    await p.evaluate("go('set')"); await p.wait_for_timeout(120); await cap(p, f'{pre}-ajustes')

async def main():
    async with async_playwright() as pw:
        nav = await pw.chromium.launch(channel='chrome')
        p = await pagina(nav)
        for f in (contenido, motor, sesion, teclado, tests, atras): 
            try: await f(p)
            except Exception as e: mal.append(f'{f.__name__}: {str(e)[:300]}')
        await pantallas(p, 'movil'); si('sin errores en móvil', not p.errores, p.errores[:3])
        for pre, w, h, o, m in (('estrecho', 320, 640, False, True), ('tablet', 820, 1180, False, True), ('pc', 1366, 768, False, False), ('oscuro', 390, 844, True, True)):
            q = await pagina(nav, w, h, oscuro=o, movil=m); await pantallas(q, pre); si(f'sin errores en {pre}', not q.errores, q.errores[:3])
        q = await pagina(nav, semilla=False); await cap(q, 'nuevo-hoy'); await q.click('#b-study'); await q.wait_for_timeout(150); await cap(q, 'nuevo-mapa')
        await pantallas(q, 'nuevo'); si('sin errores desde cero', not q.errores, q.errores[:3])
        await nav.close()
    print(bien, 'bien'); print('FALLOS' if mal else 'sin fallos', *mal, sep='\n  ')
    sys.exit(bool(mal))

asyncio.run(main())
