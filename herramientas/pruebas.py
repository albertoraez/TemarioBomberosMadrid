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
    r = await p.evaluate("""()=>{const M={},mal=[];let dist=new Set();for(let i=0;i<400;i++){const q=simQs(),t={};q.forEach(x=>t[x.card.tema]=(t[x.card.tema]||0)+1);
      if(q.length!==90||q.filter(x=>x.card.tema<9).length!==18||new Set(q.map(x=>x.card.id)).size!==90)mal.push('total');
      for(const id of ROUTE){const n=t[id]||0;M[id]=(M[id]||0)+n/400;if(n<1||Math.abs(n-SIMW[id])>1)mal.push(id+':'+n)}dist.add(ROUTE.map(id=>t[id]).join())}
      return [mal.slice(0,9),dist.size,M]}""")
    si('simulacro: 90 preguntas, 18 comunes, sin repetir tarjeta y cada tema a una del reparto', not r[0] and r[1] > 390, r)
    m = r[2]; si('simulacro: caen más los temas que más salen', min(m[str(t)] for t in (9, 23, 24)) > 4.4 and max(m[str(t)] for t in (3, 18, 20, 28)) < 1.8, m)
    print('  simulacro, media por tema:', {k: round(v, 1) for k, v in m.items()})
    r = await p.evaluate("""()=>{const c=(p,n)=>{const q=evenQs(p,n),t={};q.forEach(x=>t[x.card.tema]=(t[x.card.tema]||0)+1);const v=Object.values(t);return [q.length,v.length,Math.max(...v)-Math.min(...v),new Set(q.map(x=>x.qid)).size]};
      return [c(QS,20),c(QS,70),c(QS,90),c(QS.filter(q=>[1,22].includes(q.card.tema)),30),c(QS.filter(q=>q.ex),90)[0],c(QS.slice(0,7),30)[0]]}""")
    si('test corto: todos los temas por igual', r == [[20, 20, 0, 20], [70, 35, 0, 70], [90, 35, 1, 90], [30, 2, 0, 30], 90, 7], r)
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

async def repesca(p):
    """Lo fallado vuelve una sola vez, al final del bloque y con 15 cosas en medio; si no cabe, no se repite y vuelve mañana."""
    r = await p.evaluate("""()=>{const copia=JSON.stringify(S),res=[];
      for(const N of [10,40])for(const nueva of [0,1]){SES=null;const cs0=CARDS.filter(c=>nueva?!cs(c.id):cs(c.id)).slice(0,N);
        buildSession({items:cs0.map(c=>({card:c,qi:0}))});SES.free=false;SES.Q.forEach(it=>it.rev=nueva?0:1);Object.values(SES.st).forEach(x=>x.nw=nueva);
        document.body.classList.add('studying');showView('study');renderItem();const pos={},mal=[];let g=0,avisos=0;
        while(SES&&g++<900){const i=SES.i,it=SES.Q[i];if(!it)break;(pos[it.card.id]=pos[it.card.id]||[]).push(i);
          it.hyOk=1;renderItem();const f=document.querySelector('#fc-show');if(f)f.click();
          const bs=[...document.querySelectorAll('#st-panel .opt')],falla=i%3===0||it.retry; // la repesca también se falla: no debe volver
          let b;if(it.form==='mc')b=bs.find(x=>(+x.dataset.i===it.Qi.corr)!==falla);else if(it.form==='vf')b=bs.find(x=>((x.dataset.v==='1')===it.Qi.truth)!==falla);else b=bs.find(x=>x.dataset.v===(falla?'0':'1'));
          b.click();if(/al final del bloque/.test(document.querySelector('.fb-box').textContent))avisos++;
          if(falla)mal.push(it.card.id);document.querySelector('#go').click()}
        const v=Object.values(pos),rep=v.filter(x=>x.length>1),M=[...new Set(mal)];
        res.push({N,nueva,rep:rep.length,max:Math.max(...v.map(x=>x.length)),gap:rep.length?Math.min(...rep.map(x=>x[1]-x[0])):null,avisos,falladas:M.length,manana:M.filter(id=>S.cards[id]&&S.cards[id].due===today()+1).length});
        document.querySelector('#cele').hidden=true}
      const t=JSON.parse(copia);Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,t);SES=null;saveSES();save();document.body.classList.remove('studying');go('home');return res}""")
    si('bloque corto: lo fallado no se repite', all(x['rep'] == 0 and x['avisos'] == 0 for x in r if x['N'] == 10), r)
    si('bloque largo: se repite una vez y con 15 en medio', all(x['rep'] > 5 and x['max'] == 2 and x['gap'] > 15 and x['avisos'] == x['rep'] for x in r if x['N'] == 40), r)
    si('todo lo fallado vuelve mañana', all(x['manana'] == x['falladas'] for x in r), r)
    print('  repesca:', r)
    # así se ve
    await p.evaluate("""()=>{buildSession({items:CARDS.filter(c=>cs(c.id)).slice(0,30).map(c=>({card:c,qi:0}))});SES.Q[0].hyOk=1;document.body.classList.add('studying');showView('study');renderItem();
      const it=SES.Q[0];document.querySelectorAll('#st-panel .opt')[(it.Qi.corr+1)%3].click()}""")
    await p.wait_for_timeout(500); await cap(p, 'fallo')
    await p.evaluate("()=>{SES.i=SES.Q.length-1;SES.ans=null;renderItem()}"); await p.wait_for_timeout(200); await cap(p, 'repesca')
    await p.evaluate(f"()=>{{SES=null;saveSES();document.body.classList.remove('studying');go('home')}}")

async def teclado(p):
    await p.evaluate("""()=>{const c=CARDS.find(c=>cs(c.id));SES=null;buildSession({items:[{card:c,qi:0}]});SES.Q[0].form='tc';document.body.classList.add('studying');showView('study');renderItem()}""")
    await cap(p, 'tarjeta-completa')
    await p.wait_for_function("document.activeElement===document.body")  # el botón recién ocultado suelta el foco en el siguiente fotograma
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

async def botones(p, alto):
    """Ninguna pregunta deja los botones fuera de la pantalla, ni en la sesión ni en el simulacro."""
    r = await p.evaluate("""()=>{const fuera=[];document.body.classList.add('studying');
      const visible=e=>{const r=e.getBoundingClientRect();return r.height>0&&r.top>=0&&r.bottom<=innerHeight+1};
      const largas=QS.filter(q=>q.o.join('').length+q.p.length>230);
      showView('study');for(const q of largas){SES=null;buildSession({items:[{card:q.card,qi:q.qi}]});SES.Q[0].hyOk=1;renderItem();
        document.querySelector('#st-panel .opt').click();const g=document.querySelector('#go');if(!g||!visible(g))fuera.push('sesión '+q.qid)}
      SES=null;saveSES();showView('test');document.querySelector('#test-setup').style.display='none';document.querySelector('#test-run').style.display='flex';
      TR={sim:1,items:largas.map(q=>({...mkQ(q.card,q.qi,'mc'),a:0,cf:'s'})),i:1,mode:'end',time:false,t0:Date.now(),done:false};
      for(;TR.i<TR.items.length-1;TR.i++){renderTQ();if(!visible(document.querySelector('#tq-next')))fuera.push('test '+TR.items[TR.i].q.qid)}
      TR=null;saveTR();closeTest(1);document.body.classList.remove('studying');go('home');return [largas.length,fuera]}""")
    si(f'botones dentro de la pantalla a {alto} px de alto ({r[0]} preguntas largas)', r[0] > 200 and not r[1], (len(r[1]), r[1][:5]))

# nube falsa: guarda una fila por usuario, con su hora, y cuenta lo que se baja y se sube
NUBE = """()=>{window.F=window.F||{filas:{},bajadas:0,subidas:0,miradas:0};let n=0;
  const q=(id,cols)=>({maybeSingle:async()=>{const f=F.filas[id];if(cols==='updated_at')F.miradas++;else F.bajadas++;return {data:f?JSON.parse(JSON.stringify(cols==='updated_at'?{updated_at:f.updated_at}:f)):null}}});
  SB.c={rpc:async()=>({}),auth:{signOut:async()=>{}},from:t=>({insert:async()=>({}),select:c=>({eq:(_,id)=>q(id,c)}),
    upsert:o=>({select:()=>({maybeSingle:async()=>{F.subidas++;F.filas[o.user_id]={data:JSON.parse(JSON.stringify(o.data)),updated_at:'t'+(++window.HORA||(window.HORA=1))};return {data:{updated_at:F.filas[o.user_id].updated_at}}}})})})};
  SB.u={id:'u1',email:'a@b.c'};SB.rev=null;SB.busy=false}"""
async def nube(p):
    await p.evaluate(NUBE); n = await p.evaluate("Object.keys(S.cards).length")
    await p.evaluate("sbSync()"); await p.evaluate("sbSync()"); await p.evaluate("sbSync()")
    r = await p.evaluate("[F.bajadas,F.subidas,F.miradas]"); si('sin cambios no baja ni sube nada', r[0] == 1 and r[1] == 1 and r[2] == 2, r)
    # otro dispositivo cambia la fecha del examen
    await p.evaluate("()=>{const f=F.filas.u1;f.data.set.exam='2028-05';f.data.sat=Date.now()+10;f.updated_at='otro'}"); await p.evaluate("sbSync()")
    si('un ajuste hecho en otro dispositivo llega', await p.evaluate("S.set.exam") == '2028-05')
    # primer ajuste nada más abrir
    await p.evaluate("()=>{S.sat=1;S.set.npd=11;save()}"); si('el primer ajuste tras abrir apunta su hora', await p.evaluate("S.sat>1"))
    # borrar, restaurar y sincronizar
    r = await p.evaluate("""async()=>{const copia=btoa(unescape(encodeURIComponent(JSON.stringify(S))));S=JSON.parse(JSON.stringify(DEF));S.uid='u1';S.rst=Date.now();save();await sbSync();const a=Object.keys(S.cards).length;
      document.querySelector('#set-box').value=copia;document.querySelector('#set-imp-ok').click();await new Promise(r=>setTimeout(r,200));await sbSync();return [a,Object.keys(S.cards).length,Object.keys(F.filas.u1.data.cards).length]}""")
    si('borrar → restaurar → sincronizar conserva la copia', r == [0, n, n], r)
    # otra cuenta en el mismo dispositivo
    r = await p.evaluate("""async()=>{SB.u={id:'u2',email:'c@d.e'};SB.rev=null;await sbSync();const a=[Object.keys(S.cards).length,Object.keys(F.filas.u2.data.cards).length];SB.u={id:'u1',email:'a@b.c'};SB.rev=null;await sbSync();return [...a,Object.keys(S.cards).length]}""")
    si('dos cuentas no mezclan su progreso', r == [0, 0, n], r)
    await p.evaluate("()=>{SB.c=null;SB.u=null}")

async def dias(p):
    # fallar y salir deja la tarjeta fallada; salir en el mapa no da nada por visto
    r = await p.evaluate("""()=>{SES=null;const c=CARDS.find(c=>cs(c.id)&&cs(c.id).s>15);const a={...cs(c.id)};buildSession({items:[{card:c,qi:0}]});SES.free=false;showView('study');renderItem();const h=document.querySelector('#hy-show');if(h)h.click();
      const it=SES.Q[0];document.querySelectorAll('#st-panel .opt')[(it.Qi.corr+1)%3].click();exitStudy();const b=cs(c.id);return [a.s,b.s,(b.l||0)-(a.l||0)]}""")
    si('fallar y salir cuenta como fallo', r[1] < r[0] and r[2] == 1, r)
    r = await p.evaluate("""()=>{const g=JSON.stringify(S);S=JSON.parse(JSON.stringify(DEF));SES=null;startStudy();const k=SES.Q[0].k;exitStudy();const n=Object.keys(S.cards).length;S=JSON.parse(g);save();renderHome();return [k,n]}""")
    si('salir en el mapa no da tarjetas por vistas', r == ['map', 0], r)
    # sesión de ayer sin acabar, y app abierta de un día para otro
    r = await p.evaluate("""()=>{const g=JSON.stringify(S),T0=today;S=JSON.parse(JSON.stringify(DEF));CARDS.forEach(c=>{S.maps[c.tema]={at:1};S.mq[c.tema]={done:1,at:1}});buildSession({});SES.i=SES.Q.findIndex(x=>x.k==='learn');saveSES();go('home');
      const h=document.querySelector('#h-date').textContent;today=()=>T0()+1;nuevoDia();const o=[SES===null,Object.keys(S.cards).length,S.daily.d===T0()+1,S.daily.nw];today=T0;DIA=T0();S=JSON.parse(g);save();renderHome();return o}""")
    si('al cambiar de día se cierra la sesión y lo leído queda visto', r == [True, 1, True, 0], r)
    r = await p.evaluate("""()=>{const b=JSON.parse(JSON.stringify(S.streak)),D=S.rs;const n=streakN();return n>=12}"""); si('racha', r)

async def teclas(p):
    await p.evaluate("()=>{SES=null;TT.src='all';TT.n=10;TT.mode='end';showView('test');renderTestSetup();startTest(false);pauseTest();go('home')}")
    for k in ('a', '1', 'ArrowRight'): await p.keyboard.press(k)
    si('un test en pausa no se contesta desde Hoy', await p.evaluate("TR.i===0&&TR.items.every(x=>x.a===null)"))
    await p.evaluate("()=>{TR=null;saveTR();const c=CARDS.find(c=>cs(c.id));buildSession({items:[{card:c,qi:0},{card:c,qi:1}]});SES.Q[0].hyOk=1;document.body.classList.add('studying');showView('study');renderItem();document.querySelectorAll('#st-panel .opt')[SES.Q[0].Qi.corr].click();document.querySelector('.doubt').focus()}")
    await p.keyboard.press('Enter'); si('Intro en «Lo he dudado» no avanza', await p.evaluate("SES.i===0&&!!document.querySelector('.doubt.on')"))
    await p.evaluate("()=>{SES=null;saveSES();document.body.classList.remove('studying');go('home')}")

async def hasta_examen(nav):
    """Simula el motor real hasta el examen: 20 minutos al día, seis días de cada siete."""
    p = await pagina(nav, semilla=False)
    r = await p.evaluate("""()=>{let sd=3;Math.random=()=>{sd=(sd*16807)%2147483647;return sd/2147483647};save=()=>{};toast=()=>{};rq=()=>{};S.set.snd=0;
      S=JSON.parse(JSON.stringify(DEF));S.set.snd=0;CARDS.forEach(c=>{S.maps[c.tema]={at:1};S.mq[c.tema]={done:1,at:1}});const D0=today();let DIAX=D0,todas=0,pred=0,parada=0;today=()=>DIAX;
      for(let k=0;daysLeft()>0;k++,DIAX++){rollDay();if(k%7===6)continue;const P=blockPlan();if(!P.nr&&!P.nl)continue;if(!todas&&!brake().n)parada++;buildSession({});S.time[DIAX]={x:{h:1200,t:0,p:0}};
        for(const id of Object.keys(SES.st)){const s=cs(id),it=SES.Q.find(q=>q.k==='q'&&!q.pre&&q.card.id===id);let ok=true;if(s){ok=Math.random()<cardR(s)*.95;const x=S.rs[DIAX]||(S.rs[DIAX]=[0,0]);x[0]++;if(ok)x[1]++}
          Object.assign(SES.st[id],{first:ok?1:0,f1:it.form,q1:it.qi,left:0,fail:ok?0:1});finishCard(id)}
        SES=null;vuCheck();if(!todas&&CARDS.every(c=>cs(c.id)))todas=k;if(k===91)pred=proj().laps}
      return {todas,parada,vueltas:vuN()-1+CARDS.filter(vuDone).length/CARDS.length,pred,R:CARDS.reduce((a,c)=>a+(cs(c.id)?cardR(cs(c.id)):0),0)/CARDS.length,nota:estN()}}""")
    si('en 13 meses da tiempo a todo el temario', 0 < r['todas'] < 330 and r['parada'] == 0, r)
    si('llega al examen recordando más del 90 %', r['R'] > .9, r)
    si('la previsión de vueltas acierta a ojo', abs(r['pred'] - r['vueltas']) <= max(1.5, r['vueltas'] * .5), r)
    print('  simulación:', {k: round(v, 2) for k, v in r.items()})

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
        for f in (contenido, motor, sesion, repesca, teclado, tests, atras, dias, teclas, nube):
            try: await f(p)
            except Exception as e: mal.append(f'{f.__name__}: {str(e)[:300]}')
        await pantallas(p, 'movil'); si('sin errores en móvil', not p.errores, p.errores[:3])
        for pre, w, h, o, m in (('estrecho', 320, 640, False, True), ('tablet', 820, 1180, False, True), ('pc', 1366, 768, False, False), ('oscuro', 390, 844, True, True)):
            q = await pagina(nav, w, h, oscuro=o, movil=m); await pantallas(q, pre)
            if h <= 844: await botones(q, h)
            si(f'sin errores en {pre}', not q.errores, q.errores[:3])
        q = await pagina(nav, semilla=False); await cap(q, 'nuevo-hoy'); await q.click('#b-study'); await q.wait_for_timeout(150); await cap(q, 'nuevo-mapa')
        await pantallas(q, 'nuevo'); si('sin errores desde cero', not q.errores, q.errores[:3])
        await hasta_examen(nav)
        await nav.close()
    print(bien, 'bien'); print('FALLOS' if mal else 'sin fallos', *mal, sep='\n  ')
    sys.exit(bool(mal))

asyncio.run(main())
