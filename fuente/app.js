"use strict";
// ---------- Temario completo (bases BOAM 9.919, 11/07/2025) ----------
const TEMARIO=[
[1,1,'Constitución y Estatuto de Autonomía'],[2,1,'Régimen local y Ley de Capitalidad'],[3,1,'Haciendas Locales'],[4,1,'EBEP I: objeto, personal, derechos y deberes'],[5,1,'EBEP II: carrera, situaciones y régimen disciplinario'],[6,1,'Ley 39/2015 de Procedimiento Administrativo'],[7,1,'Igualdad: LO 3/2007, Ley 4/2023 y III Plan'],[8,1,'Prevención de Riesgos Laborales'],
[9,2,'Teoría del fuego'],[10,2,'Hidráulica'],[11,2,'Incendios de interior y ventilación'],[12,2,'Técnicas de intervención en interior'],[13,2,'Incendios de vegetación'],[14,2,'Rescate en altura'],[15,2,'Riesgo eléctrico'],[16,2,'Riesgo NRBQ'],[17,2,'EPI y protección respiratoria'],[18,2,'Equipos y herramientas de extinción'],[19,2,'Rescate en accidentes de tráfico I'],[20,2,'Rescate en accidentes de tráfico II'],[21,2,'Vehículos híbridos, eléctricos, gas y 4x4'],[22,2,'Mecánica: estructura, motor y alimentación'],[23,2,'Mecánica: escape, lubricación, refrigeración y electricidad'],[24,2,'Mecánica: transmisión, ruedas, dirección y frenos'],[25,2,'Vehículos del SEIS de Madrid'],[26,2,'Grúas móviles y señales gestuales'],[27,2,'Útiles de elevación de cargas'],[28,2,'Seguridad vial (Manual DGT)'],[29,2,'Ley de Tráfico y Código Penal'],[30,2,'Reglamentos de Circulación, Conductores y Vehículos'],[31,2,'Soporte vital básico'],[32,2,'Paciente politraumatizado'],[33,2,'Urgencias cardiocirculatorias, neurológicas y otras'],[34,2,'Reglamento del Cuerpo de Bomberos de Madrid'],[35,2,'CTE DB-SI: instalaciones e intervención']
].map(([id,b,n])=>({id,b,n}));
const NIV={1:'Nivel 1, básico',2:'Nivel 2, intermedio',3:'Nivel 3, avanzado'};
const IV=[1,3,7,14,24,35,45]; // días por etapa (máximo 45: con el examen a más de un año, nada tarda más de mes y medio en volver)
const IVMAX=45;

// ---------- índice de tarjetas ----------
T.sort((a,b)=>a.id-b.id);
const TM={};T.forEach(t=>TM[t.id]=t);
// Menos negrita: con muchas palabras resaltadas no se distingue lo importante y se "chiva" la respuesta.
// Se dejan como mucho 3 resaltes por tarjeta (los primeros, que suelen ser el concepto clave). Las tablas no se tocan.
function capBold(x){if(!x||/<table/i.test(x))return x;let n=0;return x.replace(/<b>([\s\S]*?)<\/b>/g,(m,t)=>(++n<=3?m:t))}
// Enumeraciones «a) … b) …» y «1) … 2) …»: cada punto en su línea (solo si hay al menos dos seguidos)
function listify(x){if(!x)return x;
  const re=/(^|[.;:·]\s+|<br>\s*)((?:<b>)?)([a-zñA-ZÑ]|\d{1,2})\)\s/g;let n=0;x.replace(re,()=>{n++;return ''});if(n<2)return x;
  return x.replace(re,(m,pre,b,k,off)=>{const br=off===0||/<br>\s*$/.test(pre)?'':'<br>';return (pre.replace(/\s*·?\s*$/,'').replace(/^\s+$/,''))+br+b+'<span class="itm">'+k+')</span> '})}
function exTag(q){if(!q||!q.ex)return '';const m=/^([EB])(\d\d)-(\d+)(u?)$/.exec(q.ex);if(!m)return '';const y=m[1]==='B'?'examen oficial de Bombero/a Especialista de 2026 (152 plazas)':m[2]==='26'?'examen oficial de 2026 (68 plazas)':'examen oficial de 2021 (57 plazas)';m.splice(1,1);
  return `<p class="ex-tag"><b>Pregunta del ${y}</b>, n.º ${m[2]}${m[3]?'. Respuesta actualizada a la norma vigente.':''}</p>`}
const CARDS=[],CM={};
T.forEach(t=>t.L.forEach((l,li)=>l.c.forEach((c,ci)=>{
  const id=t.id+'-'+li+'-'+ci;
  const o={id,tema:t.id,li,ci,ord:(c.o!=null?c.o:ci),t0:c.t0,nv:l.nv,lt:l.t,t:c.t,x:c.x,i:c.i,ic:c.ic,q:c.q.map((q,qi)=>({p:q[0],o:q[1],c:q[2],d:q[3]||'n',qid:id+'-'+qi,ex:q[4]}))};
  o.x=listify(capBold(o.x));
  CARDS.push(o);CM[id]=o;
})));
// Orden de bloques dentro de cada tema: N1, luego N2, luego N3 (estable). No cambia los ids (tema-grupo-tarjeta).
const GO={};T.forEach(t=>{GO[t.id]=t.L.map((l,li)=>li).sort((a,b)=>(t.L[a].nv||0)-(t.L[b].nv||0)||a-b)});
CARDS.sort((a,b)=>a.tema-b.tema||GO[a.tema].indexOf(a.li)-GO[a.tema].indexOf(b.li)||a.ord-b.ord);
const QS=[];CARDS.forEach(c=>c.q.forEach((q,qi)=>QS.push({...q,qi,card:c})));
const ROUTE=T.map(t=>t.id).sort((a,b)=>a-b);

// ---------- estado ----------
const KEY='tbm-v1';
const CL={doc:null,busy:false,dirty:false,t:0};
const DEF={at:0,cards:{},qs:{},daily:{d:0,nw:0,extra:0,rv:0},streak:{last:0,n:0},notes:{},set:{npd:8,cur:ROUTE[0],mode:'tema',theme:'auto',vf:1,blk:'rnd',cb:{},min:20,rf:'auto',exam:'2028-02',hy:1,goal:5,snd:1,trap:'auto',mix:'auto'},tests:[],prac:{reto:0,pj:{}},time:{},pdfh:{},pdfp:{},maps:{},tc:{},rs:{},nu:{},fs:{},mq:{},fz:{log:[],chg:0}};
let S=load();
function load(){try{const j=JSON.parse(localStorage.getItem(KEY));if(j&&j.cards)return deep(DEF,j)}catch(e){}return JSON.parse(JSON.stringify(DEF))}
function deep(d,j){const o=JSON.parse(JSON.stringify(d));for(const k in j){o[k]=(j[k]&&typeof j[k]==='object'&&!Array.isArray(j[k])&&d[k]&&typeof d[k]==='object'&&!Array.isArray(d[k]))?Object.assign(o[k],j[k]):j[k]}return o}
let FULL=0,SETJ=null; // los ajustes llevan su propia hora, para que gane el último cambio y no el último dispositivo abierto
function save(){S.at=Date.now();const sj=JSON.stringify(S.set);if(SETJ!==null&&sj!==SETJ)S.sat=S.at;SETJ=sj;try{localStorage.setItem(KEY,JSON.stringify(S));FULL=0}catch(e){if(!FULL){FULL=1;toast('No queda sitio en este dispositivo: tu progreso no se está guardando. Libera espacio o conéctate para sincronizar.',9e3)}}cloudPush()}
function today(){const d=new Date();return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/86400000)}
function rollDay(){const d=today();if(S.daily.d!==d){S.daily={d,nw:0,extra:0,rv:0};for(const k in S.rs)if(+k<d-30)delete S.rs[k];save()}}
function cs(id){return S.cards[id]}
// migración: ningún repaso más allá de 45 días
if(!S.set.cap45){const lim=today()+IVMAX;Object.values(S.cards).forEach(c=>{if(c.due>lim)c.due=lim;if(c.st>IV.length)c.st=IV.length});S.set.cap45=1}

// ---------- memoria de cada tarjeta (FSRS-5) ----------
// Cada tarjeta guarda su estabilidad (s: días hasta que el recuerdo baja al 90 %) y su dificultad para ti (d: de 1 a 10).
// El próximo repaso se calcula para recordarla con el % objetivo (90 % ahora, 95 % al final) y con un tope de días
// que baja al acercarse el examen. Parámetros por defecto de FSRS-5 (open-spaced-repetition).
const FW=[.40255,1.18385,3.173,15.69105,7.1949,.5345,1.4604,.0046,1.54575,.1192,1.01925,1.9395,.11,.29605,2.2698,.2315,2.9898,.51655,.6621];
const FDEC=-.5,FFAC=19/81;
const fCl=(x,a,b)=>Math.min(b,Math.max(a,x));
const fR=(t,s)=>Math.pow(1+FFAC*Math.max(0,t)/s,FDEC);
const fD0=g=>fCl(FW[4]-Math.exp((g-1)*FW[5])+1,1,10);
const fS0=g=>Math.max(FW[g-1],.1);
const fIvl=(s,ret)=>s/FFAC*(Math.pow(ret,1/FDEC)-1);
function fDn(d,g){const d2=d+(-FW[6]*(g-3))*(10-d)/9;return fCl(FW[7]*fD0(4)+(1-FW[7])*d2,1,10)}
function fSok(d,s,r,g){return s*(1+Math.exp(FW[8])*(11-d)*Math.pow(s,-FW[9])*(Math.exp((1-r)*FW[10])-1)*(g===2?FW[15]:1)*(g===4?FW[16]:1))}
function fSko(d,s,r){const f=FW[11]*Math.pow(d,-FW[12])*(Math.pow(s+1,FW[13])-1)*Math.exp((1-r)*FW[14]);return Math.max(.01,Math.min(s/Math.exp(FW[17]*FW[18]),f))}
function fSst(s,g){return s*Math.exp(FW[17]*(g-3+FW[18]))}
// examen (aproximado): S.set.exam = 'AAAA-MM'
function examDay(){const [y,m]=String(S.set.exam||'2028-02').split('-').map(Number);return Math.floor(Date.UTC(y||2028,(m||2)-1,1)/86400000)}
function daysLeft(){return examDay()-today()}
function retTarget(){const L=daysLeft();return L>90?.9:L>45?.93:.95}
// El tope baja al acercarse el examen, pero nunca tanto que no dé tiempo: con V tarjetas vistas y unos 30 repasos al día, cada una vuelve como pronto cada V/30 días
function capFor(L,V){return L<=0?45:Math.round(fCl(Math.max(L*.15,V/30),4,45))}
function capDays(){return capFor(daysLeft(),Object.keys(S.cards).length)}
function fmtDay(d){return new Date(d*86400000).toLocaleDateString('es-ES',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'})}
function stOf(x){return x<1.5?1:x<4?2:x<10?3:x<20?4:x<35?5:x<60?6:7}
function cardR(s,d){d=d==null?today():d;if(!s)return 1;if(!s.s)fsrsMig(null,s);return fR(d-(s.lr??d),s.s)}
// tarjetas del sistema anterior (escalones de 1, 3, 7, 14… días): se estima su memoria a partir del escalón y de tus fallos
function fsrsMig(id,s){if(!s||s.s)return;const st=Math.max(0,Math.min(s.st||0,IV.length));const S0=st?IV[st-1]:.5;const d=today();
  let ok=0,ko=0;const c=id&&CM[id];if(c)c.q.forEach(q=>{const x=S.qs[q.qid];if(x){ok+=x.ok||0;ko+=x.ko||0}});const p=(ko+1)/(ok+ko+2);
  s.s=S0;s.d=+fCl(2+11*p,1,10).toFixed(2);s.lr=Math.min(d,(s.due??d)-Math.max(1,Math.round(S0)));s.n=s.n||st;s.st=st||1}
function fsrsMigAll(){for(const id in S.cards){const s=S.cards[id];if(s&&!s.s)fsrsMig(id,s)}}
fsrsMigAll();
if(!S.set.au1){if(!S.set.rf||S.set.rf==='mix')S.set.rf='auto';S.set.au1=1}
// g: 1 = fallada, 2 = acertada dudando, 3 = bien. ce = la falló creyendo que la sabía
function fsrsGrade(s,g,d,ce,nf,rec){
  if(!s.s&&s.lr==null&&s.st==null){s.d=fD0(g);s.s=fS0(g)}
  else{if(!s.s)fsrsMig(null,s);const t=d-(s.lr??d);
    const s0=s.s;if(t<=0)s.s=fSst(s.s,g);else{const r=fR(t,s.s);s.s=g===1?fSko(s.d,s.s,r):fSok(s.d,s.s,r,g)}
    if(rec&&g>1&&s.s>s0)s.s=s0+(s.s-s0)*.6; // reconocer entre opciones prueba menos que recordar
    s.d=fDn(s.d,g)}
  s.s=+fCl(s.s,.05,3650).toFixed(3);s.d=+s.d.toFixed(3);s.lr=d;s.n=(s.n||0)+1;if(g===1)s.l=(s.l||0)+1;
  let iv;
  if(g===1){iv=1;s.ce=ce?1:0}
  else{iv=Math.round(fIvl(s.s,retTarget()));if(iv>=3&&!nf){const f=Math.max(1,Math.round(iv*.05));iv+=Math.round((Math.random()*2-1)*f)}
    if(s.ce){iv=Math.min(iv,3);s.ce=0} // fallo con seguridad: se vuelve a comprobar a los pocos días
    iv=fCl(iv,1,capDays())}
  s.due=d+iv; // con el tope, todas pasan al menos una vez en el último mes; si toca después del examen es que llega bien recordada
  s.st=stOf(s.s);s.at=Date.now();return s}
// ---------- vueltas al temario ----------
function vuN(){return (S.vu&&S.vu.n)||1}
function vuDone(c){const s=cs(c.id);return !!s&&(s.v||1)>=vuN()}
function vuCheck(){const n=vuN();if(CARDS.every(vuDone)){S.vu={n:n+1,at:today()};save();LASTVU=Date.now();SND('vu');toast(`¡Vuelta ${n} completada! Empieza la vuelta ${n+1}`);return true}return false}
// Dominada: la recuerdas a más de 45 días vista, la has repasado al menos 5 veces, has acertado al menos 3 preguntas
// distintas de la tarjeta (no solo la respuesta de una) y la has recordado sin opciones o explicado entera.
// Varias preguntas de una tarjeta pueden preguntar lo mismo con otras palabras: QF dice qué preguntas comparten dato.
const QFX=typeof QF!=='undefined'?QF:{};
function factOf(id,i){const g=QFX[id];return g&&g[i]!=null?g[i]:i}
function nFacts(id){const g=QFX[id];return g?new Set(g).size:((CM[id]&&CM[id].q.length)||3)}
function factsOk(s,id){return new Set((s.qk||[]).map(i=>factOf(id,i)))}
function isDom(s,id){if(!s)return false;return (s.s||0)>=45&&(s.n||0)>=5&&(s.rc||0)>=1&&factsOk(s,id).size>=Math.min(3,nFacts(id))}
function mastery(id){const c=cs(id);if(!c)return 0;if(isDom(c,id))return 4;if((c.s||0)>=10)return 3;if(c.st>=2)return 2;return 1}
const $=s=>document.querySelector(s);const $$=s=>[...document.querySelectorAll(s)];
function figH(c){return c.i?`<figure class="fig"><img src="${c.i}" alt="${esc(c.ic||c.t)}" loading="lazy">${c.ic?`<figcaption>${esc(c.ic)}</figcaption>`:''}</figure>`:''}

const PHT=[['0','r, rr'],['1','t, d'],['2','n, ñ'],['3','m, w'],['4','c, k, q'],['5','v, l, ll'],['6','s, z'],['7','f, j'],['8','g, x, ch'],['9','p, b']];
const MNX=typeof MN!=='undefined'?MN:{};
function mkey(c){return c.tema+'|'+(c.t0||c.t)}
function phW(w){return esc(w).replace(/CH|LL|RR|[A-ZÑ]/g,m=>'<u>'+m.toLowerCase()+'</u>').replace(/^<u>(\w+)<\/u>/,(a,b)=>'<u>'+b.toUpperCase()+'</u>')}
function memBody(k){const d=MNX[k],u=S.notes[k];let h='';
  if(d&&d.r)h+=`<p>${d.r}</p>`;
  if(d&&d.f)h+=d.f.map(([n,w,e,fr])=>`<div class="ph"><span class="em">${e}</span><span class="w">${esc(n)} → ${phW(w)}</span><span class="d">${esc(fr)}</span></div>`).join('')+`<details class="tab"><summary>Tabla del código fonético</summary><table><tr>${PHT.map(x=>`<td><b>${x[0]}</b></td>`).join('')}</tr><tr>${PHT.map(x=>`<td>${x[1]}</td>`).join('')}</tr></table></details>`;
  if(u&&u.t)h+=`<div class="mem-u"><b>Tu regla</b><p>${esc(u.t).replace(/\n/g,'<br>')}</p></div>`;
  if(!h)h='<p class="note">Aún no hay truco para esta tarjeta. Puedes añadir el tuyo.</p>';
  return h+`<div class="row"><button class="btn small mem-ed">${u&&u.t?'Editar mi regla':'Añadir mi regla'}</button></div>`}
const memS=has=>has?'<i class="dot"></i>Truco':'Añadir truco';
function memH(c){const k=mkey(c),has=MNX[k]||(S.notes[k]&&S.notes[k].t);
  return `<details class="mem" data-k="${esc(k)}"><summary aria-label="Truco para recordar">${memS(has)}</summary><div class="mem-b">${memBody(k)}</div></details>`}
document.addEventListener('click',e=>{const b=e.target.closest('.mem button');if(!b)return;const m=b.closest('.mem'),k=m.dataset.k,body=m.querySelector('.mem-b');e.stopPropagation();
  if(b.classList.contains('mem-ed')){const u=S.notes[k];body.innerHTML=`<textarea placeholder="Escribe tu regla, rima o asociación para recordar esta tarjeta">${esc(u&&u.t||'')}</textarea><div class="row"><button class="btn small primary mem-ok">Guardar</button><button class="btn small mem-no">Cancelar</button>${u&&u.t?'<button class="btn small mem-del">Borrar</button>':''}</div>`;body.querySelector('textarea').focus();return}
  if(b.classList.contains('mem-ok')||b.classList.contains('mem-del')){const t=b.classList.contains('mem-del')?'':body.querySelector('textarea').value.trim();S.notes[k]={t,at:Date.now()};save();toast(t?'Regla guardada':'Regla borrada');
    $$('.mem').filter(x=>x.dataset.k===k).forEach(x=>{x.querySelector('.mem-b').innerHTML=memBody(k);const has=MNX[k]||t;x.querySelector('summary').innerHTML=memS(has)});return}
  if(b.classList.contains('mem-no'))body.innerHTML=memBody(k)});
function esc(s){return String(s).replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]))}
function shuf(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function toast(m,ms){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('on'),ms||Math.max(2200,m.length*55))}
function plain(h){return h.replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&')}

// ---------- planificación de Hoy ----------
function dueCards(){const d=today();return CARDS.filter(c=>{const s=cs(c.id);return s&&s.due<=d}).sort((a,b)=>cardR(cs(a.id),d)-cardR(cs(b.id),d))} // primero las que más riesgo tienen de olvidarse
function unseenOf(tid){return CARDS.filter(c=>c.tema===tid&&!cs(c.id))}
const TSZ={};CARDS.forEach(c=>TSZ[c.tema]=(TSZ[c.tema]||0)+1);
function temaSeen(id){return CARDS.filter(c=>c.tema===id&&cs(c.id)).length}
// Un tema nuevo cada vez: primero el que estás haciendo, luego los ya empezados (el más avanzado antes)
// y después el resto, alternando común y específico según cuál vaya más atrasado.
function temaOrder(b){
  b=b||S.set.blk||'rnd';const pool=blkPool(b).filter(id=>unseenOf(id).length);const seq=[];
  if(S.set.cur&&pool.includes(S.set.cur))seq.push(S.set.cur);
  pool.filter(id=>!seq.includes(id)&&temaSeen(id)>0).sort((x,y)=>temaSeen(y)/TSZ[y]-temaSeen(x)/TSZ[x]).forEach(id=>seq.push(id));
  const com=pool.filter(id=>TM[id].b===1&&!seq.includes(id)),esp=pool.filter(id=>TM[id].b===2&&!seq.includes(id));
  const N1=Math.max(1,CARDS.filter(c=>TM[c.tema].b===1).length),N2=Math.max(1,CARDS.length-N1);
  let s1=CARDS.filter(c=>TM[c.tema].b===1&&cs(c.id)).length,s2=CARDS.filter(c=>TM[c.tema].b===2&&cs(c.id)).length;
  const add=id=>{const u=unseenOf(id).length;if(TM[id].b===1)s1+=u;else s2+=u};seq.forEach(add);
  while(com.length||esp.length){const pc=!esp.length||(com.length&&s1/N1<=s2/N2);const id=(pc?com:esp).shift();seq.push(id);add(id)}
  return seq}
function nextNew(n){const out=[];if(n<=0)return out;for(const id of temaOrder()){for(const c of unseenOf(id)){if(out.length>=n)return out;out.push(c)}}return out}
function blkPool(b){b=b||S.set.blk;return ROUTE.filter(id=>b==='rnd'||TM[id].b===(b==='com'?1:2))}
// Acierto en repasos (primer intento) de los últimos 7 días
function revAcc(){const d=today();let n=0,k=0;for(let i=0;i<7;i++){const x=S.rs[d-i];if(x){n+=x[0];k+=x[1]}}return n>=15?k/n:null}
// Freno de nuevas: si hay muchos atrasados o el acierto baja, entran menos tarjetas nuevas ese día
const REVCAP=60; // como mucho, unos 20 minutos de repasos vencidos… o bloque y medio si tus bloques son más largos
function revCap(){return Math.max(REVCAP,Math.round(Math.floor((S.set.min||20)*.65/T_REV)*1.5))}
function brake(){const d=today(),npd=S.set.npd;const over=CARDS.filter(c=>{const s=cs(c.id);return s&&s.due<d&&cardR(s,d)<.9}).length;const a=revAcc();
  if(over>40)return {n:Math.min(Math.ceil(npd/2),a!==null&&a<.75?3:99),why:`Tienes ${over} tarjetas atrasadas que se te están olvidando: van primero, y hoy entra la mitad de nuevas.`}; // nunca se para del todo: simulado hasta el examen, parar deja temario sin ver y baja la nota
  if(a!==null&&a<.75)return {n:Math.min(npd,3),why:`Estás acertando el ${Math.round(a*100)} % de los repasos: hoy solo ${Math.min(npd,3)} nuevas para afianzar lo que ya has visto.`};
  if(a!==null&&a<.85)return {n:Math.ceil(npd/2),why:`Estás acertando el ${Math.round(a*100)} % de los repasos (lo ideal es un 85–90 %): hoy entra la mitad de nuevas.`};
  return {n:npd,why:''}}
function newLeft(){return Math.max(0,brake().n+S.daily.extra-S.daily.nw)}
// Bloque de sesión: un tiempo orientativo (S.set.min) repartido entre repasos y nuevas
const T_REV=.35,T_NEW=1.5;
function vuPending(){const d=today(),n=vuN();return CARDS.filter(c=>{const s=cs(c.id);return s&&(s.v||1)<n&&s.due>d}).sort((a,b)=>cs(a.id).due-cs(b.id).due)}
function blockPlan(all,xtra){rollDay();const B=S.set.min||20,allDue=dueCards(),rv=S.daily.rv||0,maxRev=Math.max(5,Math.floor(B*.65/T_REV));
  let due=all?allDue:allDue.slice(0,Math.max(0,revCap()-rv)),adv=0;const nd=due.length;
  // a partir de la 2.ª vuelta, si lo que toca hoy no llena un bloque, se adelantan tarjetas que aún no han pasado en esta vuelta (solo en el primer bloque del día)
  if(vuN()>1&&!all){const hueco=(xtra?maxRev:maxRev-rv)-nd;if(hueco>0){const x=vuPending().slice(0,hueco);adv=x.length;due=due.concat(x)}}
  const nr=Math.min(due.length,maxRev);
  const nl=Math.min(newLeft(),CARDS.filter(c=>!cs(c.id)).length,Math.max(0,Math.floor((B-nr*T_REV)/T_NEW)));
  return {due,nr,nl,B,adv,rest:allDue.length-nd,risk:allDue.slice(nd).some(c=>cardR(cs(c.id))<.9),why:brake().why}}

// ---------- preguntas ----------
// opciones que se refieren a las otras: «Las dos son correctas», «Ninguna es correcta»…
const REFOP=/^(las dos|los dos|ambas|todas|ninguna)( de)?( las)?( (respuestas|opciones|afirmaciones))?( anteriores)?( (son|es) (correctas?|verdaderas?|falsas?|incorrectas?))?\.?$/i;
function mkQ(card,qi,form){const q=card.q[qi%card.q.length];
  const lock=q.o.some(o=>REFOP.test(o.trim()));
  let idx=q.o.map((_,i)=>i);
  if(idx.length>3)idx=[q.c,...shuf(idx.filter(i=>i!==q.c)).slice(0,2)];
  idx=shuf(idx);if(lock)idx.sort((x,y)=>REFOP.test(q.o[x].trim())-REFOP.test(q.o[y].trim())); // «Las dos son correctas» siempre al final, como en el examen
  // con opciones que se refieren a las demás no tiene sentido verdadero/falso ni tarjeta
  if(lock&&form!=='mc')form='mc';
  const it={card,q,form,lock,opts:idx.map(i=>q.o[i]),corr:idx.indexOf(q.c)};
  if(form==='vf'){const w=q.o.map((_,i)=>i).filter(i=>i!==q.c);it.truth=Math.random()<.5;it.prop=it.truth?q.o[q.c]:q.o[w[Math.floor(Math.random()*w.length)]]}
  return it}
const OPTDEP=/\b(estos|estas|siguientes|cuál de|cual de|cuáles de|cuales de|incorrect[ao]s?|fals[ao]s?|verdader[ao]s?|correct[ao]s?)\b/i;
// «¿Cuál NO es…?», «Según el temario, el GNC:», «Una polea fija:»… sin las opciones no se sabe qué se pregunta
function optDep(p){return OPTDEP.test(p)||/\bNO\b/.test(p)||(/:\s*$/.test(p)&&(/^según/i.test(p)||p.trim().split(/\s+/).length<=6))}
function pickForm(){return S.set.vf&&Math.random()<.3?'vf':'mc'}
function revForm(c,qi){const rf=S.set.rf||'auto';if(rf==='fc')return 'fc';if(rf==='mc')return pickForm();if(rf==='mix')return Math.random()<.5?'fc':pickForm();return c?autoForm(c,qi||0):'mc'}
// Acierto reciente en cada formato (media que olvida poco a poco lo antiguo), con un punto de partida prudente
function fmtRate(f){const x=(S.fs||{})[f]||[0,0],P={fc:[6,10],mc:[8,10],vf:[7,10],tc:[6,10]}[f]||[7,10];return (x[1]+P[0])/(x[0]+P[1])}
// Modo automático: el formato más exigente que probablemente vas a acertar.
// - Lo que aún está flojo (poca estabilidad, recién fallado): tipo test, pensando antes de ver las opciones.
// - Lo que ya tienes muy sabido: recordar sin opciones, pero solo si ese formato te está saliendo bien;
//   cuanto mejor te sale, antes se usa.
// - Verdadero/falso de vez en cuando para variar, si te sale bien.
function autoForm(c,qi){const s=cs(c.id)||{};const q=c.q[qi%c.q.length];
  if(q.o.some(o=>REFOP.test(o.trim())))return 'mc';
  const st=s.s||1,R=cardR(s),rf=fmtRate('fc');
  if(st>=10&&R>=.8&&!s.ce&&Math.random()<.25)return 'tc';
  const fcOk=!optDep(q.p)&&q.o[q.c].length<=70;
  const thr=rf>=.8?7:rf>=.7?14:rf>=.6?30:60;
  if(fcOk&&st>=thr&&R>=.85&&!s.ce&&Math.random()<.6)return 'fc';
  if(S.set.vf!==0&&st>=5&&fmtRate('vf')>=.7&&Math.random()<.12)return 'vf';
  return 'mc'}

// ---------- sesión de estudio ----------
let SES=null,SESOLD=null;
// La sesión de Hoy se guarda para poder volver a ella al cambiar de pestaña o recargar (solo el mismo día)
const SESK='temario-ses';
function saveSES(){
  if(!SES){try{localStorage.removeItem(SESK)}catch(e){}return}
  // si la pregunta actual ya estaba contestada, al volver se empieza por la siguiente (no se cuenta dos veces)
  const i=SES.ans!==null?SES.i+1:SES.i;
  const o={d:SES.d=today(),i,ok:SES.ok,ko:SES.ko,nw:SES.nw,total:SES.total,free:SES.free,st:SES.st,
    Q:SES.Q.map(it=>{const {card,Qi,...r}=it;return {...r,id:card.id}})};
  try{localStorage.setItem(SESK,JSON.stringify(o))}catch(e){}
}
function loadSES(){
  try{const o=JSON.parse(localStorage.getItem(SESK));if(!o||!o.Q||!o.Q.length)return null;
    const Q=o.Q.map(x=>{const {id,...r}=x;return {...r,card:CM[id]}}).filter(x=>x.card);
    if(!Q.length)return null;
    const x={Q,i:Math.min(o.i||0,Q.length),ok:o.ok||0,ko:o.ko||0,nw:o.nw||0,total:Q.length,free:!!o.free,st:o.st||{},ans:null,d:o.d};
    if(o.d===today())return x;SESOLD=x;return null // de otro día: se cierra al arrancar (cierraSES)
  }catch(e){return null}
}
SES=loadSES();
function buildSession(opts={}){
  rollDay();
  if(opts.items){const Q=opts.items.map(q=>({k:'q',card:q.card,qi:q.qi,form:'mc',rev:1})),st={};
    Q.forEach(it=>{(st[it.card.id]=st[it.card.id]||{nw:0,fail:0,left:0}).left++});
    SES={Q,i:0,st,ok:0,ko:0,nw:0,total:Q.length,free:true,ans:null,d:today()};return SES}
  const P=blockPlan(opts.all,opts.adv);
  let news=opts.free?[]:nextNew(P.nl);
  let revs=opts.free?shuf(CARDS.filter(c=>cs(c.id))).slice(0,Math.round(P.B/T_REV*.6)):P.due.slice(0,P.nr);
  let Q=[];const mix=mixOn();
  // Por temas: los temas en orden al azar y, dentro de cada uno, sus tarjetas barajadas. Mezclados: todo al azar (como en el examen).
  let rv=shuf(revs);if(!mix){const ot=shuf([...new Set(rv.map(c=>c.tema))]);rv.sort((a,b)=>ot.indexOf(a.tema)-ot.indexOf(b.tema))}
  const pushR=c=>{const qi=revQi(c);Q.push({k:'q',card:c,qi,form:revForm(c,qi),rev:1})};
  // Entre las nuevas: repasos del mismo tema (si no hay, no se mete ninguno de otro tema)
  const RV=(n,tm)=>{if(mix){rv.splice(0,n).forEach(pushR);return}
    for(let k=0;k<n;k++){const j=rv.findIndex(c=>c.tema===tm);if(j<0)break;pushR(rv.splice(j,1)[0])}};
  // Los repasos van primero: si cortas a mitad, lo que se queda sin hacer son nuevas y no lo que se te está olvidando.
  // Solo se guardan unos pocos para meterlos entre las nuevas (del mismo tema, o cualquiera si van mezclados).
  {const grs=[];for(let g=0;g<news.length;g+=3)grs.push(news[g].tema);const guard=[];
   grs.forEach(tm=>{for(let k=0;k<5;k++){const j=mix?rv.length-1:rv.findIndex(c=>c.tema===tm);if(j<0||rv.length<=8)break;guard.push(rv.splice(j,1)[0])}});
   rv.forEach(pushR);rv=guard}
  for(let g=0;g<news.length;g+=3){
    const grp=news.slice(g,g+3);
    // antes de la primera tarjeta de un tema: su mapa (una sola vez)
    grp.forEach(c=>{if(!S.maps[c.tema]&&!Q.some(x=>x.k==='map'&&x.tema===c.tema))Q.push({k:'map',tema:c.tema,card:c})});
    // después del mapa: maquetar el PDF del tema (una vez; se puede dejar para otro día)
    grp.forEach(c=>{const m=S.mq[c.tema];if(PDFT[c.tema]&&!(m&&m.done)&&!(m&&m.skip===today())&&!Q.some(x=>x.k==='mq'&&x.tema===c.tema))Q.push({k:'mq',tema:c.tema,card:c})});
    // 1) antes de leer: intenta adivinar (no cuenta como fallo); 2) la tarjeta
    grp.forEach(c=>{if(S.set.pre!==0)Q.push({k:'q',card:c,qi:0,form:'mc',pre:1});Q.push({k:'learn',card:c})});
    // 3) repasos intercalados para que pase un rato
    RV(2,grp[0].tema);
    // 4) la pregunta de verdad, ya con otras cosas en medio
    grp.forEach(c=>Q.push({k:'q',card:c,qi:0,form:'mc'}));
    RV(2,grp[0].tema);
    // 5) una segunda pregunta distinta sobre cada tarjeta, en otro orden
    shuf(grp).forEach(c=>Q.push({k:'q',card:c,qi:secondQi(c),form:c.q.length>1?(S.set.vf&&Math.random()<.25?'vf':'mc'):(S.set.vf?'vf':'mc')}));
    RV(1,grp[0].tema);
  }
  rv.forEach(pushR);
  // Aviso al empezar cada tema en los repasos agrupados
  if(!mix){let pt=null;for(let i=0;i<Q.length;i++){const it=Q[i];if(!it.card)continue;
    if(it.rev&&it.card.tema!==pt){let n=0;for(let j=i;j<Q.length&&Q[j].rev&&Q[j].card.tema===it.card.tema;j++)n++;if(n>=3)it.hdr=n}
    pt=it.card.tema}}
  const st={};news.forEach(c=>st[c.id]={nw:1,fail:0,left:0});revs.forEach(c=>st[c.id]={nw:0,fail:0,left:0});
  Q.forEach(it=>{if(it.k==='q'&&!it.pre)st[it.card.id].left++});
  SES={Q,i:0,st,ok:0,ko:0,nw:news.length,total:Q.length,free:!!opts.free,ans:null,d:today()};
  return SES;
}
function revQi(c){const s=cs(c.id);if(!s)return 0;const n=(s.st||0)<2?Math.min(2,c.q.length):c.q.length,k=s.qk||[],b=s.qi||0,F=factsOk(s,c.id);
  for(let j=0;j<n;j++){const x=(b+j)%n;if(!F.has(factOf(c.id,x)))return x} // primero, un dato que aún no has acertado
  for(let j=0;j<n;j++){const x=(b+j)%n;if(!k.includes(x))return x}return b%n}
// segunda pregunta de una tarjeta nueva: otro dato distinto del de la primera
function secondQi(c){for(let i=1;i<c.q.length;i++)if(factOf(c.id,i)!==factOf(c.id,0))return i;return c.q.length>1?1:0}
// pregunta para volver a comprobar lo que acabas de fallar: el mismo dato, con otras palabras si las hay
// Lo fallado se repregunta una sola vez, al final del bloque y con al menos RGAP cosas en medio (unos 5 minutos): antes solo mediría
// la memoria de lo recién leído. Si no hay sitio, no se repite: la tarjeta vuelve mañana. No cambia la nota de la tarjeta, que ya es un fallo.
const RGAP=15;
function pushRetry(it){if(it.retry||SES.Q.length-1-SES.i<RGAP)return false;const c=it.card,q0=it.qi%c.q.length,qi=retryQi(c,q0),q=c.q[qi];
  // si no hay otra forma de preguntar ese dato, sin opciones, para que no baste con reconocer la respuesta
  const fc=qi===q0&&it.form!=='tc'&&(S.set.rf||'auto')!=='mc'&&!optDep(q.p)&&q.o[q.c].length<=70&&!q.o.some(o=>REFOP.test(o.trim()));
  SES.Q.push({k:'q',card:c,qi,form:fc?'fc':'mc',rev:it.rev,retry:1});return true}
function retryQi(c,qi){const n=c.q.length,b=qi%n,f=factOf(c.id,b);for(let j=1;j<n;j++){const x=(b+j)%n;if(factOf(c.id,x)===f)return x}return b}
function resumeStudy(){
  // si la pregunta actual ya estaba contestada, se pasa a la siguiente para no contarla dos veces
  if(SES.ans!==null){SES.i++;SES.ans=null}
  document.body.classList.add('studying');showView('study');renderItem();saveSES()}
function pauseStudy(){document.body.classList.remove('studying');saveSES()}
function startStudy(opts){
  if(SES){resumeStudy();return}
  const s=buildSession(opts);
  if(!s.Q.length){toast(opts&&opts.free?'Aún no has visto ninguna tarjeta':'No hay nada pendiente hoy');return}
  document.body.classList.add('studying');showView('study');renderItem();
}
function nextHint(id,r){if(!r||(SES.free&&!r.fail))return '';if(r.fail)return 'Vuelve mañana.';if(r.nw)return 'Mañana la repasas otra vez.';
  const s=cs(id);if(!s)return '';const cl=JSON.parse(JSON.stringify(s));const d=today();
  fsrsGrade(cl,(r.doubt||(S.nu[id]&&S.nu[id].at>Date.now()-864e5))?2:3,d,false,true,r.f1==='mc'||r.f1==='vf');const n=cl.due-d;
  return n<=1?'Vuelve mañana.':`Vuelve dentro de ${n} días.`}
function finishCard(id,dd){
  const r=SES.st[id];if(!r||r.done)return;r.done=1;if(SES.free&&!r.fail)return;
  const d=dd||today(),hoy=d===today();let s=cs(id);
  let g=r.fail?1:(r.doubt?2:3);if(g===3&&S.nu[id]&&S.nu[id].at>Date.now()-864e5)g=2; // "No lo entiendo" hoy: vuelve antes
  if(r.nw&&!s){s=S.cards[id]={seen:d,ok:0,ko:0,qi:1,v:vuN()};fsrsGrade(s,g,d,false);s.due=d+1;if(hoy)S.daily.nw++} // nueva: siempre se repasa al día siguiente (después de dormir)
  else if(s){const was=isDom(s,id);fsrsGrade(s,g,d,!!(r.ce&&!r.idk),false,r.f1==='mc'||r.f1==='vf');
    if(g===3&&r.first===1){if(r.f1==='fc'||r.f1==='tc')s.rc=(s.rc||0)+1;if(r.q1!=null&&r.f1!=='tc'){s.qk=s.qk||[];if(!s.qk.includes(r.q1%((CM[id]&&CM[id].q.length)||99)))s.qk.push(r.q1%((CM[id]&&CM[id].q.length)||99))}}
    if(!was&&isDom(s,id)){toast('Tarjeta dominada: '+(CM[id]?CM[id].t:''));SND('dom')}s.qi=(s.qi||0)+1;s.v=vuN();if(hoy)S.daily.rv=(S.daily.rv||0)+1}
  rq({c:id,d,g,f:r.f1||'',n:r.nw?1:0,ms:r.ms||0});
  save();
}
// Registro de cada respuesta (se sube a tu cuenta para ajustar el algoritmo a tu memoria más adelante)
const RQK='tbm-rq';
function rq(o){try{const a=JSON.parse(localStorage.getItem(RQK)||'[]');a.push(o);localStorage.setItem(RQK,JSON.stringify(a.slice(-5000)))}catch(e){}}
async function rqFlush(){if(!SB.c||!SB.u)return;let a;try{a=JSON.parse(localStorage.getItem(RQK)||'[]')}catch(e){a=[]}if(!a.length)return;
  const r=await SB.c.from('temario_revlog').insert(a.map(o=>({user_id:SB.u.id,card_id:o.c,day:o.d,grade:o.g,form:o.f||null,nueva:!!o.n,ms:o.ms||null,app_ver:APP_VER})));
  if(!r.error){try{const b=JSON.parse(localStorage.getItem(RQK)||'[]');localStorage.setItem(RQK,JSON.stringify(b.slice(a.length)))}catch(e){}}}
let REPCUR=null;
const plainTxt=h=>String(h||'').replace(/<[^>]+>/g,' ').replace(/&gt;/g,'>').replace(/&lt;/g,'<').replace(/\s+/g,' ').trim();
function pdfLink(c){const k=PDFT[c.tema];if(!k)return '';const g=(typeof CPG!=='undefined'&&CPG[c.id])||null;return `<button class="pdf-lk" data-pdf="${c.id}" type="button">PDF${g?', pág. '+g[0]:''}</button>`}
function repLink(){return SB.u?'<button class="rep-link" data-rep="1" type="button">Reportar un error</button>':''}
function openReport(){
  if(!SB.u||!REPCUR)return;
  const old=$('#rep-dlg');if(old)old.remove();
  const d=document.createElement('div');d.id='rep-dlg';
  d.innerHTML=`<div class="rep-box" role="dialog" aria-label="Reportar un error"><b>Reportar un error</b>
    <p class="note">${esc(REPCUR.t)}${REPCUR.mode?'<br>'+esc(REPCUR.mode):''}${REPCUR.q?'<br>'+esc(REPCUR.q):''}</p>
    <textarea id="rep-txt" maxlength="1000" placeholder="Qué está mal y cómo debería ser"></textarea>
    <div class="row"><button class="btn small" id="rep-no">Cancelar</button><button class="btn small primary" id="rep-ok">Enviar</button></div>
    <p class="note" id="rep-msg"></p></div>`;
  document.body.appendChild(d);
  $('#rep-no').onclick=()=>d.remove();
  $('#rep-ok').onclick=async()=>{
    const txt=$('#rep-txt').value.trim();
    if(txt.length<3){$('#rep-msg').textContent='Escribe al menos unas palabras.';return}
    $('#rep-ok').disabled=true;$('#rep-msg').textContent='Enviando…';
    try{
      const r=await SB.c.from('temario_reportes').insert({user_id:SB.u.id,email:SB.u.email||null,card_id:REPCUR.id,card_title:REPCUR.t,question:REPCUR.q,mode:REPCUR.mode,detail:REPCUR.detail,message:txt,app_ver:APP_VER});
      if(r.error)throw r.error;
      d.remove();toast('Gracias, reporte enviado');
    }catch(e){$('#rep-ok').disabled=false;$('#rep-msg').textContent='No se pudo enviar. Inténtalo más tarde.'}
  };
  $('#rep-txt').focus();
}
document.addEventListener('click',e=>{if(e.target.closest('[data-rep]'))openReport()});
function renderItem(){
  const it=SES.Q[SES.i];const stage=$('#st-stage'),panel=$('#st-panel');
  const done=SES.i,tot=SES.Q.length;$('#st-bar i').style.width=(100*done/tot)+'%';$('#st-left').textContent=(tot-done)+'';
  SES.ans=null;panel.classList.remove('largas');{const m=panel.parentElement.querySelector('.mas');if(m)m.remove()}
  if(!it){endStudy();return}
  const c=it.card,t=TM[c.tema];
  if(it.k==='mq'){REPCUR=null;
    stage.innerHTML=`<div class="ctx"><span class="tag map">Maquetar</span><span>Tema ${t.id}: ${esc(t.n)}</span></div><div class="mqv"><h2>Maqueta el tema antes de sus tarjetas</h2>
      <ol><li><b>Una lectura sin subrayar</b>, solo para entenderlo.</li><li><b>Segunda lectura con tres colores:</b> <span class="mk g">verde</span> lo que pueden preguntar, <span class="mk p">rosa</span> cifras y plazos, <span class="mk r">rojo</span> leyes y artículos. Marca las excepciones («salvo», «excepto»).</li><li><b>Notas en el margen:</b> por qué es así, con qué otro tema se relaciona y la palabra fonética de cada cifra.</li></ol>
      <p class="note">Unos 45 a 60 minutos. Si te pasas, ya estás decorando: lo que fija los datos son las tarjetas y los test.</p></div>`;
    panel.innerHTML=`<button class="btn primary block" id="mq-pdf">Abrir el PDF con los rotuladores</button><button class="btn block" id="mq-done">Ya lo he maquetado</button><button class="lnk" id="mq-skip">Hoy no: seguir con las tarjetas</button>`;
    $('#mq-pdf').onclick=()=>{PVO.m='hl';PVO.c='g';pvoSave();openPdf(PDFT[t.id],[pdfFirst(t.id)])};
    $('#mq-done').onclick=()=>{S.mq[t.id]={done:1,at:Date.now()};save();SES.Q.splice(SES.i+1,0,{k:'rr',tema:t.id,card:c});toast('Tema '+t.id+' maquetado');next()};
    $('#mq-skip').onclick=()=>{S.mq[t.id]={skip:today(),at:Date.now()};save();next()};
    return}
  if(it.k==='rr'){REPCUR=null;const m=(typeof TMAP!=='undefined'&&TMAP[t.id])||null;
    stage.innerHTML=`<div class="ctx"><span class="tag map">Tapar y rehacer</span><span>Tema ${t.id}: ${esc(t.n)}</span></div><div class="mqv"><h2>Sin mirar: ¿qué recuerdas de cada parte?</h2><p class="note">Dilo en voz alta o escríbelo. Luego destapa las ideas clave y compara: lo que no te salga es lo que aún no sabes.</p>
      <ol>${GO[t.id].map(li=>`<li>${esc(t.L[li].t)}</li>`).join('')}</ol><div id="rr-k" hidden>${m?`<h2>Ideas clave</h2><ul>${m.k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:'<p class="note">Compáralo con tu esquema o con el PDF.</p>'}</div></div>`;
    panel.innerHTML=`<button class="btn primary block" id="rr-show">Ver las ideas clave</button>`;
    $('#rr-show').onclick=()=>{$('#rr-k').hidden=false;panel.innerHTML=`<p class="lbl">¿Cuánto te salía sin mirar?</p><div class="vf v3"><button class="opt" data-v="0">Poco</button><button class="opt" data-v="1">La mitad</button><button class="opt" data-v="2">Casi todo</button></div>`;
      $$('#st-panel .opt').forEach(b=>b.onclick=()=>{const v=+b.dataset.v;S.mq[t.id]=Object.assign(S.mq[t.id]||{done:1},{rr:v,at:Date.now()});save();
        toast(v===2?'Muy bien: ahora las tarjetas lo fijan':v===1?'Normal la primera vez: las tarjetas harán el resto':'Normal al principio: las tarjetas y los repasos lo irán fijando');next()})};
    return}
  if(it.k==='map'){REPCUR=null;
    stage.innerHTML=`<div class="ctx"><span class="tag map">Antes de empezar</span><span>Tema ${t.id}: ${esc(t.n)}</span></div>`+mapHTML(t.id);
    panel.innerHTML=`<button class="btn primary block" id="go">Empezar con las tarjetas</button>${PDFT[t.id]?'<button class="btn block small" id="map-pdf" type="button">Hojear el PDF del tema</button>':''}<p class="hint keys">Pulsa Intro para seguir</p>`;
    $('#go').onclick=()=>{S.maps[t.id]={at:Date.now()};save();next()};
    {const p=$('#map-pdf');if(p)p.onclick=()=>openPdf(PDFT[t.id],[pdfFirst(t.id)])}
    return}
  it.t0=Date.now();
  REPCUR={id:c.id,t:c.t,q:null,mode:'',detail:''};
  const ctx=(it.hdr?`<div class="tm-hd"><b>Tema ${c.tema}</b> · ${it.hdr} repasos seguidos<span>${esc(TM[c.tema].n)}</span></div>`:'')+`<div class="ctx"><span class="tag ${it.pre?'pre':it.rev?'rev':(it.k==='learn'?'new':'')}">${it.pre?'Antes de leer':it.retry?'La fallaste antes':it.rev?'Repaso':(it.k==='learn'?'Nueva':'Pregunta')}</span><span>Tema ${c.tema}: ${esc(c.lt)}</span><span class="tag n${c.nv}">Nivel ${c.nv}</span>${it.k==='learn'?pdfLink(c):''}${repLink()}</div>`;
  if(it.k==='learn'){
    REPCUR.mode='Ficha (tarjeta)';REPCUR.detail=`Tema ${c.tema} · ${c.lt}\nTexto que se veía: ${plainTxt(c.x).slice(0,600)}`;
    stage.innerHTML=ctx+`<div class="ficha pop"><h3>${esc(c.t)}</h3>${figH(c)}<div class="tx">${c.x}</div>${memH(c)}</div>`;
    panel.innerHTML=`<button class="btn primary block" id="go">Entendido, pregúntame</button><button class="nu-b" id="nu-b" type="button">No lo entiendo</button><p class="hint keys">Pulsa Intro para seguir</p>`;
    $('#go').onclick=next;$('#nu-b').onclick=()=>openNU(c);return;
  }
  const Qi=mkQ(c,it.qi,it.form);it.Qi=Qi;it.form=Qi.form;
  REPCUR.q=Qi.q.p;
  {const base=`Tema ${c.tema} · ${c.lt}\nTexto de la tarjeta: ${plainTxt(c.x).slice(0,600)}`;
   if(it.form==='fc'){REPCUR.mode='Repaso tipo tarjeta (ver respuesta)';REPCUR.detail=base+`\nRespuesta mostrada: ${Qi.q.o[Qi.q.c]}`}
   else if(it.form==='vf'){REPCUR.mode='Verdadero/falso';REPCUR.detail=base+`\nAfirmación: ${Qi.prop}\nCorrecta: ${Qi.truth?'Verdadero':'Falso'}`}
   else{REPCUR.mode='Test';REPCUR.detail=base+`\nOpciones: ${Qi.opts.join(' | ')}\nCorrecta: ${Qi.opts[Qi.corr]}`}}
  if(it.form==='fc'&&optDep(Qi.q.p)){it.form='mc';Qi.form='mc'}
  if(it.form==='tc'){REPCUR.mode='Tarjeta completa';
    const gu=(typeof GUIA!=='undefined'&&GUIA[c.id])||'';
    stage.innerHTML=ctx+`<p class="note">Sin mirar, explica en voz alta:</p><div class="qq tc-t">${esc(c.t)}</div>${gu?`<ul class="tc-g">${gu.split(/\.\s+(?=[A-ZÁÉÍÓÚÑ¿«(])/).map(x=>x.replace(/\.$/,'').trim()).filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p class="note">De qué va, sus datos y cifras, y las excepciones.</p>`}<div class="ficha mini tc-a" hidden><div class="tx">${c.x}</div>${memH(c)}</div>`;
    panel.innerHTML=`<button class="btn primary block" id="fc-show">Ver la tarjeta</button><p class="hint keys">Espacio para destapar</p>`;
    $('#fc-show').onclick=()=>{$('#st-stage .tc-a').hidden=false;panel.innerHTML=`<div class="vf v3"><button class="opt" data-v="0"><span class="k">N</span>Poco o nada</button><button class="opt" data-v="h"><span class="k">M</span>Una parte</button><button class="opt" data-v="1"><span class="k">S</span>Casi todo</button></div><p class="hint keys">Teclas N, M y S.</p>`;
      $$('#st-panel .opt').forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v==='h'){const r=SES.st[SES.Q[SES.i].card.id];if(r)r.doubt=1}answer(v!=='0',b,false,v==='h'?.5:undefined)})};
  }else if(it.form==='fc'){
    stage.innerHTML=ctx+`<p class="note">Piensa la respuesta y luego destápala.</p><div class="qq">${trapQ(Qi.q.p)}</div><div class="fc-a" hidden><span class="lbl">Respuesta</span><b>${esc(Qi.q.o[Qi.q.c])}</b></div>`;
    panel.innerHTML=`<button class="btn primary block" id="fc-show">Mostrar respuesta</button><p class="hint keys">Espacio para destapar</p>`;
    $('#fc-show').onclick=()=>{$('#st-stage .fc-a').hidden=false;panel.innerHTML=`<div class="vf v3"><button class="opt" data-v="0"><span class="k">N</span>No lo sabía</button><button class="opt" data-v="h"><span class="k">M</span>Más o menos</button><button class="opt" data-v="1"><span class="k">S</span>Lo sabía</button></div><p class="hint keys">«Más o menos»: sabías la idea pero no exacta. Teclas N, M y S.</p>`;
      $$('#st-panel .opt').forEach(b=>b.onclick=()=>{const v=b.dataset.v;if(v==='h'){const r=SES.st[SES.Q[SES.i].card.id];if(r)r.doubt=1}answer(v!=='0',b,false,v==='h'?.5:undefined)})};
  }else if(it.form==='vf'){
    stage.innerHTML=ctx+`<p class="note">¿Es correcta esta respuesta?</p><div class="qq">${trapQ(Qi.q.p)}</div><div class="prop">${trapQ(Qi.prop)}</div>`;
    panel.innerHTML=`<div class="vf"><button class="opt" data-v="1"><span class="k">V</span>Verdadero</button><button class="opt" data-v="0"><span class="k">F</span>Falso</button></div><button class="idk" type="button">No lo sé</button><p class="hint keys">Teclas V y F; 0 para «No lo sé».</p>`;
    $$('#st-panel .opt').forEach(b=>b.onclick=()=>answer(b.dataset.v==='1'===Qi.truth,b));
    $('#st-panel .idk').onclick=()=>answer(false,$('#st-panel .idk'),true);
  }else if((it.rev||it.retry)&&S.set.hy!==0&&!it.hyOk&&!optDep(Qi.q.p)){
    // primero intenta recordar la respuesta sin opciones; luego eliges
    stage.innerHTML=ctx+`<div class="qq">${trapQ(Qi.q.p)}</div><p class="note hy-n">Piensa la respuesta antes de ver las opciones.</p>`;
    panel.innerHTML=`<button class="btn primary block" id="hy-show">Ver opciones</button><p class="hint keys">Espacio para ver las opciones</p>`;
    $('#hy-show').onclick=()=>{it.hyOk=1;renderItem()};
  }else{
    stage.innerHTML=ctx+(it.pre?`<p class="note pre-note">Todavía no has visto esta tarjeta. Intenta adivinar: equivocarte aquí no cuenta y te ayuda a recordarla después.</p>`:'')+`<div class="qq">${trapQ(Qi.q.p)}</div>`;
    panel.innerHTML=Qi.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${'ABC'[i]}</span><span>${esc(o)}</span></button>`).join('')+(it.pre?'':`<button class="idk" type="button">No lo sé</button>`)+`<p class="hint keys">Teclas 1, 2, 3 o A, B, C${it.pre?'':'; 0 para «No lo sé»'}</p>`;
    $$('#st-panel .opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i===Qi.corr,b));
    {const k=$('#st-panel .idk');if(k)k.onclick=()=>answer(false,k,true)}
    largas('#st-panel',Qi.opts);
  }
}
// Con opciones muy largas: letra más compacta y, si aun así no caben, un aviso de que hay más abajo
function largas(id,opts){const p=$(id),c=p.parentElement;p.classList.toggle('largas',opts.join('').length>330);c.scrollTop=0;const v=c.querySelector('.mas');if(v)v.remove();
  if(c.scrollHeight>c.clientHeight+24){const m=document.createElement('div');m.className='mas';m.textContent='Hay más opciones abajo';c.appendChild(m);c.onscroll=()=>{if(c.scrollTop+c.clientHeight>c.scrollHeight-40){m.remove();c.onscroll=null}}}}
function answer(ok,btn,idk,val){
  if(SES.ans!==null)return;const it=SES.Q[SES.i],Qi=it.Qi,c=it.card,r=SES.st[c.id];SES.ans=ok;if(!idk)SND(ok?'ok':'ko');
  const panel=$('#st-panel');{const m=panel.parentElement.querySelector('.mas');if(m)m.remove()}
  const k=panel.querySelector('.idk');if(k){k.disabled=true;if(idk)k.classList.add('on');else k.remove()}
  const tc=it.form==='tc';
  if(it.form==='fc'||tc){$$('#st-panel .opt').forEach(b=>b.classList.add(b===btn?(ok?'good':'wrong'):'dim'))}
  else if(it.form==='vf'){$$('#st-panel .opt').forEach(b=>{const v=b.dataset.v==='1';if(v===Qi.truth)b.classList.add('good');else if(b===btn)b.classList.add('wrong');else b.classList.add('dim')})}
  else{$$('#st-panel .opt').forEach(b=>{const i=+b.dataset.i;if(i===Qi.corr){b.classList.add('good');const k=b.querySelector('.k');if(k){k.textContent='✓';k.classList.add('tick')}}else if(b===btn)b.classList.add('wrong');else b.classList.add('dim')})}
  const right=Qi.q.o[Qi.q.c],vfFalse=it.form==='vf'&&!Qi.truth;
  const fbBox=document.createElement('div');fbBox.className='fb-box';
  if(it.pre){
    // pregunta previa: no cuenta, solo enseña la respuesta y pasa a la tarjeta
    fbBox.innerHTML=`<div class="fb ${ok?'ok':'pre'}">${ok?'¡Bien visto!':'Respuesta correcta: '+esc(right)}</div>${exTag(Qi.q)}<p class="note">Ahora lee la tarjeta. Te lo volverá a preguntar dentro de un rato.</p>`;
  }else{
    if(!it.retry)r.left--;let rt=false;
    if(r.first==null){r.first=ok?1:0;r.f1=it.form;r.q1=it.qi;r.ms=Date.now()-(it.t0||Date.now());if(idk)r.idk=1;else if(!ok)r.ce=1;
      if(it.rev&&!it.retry){const dd=today();const x=S.rs[dd]||(S.rs[dd]=[0,0]);x[0]++;if(ok)x[1]++;
        const v=val!=null?val:(ok?1:0),f=S.fs[it.form]||(S.fs[it.form]=[0,0]);f[0]=+(f[0]*.97+1).toFixed(3);f[1]=+(f[1]*.97+v).toFixed(3)}}
    const qs=tc?{}:S.qs[Qi.q.qid]||(S.qs[Qi.q.qid]={ok:0,ko:0}); // en «tarjeta completa» no se ha visto ninguna pregunta
    if(ok){SES.ok++;qs.ok++;btn.classList.add('pop')}
    else{SES.ko++;qs.ko++;r.fail++;if(!idk)btn.classList.add('shake');
      rt=pushRetry(it)}
    save();
    if(r.left<=0)SES.pf=c.id; // se cierra al pasar a la siguiente, por si marcas "Lo he dudado"
    const fb=ok?`<div class="fb ok">${pick(['¡Bien!','¡Correcto!','¡Eso es!','¡Perfecto!','¡Muy bien!'])}${vfFalse?' Lo correcto es: '+esc(right):''}</div>`
      :`<div class="fb bad">${idk?'Sin problema. ':''}${it.form==='fc'?'Fíjate bien en la respuesta.':tc?'Léela otra vez con calma.':right.length>170?'No es esa. La correcta está en verde, abajo.':'Correcta: '+esc(right)}</div>`;
    const key=ok||tc?'':keySentence(c,right);
    const nh=rt?'Te la vuelvo a preguntar al final del bloque.':r.left<=0?nextHint(c.id,r):'';
    fbBox.innerHTML=fb+(tc?'':exTag(Qi.q))+(nh?`<p class="next-r" id="next-r">${nh}</p>`:'')+(tc?'':key?`<div class="key-s">${key}</div><details class="more-card"><summary>Ver tarjeta completa</summary>${cardHTML(c)}</details>`:`<details class="more-card"${ok?'':' open'}><summary>Ver tarjeta completa</summary>${cardHTML(c)}</details>`);
  }
  $('#st-stage').appendChild(fbBox);
  const h=panel.querySelector('.hint');if(h)h.remove();
  if(!it.pre&&ok&&it.form!=='fc'&&!tc){
    const d=document.createElement('button');d.className='doubt';d.type='button';d.textContent='Lo he dudado';
    d.onclick=()=>{r.doubt=r.doubt?0:1;d.classList.toggle('on',!!r.doubt);d.textContent=r.doubt?'Marcada como dudada ✓':'Lo he dudado';{const nr=$('#next-r');if(nr&&r.left<=0)nr.textContent=nextHint(c.id,r)}saveSES()};
    panel.appendChild(d);
  }
  const b=document.createElement('button');b.className='btn primary block';b.id='go';b.textContent=it.pre?'Ver la tarjeta':'Continuar';b.onclick=next;panel.appendChild(b);
  setTimeout(()=>fbBox.scrollIntoView({behavior:'smooth',block:'nearest'}),50);
}
function pdfFirst(id){const ps=typeof CPG==='undefined'?[]:CARDS.filter(c=>c.tema===id&&CPG[c.id]).map(c=>CPG[c.id][0]);return ps.length?Math.min(...ps):1}
function mapHTML(id){const m=(typeof TMAP!=='undefined'&&TMAP[id])||null,t=TM[id];const parts=t.L.map(l=>l.t).filter(x=>!/^Ampliaci/i.test(x));const n=TSZ[id]||0;
  return `<div class="ficha map pop"><h3>Mapa del tema ${id}: ${esc(t.n)}</h3>${m?`<p>${esc(m.d)}</p>`:''}<p class="lbl">Partes del tema (${n} tarjetas)</p><ol class="map-parts">${parts.map(p=>`<li>${esc(p)}</li>`).join('')}</ol>${m?`<p class="lbl">Ideas clave</p><ul class="map-k">${m.k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><p class="lbl">Cómo estudiarlo</p><p>${esc(m.c)}</p><p class="note">${esc(m.r)}</p>`:''}</div>`}
function dlg(html){const old=$('#rep-dlg');if(old)old.remove();const d=document.createElement('div');d.id='rep-dlg';d.innerHTML=html;document.body.appendChild(d);d.addEventListener('click',e=>{if(e.target===d)d.remove()});return d}
function openMap(id){const d=dlg(`<div class="rep-box map-box" role="dialog" aria-label="Mapa del tema">${mapHTML(id)}<div class="row">${PDFT[id]?'<button class="btn small" id="mp-pdf">Hojear el PDF</button>':''}<button class="btn small primary" id="mp-ok">Cerrar</button></div></div>`);
  $('#mp-ok').onclick=()=>d.remove();{const p=$('#mp-pdf');if(p)p.onclick=()=>{d.remove();openPdf(PDFT[id],[pdfFirst(id)])}}}
function openNU(c){S.nu[c.id]={at:Date.now()};save();
  const d=dlg(`<div class="rep-box" role="dialog" aria-label="No lo entiendo"><b>No entiendo esta tarjeta</b><p class="note">${esc(c.t)}</p>
    <div class="col">${PDFT[c.tema]?'<button class="btn small" id="nu-pdf">Verla explicada en el PDF</button>':''}${SB.u?'<button class="btn small" id="nu-rep">Avisar para que se explique mejor</button>':''}<button class="btn small" id="nu-no">Cerrar</button></div>
    <p class="note" id="nu-msg">La dejo marcada: te la volveré a preguntar antes de lo normal.</p></div>`);
  $('#nu-no').onclick=()=>d.remove();
  {const p=$('#nu-pdf');if(p)p.onclick=()=>{d.remove();openPdf(PDFT[c.tema],typeof CPG!=='undefined'&&CPG[c.id]||null)}}
  {const b=$('#nu-rep');if(b)b.onclick=async()=>{b.disabled=true;$('#nu-msg').textContent='Enviando…';
    try{const r=await SB.c.from('temario_reportes').insert({user_id:SB.u.id,email:SB.u.email||null,card_id:c.id,card_title:c.t,question:null,mode:'No lo entiendo',detail:`Tema ${c.tema} · ${c.lt}\nTexto: ${plainTxt(c.x).slice(0,600)}`,message:'No entiendo esta tarjeta: habría que explicarla mejor.',app_ver:APP_VER});if(r.error)throw r.error;$('#nu-msg').textContent='Aviso enviado. La revisaré para explicarla mejor.'}
    catch(e){b.disabled=false;$('#nu-msg').textContent='No se pudo enviar. Inténtalo más tarde.'}}}}
function cardHTML(c){return `<div class="ficha mini"><h3>${esc(c.t)}</h3>${figH(c)}<div class="tx">${c.x}</div>${memH(c)}<div class="pdf-row">${pdfLink(c)}</div></div>`}
// frase de la tarjeta que contiene la respuesta, resaltada
function keySentence(c,right){
  if(/<table/i.test(c.x))return '';
  const txt=plainTxt(c.x.replace(/<br\s*\/?>|<\/li>|<\/p>/gi,'. '));
  const parts=txt.split(/(?<=[.;:])\s+(?=[A-ZÁÉÍÓÚÑ0-9¿(])/).filter(x=>x.length>12);
  const norm=x=>nrm(x).replace(/[^a-z0-9ñ ]/g,' ');
  const w=norm(right).split(/\s+/).filter(x=>x.length>2||/\d/.test(x));
  if(!w.length||!parts.length)return '';
  let best=null,bs=0;parts.forEach(p=>{const n=' '+norm(p)+' ';const sc=w.filter(x=>n.includes(' '+x)).length/w.length;if(sc>bs){bs=sc;best=p}});
  if(bs<.6||best.length>320)return '';
  best=best.replace(/\s+([.,;:])/g,'$1').replace(/\.{2,}$/,'.');
  let h=esc(best);const i=nrm(best).indexOf(nrm(right));
  if(i>=0)h=esc(best.slice(0,i))+'<mark>'+esc(best.slice(i,i+right.length))+'</mark>'+esc(best.slice(i+right.length));
  return h;
}
function studyDays(){const D=new Set(Object.keys(S.time||{}).map(Number).filter(d=>daySecs(d)>=60));Object.keys(S.rs||{}).forEach(d=>D.add(+d));Object.values(S.cards).forEach(c=>{if(c.lr!=null)D.add(c.lr);if(c.seen!=null)D.add(c.seen)});return D}
function streakN(hoy){const t=today(),D=studyDays(),k=S.streak||{last:0,n:0};if(hoy)D.add(t);const e=D.has(t)?t:t-1;let d=e,n=0;while(D.has(d)){n++;d--}
  if(k.last&&k.last<=e&&d+1<=k.last+1)n=Math.max(n,e-k.last+k.n);return n} // lo anterior al registro de días sale de la racha guardada
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function next(){if(SES.pf){finishCard(SES.pf);SES.pf=null}SES.i++;if(!SES.free&&vuCheck())renderHome();renderItem();$('.stage').scrollTop=0;saveSES()}
function endStudy(){
  Object.keys(SES.st).forEach(id=>{const r=SES.st[id];if(!r.done&&(r.left<=0||r.fail))finishCard(id)});
  const d=today();
  S.streak={n:Math.max(1,streakN(1)),last:d};
  save();document.body.classList.remove('studying');showView('home');
  const tot=SES.ok+SES.ko;
  $('#cele-h').textContent=SES.free?'¡Repaso hecho!':(dueCards().length||newLeft()?'¡Sesión completada!':'¡Día completado!');
  {const t1=today()+1,nm=CARDS.filter(c=>{const s=cs(c.id);return s&&s.due<=t1}).length;$('#cele-sub').textContent=(tot?`${Math.round(100*SES.ok/tot)} % de respuestas correctas. `:'')+(nm?`Mañana tienes ${nm} repaso${nm===1?'':'s'}.`:'')}
  $('#cele-a').textContent=SES.ok;$('#cele-new').textContent=SES.nw;$('#cele-st').textContent=S.streak.n;
  {const m=$('#cele-more'),P=blockPlan();m.hidden=SES.free;m.textContent=`Otro bloque de ${P.B} min`+(P.nr?` (${P.nr} repaso${P.nr===1?'':'s'}${P.nl?' y '+P.nl+(P.nl===1?' nueva':' nuevas'):''})`:'');}
  if(Date.now()-LASTVU>4000)SND('dia');$('#cele').hidden=false;confetti();SES=null;saveSES();renderHome();
}
// Cierra una sesión a medias: lo terminado se guarda, lo fallado queda como fallado (aunque no diera tiempo a repreguntarlo)
// y las nuevas ya leídas quedan como vistas. dd: día en que se hizo, si no es hoy.
function closeOut(dd){if(!SES)return;const d=dd||today();
  Object.keys(SES.st).forEach(id=>{const r=SES.st[id];if(!r.done&&(r.left<=0||r.fail))finishCard(id,d)});
  const leidas=new Set(SES.Q.slice(0,SES.i+1).filter(x=>x.k==='learn').map(x=>x.card.id));
  Object.keys(SES.st).forEach(id=>{const r=SES.st[id];if(r.nw&&!r.done&&!cs(id)&&leidas.has(id)){S.cards[id]={st:0,due:today(),seen:d,ok:0,ko:0,qi:0,at:Date.now()};if(d===today())S.daily.nw++;r.done=1}});
  save()}
function exitStudy(){
  if(SES){closeOut();if(SES.ok+SES.ko>0)S.streak={n:Math.max(1,streakN(1)),last:today()};save()}
  SES=null;saveSES();document.body.classList.remove('studying');showView('home');renderHome();
}

// ---------- confeti ----------
function confetti(){const cv=$('#cele-c'),x=cv.getContext('2d');const W=cv.width=innerWidth*devicePixelRatio,H=cv.height=innerHeight*devicePixelRatio;
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const cols=['#e2231a','#b3121f','#f59e0b','#ffffff','#16a34a','#ff7a6e'];const P=[...Array(140)].map(()=>({x:W/2,y:H*.45,vx:(Math.random()-.5)*W*.022,vy:-Math.random()*H*.022-H*.006,r:(4+Math.random()*6)*devicePixelRatio,c:pick(cols),a:Math.random()*6,va:(Math.random()-.5)*.3}));
  let t=0;(function f(){x.clearRect(0,0,W,H);P.forEach(p=>{p.vy+=H*.0006;p.x+=p.vx;p.y+=p.vy;p.a+=p.va;x.save();x.translate(p.x,p.y);x.rotate(p.a);x.fillStyle=p.c;x.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);x.restore()});if(++t<150&&!$('#cele').hidden)requestAnimationFrame(f);else x.clearRect(0,0,W,H)})()}

// ---------- pantalla Hoy ----------
// ---------- palabras trampa en las preguntas ----------
const TRAPW=/(^|[^\p{L}])(no|ni|excepto|salvo|incorrect[ao]s?|fals[ao]s?|siempre|nunca|jamás|únicamente|solamente|sólo|solo|exclusivamente|ningún|ninguno|ninguna|en todo caso|en ningún caso)(?=[^\p{L}]|$)/giu;
function mixOn(){const v=S.set.mix||'auto';return v==='mix'||(v==='auto'&&daysLeft()<=90)}
function trapOn(){const v=S.set.trap||'auto';return v==='on'||(v==='auto'&&daysLeft()>30)}
function trapQ(s){const h=esc(s);return trapOn()?h.replace(TRAPW,(m,a,w)=>a+'<b class="trap">'+w+'</b>'):h}
// ---------- iconos de las filas ----------
const IC={
  flag:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
  doc:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h3"/></svg>',
  clock:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/></svg>',
  redo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 13a7.5 7.5 0 1 0 2.2-5.3L4 10.4"/><path d="M4 4.5v6h6"/></svg>',
  plus:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  next:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 7l-4 5 4 5M16 7l4 5-4 5"/></svg>',
  code:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10M4 11h7M4 16h5"/><circle cx="17" cy="16" r="3"/></svg>',
  az:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 18l4-12 4 12M5.3 14h5.4M14 6h6l-6 12h6"/></svg>',
  table:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 10v10"/></svg>'};
const MES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const capi=s=>s.charAt(0).toUpperCase()+s.slice(1);
const f1=x=>(Math.round(x*10)/10).toLocaleString('es-ES');
const dMonth=d=>new Date(d*86400000).getUTCMonth(),dYear=d=>new Date(d*86400000).getUTCFullYear();
function dLong(d){const x=new Date(d*86400000);return x.getUTCDate()+' de '+MES[x.getUTCMonth()]}
function lapsTxt(x){if(x<1)return `el ${Math.round(x*100)} % de la primera vuelta`;if(x>=3)return `unas ${Math.round(x)} vueltas`;const w=Math.floor(x+1e-9),f=x-w,v=n=>n===1?'vuelta':'vueltas';
  if(f<.2)return `${w} ${v(w)}`;if(f<.4)return `${w} ${v(w)} y pico`;if(f<.65)return `${w} ${v(w)} y media`;return `casi ${w+1} vueltas`}
// ---------- previsión hasta el examen ----------
// Cómo estudias: de las tres últimas semanas, qué parte de los días y cuántos minutos en Hoy.
function habit(){const t=today(),D=studyDays(),a=[...D].filter(d=>d<=t);if(!a.length)return null;const first=Math.min(...a);if(t-first<2)return null;
  const span=Math.min(21,t-first+1),from=t-span+1,ds=a.filter(d=>d>=from);if(!ds.length)return null;
  const ms=ds.filter(d=>d<t).map(d=>(daySplit(d).h||0)/60).filter(m=>m>=3);
  // lo que fallas de más respecto a lo que esperaría el algoritmo (despistes, preguntas que aún no habías visto…)
  let n=0,k=0;for(let d=from;d<=t;d++){const x=(S.rs||{})[d];if(x){n+=x[0];k+=x[1]}}
  return {first,span,mal:n>=30?fCl(1-k/n-.05,0,.25):.05,freq:Math.min(1,ds.length/(D.has(t)?span:span-1)),min:ms.length?ms.reduce((x,y)=>x+y,0)/ms.length:(S.set.min||20)}}
// Simula día a día lo que hará la app si sigues igual: mismos topes, mismo reparto y fallando como fallas ahora.
function simPlan(h,o={}){const t0=today(),ex=examDay(),N=CARDS.length,B=o.min||h.min,npd=o.npd||S.set.npd,cap=Math.min(o.min?999:revCap(),Math.max(5,Math.floor(B*.65/T_REV))),c1=Math.min(cap,Math.max(5,Math.floor((S.set.min||20)*.65/T_REV)));
  const C=[];let un=0,lap=vuN(),acc=0,fa=0;const ends=[];CARDS.forEach(c=>{const s=cs(c.id);if(s)C.push({s:s.s||1,d:s.d||5,lr:s.lr??t0,due:s.due??t0,v:s.v||1});else un++});
  for(let d=t0+((S.daily.rv||S.daily.nw)?1:0);d<ex;d++){acc+=h.freq;if(acc<.999)continue;acc-=1;
    const L=ex-d,ret=L>90?.9:L>45?.93:.95,cp=capFor(L,C.length),due=C.filter(x=>x.due<=d).sort((a,b)=>(d-b.lr)/b.s-(d-a.lr)/a.s);
    const risk=due.filter(x=>x.due<d&&fR(d-x.lr,x.s)<.9).length;let rv=due.slice(0,cap);
    if(lap>1&&rv.length<c1)rv=rv.concat(C.filter(x=>x.due>d&&x.v<lap).sort((a,b)=>a.due-b.due).slice(0,c1-rv.length));
    for(const x of rv){const t=Math.max(0,d-x.lr),R=fR(t,x.s);fa+=(1-R)*.67+h.mal;if(fa>=1){fa-=1;x.s=fSko(x.d,x.s,R);x.d=fDn(x.d,1);x.due=d+1}
      else{x.s+=((t?fSok(x.d,x.s,R,3):fSst(x.s,3))-x.s)*.8;x.d=fDn(x.d,3);x.due=d+Math.round(fCl(fIvl(x.s,ret),1,cp))}
      x.lr=d;x.v=lap}
    const nl=Math.min(risk>40?Math.ceil(npd/2):npd,un,Math.max(0,Math.floor((B-rv.length*T_REV)/T_NEW)));for(let i=0;i<nl;i++)C.push({s:fS0(3),d:fD0(3),lr:d,due:d+1,v:lap});un-=nl;
    while(!un&&ends.length<40&&C.every(x=>x.v>=lap)){ends.push(d-t0+1);lap++}}
  return {ends,laps:lap-1+(lap===1?(N-un)/N:C.filter(x=>x.v>=lap).length/N),un}}
let PRJ={k:'',v:null};
function proj(){const L=daysLeft(),h=habit();if(!h||L<=0)return null;const G=S.set.goal||5;
  const k=[today(),L,G,S.set.npd,S.set.min,vuN(),Object.keys(S.cards).length,Math.round(h.min),h.freq.toFixed(2),h.mal.toFixed(2),Math.floor((S.daily.rv||0)/20)].join();if(PRJ.k===k)return PRJ.v;
  const r=simPlan(h);let min=null;
  // si no se llega al objetivo: con cuántos minutos al día se llegaría
  if(r.laps<G)for(const m of [20,30,40,50,60,75,90]){if(m<=h.min+4)continue;if(simPlan(h,{min:m,npd:Math.max(S.set.npd,Math.round(m/2.5))}).laps>=G){min=m;break}}
  const v={...h,...r,G,min2:min,n0:vuN()};PRJ={k,v};return v}
// ---------- carretera hasta el examen ----------
let RG=null;
function roadGeo(){if(RG)return RG;const Y1=26,Y2=74,Y3=122,XL=32,XR=318,A=7,R=(Y2-Y1)/2,S0=196,pts=[];
  const row=(y,xa,xb,w,skip)=>{for(let i=skip?1:0;i<=120;i++){const t=i/120;pts.push([xa+(xb-xa)*t,y+A*Math.sin(Math.PI*t)*Math.sin(Math.PI*w*t)])}};
  const arc=(cx,cy,a0,a1)=>{for(let i=1;i<=32;i++){const a=a0+(a1-a0)*i/32;pts.push([cx+R*Math.cos(a),cy+R*Math.sin(a)])}};
  row(Y1,8,XR,4,0);arc(XR,(Y1+Y2)/2,-Math.PI/2,Math.PI/2);row(Y2,XR,XL,3,1);arc(XL,(Y2+Y3)/2,-Math.PI/2,-3*Math.PI/2);
  const cum=[0];for(let i=1;i<pts.length;i++)cum.push(cum[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const Lb=cum[cum.length-1];pts.push([XL+S0,Y3]);cum.push(Lb+S0);
  const at=s=>{s=fCl(s,0,cum[cum.length-1]);let i=1;while(i<cum.length-1&&cum[i]<s)i++;const u=(s-cum[i-1])/((cum[i]-cum[i-1])||1);return [pts[i-1][0]+u*(pts[i][0]-pts[i-1][0]),pts[i-1][1]+u*(pts[i][1]-pts[i-1][1])]};
  RG={Y1,Y2,Y3,XL,XR,xf:XL+S0,Lb,L:Lb+S0,at,d:'M'+pts.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')};return RG}
function roadSVG(pr){const g=roadGeo(),ex=examDay(),td=today(),t0=Math.min(td,pr?pr.first:td),rsd=ex-90;
  const pos=d=>{if(d<=t0)return 0;if(d>=ex)return g.L;if(rsd<=t0)return g.Lb+(g.L-g.Lb)*(d-t0)/(ex-t0);if(d<rsd)return g.Lb*(d-t0)/(rsd-t0);return g.Lb+(g.L-g.Lb)*(d-rsd)/(ex-rsd)};
  const hs=pos(td),[hx,hy]=g.at(hs),o=[];
  o.push(`<path class="rd-base" d="${g.d}"/><path class="rd-dash" d="${g.d}"/>`);
  if(hs>0)o.push(`<path class="rd-done" d="${g.d}" stroke-dasharray="${hs.toFixed(1)} 4000"/>`);
  o.push(`<rect class="rd-fin" x="${g.xf-2}" y="${g.Y3-12}" width="4" height="24" rx="1"/><text class="rd-ex" x="${g.xf+12}" y="${g.Y3-1}">Examen</text><text class="rd-lab" x="${g.xf+12}" y="${g.Y3+14}">${MES[dMonth(ex)]} de ${dYear(ex)}</text>`);
  const posts=[];if(pr)pr.ends.slice(0,12).forEach((e,i)=>{const d=Math.round(td+e);if(d>=ex)return;const [x,y]=g.at(pos(d));posts.push({x,y,d,n:pr.n0+i})});
  if(rsd>t0){const c=[g.XL+44,(g.XL+g.xf)/2,g.xf-46].find(cx=>!posts.some(p=>Math.abs(p.y-g.Y3)<1&&Math.abs(p.x-cx)<46));
    if(c)o.push(`<text class="rd-lab" x="${c.toFixed(1)}" y="${g.Y3-12}" text-anchor="middle">Recta final</text>`)}
  let lastL=null;const LB=[]; // etiquetas ya puestas: [x inicial, x final, y]
  const cabe=(x0,x1,y,yo)=>x0>=0&&x1<=350&&!posts.some(q=>q!==yo&&Math.abs(q.y-y)<34&&q.x+10>x0&&q.x-10<x1)&&!LB.some(l=>Math.abs(l[2]-y)<14&&l[1]+4>x0&&l[0]-4<x1);
  posts.forEach(p=>{const top=p.y-27.5;
    o.push(`<g class="rd-post"><rect x="${(p.x-7.5).toFixed(1)}" y="${top.toFixed(1)}" width="15" height="20" rx="3"/><path d="M${(p.x-7).toFixed(1)} ${(top+5.5).toFixed(1)}V${(top+3).toFixed(1)}a2.5 2.5 0 0 1 2.5-2.5h9a2.5 2.5 0 0 1 2.5 2.5V${(top+5.5).toFixed(1)}z"/><text x="${p.x.toFixed(1)}" y="${(top+16.5).toFixed(1)}" text-anchor="middle">${p.n}</text></g>`);
    const onS=Math.abs(p.y-g.Y3)<.5&&p.x>=g.XL,onRow=p.x>=g.XL&&p.x<=g.XR;if(!onS&&!onRow)return;
    if(lastL&&Math.hypot(p.x-lastL.x,p.y-lastL.y)<64)return;const m=MES[dMonth(p.d)],w=m.length*6.3;
    if(!onS&&!cabe(p.x+12,p.x+12+w,p.y,p)&&!cabe(p.x-12-w,p.x-12,p.y,p))return;lastL=p;
    if(onS)o.push(`<text class="rd-lab" x="${p.x.toFixed(1)}" y="${g.Y3+24}" text-anchor="middle">${m}</text>`);
    else{const right=cabe(p.x+12,p.x+12+w,p.y,p);LB.push(right?[p.x+12,p.x+12+w,p.y]:[p.x-12-w,p.x-12,p.y]);o.push(`<text class="rd-lab" x="${(right?p.x+12:p.x-12).toFixed(1)}" y="${(p.y-14).toFixed(1)}"${right?'':' text-anchor="end"'}>${m}</text>`)}});
  o.push(`<circle class="rd-me" cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="7.5"/><text class="rd-hoy" x="${hx.toFixed(1)}" y="${(hy-15).toFixed(1)}" text-anchor="middle">Hoy</text>`);
  const al='Carretera hasta el examen. '+(posts.length?posts.map(p=>`Vuelta ${p.n} en ${MES[dMonth(p.d)]} de ${dYear(p.d)}`).join(', ')+'. ':'')+`Examen en ${MES[dMonth(ex)]} de ${dYear(ex)}.`;
  return `<svg viewBox="0 0 350 152" role="img" aria-label="${al}">${o.join('')}</svg>`}
function renderRoad(){const N=CARDS.length,n0=vuN(),k=CARDS.filter(vuDone).length,seen=CARDS.filter(c=>cs(c.id)).length,L=daysLeft();
  const num=n0===1?seen:k;$('#kp-n').textContent=num;$('#kp').setAttribute('aria-label','Hito kilométrico '+num);
  $('#vu-t').textContent=n0===1?`Vas por la tarjeta ${seen} de ${N}`:`Vuelta ${n0}: llevas ${k} de ${N}`;
  const vn=$('#vu-n'),rn=$('#road-n');
  if(L<=0){vn.textContent='La fecha del examen ya ha pasado: cámbiala en Ajustes.';rn.textContent='';$('#road').innerHTML='';return}
  const pr=proj();$('#road').innerHTML=roadSVG(pr);
  if(!pr){vn.textContent=`Quedan ${L} días para el examen. Cuando lleves unos días estudiando, aquí verás cuántas vueltas al temario te da tiempo a dar.`;rn.textContent='';return}
  const G=pr.G,dm=d=>{const x=today()+d;return MES[dMonth(x)]+(dYear(x)!==dYear(today())?' de '+dYear(x):'')};
  const hab=`unos ${r5(pr.min)} minutos ${pr.freq>.93?'cada día':`${Math.max(1,Math.round(pr.freq*7))} ${Math.round(pr.freq*7)<=1?'día':'días'} a la semana`}`;
  vn.textContent=`Si sigues igual, llegas al examen con ${lapsTxt(pr.laps)}`+(pr.laps>=G?`, por encima de tu objetivo de ${G}.`:`. Tu objetivo son ${G}.`);
  rn.textContent=(n0===1?(pr.ends.length?`Acabas la primera en ${dm(pr.ends[0])}. `:`Así no te da tiempo a ver todo el temario: quedarían ${pr.un} tarjetas sin ver. `):'')+`Calculado con lo que estudias ahora: ${hab}.`+
    (pr.laps>=G?'':pr.min2?` Para llegar a ${G} necesitarías unos ${pr.min2} minutos esos mismos días.`:` ${G} vueltas no dan tiempo ni con 90 minutos esos días.`)}
// ---------- pantalla Hoy ----------
const r5=m=>Math.max(5,Math.round(m/5)*5);
function renderHome(){
  rollDay();vuCheck();
  const P=blockPlan(),due=P.due.length,unseen=CARDS.filter(c=>!cs(c.id)).length,nl=Math.min(newLeft(),unseen),work=due+nl;
  $('#h-date').textContent=capi(new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'}));
  const pl=(n,a,b)=>n+' '+(n===1?a:b);let t,mn='',why;
  if(work){const nx=nextNew(Math.max(1,nl))[0];
    t=due&&nl?`${pl(due,'repaso','repasos')} y ${pl(nl,'nueva','nuevas')}`:due?pl(due,'repaso','repasos'):pl(nl,'tarjeta nueva','tarjetas nuevas');
    const m=due*T_REV+nl*T_NEW;mn=m<4?'Menos de 5 minutos':r5(m)+' minutos';
    const w=[];if(P.why)w.push(`<span class="why">${esc(P.why)}</span>`);
    if(P.adv)w.push(due===P.adv?'No te toca ningún repaso: son tarjetas que se adelantan para avanzar en esta vuelta.':`${P.adv} son tarjetas que se adelantan para avanzar en esta vuelta.`);
    if(due&&!(P.adv&&!nl))w.push(nl&&nx?`Primero los repasos y luego ${nl===1?'una nueva':nl+' nuevas'} del tema ${nx.tema}.`:'Empiezas por lo que más se te está olvidando.');
    else if(nx)w.push(`Del tema ${nx.tema}: ${esc(TM[nx.tema].n)}.`);
    if(m>P.B+3)w.push(`Va en bloques de ${P.B} minutos: al acabar uno puedes seguir con el siguiente.`);
    if(P.rest)w.push(P.risk?`Otros ${P.rest} repasos quedan para los próximos días, empezando por los que más se te olvidan.`:`Otros ${P.rest} repasos pueden esperar: todavía los recuerdas bien.`);
    why=w.join(' ')}
  else{t='Hoy ya está';const m=minOf(today());if(m)mn=`Llevas ${pl(m,'minuto','minutos')}`;
    const t1=today()+1,nm=CARDS.filter(c=>{const s=cs(c.id);return s&&s.due<=t1}).length;
    why=(nm?`Mañana tienes ${pl(nm,'repaso','repasos')}. `:'')+(unseen?'Si te apetece más, haz otro bloque con tarjetas nuevas o practica un rato.':'Si te apetece más, haz un repaso extra o practica un rato.')}
  if(SES)mn=mn||'';
  $('#h-t').textContent=t;$('#h-min').textContent=mn;$('#today-b').innerHTML=why;
  const b=$('#b-study');b.disabled=false;b.textContent=SES?'Continuar sesión':work?'Empezar':(unseen?'Otro bloque con tarjetas nuevas':'Repaso extra');
  renderRoad();renderTasks(P);renderAdj();
}
// ---------- hoja «Ajustar hoy» ----------
function renderAdj(){$$('#h-blk button').forEach(b=>b.classList.toggle('on',b.dataset.v===(S.set.blk||'rnd')));
  $('#npd').textContent=S.set.npd;const unseen=CARDS.some(c=>!cs(c.id)),any=Object.keys(S.cards).length>0;
  $('#b-more').disabled=!unseen;$('#b-free').disabled=!any;
  if(!$('#route').hidden){$('#route').innerHTML=ROUTE.map(id=>routeRow(id)).join('');
    $$('#route .zone').forEach(b=>b.onclick=()=>{const id=+b.dataset.t;S.set.cur=id;if(S.set.blk!=='rnd')S.set.blk=TM[id].b===1?'com':'esp';S.set.cb=S.set.cb||{};S.set.cb[TM[id].b===1?'com':'esp']=id;save();closeAdj();renderHome();toast('El tema '+id+' será lo siguiente que estudies')})}}
function openAdj(){$('#route').hidden=true;renderAdj();$('#adj').hidden=false}
function closeAdj(){$('#adj').hidden=true}
function planInfo(){const L=daysLeft(),unseen=CARDS.filter(c=>!cs(c.id)).length,learnBy=examDay()-290,dl=learnBy-today();
  if(unseen>0){const need=Math.ceil(unseen/Math.max(1,dl));
    return {ph:'Fase 1: aprender todo',L,need,late:dl>0&&S.set.npd<need,txt:dl>0?`Te quedan ${unseen} tarjetas por ver. Para verlas todas antes del ${fmtDay(learnBy)} hacen falta unas ${need} nuevas al día ${S.set.npd>=need?`y tienes puestas ${S.set.npd}: vas bien.`:`y tienes puestas ${S.set.npd}.`}`:`Te quedan ${unseen} tarjetas por ver y ya deberías estar consolidando: sube las nuevas al día si puedes.`}}
  if(L>90)return {ph:'Fase 2: consolidar',L,txt:'Ya lo has visto todo. Ahora toca repasar para recordar el 90 %: haz el test semanal y un simulacro al mes.'};
  return {ph:'Fase 3: recta final',L,txt:`El objetivo sube al ${Math.round(retTarget()*100)} % y los repasos se acercan (como mucho ${capDays()} días entre uno y otro). Haz un simulacro cada semana.`}}
function renderPlan(){const el=$('#plan');if(!el)return;const p=planInfo();
  el.innerHTML=`<div class="row between"><b>${p.ph}</b><span class="note">${p.L>0?p.L+' días para el examen':'Examen'}</span></div><p class="note">${p.txt}</p>${p.late?`<button class="btn small" id="plan-fix">Poner ${p.need} nuevas al día</button>`:''}`;
  const f=$('#plan-fix');if(f)f.onclick=()=>{S.set.npd=Math.min(30,p.need);save();renderHome();renderPlan();toast(`Ahora verás ${S.set.npd} tarjetas nuevas al día`)}}
function lastTest(pred){const t=S.tests.filter(pred).map(x=>x.at);return t.length?Math.max(...t):0}
function renderTasks(P){const el=$('#tasks');if(!el)return;const out=[];const now=Date.now(),seen=CARDS.filter(c=>cs(c.id)).length,unseen=CARDS.length-seen;
  const row=(t,ic,b,s,x='')=>`<button class="li task" data-t="${t}"${x}>${IC[ic]}<span><b>${b}</b><small>${s}</small></span><i class="chev"></i></button>`;
  const done=ROUTE.find(id=>TSZ[id]&&!unseenOf(id).length&&!S.tc[id]);
  if(done)out.push(row('cierre','flag',`Test de cierre del tema ${done}`,`Ya has visto sus ${TSZ[done]} tarjetas`,` data-tm="${done}"`));
  if(seen>=40&&now-lastTest(x=>x.k==='sem'||x.sim)>7*864e5)out.push(row('sem','doc','Test de la semana','30 preguntas de todo lo visto, como en el examen'));
  if(!unseen&&now-lastTest(x=>x.sim)>(daysLeft()<=90?7:30)*864e5)out.push(row('sim','clock','Simulacro de examen','Examen completo con tiempo'));
  if(P.rest&&(S.daily.rv||0)>=revCap())out.push(row('more','redo','Seguir con los atrasados',`${P.rest} repasos que había dejado para otros días`));
  el.innerHTML=trRow()+out.join('');
  $$('#tasks .task').forEach(b=>b.onclick=()=>{const t=b.dataset.t;if(t==='more'){startStudy({all:1});return}quickTest(t,+b.dataset.tm||0,'home')})}
let TRBACK='test';
function quickTest(kind,tema,back){if(TR&&!TR.done){confirmDrop(()=>quickTest(kind,tema,back));return}showView('test');TRBACK=back||'home';TT.dif='all';TT.time=false;
  if(kind==='cierre'){TT.sel=new Set([tema]);TT.src='all';TT.n=Math.min(25,QS.filter(q=>q.card.tema===tema).length);TT.mode='now'}
  else{TT.sel=new Set(ROUTE.filter(id=>CARDS.some(c=>c.tema===id&&cs(c.id))));TT.src='seen';TT.n=30;TT.mode='end'}
  renderTestSetup();startTest(kind==='sim');if(TR){TR.kind=kind;TR.tema=tema;saveTR()}}
function temaStats(id){const cs_=CARDS.filter(c=>c.tema===id);const cnt=[0,0,0,0,0];cs_.forEach(c=>cnt[mastery(c.id)]++);return{n:cs_.length,cnt,q:cs_.reduce((a,c)=>a+c.q.length,0)}}
function routeRow(id){return tmRow({id,n:TM[id].n,b:TM[id].b})}
function curTema(){const n=nextNew(1)[0];return n?n.tema:S.set.cur}

// ---------- modo test ----------
const APP_VER='/*VERSION*/',APP_DATE='/*FECHA*/';{const e=document.getElementById('sp-v');if(e)e.textContent='v'+APP_VER}
$('#set-ver').textContent=`Versión ${APP_VER}, del ${APP_DATE}. ${CARDS.length} tarjetas y ${QS.length} preguntas.`;
const TT={sel:new Set(T.map(t=>t.id)),src:'all',dif:'all',n:20,mode:'end',time:false};
function renderTestSetup(){
  const chip=t=>`<button class="chip${TT.sel.has(t.id)?' on':''}" data-t="${t.id}"><b>${t.id}</b>${esc(t.n)}</button>`;
  $('#tt-b1').innerHTML=T.filter(t=>t.b===1).map(chip).join('')||'<span class="note">Sin temas todavía</span>';
  $('#tt-b2').innerHTML=T.filter(t=>t.b===2).map(chip).join('');
  $$('#tt-b1 .chip,#tt-b2 .chip').forEach(b=>b.onclick=()=>{const id=+b.dataset.t;TT.sel.has(id)?TT.sel.delete(id):TT.sel.add(id);renderTestSetup()});
  $$('#tt-src button').forEach(b=>b.classList.toggle('on',b.dataset.v===TT.src));
  $$('#tt-mode button').forEach(b=>b.classList.toggle('on',b.dataset.v===TT.mode));
  $$('#tt-dif button').forEach(b=>b.classList.toggle('on',b.dataset.v===TT.dif));
  {const pl=testPool(),dn={all:'de cualquier dificultad',f:'fáciles',n:'de dificultad media',d:'difíciles'}[TT.dif],sn={all:'',seen:' de tarjetas ya estudiadas',fail:' que has fallado',ex:' de exámenes oficiales'}[TT.src];
   $('#tt-cnt').innerHTML=`<b>${pl.length}</b> preguntas ${dn}${sn} en ${TT.sel.size} tema${TT.sel.size==1?'':'s'}.`}
  $('#tt-time').classList.toggle('on',TT.time);
  const pool=testPool();const av=pool.length;
  $('#tt-av').textContent=av?`${av} preguntas disponibles con esta selección.`:(TT.src==='seen'?'Aún no has estudiado tarjetas de estos temas en Hoy.':TT.src==='fail'?'Todavía no tienes fallos registrados en estos temas.':TT.src==='ex'&&TT.sel.size?'No hay preguntas de examen con esta selección.':'Elige al menos un tema.');
  TT.n=Math.max(5,Math.min(TT.n,90));$('#tt-n').textContent=Math.min(TT.n,av)||TT.n;
  $('#tt-go').disabled=!av;
  renderHist();
}
function renderHist(){const h=S.tests.slice(-6).reverse();$('#tt-hist-c').hidden=!h.length;
  $('#tt-hist').innerHTML=h.map(r=>`<div class="hrow"><span class="d">${new Date(r.at).toLocaleDateString('es-ES',{day:'numeric',month:'short'})}</span><span>${r.sim?'Simulacro de ':''}${r.n} preguntas<small>${r.a} aciertos, ${r.f} fallos y ${r.b} en blanco. ${r.temas.length===1?'Tema':'Temas'} ${r.temas.join(', ').replace(/, (\d+)$/,' y $1')}.</small></span><b class="${r.nota>=5?'ok':'ko'}">${r.nota.toFixed(1).replace('.',',')}</b></div>`).join('');}
function testPool(){
  let p=QS.filter(q=>TT.sel.has(q.card.tema));
  if(TT.dif!=='all')p=p.filter(q=>q.d===TT.dif);
  if(TT.src==='seen')p=p.filter(q=>cs(q.card.id));
  if(TT.src==='ex')p=p.filter(q=>q.ex);
  if(TT.src==='fail'){p=p.filter(q=>(S.qs[q.qid]||{}).ko>0).sort((a,b)=>fr(b)-fr(a))}
  return p}
function fr(q){const s=S.qs[q.qid]||{ok:0,ko:0};return (s.ko+1)/(s.ok+s.ko+2)}
let TR=null;
// Reparte n preguntas entre temas por turnos: todos pesan lo mismo y no se repite tarjeta mientras queden otras en ese tema.
function evenQs(p,n){const P={};shuf(p).forEach(q=>(P[q.card.tema]=P[q.card.tema]||[]).push(q));
  for(const t in P){const seen=new Set(),a=[],b=[];P[t].forEach(q=>seen.has(q.card.id)?b.push(q):(seen.add(q.card.id),a.push(q)));P[t]=a.concat(b)}
  const ts=shuf(Object.keys(P)),out=[];for(let i=0;out.length<n&&ts.some(t=>P[t][i]);i++)for(const t of ts)if(out.length<n&&P[t][i])out.push(P[t][i]);
  return out}
// Preguntas de cada tema en el simulacro, según lo que cayó en los exámenes de 2026 (cuenta el doble) y 2021.
// Un cuarto del peso se reparte por igual: que un tema no saliera una vez no quiere decir que no salga.
const SIMW={1:2,2:4,3:1,4:2,5:2,6:2,7:3,8:2, 9:5,10:3,11:2,12:2,13:2,14:2,15:4,16:3,17:2,18:1,19:2,20:1,21:2,22:4,23:5,24:5,25:2,26:2,27:2,28:1,29:3,30:4,31:2,32:3,33:3,34:2,35:2};
// Simulacro como en las bases: 90 preguntas, 18 del bloque común y 72 del específico. Cada tema se mueve como mucho una pregunta arriba o abajo y siempre sale.
function simPlanQ(ts,n){const k={};ts.forEach(t=>k[t]=SIMW[t]);
  const up=t=>k[t]<SIMW[t]+1,dn=t=>k[t]>Math.max(1,SIMW[t]-1),sum=()=>ts.reduce((a,t)=>a+k[t],0),pick=f=>shuf(ts.filter(f))[0];
  for(let t;sum()<n&&(t=pick(up));)k[t]++;for(let t;sum()>n&&(t=pick(dn));)k[t]--;
  for(let i=0;i<ts.length/3;i++){const a=pick(t=>k[t]===SIMW[t]&&dn(t)),b=pick(t=>t!==a&&k[t]===SIMW[t]);if(a&&b){k[a]--;k[b]++}}
  return k}
function simQs(){const out=[];
  for(const [b,n] of [[1,18],[2,72]]){const ts=ROUTE.filter(id=>TM[id].b===b),k=simPlanQ(ts,n);
    ts.forEach(id=>out.push(...evenQs(QS.filter(q=>q.card.tema===id),k[id])))}
  return shuf(out)}
// El test en curso se guarda en este dispositivo: si se cierra la app, se puede seguir donde estaba (el reloj se para)
const TRK='temario-test';
function saveTR(){try{if(!TR||TR.done){localStorage.removeItem(TRK);return}
  const {tk,items,...o}=TR;o.el=TR.pau?TR.el:(Date.now()-TR.t0)/1000;o.at=Date.now();o.items=items.map(it=>({id:it.card.id,qid:it.q.qid,opts:it.opts,corr:it.corr,a:it.a,a0:it.a0,cf:it.cf,chg:it.chg,why:it.why}));
  localStorage.setItem(TRK,JSON.stringify(o))}catch(e){}}
function loadTR(){try{const o=JSON.parse(localStorage.getItem(TRK));if(!o||Date.now()-o.at>3*864e5)return null;
  const items=o.items.map(x=>{const card=CM[x.id],q=card&&card.q.find(q=>q.qid===x.qid);return q&&x.opts[x.corr]===q.o[q.c]?{...x,card,q}:null});
  if(!items.length||items.some(x=>!x))return null;return {...o,items,pau:1,done:false,tk:null}}catch(e){return null}}
function pauseTest(){if(!TR||TR.done||TR.pau)return;clearInterval(TR.tk);TR.el=(Date.now()-TR.t0)/1000;TR.pau=1;saveTR();document.body.classList.remove('studying')}
function resumeTest(){if(!TR||TR.done)return;if(TR.pau){TR.t0=Date.now()-(TR.el||0)*1000;TR.pau=0}
  showView('test');$('#test-setup').style.display='none';$('#test-run').style.display='flex';document.body.classList.add('studying');
  clearInterval(TR.tk);if(TR.time)TR.tk=setInterval(tick,1000);tick();if(TR&&!TR.done)renderTQ()}
function trRow(){if(!TR||TR.done)return '';const n=TR.items.filter(x=>x.a!==null).length;return `<button class="li" data-res="1">${IC.clock}<span><b>Seguir con el ${TR.sim?'simulacro':'test'}</b><small>Llevas ${n} de ${TR.items.length} contestadas</small></span><i class="chev"></i></button>`}
document.addEventListener('click',e=>{if(e.target.closest('[data-res]'))resumeTest()});
function confirmDrop(ok){const d=dlg(`<div class="rep-box" role="dialog" aria-label="Test a medias"><b>Tienes un ${TR.sim?'simulacro':'test'} a medias</b><p class="note">Si empiezas otro, el que tenías se descarta.</p><div class="col"><button class="btn primary" id="cd-r">Seguir con el que tenía</button><button class="btn" id="cd-n">Empezar otro</button></div></div>`);
  $('#cd-r').onclick=()=>{d.remove();resumeTest()};$('#cd-n').onclick=()=>{d.remove();clearInterval(TR.tk);TR=null;saveTR();ok()};return false}
function startTest(sim,list){
  let qs;
  if(list)qs=shuf(list);
  else if(sim)qs=simQs();
  else{const p=testPool();qs=TT.src==='fail'?p.slice(0,TT.n):evenQs(p,TT.n);qs=shuf(qs)}
  if(!qs.length)return;
  TR={sim,items:qs.map(q=>{const it=mkQ(q.card,q.qi,'mc');return {...it,a:null}}),i:0,mode:sim?'end':TT.mode,time:sim||TT.time,t0:Date.now(),done:false};
  TR.limit=TR.items.length*60;
  $('#test-setup').style.display='none';const r=$('#test-run');r.style.display='flex';document.body.classList.add('studying');
  clearInterval(TR.tk);if(TR.time)TR.tk=setInterval(tick,1000);tick();
  renderTQ();saveTR();
}
function tick(){if(!TR||!TR.time){$('#tr-timer').textContent='';return}const left=TR.limit-Math.floor((Date.now()-TR.t0)/1000);
  const el=$('#tr-timer');el.textContent=Math.floor(Math.max(0,left)/60)+':'+String(Math.max(0,left)%60).padStart(2,'0');el.classList.toggle('low',left<120);
  if(left<=0&&!TR.done){clearInterval(TR.tk);toast('Se acabó el tiempo');endTest()}}
function renderTQ(){
  saveTR();
  const it=TR.items[TR.i],N=TR.items.length;
  $('#tr-bar i').style.width=(100*TR.i/N)+'%';$('#tr-left').textContent=(TR.i+1)+'/'+N;
  const c=it.card;
  const locked=TR.mode==='now'&&it.a!==null;const why=locked&&it.a!==it.corr?causeH(it):'';
  REPCUR={id:c.id,t:c.t,q:it.q.p,mode:'Test ('+(TR.mode==='now'?'con corrección inmediata':'corrección al final')+')',detail:`Tema ${c.tema} · ${c.lt}\nOpciones: ${it.opts.join(' | ')}\nCorrecta: ${it.opts[it.corr]}\nTexto de la tarjeta: ${plainTxt(c.x).slice(0,600)}`};
  $('#tr-stage').innerHTML=`<div class="ctx"><span class="tag">Pregunta ${TR.i+1}</span><span>Tema ${c.tema}: ${esc(TM[c.tema].n)}</span>${repLink()}</div><div class="qq">${trapQ(it.q.p)}</div>`+
    (locked?`<div class="fb ${it.a===it.corr?'ok':'bad'}">${it.a===it.corr?'¡Correcto!':'No es así. Correcta: '+esc(it.opts[it.corr])}</div>${exTag(it.q)}${why}<div class="ficha mini"><h3>${esc(c.t)}</h3>${figH(c)}<div class="tx">${c.x}</div>${memH(c)}</div>`:'');
  const cl=i=>locked?(i===it.corr?' good':(i===it.a?' wrong':' dim')):(i===it.a?' sel':'');
  const conf=TR.sim&&it.a!==null?`<p class="lbl cf-l">¿Cómo de seguro estás?</p><div class="cf-r">${[['s','Segura'],['d','Dudo entre dos'],['c','A ciegas']].map(([k,l])=>`<button class="chip${(it.cf||'')===k?' on':''}" data-cf="${k}">${l}</button>`).join('')}</div>`:'';
  $('#tr-panel').innerHTML=it.opts.map((o,i)=>`<button class="opt${cl(i)}" data-i="${i}"><span class="k">${'ABC'[i]}</span><span>${esc(o)}</span></button>`).join('')+conf+
    `<div class="row">${TR.i>0?'<button class="btn small" id="tq-prev">‹ Anterior</button>':''}<button class="btn small" id="tq-blank" style="flex:1">${it.a===null?'Dejar en blanco':'Borrar respuesta'}</button>${TR.i<N-1?'<button class="btn small primary" id="tq-next" style="flex:1">Siguiente ›</button>':'<button class="btn small primary" id="tq-end" style="flex:1">Terminar y corregir</button>'}</div>`;
  $$('#tr-panel .opt').forEach(b=>b.onclick=()=>{if(locked)return;const v=+b.dataset.i;if(it.a0==null)it.a0=v;if(it.a===it.corr&&v!==it.corr)it.chg=1;it.a=v;
    if(TR.mode==='now'){SND(it.a===it.corr?'ok':'ko');renderTQ()}else if(TR.sim){if(!it.cf)it.cf='s';renderTQ()}else{renderTQ();setTimeout(()=>{if(TR&&TR.i<N-1&&TR.items[TR.i]===it){TR.i++;renderTQ()}},220)}});
  $$('#tr-panel [data-cf]').forEach(b=>b.onclick=()=>{it.cf=b.dataset.cf;if(TR.i<N-1){TR.i++}renderTQ()});
  causeBind($('#tr-stage'));{const y=$('#tr-panel').parentElement.scrollTop,mismo=renderTQ.it===it;largas('#tr-panel',it.opts);if(mismo)$('#tr-panel').parentElement.scrollTop=y;renderTQ.it=it}
  const bl=$('#tq-blank');if(bl){bl.disabled=locked;bl.onclick=()=>{it.a=null;it.cf=null;if(TR.i<N-1){TR.i++}renderTQ()}}
  const nx=$('#tq-next');if(nx)nx.onclick=()=>{TR.i++;renderTQ()};
  const pv=$('#tq-prev');if(pv)pv.onclick=()=>{TR.i--;renderTQ()};
  const en=$('#tq-end');if(en)en.onclick=()=>{const blanks=TR.items.filter(x=>x.a===null).length;if(blanks&&!en.dataset.sure){en.dataset.sure=1;en.textContent=`Hay ${blanks} en blanco. ¿Corregir?`;return}endTest()};
  $('.view#test-run .stage').scrollTop=0;
}
function endTest(){
  TR.done=true;clearInterval(TR.tk);saveTR();const N=TR.items.length;let a=0,f=0,b=0;const d=today();
  TR.items.forEach(it=>{const qs=S.qs[it.q.qid]||(S.qs[it.q.qid]={ok:0,ko:0});
    if(it.a===null){b++;return}
    if(it.a===it.corr){a++;qs.ok++}else{f++;qs.ko++;const s=cs(it.card.id);if(s){s.due=d;s.at=Date.now()}}});
  const net=a-f/3,nota=Math.max(0,10*net/N);
  if(TR.kind==='cierre'&&TR.tema)S.tc[TR.tema]={at:Date.now(),nota};
  S.tests.push({at:Date.now(),n:N,a,f,b,nota,sim:TR.sim,k:TR.kind||'',temas:[...new Set(TR.items.map(x=>x.card.tema))].sort((x,y)=>x-y)});if(S.tests.length>50)S.tests.shift();save();
  $('#tr-bar i').style.width='100%';$('#tr-left').textContent='';$('#tr-timer').textContent='';
  const cls=nota>=7?'ok':nota>=5?'warn':'bad';const mins=Math.round((Date.now()-TR.t0)/60000);
  const wrong=TR.items.filter(it=>it.a!==it.corr);
  const chg=TR.items.filter(it=>it.chg&&it.a!==it.corr).length;if(chg){S.fz.chg=(S.fz.chg||0)+chg;save()}
  const simH=TR.sim?riskH(TR.items,N):'';
  $('#tr-stage').innerHTML=`<div class="card"><h2>Resultado</h2><div class="row between"><div class="res-big ${cls}">${nota.toFixed(2).replace('.',',')}</div><span class="note" style="text-align:right">sobre 10<br>${mins} min</span></div>
   <div class="stats"><div class="stat"><b style="color:var(--ok)">${a}</b><span>aciertos</span></div><div class="stat"><b style="color:var(--bad)">${f}</b><span>fallos (−${(f/3).toFixed(2).replace('.',',')})</span></div><div class="stat"><b>${b}</b><span>en blanco</span></div></div>
   <p class="note">Puntuación neta: ${net.toFixed(2).replace('.',',')} de ${N}. Cada fallo resta un tercio de acierto; las preguntas en blanco no cuentan.${f?' Las tarjetas falladas que ya habías estudiado vuelven hoy a tus repasos.':''}${chg?` <b>Cambiaste ${chg===1?'una respuesta que tenías bien':chg+' respuestas que tenías bien'}.</b>`:''}</p></div>${simH}
   ${wrong.length?`<div class="card"><h2>Repasa ${wrong.length===1?'esta':'estas '+wrong.length}</h2>${wrong.map(it=>`<div class="rv"><span class="note">Tema ${it.card.tema}</span><span class="q">${esc(it.q.p)}</span><span class="a">✓ ${esc(it.q.o[it.q.c])}</span>${exTag(it.q)}<span class="y${it.a===null?' blank':''}">${it.a===null?'En blanco':'✗ '+esc(it.opts[it.a])}</span>${it.a!==null?causeH(it):''}<details><summary>Ver la tarjeta</summary><div class="ficha mini" style="margin-top:8px"><h3>${esc(it.card.t)}</h3><div class="tx">${it.card.x}</div>${memH(it.card)}</div></details></div>`).join('')}</div>`:'<div class="fb ok">¡Pleno! Ninguna incorrecta.</div>'}`;
  causeBind($('#tr-stage'));
  $('#tr-panel').innerHTML=`<div class="row"><button class="btn block" id="tq-again">Otro test igual</button><button class="btn primary block" id="tq-out">Volver</button></div>`;
  $('#tq-out').onclick=()=>closeTest();$('#tq-again').onclick=()=>{const s=TR.sim,b=TRBACK,k=TR.kind,tm=TR.tema,wk=TR.wk;closeTest(1);TRBACK=b;if(wk){weakTest(wk);return}showView('test');startTest(s);if(TR&&k){TR.kind=k;TR.tema=tm;saveTR()}};
  $('.view#test-run .stage').scrollTop=0;
}
const CAUSES=[['ns', 'No lo sabía'], ['lm', 'Lo leí mal'], ['cb', 'Dudé y la cambié'], ['cf', 'Lo confundí con otro dato']];
function causeH(it){const k=it.why;return `<div class="why-r" data-q="${it.q.qid}"><span class="lbl">¿Por qué la has fallado?</span><div class="cf-r">${CAUSES.map(([c,l])=>`<button class="chip${k===c?' on':''}" data-why="${c}">${l}</button>`).join('')}</div></div>`}
function causeBind(root){if(!root)return;[...root.querySelectorAll('.why-r')].forEach(w=>{const qid=w.dataset.q,it=TR&&TR.items.find(x=>String(x.q.qid)===qid);
  [...w.querySelectorAll('[data-why]')].forEach(b=>b.onclick=()=>{if(!it)return;const c=b.dataset.why;it.why=c;S.fz.log=(S.fz.log||[]).filter(e=>!(e.q===it.q.qid&&e.t===TR.t0));S.fz.log.push({at:Date.now(),t:TR.t0,q:it.q.qid,c,tm:it.card.tema});if(S.fz.log.length>300)S.fz.log.shift();
    if(c==='ns'||c==='cf'){const s=cs(it.card.id);if(s){s.due=today();s.at=Date.now()}}save();[...w.querySelectorAll('[data-why]')].forEach(x=>x.classList.toggle('on',x===b))})})}
function riskH(items,N){const L={s:'Seguras',d:'Dudo entre dos',c:'A ciegas'},st={s:[0,0],d:[0,0],c:[0,0]};
  items.forEach(it=>{if(it.a===null)return;const k=it.cf||'s';st[k][0]++;if(it.a===it.corr)st[k][1]++});
  const nota=ks=>{let a=0,f=0;items.forEach(it=>{if(it.a===null||!ks.includes(it.cf||'s'))return;it.a===it.corr?a++:f++});return Math.max(0,10*(a-f/3)/N)};
  const fm=x=>x.toFixed(2).replace('.',',');const rows=Object.keys(L).filter(k=>st[k][0]).map(k=>{const p=st[k][1]/st[k][0];
    return `<div class="rk"><span>${L[k]}</span><span>${st[k][1]} de ${st[k][0]} (${Math.round(100*p)} %)</span><b class="${p>.25?'ok':'ko'}">${p>.25?'Contéstalas':'Mejor en blanco'}</b></div>`}).join('');
  return `<div class="card"><h2>Cuándo te compensa arriesgar</h2><p class="note">Con un tercio de penalización, contestar compensa si aciertas más del 25 % de las veces.</p>${rows}
    <div class="rk rk2"><span>Nota si solo contestas las seguras</span><b>${fm(nota(['s']))}</b></div><div class="rk rk2"><span>Nota con las seguras y las de dudo entre dos</span><b>${fm(nota(['s','d']))}</b></div><div class="rk rk2"><span>Nota contestándolo todo (la real)</span><b>${fm(nota(['s','d','c']))}</b></div></div>`}
function closeTest(stay){if(TR)clearInterval(TR.tk);TR=null;saveTR();$('#test-run').style.display='none';$('#test-setup').style.display='';document.body.classList.remove('studying');renderTestSetup();
  const b=TRBACK;TRBACK='test';if(!stay&&b!=='test')go(b)}

// ---------- temario ----------
let TMV=null;
// ---------- visor de tarjetas ----------
let VW=null;const CBI={};CARDS.forEach(c=>CBI[c.id]=c);
function openViewer(ids,i){VW={ids,i:Math.max(0,i)};$('#vw').classList.add('on');drawViewer()}
function drawViewer(){const c=CBI[VW.ids[VW.i]];
  REPCUR={id:c.id,t:c.t,q:null,mode:'Tarjeta (Temario)',detail:`Tema ${c.tema} · ${c.lt}\nTexto que se veía: ${plainTxt(c.x).slice(0,600)}`};
  $('#vw-st').innerHTML=`<div class="ctx"><span>Tema ${c.tema}: ${esc(c.lt)}</span><span class="tag n${c.nv}">Nivel ${c.nv}</span>${pdfLink(c)}${repLink()}</div><div class="ficha"><h3>${esc(c.t)}</h3>${figH(c)}<div class="tx">${c.x}</div>${memH(c)}</div>`;
  $('#vw-n').textContent=(VW.i+1)+'/'+VW.ids.length;$('#vw-p').disabled=VW.i===0;$('#vw-nx').disabled=VW.i===VW.ids.length-1;$('#vw .stage').scrollTop=0}
function closeViewer(){VW=null;$('#vw').classList.remove('on')}
$('#vw-x').onclick=closeViewer;$('#vw-p').onclick=()=>{if(VW.i>0){VW.i--;drawViewer()}};$('#vw-nx').onclick=()=>{if(VW.i<VW.ids.length-1){VW.i++;drawViewer()}};
document.addEventListener('keydown',e=>{if(!VW||e.target.tagName==='TEXTAREA')return;if(e.key==='ArrowLeft')$('#vw-p').click();else if(e.key==='ArrowRight')$('#vw-nx').click();else if(e.key==='Escape')closeViewer()});
{let x0=null;$('#vw').addEventListener('touchstart',e=>{x0=e.touches[0].clientX},{passive:true});$('#vw').addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>70)(dx<0?$('#vw-nx'):$('#vw-p')).click()})}
// ---------- buscar / glosario ----------
const nrm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
CARDS.forEach(c=>{c._p=plain(c.x);c._n=nrm(c.t+' '+c._p)});
function renderSearch(){const q=$('#sr-q');q.oninput=()=>{clearTimeout(q.h);q.h=setTimeout(doSearch,150)};doSearch()}
function doSearch(){const raw=$('#sr-q').value.trim(),box=$('#sr-res');
  if(raw.length<2){box.hidden=true;$('#tm-list').hidden=false;return}
  box.hidden=false;$('#tm-list').hidden=true;
  const ws=nrm(raw).split(/\s+/).filter(Boolean);
  const hits=CARDS.map(c=>{if(!ws.every(w=>c._n.includes(w)))return null;const tn=nrm(c.t);return {c,s:ws.reduce((a,w)=>a+(tn.includes(w)?10:1),0)}}).filter(Boolean).sort((a,b)=>b.s-a.s||a.c.tema-b.c.tema);
  const ids=hits.map(h=>h.c.id);
  const snip=c=>{const p=c._p,n=nrm(p);let i=n.indexOf(ws[0]);if(i<0)i=0;const a=Math.max(0,i-60);let t=(a?'…':'')+p.slice(a,a+180)+(a+180<p.length?'…':'');t=esc(t);
    ws.forEach(w=>{const re=new RegExp('('+[...w].map(ch=>ch.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).map(ch=>({a:'[aáà]',e:'[eéè]',i:'[iíï]',o:'[oóò]',u:'[uúü]',n:'[nñ]'}[ch]||ch)).join('')+')','gi');t=t.replace(re,'<mark>$1</mark>')});return t};
  box.innerHTML=hits.length?`<p class="note">${hits.length} resultado${hits.length>1?'s':''}</p>`+hits.slice(0,80).map(h=>`<button class="hit" data-c="${h.c.id}"><b>${esc(h.c.t)}</b><span class="note">Tema ${h.c.tema}: ${esc(TM[h.c.tema].n)}</span>${snip(h.c)}</button>`).join(''):'<p class="note">No hay tarjetas con ese texto.</p>';
  $$('#sr-res .hit').forEach(b=>b.onclick=()=>openViewer(ids,ids.indexOf(b.dataset.c)))}
// ---------- practicar: reto, parejas, más falladas y tablas ----------
const TBX=typeof TB!=='undefined'?TB:[];
let PR=null,PRBACK='pl';
function openPrac(back){if(back)PRBACK=back;if(PR&&PR.tk)clearInterval(PR.tk);document.body.classList.add('studying');showView('prac');$('#pr-timer').classList.remove('low');$('#v-prac .stage').scrollTop=0}
function closePrac(){if(PR&&PR.tk)clearInterval(PR.tk);PR=null;document.body.classList.remove('studying');const b=PRBACK;PRBACK='pl';go(b,1)}
function prTop(frac,left,timer){$('#pr-bar i').style.width=(100*Math.min(1,frac))+'%';$('#pr-left').textContent=left||'';$('#pr-timer').textContent=timer||''}
function fmt(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function qsRec(q,ok){const r=S.qs[q.qid]||(S.qs[q.qid]={ok:0,ko:0});ok?r.ok++:r.ko++}
// Reto de 2 minutos
function retoPool(){let p=QS.filter(q=>cs(q.card.id));if(p.length<20){const t=curTema();p=QS.filter(q=>cs(q.card.id)||q.card.tema===t)}return p}
function startReto(){const prev=PR;openPrac(prev&&prev.back);PR={k:'reto',back:PRBACK,pool:shuf(retoPool()),i:0,ok:0,ko:0,t0:Date.now(),lim:120};PR.tk=setInterval(retoTick,250);retoTick();retoQ()}
function retoTick(){if(!PR||PR.k!=='reto'||PR.done)return;const left=PR.lim-(Date.now()-PR.t0)/1000;prTop(1-left/PR.lim,PR.ok+' ✓',fmt(left));$('#pr-timer').classList.toggle('low',left<20);if(left<=0)retoEnd()}
function retoQ(){if(PR.i>=PR.pool.length)PR.pool=PR.pool.concat(shuf(PR.pool));const q=PR.pool[PR.i],it=mkQ(q.card,q.qi,'mc');PR.lock=false;
  $('#pr-stage').innerHTML=`<div class="ctx"><span class="tag">Reto</span><span>Tema ${q.card.tema}: ${esc(TM[q.card.tema].n)}</span></div><div class="qq">${trapQ(it.q.p)}</div>`;
  $('#pr-panel').innerHTML=it.opts.map((o,i)=>`<button class="opt" data-i="${i}"><span class="k">${'ABC'[i]}</span><span>${esc(o)}</span></button>`).join('');
  $$('#pr-panel .opt').forEach(b=>b.onclick=()=>{if(PR.lock||PR.done)return;PR.lock=true;const ok=+b.dataset.i===it.corr;qsRec(it.q,ok);SND(ok?'ok':'ko');ok?PR.ok++:PR.ko++;
    $$('#pr-panel .opt').forEach(x=>x.classList.add(+x.dataset.i===it.corr?'good':(x===b?'wrong':'dim')));PR.i++;
    const me=PR;setTimeout(()=>{if(PR===me&&!PR.done)retoQ()},ok?350:1300)})}
function retoEnd(){PR.done=true;clearInterval(PR.tk);const best=S.prac.reto||0,nb=PR.ok>best;if(nb)S.prac.reto=PR.ok;save();prTop(1,'','0:00');
  $('#pr-stage').innerHTML=`<div class="card"><h2>${nb?'¡Nuevo récord!':'¡Tiempo!'}</h2><div class="stats"><div class="stat"><b style="color:var(--ok)">${PR.ok}</b><span>aciertos</span></div><div class="stat"><b style="color:var(--bad)">${PR.ko}</b><span>fallos</span></div><div class="stat"><b>${Math.max(best,PR.ok)}</b><span>récord</span></div></div><p class="note">Las preguntas salen de las tarjetas que ya has estudiado. Las que falles aparecerán en «Tus preguntas más falladas».</p></div>`;
  $('#pr-panel').innerHTML=`<div class="row"><button class="btn block" id="pr-out">Volver</button><button class="btn primary block" id="pr-again">Otra vez</button></div>`;
  $('#pr-again').onclick=startReto;$('#pr-out').onclick=closePrac}
// Parejas
function tbAvail(){const seen=new Set(CARDS.filter(c=>cs(c.id)).map(c=>c.tema));const a=TBX.filter(t=>seen.has(t.tm));return a.length?a:TBX}
function startPj(ti){const tb=ti!=null?TBX[ti]:pick(tbAvail());if(!tb)return;openPrac();
  const rows=[],sl=new Set(),sr=new Set();for(const r of shuf(tb.r)){if(rows.length>=5)break;if(sl.has(r[0])||sr.has(r[1]))continue;rows.push(r);sl.add(r[0]);sr.add(r[1])}PR={k:'pj',tb,ti:TBX.indexOf(tb),rows,L:shuf(rows.map((_,i)=>i)),R:shuf(rows.map((_,i)=>i)),sel:null,done:new Set(),err:0,t0:Date.now()};
  PR.tk=setInterval(pjTick,500);pjTick();pjDraw()}
function pjTick(){if(PR&&PR.k==='pj'&&!PR.end)prTop(PR.done.size/2/PR.rows.length,(PR.done.size/2)+'/'+PR.rows.length,fmt((Date.now()-PR.t0)/1000))}
function pjDraw(){const P=PR,b=(s,i,txt)=>`<button class="opt pj-b${P.done.has(s+i)?' good done':''}${P.sel&&P.sel.s===s&&P.sel.i===i?' sel':''}" data-s="${s}" data-i="${i}">${esc(txt)}</button>`;
  $('#pr-stage').innerHTML=`<div class="ctx"><span class="tag">Parejas</span><span>Tema ${P.tb.tm}: ${esc(TM[P.tb.tm]?TM[P.tb.tm].n:'')}</span></div><h3 class="pj-t">${esc(P.tb.t)}</h3><p class="note">Toca un elemento de cada columna para unirlos.</p>
   <div class="pj"><div><p class="lbl">${esc(P.tb.h[0])}</p>${P.L.map(i=>b('L',i,P.rows[i][0])).join('')}</div><div><p class="lbl">${esc(P.tb.h[1])}</p>${P.R.map(i=>b('R',i,P.rows[i][1])).join('')}</div></div>`;
  $('#pr-panel').innerHTML=`<p class="note" style="text-align:center">${P.err} fallo${P.err===1?'':'s'}</p>`;
  $$('#pr-stage .pj-b').forEach(x=>x.onclick=()=>pjTap(x.dataset.s,+x.dataset.i))}
function pjTap(s,i){const P=PR;if(P.end||P.done.has(s+i))return;
  if(!P.sel||P.sel.s===s){P.sel={s,i};pjDraw();return}
  const li=s==='L'?i:P.sel.i,ri=s==='R'?i:P.sel.i;P.sel=null;
  if(P.rows[li][1]===P.rows[ri][1]){SND('ok');P.done.add('L'+li);P.done.add('R'+ri);pjDraw();pjTick();if(P.done.size===2*P.rows.length)pjEnd()}
  else{SND('ko');P.err++;pjDraw();[['L',li],['R',ri]].forEach(([a,j])=>{const el=$(`#pr-stage .pj-b[data-s="${a}"][data-i="${j}"]`);if(el)el.classList.add('wrong','shake')})}}
function pjEnd(){const P=PR;P.end=true;clearInterval(P.tk);const sec=Math.round((Date.now()-P.t0)/1000),k=P.tb.t,old=S.prac.pj[k],nb=P.err===0&&(!old||sec<old);if(nb)S.prac.pj[k]=sec;save();prTop(1,'',fmt(sec));
  $('#pr-stage').innerHTML=`<div class="card"><h2>${P.err?'¡Hecho!':(nb?'¡Pleno y récord!':'¡Pleno!')}</h2><div class="stats"><div class="stat"><b>${fmt(sec)}</b><span>tiempo</span></div><div class="stat"><b style="color:var(--bad)">${P.err}</b><span>fallos</span></div><div class="stat"><b>${S.prac.pj[k]?fmt(S.prac.pj[k]):'—'}</b><span>récord sin fallos</span></div></div></div><div class="card"><b>${esc(P.tb.t)}</b>${tbHtml(P.tb)}</div>`;
  $('#pr-panel').innerHTML=`<div class="row"><button class="btn block" id="pr-same">Repetir</button><button class="btn primary block" id="pr-again">Otra tabla</button></div><button class="btn block small" id="pr-out">Volver</button>`;
  $('#pr-same').onclick=()=>startPj(P.ti);$('#pr-again').onclick=()=>startPj();$('#pr-out').onclick=closePrac}
// Tarjetas que se resisten: 4 fallos o más en repasos y aún sin afianzar. Insistir igual no funciona: hay que cambiar la forma de estudiarla.
function leeches(){return CARDS.filter(c=>{const s=cs(c.id);return s&&(s.l||0)>=4&&(s.s||0)<21}).sort((a,b)=>cs(b.id).l-cs(a.id).l)}
function showLee(){const L=leeches();openPrac('pl');PR={k:'lee'};prTop(0,'','');
  $('#pr-stage').innerHTML=`<h2 class="pj-t">Tarjetas que se te resisten</h2><p class="note">Las has fallado 4 veces o más. Repetirlas igual cuesta mucho y rinde poco: mira por qué se te escapan, léelas en el PDF y escribe un truco tuyo en «Añadir truco».</p><div class="lst">${L.map(c=>`<button class="li" data-c="${c.id}"><span><b>${esc(c.t)}</b><small>Tema ${c.tema}. ${cs(c.id).l} fallos${(S.notes[mkey(c)]||{}).t?'. Ya tiene truco tuyo':''}</small></span><i class="chev"></i></button>`).join('')}</div>`;
  $('#pr-panel').innerHTML=`<button class="btn primary block" id="pr-out">Volver</button>`;$('#pr-out').onclick=closePrac;
  const ids=L.map(c=>c.id);$$('#pr-stage [data-c]').forEach(b=>b.onclick=()=>openViewer(ids,ids.indexOf(b.dataset.c)))}
$('#p-lee').onclick=showLee;
// Tablas resumen
function tbHtml(t){return `<table class="tb"><thead><tr><th>${esc(t.h[0])}</th><th>${esc(t.h[1])}</th></tr></thead><tbody>${t.r.map(r=>`<tr><td>${esc(r[0])}</td><td><b>${esc(r[1])}</b></td></tr>`).join('')}</tbody></table>${t.n?`<p class="note tb-n">${esc(t.n)}</p>`:''}`}
function showTablas(tm,back){openPrac(back);PR={k:'tab'};prTop(0,'','');const list=TBX.map((t,i)=>({t,i})).filter(x=>tm==null||x.t.tm===tm);
  $('#pr-stage').innerHTML=`<h2 class="pj-t">Tablas resumen${tm!=null?' del tema '+tm:''}</h2><p class="note">Datos que se suelen confundir, puestos juntos para compararlos. Con cualquiera puedes jugar a las parejas.</p>`+
    list.map(({t,i})=>`<div class="card"><div class="row between"><b>${esc(t.t)}</b><span class="note">Tema ${t.tm}</span></div>${tbHtml(t)}<button class="btn small" data-pj="${i}">Jugar a parejas</button></div>`).join('');
  $('#pr-panel').innerHTML=`<button class="btn primary block" id="pr-out">Volver</button>`;$('#pr-out').onclick=closePrac;
  $$('#pr-stage [data-pj]').forEach(b=>b.onclick=()=>startPj(+b.dataset.pj))}
// Mis 10 más falladas
function topFails(){return QS.filter(q=>(S.qs[q.qid]||{}).ko>0).sort((a,b)=>fr(b)-fr(a)||S.qs[b.qid].ko-S.qs[a.qid].ko).slice(0,10)}
function showFails(){openPrac('pl');PR={k:'fail'};prTop(0,'','');const L=topFails();
  $('#pr-stage').innerHTML=`<h2 class="pj-t">Tus ${L.length>1?L.length+' ':''}más falladas</h2>`+(L.length?`<p class="note">Ordenadas por porcentaje de fallo.</p><div class="card" style="gap:0">`+L.map(q=>{const r=S.qs[q.qid];return `<div class="rv"><span class="note">Tema ${q.card.tema}: ${r.ok} acierto${r.ok===1?'':'s'} y ${r.ko} fallo${r.ko===1?'':'s'}</span><span class="q">${esc(q.p)}</span><span class="a">✓ ${esc(q.o[q.c])}</span>${exTag(q)}</div>`}).join('')+'</div>':'<p class="note">Todavía no has fallado ninguna pregunta.</p>');
  $('#pr-panel').innerHTML=L.length?`<div class="row"><button class="btn block" id="pr-out">Volver</button><button class="btn primary block" id="pr-go">Repasar estas ${L.length}</button></div>`:`<button class="btn primary block" id="pr-out">Volver</button>`;
  $('#pr-out').onclick=closePrac;const g=$('#pr-go');if(g)g.onclick=()=>{PR=null;startStudy({items:L})}}
$('#pr-exit').onclick=closePrac;
$('#p-reto').onclick=()=>{PRBACK='pl';startReto()};$('#p-pj').onclick=()=>{PRBACK='pl';startPj()};$('#p-fail').onclick=showFails;$('#p-tab').onclick=()=>showTablas(null,'pl');
// ---------- ajustes ----------
function renderSet(){
  SB.admT=0;if(SB.u&&SB.u.email===ADMIN){SB.admT=1;admList()}
  renderPdfSet();
  {const [y,m]=String(S.set.exam||'2028-02').split('-');
   $('#set-exm').innerHTML=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'].map((n,i)=>`<option value="${String(i+1).padStart(2,'0')}"${+m===i+1?' selected':''}>${n}</option>`).join('');
   $('#set-exy').innerHTML=[2027,2028,2029,2030].map(v=>`<option${+y===v?' selected':''}>${v}</option>`).join('');
   const L=daysLeft();$('#set-ex-n').textContent=L>0?`Quedan unos ${L} días. Objetivo de memoria: recordar el ${Math.round(retTarget()*100)} %. Como mucho ${capDays()} días entre un repaso y el siguiente de cada tarjeta.`:'La fecha ya ha pasado: cámbiala para que el plan se ajuste.'}
  $$('#set-hy button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(S.set.hy===0?0:1)));
  $$('#set-theme button').forEach(b=>b.classList.toggle('on',b.dataset.v===S.set.theme));
  $$('#set-vf button').forEach(b=>b.classList.toggle('on',+b.dataset.v===+S.set.vf));
  $$('#set-pre button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(S.set.pre===0?0:1)));
  $$('#set-min button').forEach(b=>b.classList.toggle('on',+b.dataset.v===+(S.set.min||20)));
  $$('#set-rf button').forEach(b=>b.classList.toggle('on',b.dataset.v===(S.set.rf||'auto')));
  {const pc=f=>Math.round(100*fmtRate(f))+' %',seen=f=>((S.fs||{})[f]||[0])[0]>=3;
   const st=['mc','fc','vf'].filter(seen).map(f=>({mc:'test',fc:'recordar sin opciones',vf:'verdadero/falso'}[f]+' '+pc(f))).join(', ');
   $('#set-rf-n').textContent=(S.set.rf||'auto')==='auto'?'La app elige el formato de cada repaso. Lo que aún tienes flojo sale tipo test (pensando antes de ver las opciones); lo que ya sabes muy bien sale para recordar sin opciones, y solo cuando ve que ese formato te sale bien. Así siempre cuesta un poco pero aciertas la mayoría.'+(st?' Tu acierto reciente: '+st+'.':''):{fc:'Ves la pregunta, piensas la respuesta, la destapas y marcas si la sabías. Es lo más rápido y lo que mejor fija la memoria.',mix:'Mitad tarjeta rápida y mitad preguntas tipo test.',mc:'Todos los repasos con opciones, como en el examen. Así ninguna tarjeta llega a «dominada», porque para eso hay que recordarla sin opciones.'}[S.set.rf]}
  $('#npd').textContent=$('#npd2').textContent=S.set.npd;$('#goal').textContent=S.set.goal||5;
  $$('#set-snd button').forEach(b=>b.classList.toggle('on',+b.dataset.v===(S.set.snd===0?0:1)));$$('#set-trap button').forEach(b=>b.classList.toggle('on',b.dataset.v===(S.set.trap||'auto')));$$('#set-mix button').forEach(b=>b.classList.toggle('on',b.dataset.v===(S.set.mix||'auto')));renderAdj();
}
function applyTheme(){const r=document.documentElement;if(S.set.theme==='auto')r.removeAttribute('data-theme');else r.setAttribute('data-theme',S.set.theme)}

// ---------- Practicar ----------
function renderPl(){$('#pl-res').innerHTML=trRow();
  {const L=leeches();$('#p-lee').hidden=!L.length;$('#p-lee-n').textContent=L.length===1?'Una tarjeta que has fallado muchas veces':`${L.length} tarjetas que has fallado muchas veces`}
  $('#p-reto-n').textContent=S.prac.reto?`Tu récord: ${S.prac.reto} aciertos`:'Todas las que puedas contra el reloj';
  const nf=Object.values(S.qs).filter(x=>x.ko>0).length;$('#p-fail-n').textContent=nf?`${nf} pregunta${nf===1?'':'s'} con algún fallo`:'Aún no has fallado ninguna';
  $('#p-tab-n').textContent=`${TBX.length} tablas de cifras y plazos`;renderHist()}
// ---------- Progreso ----------
// Acierto por tema: aciertos y fallos de todas sus preguntas (mínimo 12 respuestas), suavizado para que pocos datos no engañen
function weakT(){return ROUTE.map(id=>{let ok=0,ko=0;CARDS.forEach(c=>{if(c.tema!==id)return;c.q.forEach(q=>{const x=S.qs[q.qid];if(x){ok+=x.ok||0;ko+=x.ko||0}})});return {id,n:ok+ko,p:(ok+4)/(ok+ko+5)}}).filter(x=>x.n>=12).sort((a,b)=>a.p-b.p)}
function weakTest(id){if(TR&&!TR.done&&!confirmDrop(()=>weakTest(id)))return;showView('test');TRBACK='prog';TT.dif='all';TT.time=false;TT.mode='now';TT.sel=new Set([id]);
  const p=QS.filter(q=>q.card.tema===id&&cs(q.card.id));TT.src=p.length>=5?'seen':'all';TT.n=15;renderTestSetup();
  const L=p.filter(q=>S.qs[q.qid]).sort((a,b)=>fr(b)-fr(a)).slice(0,10),r=shuf(p.filter(q=>!L.includes(q))).slice(0,15-L.length);startTest(false,L.length+r.length?L.concat(r):null);if(TR){TR.wk=id;saveTR()}}
// Nota aproximada si el examen fuera hoy. Cada tarjeta vista cuenta con lo que probablemente recuerdas (FSRS), solo a medias en los datos de la tarjeta que aún no has acertado, y si no te acuerdas,
// con acertar 1 de cada 3. Lo no visto se deja en blanco. Se pondera 20 % común y 80 % específico, por temas, como en las bases.
function estN(){const d=today(),B={1:[],2:[]};ROUTE.forEach(id=>{let net=0,n=0;CARDS.forEach(c=>{if(c.tema!==id)return;n++;const s=cs(c.id);if(!s)return;const k=Math.min(1,factsOk(s,c.id).size/Math.max(1,nFacts(c.id))),R=cardR(s,d)*(.5+.5*k),p=R+(1-R)/3;net+=p-(1-p)/3});B[TM[id].b].push(n?net/n:0)});
  const m=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);return 10*(.2*m(B[1])+.8*m(B[2]))}
function estH(){const seen=CARDS.filter(c=>cs(c.id)),d=today();if(seen.length<20)return '<p class="note">Cuando hayas visto 20 tarjetas, aquí verás cuánto recuerdas y qué nota sacarías.</p>';
  const R=seen.reduce((a,c)=>a+cardR(cs(c.id),d),0)/seen.length,pv=seen.length/CARDS.length;
  return `<div class="stats est"><div class="stat"><b>${Math.round(100*R)} %</b><span>recuerdas de lo visto</span></div><div class="stat"><b>${Math.round(100*pv)} %</b><span>del temario visto</span></div><div class="stat"><b>${f1(Math.max(0,estN()))}</b><span>nota si fuera hoy</span></div></div><p class="note">Es una estimación: supone que dejas en blanco lo que no has visto y no cuenta los temas 36 a 40, que no están en la app. Lo que importa es que vaya subiendo.${simM()}</p>`}
// media de los tres últimos simulacros: es la medida más fiable
function simM(){const t=S.tests.filter(x=>x.sim).slice(-3);if(!t.length)return ' Para saberlo de verdad, haz un simulacro.';const m=t.reduce((a,x)=>a+x.nota,0)/t.length;return ` En ${t.length===1?'tu último simulacro sacaste':`tus ${t.length} últimos simulacros has sacado de media`} un <b>${f1(m)}</b>, y eso es lo más fiable.`}
function renderProg(){renderPlan();const td=today(),N=CARDS.length;
  const act=new Set(activeDays());Object.values(S.cards).forEach(c=>{if(c.seen!=null)act.add(c.seen);if(c.lr!=null)act.add(c.lr)});Object.keys(S.rs||{}).forEach(d=>act.add(+d));
  const wd=(new Date(td*86400000).getUTCDay()+6)%7,start=td-wd-28;
  let h='<div class="cal" role="img" aria-label="Días con estudio de las últimas cinco semanas">'+['L','M','X','J','V','S','D'].map(x=>`<span>${x}</span>`).join('');
  for(let d=start;d<start+35;d++){const m=minOf(d);h+=`<i class="${d>td?'fut':act.has(d)?'l'+Math.max(1,lvl(m)):''}${d===td?' today':''}" title="${fmtDay(d)}${m?': '+m+' min':''}"></i>`}
  h+='</div>';const days=[...act].filter(d=>d<=td).sort((a,b)=>a-b),st=streakN();
  h+=`<p class="note">${days.length?`${days.length} día${days.length===1?'':'s'} de estudio desde el ${dLong(days[0])}. `:'Aún no has estudiado ningún día. '}${st>1?`Llevas ${st} días seguidos.`:st===1?'Llevas 1 día seguido.':''}</p>`;
  $('#pg-cal').innerHTML=h;
  const F=[['mc','Tipo test'],['vf','Verdadero o falso'],['fc','Sin opciones']].filter(([f])=>((S.fs||{})[f]||[0])[0]>=3);
  $('#pg-fmt').innerHTML=F.length?`<div class="fm">${F.map(([f,l])=>{const p=Math.round(100*fmtRate(f));return `<span>${l}</span><div class="bar"><i style="width:${p}%;background:${p>=80?'var(--ok)':p>=65?'var(--warn)':'var(--accent)'}"></i></div><b>${p} %</b>`}).join('')}</div><p class="note">Aciertos a la primera en tus últimos repasos. En automático, la app usa más el formato que mejor te sale.</p>`:'<p class="note">Cuando hagas unos cuantos repasos, aquí verás qué formato te sale mejor.</p>';
  {const W=[['ns','No lo sabía','Son huecos de memoria: esas tarjetas ya vuelven hoy a tus repasos.'],['lm','Lo leí mal','Lee el enunciado entero antes de mirar las opciones y busca las palabras trampa.'],['cb','Dudé y la cambié','Si no tienes un motivo claro para cambiarla, quédate con tu primera respuesta.'],['cf','Lo confundí con otro dato','Practica juntos los datos que se parecen: las tablas resumen y las parejas sirven para eso.']];
    const lg=(S.fz&&S.fz.log)||[],cnt={};lg.forEach(e=>cnt[e.c]=(cnt[e.c]||0)+1);const tot=lg.length,chg=(S.fz&&S.fz.chg)||0;
    if(!tot&&!chg)$('#pg-why').innerHTML='<p class="note">Cuando falles en un test y marques por qué, aquí verás qué te quita más puntos.</p>';
    else{const mx=Math.max(1,...W.map(w=>cnt[w[0]]||0)),top=W.slice().sort((a,b)=>(cnt[b[0]]||0)-(cnt[a[0]]||0))[0];
      $('#pg-why').innerHTML=`<div class="fm">${W.map(([k,l])=>`<span>${l}</span><div class="bar"><i style="width:${Math.round(100*(cnt[k]||0)/mx)}%;background:var(--accent)"></i></div><b>${cnt[k]||0}</b>`).join('')}</div>${tot?`<p class="note">Lo que más te quita: <b>${top[1].toLowerCase()}</b>. ${top[2]}</p>`:''}${chg?`<p class="note">En tus test has cambiado ${chg===1?'una respuesta que tenías bien':chg+' respuestas que tenías bien'}.</p>`:''}`}}
  const fc=Array(14).fill(0);Object.values(S.cards).forEach(c=>{if(c.due==null)return;const k=c.due-td;if(k<14)fc[Math.max(0,k)]++});const mx=Math.max(1,...fc);
  $('#pg-fc').innerHTML=`<div class="f14" role="img" aria-label="Repasos por día en las próximas dos semanas">${fc.map(n=>`<i style="height:${Math.round(100*n/mx)}%" title="${n}"></i>`).join('')}</div><div class="f14x"><span>Hoy</span><span>Dentro de dos semanas</span></div><p class="note">Hoy ${fc[0]} contando los atrasados; mañana ${fc[1]}.</p>`;
  const cnt=[0,0,0,0,0];CARDS.forEach(c=>cnt[mastery(c.id)]++);
  $('#pg-mk').innerHTML=`<div class="bar mk" style="height:10px;border-radius:5px">${[4,3,2,1].map(m=>`<i style="width:${100*cnt[m]/N}%;background:var(--m${m})"></i>`).join('')}</div><div class="mk-legend"><span><i style="background:var(--m4)"></i>${cnt[4]} dominadas</span><span><i style="background:var(--m3)"></i>${cnt[3]} bien</span><span><i style="background:var(--m2)"></i>${cnt[2]} empezadas</span><span><i style="background:var(--m1)"></i>${cnt[1]} recién vistas</span><span><i style="background:var(--m0)"></i>${cnt[0]} sin ver</span></div><p class="note">Dominada: la recuerdas a más de 45 días vista, has acertado al menos 3 datos distintos de la tarjeta y la has recordado sin opciones.</p>`;
  $('#pg-est').innerHTML=estH();
  {const W=weakT();$('#pg-weak').innerHTML=W.length?`<div class="parts">${W.slice(0,5).map(x=>`<button class="part wk" data-t="${x.id}"><span>${x.id}</span><span>${esc(TM[x.id].n)}</span><span class="ct">${Math.round(100*x.p)} %</span><div class="bar"><i style="width:${Math.round(100*x.p)}%;background:${x.p>=.8?'var(--ok)':x.p>=.65?'var(--warn)':'var(--accent)'}"></i></div></button>`).join('')}</div><p class="note">Porcentaje de aciertos en todas las preguntas que has contestado de cada tema. Toca uno para hacer un test corto con lo que más fallas de él.</p>`:'<p class="note">Cuando hayas contestado unas cuantas preguntas de cada tema, aquí verás en cuáles fallas más.</p>';
   $$('#pg-weak .wk').forEach(b=>b.onclick=()=>weakTest(+b.dataset.t))}
  const ts=ROUTE.map(id=>({id,s:temaStats(id)})).filter(x=>x.s.n>x.s.cnt[0]).sort((a,b)=>(b.s.n-b.s.cnt[0])/b.s.n-(a.s.n-a.s.cnt[0])/a.s.n||(b.s.n-b.s.cnt[0])-(a.s.n-a.s.cnt[0])).slice(0,5);
  $('#pg-tm').innerHTML=ts.length?`<div class="parts">${ts.map(x=>{const v=x.s.n-x.s.cnt[0],p=v/x.s.n;return `<button class="part" data-t="${x.id}"><span>${x.id}</span><span>${esc(TM[x.id].n)}</span><span class="ct">${v}/${x.s.n}</span><div class="bar"><i style="width:${(100*p).toFixed(1)}%;background:${p>=1?'var(--ok)':'var(--accent)'}"></i></div></button>`}).join('')}</div>`:'<p class="note">Todavía no has empezado ningún tema.</p>';
  $$('#pg-tm .part').forEach(b=>b.onclick=()=>{TMV=+b.dataset.t;TMTAB='map';go('temario',1)});
  renderTime()}
// ---------- Temario ----------
let TMTAB='map',TMOPEN=null;
function tmRow(t){const has=TM[t.id];if(!has)return `<div class="zone off"><span class="num">${t.id}</span><span class="nm">${esc(t.n)}</span><span class="ct">Sin contenido</span></div>`;
  const s=temaStats(t.id),v=s.n-s.cnt[0],cur=t.id===curTema()&&v<s.n;
  return `<button class="zone${cur?' cur':''}" data-t="${t.id}"><span class="num">${t.id}</span><span class="nm">${esc(t.n)}</span><span class="ct">${v}/${s.n}</span><div class="bar"><i style="width:${(100*v/s.n).toFixed(1)}%;background:${v===s.n?'var(--ok)':'var(--accent)'}"></i></div></button>`}
function renderTemario(){const el=$('#tm-list'),list=TMV==null;$('#tm-top').hidden=!list;
  if(!list){$('#sr-res').hidden=true;el.hidden=false}
  const back='<header><button class="back" id="tm-back">‹ Temario</button></header>';
  if(TMV==='glos'){const g={};[...CARDS].sort((a,b)=>a.t.localeCompare(b.t,'es')).forEach(c=>{const L=nrm(c.t).replace(/^(art[s]?\.?|arts\.?)\s*/,'')[0].toUpperCase(),k=/[A-Z]/.test(L)?L:'#';(g[k]=g[k]||[]).push(c)});
    const keys=Object.keys(g).sort((a,b)=>a==='#'?1:b==='#'?-1:a.localeCompare(b)),ids=keys.flatMap(k=>g[k].map(c=>c.id));
    el.innerHTML=back+`<h1>Glosario</h1><p class="note">Las ${CARDS.length} tarjetas por orden alfabético. Las que empiezan por un artículo de ley van al final, en «#».</p><div class="gl">${keys.map(k=>`<h2>${k}</h2><div class="g">${g[k].map(c=>`<button data-c="${c.id}">${esc(c.t)}<span>Tema ${c.tema}</span></button>`).join('')}</div>`).join('')}</div>`;
    $$('#tm-list .gl button').forEach(b=>b.onclick=()=>openViewer(ids,ids.indexOf(b.dataset.c)))}
  else if(TMV==='fon'){const L=CARDS.filter(c=>{const k=mkey(c);return MNX[k]||(S.notes[k]&&S.notes[k].t)}),ids=L.map(c=>c.id);
    el.innerHTML=back+`<h1>Código fonético y trucos</h1><p class="note">Cada número se cambia por una consonante; las vocales se ponen libres para formar palabras que se recuerdan mejor que las cifras.</p>
      <div class="ph-t">${PHT.map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div>
      <button class="btn block" id="fon-open">Abrir en una ventana que se queda encima</button>
      <section class="grp"><h2>Tarjetas con truco</h2><p class="note">${L.length} tarjetas tienen un truco o una regla tuya.</p><div style="display:flex;flex-direction:column;gap:8px">${L.map(c=>{const k=mkey(c),d=MNX[k],u=S.notes[k];const tx=u&&u.t?'Tu regla: '+u.t:d&&d.r?plain(d.r):d&&d.f?d.f.map(f=>f[0]+' → '+f[1]).join(', '):'';
        return `<button class="hit" data-c="${c.id}"><b>${esc(c.t)}</b><span class="note">Tema ${c.tema}</span>${esc(tx.slice(0,160))}</button>`}).join('')}</div></section>`;
    $('#fon-open').onclick=()=>{$('#fon').hidden=false};$$('#tm-list .hit').forEach(b=>b.onclick=()=>openViewer(ids,ids.indexOf(b.dataset.c)))}
  else if(TMV){const t=TM[TMV],s=temaStats(TMV),v=s.n-s.cnt[0],cur=curTema()===TMV,id=t.id;
    el.innerHTML=back+`<div class="tm-h"><span class="tn">${id}</span><div><h1>${esc(t.n)}</h1><p class="sub">Bloque ${t.b===1?'común':'específico'}. Has visto ${v} de sus ${s.n} tarjetas.</p></div></div>
      ${cur||v>=s.n?'':`<button class="btn block" id="tm-go">Estudiar este tema a continuación</button>`}
      <div class="seg" id="tm-tabs4"><button data-v="map">Mapa</button><button data-v="cards">Tarjetas</button><button data-v="pdf">PDF</button><button data-v="tab" id="tm-tab">Tablas</button></div><div class="tm-body" id="tm-body"></div>`;
    $$('#tm-tabs4 button').forEach(b=>{b.classList.toggle('on',b.dataset.v===TMTAB);b.onclick=()=>{TMTAB=b.dataset.v;TMOPEN=null;renderTemario()}});
    const go_=$('#tm-go');if(go_)go_.onclick=()=>{S.set.cur=id;if(S.set.blk!=='rnd')S.set.blk=t.b===1?'com':'esp';S.set.cb=S.set.cb||{};S.set.cb[t.b===1?'com':'esp']=id;save();TMV=null;go('home');toast('El tema '+id+' será lo siguiente que estudies')};
    const body=$('#tm-body'),m=(typeof TMAP!=='undefined'&&TMAP[id])||null;
    if(TMTAB==='map'){body.innerHTML=`<div class="mp">${m?`<p>${esc(m.d)}</p>`:''}</div><h2>Partes</h2><div class="parts">${GO[id].map((li,k)=>{const l=t.L[li],cc=CARDS.filter(c=>c.tema===id&&c.li===li),sv=cc.filter(c=>cs(c.id)).length;
        return `<button class="part" data-li="${li}"><span>${k+1}</span><span>${esc(l.t)}</span><span class="ct">${sv}/${cc.length}</span><div class="bar"><i style="width:${cc.length?(100*sv/cc.length).toFixed(1):0}%;background:${sv===cc.length?'var(--ok)':'var(--accent)'}"></i></div></button>`}).join('')}</div>
        ${m?`<h2>Ideas clave</h2><div class="mp"><ul>${m.k.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><h2>Cómo estudiarlo</h2><div class="mp"><p>${esc(m.c)}</p><p class="note">${esc(m.r)}</p></div>`:''}`;
      $$('#tm-body .part').forEach(b=>b.onclick=()=>{TMTAB='cards';TMOPEN=+b.dataset.li;renderTemario()})}
    else if(TMTAB==='cards'){body.innerHTML=`<div style="display:flex;flex-direction:column">${GO[id].map((li,k)=>{const l=t.L[li],cc=CARDS.filter(c=>c.tema===id&&c.li===li),sv=cc.filter(c=>cs(c.id)).length,op=TMOPEN==null?k===0:TMOPEN===li;
        return `<details class="lesson"${op?' open':''}><summary><span class="tag n${l.nv}">Nivel ${l.nv}</span>${esc(l.t)}<span class="ct">${sv}/${cc.length}</span></summary><div class="cards">${cc.map(c=>{const mm=mastery(c.id);return `<div class="ficha mini tap" data-c="${c.id}" style="border-left-color:var(--m${mm||0})"><h3>${esc(c.t)}</h3><div class="tx">${c.x}</div><span class="note">${['Sin ver todavía','Recién vista','Empezada','Bien','Dominada'][mm]}</span></div>`}).join('')}</div></details>`}).join('')}</div>`;
      const ids=CARDS.filter(c=>c.tema===id).map(c=>c.id);$$('#tm-body .ficha.tap').forEach(f=>f.onclick=()=>openViewer(ids,ids.indexOf(f.dataset.c)));
      if(TMOPEN!=null){const d=$('#tm-body details[open]');if(d)setTimeout(()=>d.scrollIntoView({block:'start'}),0)}}
    else if(TMTAB==='pdf'){const mq=S.mq[id];body.innerHTML=PDFT[id]?`<p>El PDF del tema, con buscador. Puedes subrayar, dibujar y dejar notas; se guarda en tu cuenta.</p><button class="btn primary block" id="tm-pdf">Abrir el PDF del tema ${id}</button>
        <div class="fld"><p class="lbl">Maquetado</p><p class="note">${mq&&mq.done?`Lo maquetaste el ${new Date(mq.at).toLocaleDateString('es-ES',{day:'numeric',month:'long'})}.`:'Todavía no lo has marcado como maquetado. Rotuladores: verde lo preguntable, rosa cifras y plazos, rojo leyes y artículos.'}</p>
        <button class="btn small" id="tm-mq">${mq&&mq.done?'Quitar la marca de maquetado':'Marcar como maquetado'}</button></div>`:'<p class="note">Este tema no tiene PDF.</p>';
      const b=$('#tm-pdf');if(b)b.onclick=()=>{if(!(mq&&mq.done)){PVO.m='hl';PVO.c='g';pvoSave()}openPdf(PDFT[id])};
      const q=$('#tm-mq');if(q)q.onclick=()=>{S.mq[id]=mq&&mq.done?{at:Date.now()}:{done:1,at:Date.now()};save();renderTemario()}}
    else{const L=TBX.map((x,i)=>({x,i})).filter(o=>o.x.tm===id);
      body.innerHTML=L.length?L.map(({x,i})=>`<div class="tbw"><b>${esc(x.t)}</b>${tbHtml(x)}<button class="btn small" data-pj="${i}">Jugar a parejas con esta tabla</button></div>`).join(''):'<p class="note">Este tema no tiene tablas resumen.</p>';
      $$('#tm-body [data-pj]').forEach(b=>b.onclick=()=>{PRBACK='temario';startPj(+b.dataset.pj)})}}
  else{const rows=b=>TEMARIO.filter(t=>t.b===b).map(tmRow).join('');
    el.innerHTML=`<div class="lst"><button class="li" id="tm-fon">${IC.code}<span><b>Código fonético y trucos</b><small>Las equivalencias y los trucos para las cifras</small></span><i class="chev"></i></button>
      <button class="li" id="tm-glos">${IC.az}<span><b>Glosario</b><small>Las ${CARDS.length} tarjetas por orden alfabético</small></span><i class="chev"></i></button>
      <button class="li" id="tm-tabs">${IC.table}<span><b>Tablas resumen</b><small>${TBX.length} tablas con datos que se suelen confundir</small></span><i class="chev"></i></button></div>
      <section class="grp"><h2>Bloque común</h2><p class="note">Como mucho, el 20 % de las preguntas del examen.</p><div>${rows(1)}</div></section>
      <section class="grp"><h2>Bloque específico</h2><p class="note">Al menos el 80 % de las preguntas, y una como mínimo de cada epígrafe.</p><div>${rows(2)}</div></section>`;
    $$('#tm-list .zone[data-t]').forEach(b=>b.onclick=()=>{TMV=+b.dataset.t;TMTAB='map';TMOPEN=null;renderTemario()});
    $('#tm-fon').onclick=()=>{TMV='fon';renderTemario()};$('#tm-glos').onclick=()=>{TMV='glos';renderTemario()};$('#tm-tabs').onclick=()=>showTablas(null,'temario')}
  const bk=$('#tm-back');if(bk)bk.onclick=()=>{TMV=null;renderTemario()};
  $('#tm-scroll').scrollTop=0}
// ---------- navegación ----------
let CURV='home';
function showView(v){CURV=v;$$('.view').forEach(x=>{if(x.id!=='test-run')x.classList.toggle('on',x.id==='v-'+v)});
  const tab={home:'home',study:'home',prac:{temario:'temario',pl:'pl'}[PRBACK]||'home',test:'pl',pl:'pl',temario:'temario',prog:'prog',stats:'prog',set:'set'}[v];
  $$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tab))}
function go(v,keep){if(v==='temario'&&!keep&&CURV==='temario')TMV=null;showView(v);
  if(v==='home')renderHome();else if(v==='pl')renderPl();else if(v==='temario')renderTemario();else if(v==='prog')renderProg();else if(v==='set')renderSet();
  const sc=$('#v-'+v+' .scroll');if(sc&&v!=='temario')sc.scrollTop=0}
$$('#tabs button[data-tab]').forEach(b=>b.onclick=()=>{
  const v=b.dataset.tab;
  if(v==='home'&&SES){resumeStudy();return}   // Hoy: vuelve a la sesión en curso
  if(v==='pl'&&TR&&!TR.done&&!TR.pau){closeViewer();showView('test');return} // vuelve al test en curso
  closeViewer();if(SES){pauseStudy()}         // otra pestaña: la sesión se conserva
  if(PR){if(PR.tk)clearInterval(PR.tk);PR=null;document.body.classList.remove('studying')}
  if(TR&&!TR.done)pauseTest();else if(TR)closeTest(1)
  go(v)});
$('#h-set').onclick=()=>go('set');$('#set-back').onclick=()=>go('home');
$('#h-adj').onclick=openAdj;$('#adj-x').onclick=closeAdj;$('#adj').onclick=e=>{if(e.target.id==='adj')closeAdj()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('#adj').hidden)closeAdj()});
$$('#h-blk button').forEach(b=>b.onclick=()=>{S.set.blk=b.dataset.v;save();renderHome()});
$('#b-more').onclick=()=>{if(!CARDS.some(c=>!cs(c.id)))return;S.daily.extra+=5;save();closeAdj();renderHome();toast('Hoy verás 5 tarjetas nuevas más')};
$('#b-free').onclick=()=>{closeAdj();startStudy({free:true})};
$('#adj-tema').onclick=()=>{const r=$('#route');r.hidden=!r.hidden;renderAdj();if(!r.hidden)r.scrollIntoView({block:'nearest'})};
$('#pl-test').onclick=()=>{TRBACK='test';showView('test');renderTestSetup();$('#test-setup').scrollTop=0};
$('#pl-sem').onclick=()=>{if(!CARDS.some(c=>cs(c.id))){toast('Primero estudia alguna tarjeta en Hoy');return}quickTest('sem',0,'pl')};
$('#tt-back').onclick=()=>go('pl');
$('#st-fon').onclick=$('#tr-fon').onclick=()=>{$('#fon').hidden=!$('#fon').hidden};
$$('[data-goal]').forEach(b=>b.onclick=()=>{S.set.goal=Math.max(2,Math.min(10,(S.set.goal||5)+ +b.dataset.goal));save();renderSet()});
$$('#set-trap button').forEach(b=>b.onclick=()=>{S.set.trap=b.dataset.v;save();renderSet()});
$$('#set-mix button').forEach(b=>b.onclick=()=>{S.set.mix=b.dataset.v;save();renderSet()});
$$('#set-snd button').forEach(b=>b.onclick=()=>{S.set.snd=+b.dataset.v;save();renderSet();if(S.set.snd)SND('ok')});
$('#sr-q').oninput=()=>{const q=$('#sr-q');clearTimeout(q.h);q.h=setTimeout(doSearch,150)};
// ---------- botón Atrás del móvil ----------
// Cierra lo que esté abierto encima o vuelve a la pantalla anterior, en lugar de salir de la app.
function backStep(){
  const D=$('#rep-dlg');if(D)return ()=>D.remove();
  if(!$('#fon').hidden)return ()=>{$('#fon').hidden=true};
  if(!$('#cele').hidden)return ()=>{$('#cele').hidden=true};
  if(!$('#adj').hidden)return closeAdj;
  if(PV)return ()=>{if(!$('#pv-panel').hidden)$('#pv-panel').hidden=true;else if(!$('#pv-search').hidden)$('#pv-qx').click();else pvClose()};
  if(VW)return closeViewer;
  if(CURV==='study')return ()=>{pauseStudy();go('home')};
  if(CURV==='test')return TR&&!TR.pau?(TR.done?()=>closeTest():leaveTest):()=>go('pl');
  if(CURV==='prac')return closePrac;
  if(CURV==='stats')return ()=>go('prog');
  if(CURV==='temario'&&TMV)return ()=>{TMV=null;renderTemario()};
  if(CURV==='temario'&&$('#sr-q').value)return ()=>{$('#sr-q').value='';doSearch()};
  if(CURV!=='home')return ()=>go('home');
  return null}
let ARM=false,IGN=false;
function armBack(){const w=!!backStep();try{if(w&&!ARM){history.pushState({t:1},'');ARM=true}else if(!w&&ARM){ARM=false;IGN=true;history.back()}}catch(e){}}
addEventListener('popstate',()=>{if(IGN){IGN=false;armBack();return}ARM=false;const f=backStep();if(f){f();armBack()}});
document.addEventListener('click',()=>setTimeout(armBack,0));document.addEventListener('keyup',()=>setTimeout(armBack,0));
// ---------- sonidos (sintetizados, sin archivos) ----------
let LASTVU=0;
const SND=(()=>{let AC=null,MS=null;
  function ac(){if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;AC=new C();const cp=AC.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=4;MS=AC.createGain();MS.gain.value=.8;MS.connect(cp).connect(AC.destination)}if(AC.state==='suspended')AC.resume();return AC}
  function tone(f,t,dur,o={}){const c=AC,os=c.createOscillator(),g=c.createGain();os.type=o.type||'sine';os.frequency.setValueAtTime(f,t);
    const v=o.vol??.25,a=o.att??.006;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+dur);
    let n=os;if(o.lp){const fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;os.connect(fl);n=fl}n.connect(g).connect(MS);os.start(t);os.stop(t+dur+.05)}
  const N=n=>440*Math.pow(2,(n-69)/12);
  const P={ // los que elegiste: dos notas, dos notas graves, arpegio, fanfarria y gran fanfarria
    ok:t=>{tone(N(88),t,.09,{type:'triangle',vol:.38});tone(N(95),t+.07,.18,{type:'triangle',vol:.38})},
    ko:t=>{tone(N(67),t,.11,{type:'triangle',vol:.3,lp:1400});tone(N(62),t+.1,.2,{type:'triangle',vol:.3,lp:1400})},
    dom:t=>[84,88,91,96].forEach((n,i)=>tone(N(n),t+i*.065,.32,{vol:.17})),
    dia:t=>{[72,76,79].forEach((n,i)=>tone(N(n),t+i*.11,.3,{type:'triangle',vol:.18}));[72,76,79,84].forEach(n=>tone(N(n),t+.36,1.1,{type:'triangle',vol:.12,att:.02}))},
    vu:t=>{[60,64,67,72,76,79,84].forEach((n,i)=>tone(N(n),t+i*.08,.35,{type:'triangle',vol:.15}));[72,76,79,84].forEach(n=>tone(N(n),t+.6,1.8,{type:'triangle',vol:.1,att:.04}))}};
  return k=>{if(S.set.snd===0||!P[k])return;try{const c=ac();if(!c)return;P[k](c.currentTime+.02)}catch(e){}}})();
// Código fonético: ventana flotante, no es una pestaña
$('#fon-x').onclick=()=>{$('#fon').hidden=true};
(()=>{const f=$('#fon'),hd=f.querySelector('.fon-hd');let drag=null;
  hd.style.cursor='move';hd.style.touchAction='none';hd.style.userSelect='none';
  hd.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;const c=f.firstElementChild;const r=c.getBoundingClientRect();f.style.width=r.width+'px';f.style.left=r.left+'px';f.style.top=r.top+'px';f.style.right='auto';f.style.bottom='auto';f.style.justifyContent='flex-start';drag={dx:e.clientX-r.left,dy:e.clientY-r.top};hd.setPointerCapture(e.pointerId)});
  hd.addEventListener('pointermove',e=>{if(!drag)return;const w=f.offsetWidth,h=f.offsetHeight;
    const x=Math.min(Math.max(0,e.clientX-drag.dx),innerWidth-w),y=Math.min(Math.max(0,e.clientY-drag.dy),innerHeight-h);
    f.style.left=x+'px';f.style.top=y+'px';f.style.right='auto';f.style.bottom='auto';f.style.justifyContent='flex-start'});
  const end=()=>{drag=null};hd.addEventListener('pointerup',end);hd.addEventListener('pointercancel',end);
  addEventListener('resize',()=>{if(f.style.left){const w=f.offsetWidth,h=f.offsetHeight;f.style.left=Math.min(parseFloat(f.style.left),innerWidth-w)+'px';f.style.top=Math.min(parseFloat(f.style.top),innerHeight-h)+'px'}});
})();
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#fon').hidden=true});
// Guardar la sesión al ocultar o cerrar la página
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(SES)saveSES();if(TR&&!TR.done)saveTR();save()}});
addEventListener('pagehide',()=>{if(SES)saveSES();if(TR&&!TR.done)saveTR();save()});

// ---------- tiempo de estudio ----------
// Cuenta segundos solo en Hoy (sesión), Test y Practicar, con la app visible y con actividad reciente (3 min)
let LASTACT=Date.now();['pointerdown','keydown','touchstart'].forEach(e=>document.addEventListener(e,()=>{LASTACT=Date.now()},{passive:true}));
function fmtMin(m){return m>=60?`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')} min`:`${m} min`}
// Modelo: S.time[día][dispositivo] = {h: segundos en Hoy, t: en Test, p: en Practicar}.
// Cada dispositivo suma lo suyo; al sincronizar se toma el máximo por dispositivo y se suma entre dispositivos.
const DEV=(()=>{try{let d=localStorage.getItem('temario-dev');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('temario-dev',d)}return d}catch(e){return 'local'}})();
function dayNorm(x){if(!x)return {};if(typeof x==='number')return {legacy:{h:x,t:0,p:0}};return x}
function dayRec(d){return dayNorm((S.time||{})[d])}
function daySplit(d){const r=dayRec(d),o={h:0,t:0,p:0};for(const k in r){o.h+=r[k].h||0;o.t+=r[k].t||0;o.p+=r[k].p||0}return o}
function daySecs(d){const o=daySplit(d);return o.h+o.t+o.p}
function minOf(d){return Math.round(daySecs(d)/60)}
let TPEND=0;
setInterval(()=>{
  if(document.hidden||Date.now()-LASTACT>180000)return;
  const mode=PV?(SES&&$('#v-study').classList.contains('on')?'h':null):CURV==='study'&&SES?'h':CURV==='test'&&TR&&!TR.done&&!TR.pau?'t':CURV==='prac'&&PR?'p':null;
  if(!mode)return;
  const d=today();S.time=S.time||{};const r=S.time[d]=dayRec(d);
  const dv=r[DEV]=r[DEV]||{h:0,t:0,p:0};dv[mode]++;
  if(++TPEND%60===0){save();const el=$('#s-time');if(el)el.textContent=minOf(d)}
},1000);
function renderTime(){
  const days=[];for(let k=6;k>=0;k--)days.push(today()-k);
  const wk=days.reduce((a,d)=>a+minOf(d),0);
  const name=d=>new Date(d*86400000).toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'});
  $('#set-time').innerHTML=`<p class="note">${SB.u?'Guardado en tu cuenta de Google ('+esc(SB.u.email||'')+')':'Sin iniciar sesión: el tiempo se guarda solo en este navegador. Inicia sesión con Google para tenerlo en tu cuenta.'}</p>
    <p class="note">Hoy llevas <b>${fmtMin(minOf(today()))}</b> y esta semana, <b>${fmtMin(wk)}</b>.</p>
    <button class="btn small" id="set-stats">Ver estadísticas de tiempo</button>`;
  $('#set-stats').onclick=()=>{showView('stats');renderStats()};
}

// ---------- PDF del temario (publicados en la web + visor con subrayado, lápiz y notas) ----------
const PDFS={"T01": {"t": [1], "n": "Constitución y Estatuto de Autonomía"}, "T02": {"t": [2], "n": "Régimen local y Ley de Capitalidad"}, "T03": {"t": [3], "n": "Haciendas Locales"}, "T04-05": {"t": [4, 5], "n": "Estatuto Básico del Empleado Público"}, "T06": {"t": [6], "n": "Ley 39/2015 de Procedimiento Administrativo"}, "T07": {"t": [7], "n": "Igualdad: LO 3/2007, Ley 4/2023 y III Plan"}, "T08": {"t": [8], "n": "Prevención de Riesgos Laborales"}, "T09": {"t": [9], "n": "Teoría del fuego"}, "T10": {"t": [10], "n": "Hidráulica"}, "T11-12": {"t": [11, 12], "n": "Incendios de interior y ventilación"}, "T13": {"t": [13], "n": "Incendios de vegetación"}, "T14": {"t": [14], "n": "Rescate en altura"}, "T15": {"t": [15], "n": "Riesgo eléctrico"}, "T16": {"t": [16], "n": "NRBQ"}, "T17": {"t": [17], "n": "EPI y protección respiratoria"}, "T18": {"t": [18], "n": "Equipos y herramientas de extinción"}, "T19": {"t": [19], "n": "Rescate en accidentes de tráfico (I)"}, "T20": {"t": [20], "n": "Rescate en accidentes de tráfico (II)"}, "T21": {"t": [21], "n": "Nuevas tecnologías y técnicas de conducción"}, "T22-24": {"t": [22, 23, 24], "n": "Mecánica y entretenimiento del automóvil"}, "T25": {"t": [25], "n": "Vehículos del Ayuntamiento de Madrid"}, "T26": {"t": [26], "n": "Grúas móviles y señales gestuales"}, "T27": {"t": [27], "n": "Útiles de elevación de cargas", "priv": 1}, "T28": {"t": [28], "n": "Cuestiones de seguridad vial (DGT)"}, "T29": {"t": [29], "n": "Ley de Tráfico y Código Penal"}, "T30": {"t": [30], "n": "Reglamentos de Circulación, Conductores y Vehículos"}, "T31-33": {"t": [31, 32, 33], "n": "Soporte vital básico y atención sanitaria"}, "T34": {"t": [34], "n": "Reglamento del Cuerpo y Protección Civil"}, "T35": {"t": [35], "n": "Código Técnico de la Edificación (DB-SI)"}};
const PDFT={};Object.entries(PDFS).forEach(([k,v])=>v.t.forEach(t=>PDFT[t]=k));
const PDFB='temario-pdf',PDFV=2,PJS='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const PCOL={g:'#4cd964',p:'#ff5fb0',r:'#ff3b30',y:'#ffd60a',b:'#4aa3ff',o:'#ff9f0a',k:'#1d1d1f'};
const PCN={y:'amarillo',g:'verde',b:'azul',p:'rosa',o:'naranja',r:'rojo',k:'negro'};
const PWD=[['Fino',.0022,1],['Medio',.0045,1],['Grueso',.008,1],['Marcador',.016,.38]];
let PV=null;
function pvo(){let o;try{o=JSON.parse(localStorage.getItem('tbm-pv'))}catch(e){}return Object.assign({m:'read',c:'y',st:'bg',w:1},o||{})}
let PVO=pvo();function pvoSave(){try{localStorage.setItem('tbm-pv',JSON.stringify(PVO))}catch(e){}}
function pdfLib(){return new Promise((ok,ko)=>{if(window.pdfjsLib)return ok(pdfjsLib);const sc=document.createElement('script');sc.src=PJS+'pdf.min.js';sc.onload=()=>{pdfjsLib.GlobalWorkerOptions.workerSrc=PJS+'pdf.worker.min.js';ok(pdfjsLib)};sc.onerror=ko;document.head.appendChild(sc)})}
function idb(){return new Promise((ok,ko)=>{const r=indexedDB.open('temario-pdf',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result);r.onerror=ko})}
async function idbGet(k){try{const d=await idb();return await new Promise(ok=>{const q=d.transaction('f').objectStore('f').get(k);q.onsuccess=()=>ok(q.result||null);q.onerror=()=>ok(null)})}catch(e){return null}}
async function idbPut(k,v){try{const d=await idb();await new Promise(ok=>{const t=d.transaction('f','readwrite');t.objectStore('f').put(v,k);t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function idbKeys(){try{const d=await idb();return await new Promise(ok=>{const q=d.transaction('f').objectStore('f').getAllKeys();q.onsuccess=()=>ok(q.result||[]);q.onerror=()=>ok([])})}catch(e){return []}}
async function idbClear(){try{const d=await idb();await new Promise(ok=>{const t=d.transaction('f','readwrite');t.objectStore('f').clear();t.oncomplete=ok;t.onerror=ok})}catch(e){}}
async function pdfData(key){
  const c=await idbGet(key);if(c&&c.buf&&(PDFS[key].priv||c.v===PDFV))return c.buf;
  if(!PDFS[key].priv){try{const r=await fetch('pdf/'+key+'.pdf?v='+PDFV);if(r.ok){const buf=await r.arrayBuffer();await idbPut(key,{buf,v:PDFV,at:Date.now()});return buf}}catch(e){}if(c&&c.buf)return c.buf;throw new Error('net')}
  if(!SB.u)throw new Error('login');
  const r=await SB.c.storage.from(PDFB).download(SB.u.id+'/'+key+'.pdf');
  if(r.error)throw new Error('priv');const buf=await r.data.arrayBuffer();await idbPut(key,{buf,at:Date.now()});return buf}
const pvL=()=>PV?(S.pdfh[PV.key]||[]).filter(h=>!h.del):[];
const pvK=h=>h.k||'h';
const pvCl=o=>JSON.parse(JSON.stringify(o));
async function openPdf(key,go){
  if(!key){toast('Este tema no tiene PDF');return}
  const v=$('#pdfv');v.hidden=false;document.body.classList.add('pv-open');
  $('#pv-t').textContent=PDFS[key].n;$('#pv-pt').textContent='…';$('#pv-pi').value='';$('#pv-pages').innerHTML='<div class="pv-msg">Cargando el PDF…</div>';$('#pv-panel').hidden=true;$('#pv-search').hidden=true;
  PV={key,doc:null,z:1,un:[],re:[],tp:new Map(),act:null,txt:{},q:'',hits:[],hi:-1,cur:1};pvTools();
  if(SB.u)sbSync().then(pvRedrawAll);
  PV.poll=setInterval(()=>{if(SB.u&&!PV.act&&!document.hidden&&(!SB.dirty||Date.now()-(SB.up||0)>6e4))sbSync().then(ch=>{if(ch)pvRedrawAll()})},20000);
  try{
    const [lib,buf]=await Promise.all([pdfLib(),pdfData(key)]);if(!PV||PV.key!==key)return;
    PV.doc=await lib.getDocument({data:new Uint8Array(buf.slice(0))}).promise;
    $('#pv-pt').textContent=PV.doc.numPages;
    const lp=(S.pdfp||{})[key];PV.go=go?go[0]:(lp&&lp.p||1);PV.cur=PV.go;$('#pv-pi').value=PV.go;await pvLayout();
    if(go&&go[1]){$('#pv-search').hidden=false;$('#pv-q').value=go[1];setTimeout(()=>PV&&pvSearch(go[1]),600)}
  }catch(e){
    const m=e&&e.message;$('#pv-pt').textContent='';
    $('#pv-pages').innerHTML=`<div class="pv-msg">${m==='login'?'Este PDF se guarda en tu cuenta privada. Inicia sesión con Google (en Ajustes) para verlo.':m==='priv'?'Este PDF no está publicado en la web. Súbelo una vez a tu cuenta desde <b>Ajustes → PDF del temario</b>.':'No se ha podido descargar el PDF. Comprueba la conexión (o guárdalos sin conexión desde Ajustes).'}</div>`;
  }
}
function pvClose(){if(!PV)return;clearInterval(PV.poll);if(PV.io)PV.io.disconnect();
  if(PV.doc){S.pdfp=S.pdfp||{};const o=S.pdfp[PV.key];if(!o||o.p!==PV.cur){S.pdfp[PV.key]={p:PV.cur,at:Date.now()};save()}}
  try{PV.doc&&PV.doc.destroy()}catch(e){}PV=null;$('#pdfv').hidden=true;$('#pv-tool').hidden=true;document.body.classList.remove('pv-open');if(SB.u&&SB.dirty)sbSync()}
function pvW(){return Math.min($('#pv-sc').clientWidth-16,1000)*PV.z}
async function pvLayout(){
  const box=$('#pv-pages');box.innerHTML='';if(PV.io)PV.io.disconnect();
  const W=pvW();const p1=await PV.doc.getPage(1);const v1=p1.getViewport({scale:1});
  const fr=document.createDocumentFragment();
  for(let i=1;i<=PV.doc.numPages;i++){const d=document.createElement('div');d.className='pv-pg';d.dataset.p=i;d.style.width=W+'px';d.style.height=(W*v1.height/v1.width)+'px';fr.appendChild(d)}
  box.appendChild(fr);
  PV.io=new IntersectionObserver(es=>es.forEach(e=>{const n=+e.target.dataset.p;if(e.isIntersecting)pvRender(n);else pvUnload(n)}),{root:$('#pv-sc'),rootMargin:'1200px 0px'});
  $$('#pv-pages .pv-pg').forEach(d=>PV.io.observe(d));
  if(PV.go){pvGo(PV.go);PV.go=null}
}
function pvPage(n){return $(`#pv-pages .pv-pg[data-p="${n}"]`)}
function pvGo(n,smooth){const g=pvPage(n);if(g)g.scrollIntoView({behavior:smooth?'smooth':'auto',block:'start'})}
function pvUnload(n){const d=pvPage(n);if(!d||!d.dataset.r)return;d.dataset.r='';d.innerHTML=''}
async function pvRender(n){
  const d=pvPage(n);if(!d||d.dataset.r)return;const tok=Math.random().toString(36);d.dataset.r=tok;
  const pg=await PV.doc.getPage(n);if(d.dataset.r!==tok)return;
  const W=parseFloat(d.style.width);const sc=W/pg.getViewport({scale:1}).width;const vp=pg.getViewport({scale:sc});d.style.height=vp.height+'px';
  const cv=document.createElement('canvas');const dpr=Math.min(2,window.devicePixelRatio||1);cv.width=Math.floor(vp.width*dpr);cv.height=Math.floor(vp.height*dpr);cv.style.width=vp.width+'px';cv.style.height=vp.height+'px';
  const an=document.createElementNS('http://www.w3.org/2000/svg','svg');an.setAttribute('class','pv-an');
  const tl=document.createElement('div');tl.className='textLayer';tl.style.setProperty('--scale-factor',sc);
  const pins=document.createElement('div');pins.className='pv-pins';
  d.innerHTML='';d.append(cv,an,tl,pins);
  try{await pg.render({canvasContext:cv.getContext('2d'),viewport:pg.getViewport({scale:sc*dpr})}).promise}catch(e){}
  if(d.dataset.r!==tok)return;
  try{const tc=await pg.getTextContent();if(d.dataset.r!==tok)return;await pdfjsLib.renderTextLayer({textContentSource:tc,container:tl,viewport:vp}).promise}catch(e){}
  pvDraw(n);
}
function pvRedrawAll(){if(!PV)return;$$('#pv-pages .pv-pg').forEach(d=>{if(d.dataset.r)pvDraw(+d.dataset.p)})}
function pvSvg(h,W,H){const c=PCOL[h.c]||PCOL.y,k=pvK(h);
  if(k==='h'){const st=h.st||'bg';return h.r.map(r=>{const x=r[0]*W,y=r[1]*H,w=r[2]*W,hh=r[3]*H;
    if(st==='ul')return `<rect x="${x}" y="${y+hh*.86}" width="${w}" height="${Math.max(1.6,hh*.13)}" fill="${c}" data-h="${h.id}"/>`;
    if(st==='st')return `<rect x="${x}" y="${y+hh*.46}" width="${w}" height="${Math.max(1.4,hh*.1)}" fill="${c}" data-h="${h.id}"/>`;
    return `<rect class="bg" x="${x}" y="${y}" width="${w}" height="${hh}" rx="2" fill="${c}" data-h="${h.id}"/>`}).join('')}
  if(k==='d'){const pw=PWD[h.w]||PWD[1];const p=h.pts.map((q,i)=>(i?'L':'M')+(q[0]*W).toFixed(1)+' '+(q[1]*H).toFixed(1)).join('');
    return `<path d="${p}${h.pts.length===1?'l0.1 0':''}" stroke="${c}" stroke-width="${Math.max(1,pw[1]*W)}" stroke-opacity="${pw[2]}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${pw[2]<1?'class="mk"':''}/>`}
  return ''}
function pvDraw(n){const d=pvPage(n);if(!d||!d.dataset.r)return;const an=d.querySelector('.pv-an'),pins=d.querySelector('.pv-pins');if(!an)return;
  const W=d.clientWidth,H=d.clientHeight;an.setAttribute('viewBox',`0 0 ${W} ${H}`);
  const L=pvL().filter(h=>h.p===n);
  an.innerHTML=L.map(h=>pvSvg(h,W,H)).join('')+'<g class="prev"></g>';if(PV.q)pvMarkHits(n);
  pins.innerHTML=L.map(h=>{const k=pvK(h);
    if(k==='n')return `<button class="pv-pin" data-h="${h.id}" style="left:${h.x*100}%;top:${h.y*100}%;--c:${PCOL[h.c]}" aria-label="Nota">📝</button>`;
    if(h.n&&(k==='h'||k==='d')){let x,y;if(k==='h'){const r=h.r[h.r.length-1];x=r[0]+r[2];y=r[1]}else{const q=h.pts[h.pts.length-1];x=q[0];y=q[1]}
      return `<button class="pv-pin sm" data-h="${h.id}" style="left:${x*100}%;top:${y*100}%;--c:${PCOL[h.c]}" aria-label="Ver nota">✎</button>`}
    return ''}).join('');
}
// --- guardar, deshacer, rehacer y sincronizar ---
function pvPut(h){h.at=Date.now();const L=S.pdfh[PV.key]=S.pdfh[PV.key]||[];const i=L.findIndex(x=>x.id===h.id);if(i>=0)L[i]=h;else L.push(h)}
function pvChanged(p){save();pvDraw(p);pvUR();clearTimeout(PV.st2);PV.st2=setTimeout(()=>{if(SB.u)sbSync()},2500)}
function pvDo(before,after){pvPut(after);PV.un.push([before?pvCl(before):null,pvCl(after)]);if(PV.un.length>100)PV.un.shift();PV.re=[];pvChanged(after.p)}
function pvUndo(){if(!PV)return;const x=PV.un.pop();if(!x)return;const r=x[0]?pvCl(x[0]):Object.assign(pvCl(x[1]),{del:1});pvPut(r);PV.re.push(x);pvChanged(r.p);toast('Deshecho')}
function pvRedo(){if(!PV)return;const x=PV.re.pop();if(!x)return;pvPut(pvCl(x[1]));PV.un.push(x);pvChanged(x[1].p)}
function pvUR(){if(!PV)return;$('#pv-undo').disabled=!PV.un.length;$('#pv-redo').disabled=!PV.re.length}
const pvId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const r4=v=>+(+v).toFixed(4);
// --- geometría ---
function pvMerge(rs){rs.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);const o=[];
  for(const r of rs){if(r[3]>.08||r[2]<.002)continue;const l=o[o.length-1];
    if(l&&Math.abs((l[1]+l[3]/2)-(r[1]+r[3]/2))<Math.max(l[3],r[3])*.5&&r[0]<=l[0]+l[2]+.012&&r[0]+r[2]>=l[0]-.012){const x1=Math.min(l[0],r[0]),x2=Math.max(l[0]+l[2],r[0]+r[2]),y1=Math.min(l[1],r[1]),y2=Math.max(l[1]+l[3],r[1]+r[3]);l[0]=x1;l[2]=x2-x1;l[1]=y1;l[3]=y2-y1}
    else o.push(r.slice())}
  return o.map(r=>r.map(r4))}
function pvRangeRects(rg,d){const b=d.getBoundingClientRect();return pvMerge([...rg.getClientRects()].filter(r=>r.width>1&&r.height>1&&r.top>=b.top-2&&r.bottom<=b.bottom+2).map(r=>[(r.left-b.left)/b.width,(r.top-b.top)/b.height,r.width/b.width,r.height/b.height]))}
function caretAt(x,y){if(document.caretRangeFromPoint){const r=document.caretRangeFromPoint(x,y);return r&&{n:r.startContainer,o:r.startOffset}}if(document.caretPositionFromPoint){const p=document.caretPositionFromPoint(x,y);return p&&{n:p.offsetNode,o:p.offset}}return null}
function caretNear(d,x,y){const c=caretAt(x,y);if(c&&c.n&&c.n.nodeType===3&&d.contains(c.n)&&c.n.parentElement.closest('.textLayer'))return c;
  let best=null,bd=1e9;d.querySelectorAll('.textLayer span').forEach(s=>{const t=s.firstChild;if(!t||t.nodeType!==3||!t.length)return;const r=s.getBoundingClientRect();
    const dy=y<r.top?r.top-y:y>r.bottom?y-r.bottom:0,dx=x<r.left?r.left-x:x>r.right?x-r.right:0,dd=dy*4+dx;
    if(dd<bd){bd=dd;best={n:t,o:x>=r.right?t.length:x<=r.left?0:Math.round(t.length*(x-r.left)/r.width)}}});
  return bd<40?best:null}
function pvRange(a,b){const r=document.createRange(),r2=document.createRange();const ca=Math.min(a.o,a.n.length),cb=Math.min(b.o,b.n.length);
  r.setStart(a.n,ca);r.collapse(true);r2.setStart(b.n,cb);r2.collapse(true);
  if(r.compareBoundaryPoints(Range.START_TO_START,r2)<=0)r.setEnd(b.n,cb);else{r.setStart(b.n,cb);r.setEnd(a.n,ca)}return r}
function pvHit(n,x,y,W){const tol=14/W;let best=null;
  for(const h of pvL()){if(h.p!==n)continue;const k=pvK(h);
    if(k==='h'&&h.r.some(r=>x>=r[0]-.003&&x<=r[0]+r[2]+.003&&y>=r[1]-.004&&y<=r[1]+r[3]+.004))best=h;
    else if(k==='d'){for(let i=0;i<h.pts.length;i++){const a=h.pts[i],b=h.pts[i+1]||a;const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy;let t=L2?((x-a[0])*dx+(y-a[1])*dy)/L2:0;t=Math.max(0,Math.min(1,t));
      if(Math.hypot(x-(a[0]+t*dx),y-(a[1]+t*dy))<tol+(PWD[h.w]||PWD[1])[1]/2){best=h;break}}}
    else if(k==='n'&&Math.abs(x-h.x)<tol*1.6&&Math.abs(y-h.y)<tol*1.6)best=h}
  return best}
// --- herramientas ---
function pvTools(){const m=PVO.m;$('#pdfv').dataset.m=m;
  $$('#pv-tools .pv-modes [data-m]').forEach(b=>b.classList.toggle('on',b.dataset.m===m));
  const sw=`<div class="pv-sws">${Object.keys(PCOL).map(c=>`<button class="sw${c===PVO.c?' on':''}" data-c="${c}" style="--c:${PCOL[c]}" aria-label="${PCN[c]}"></button>`).join('')}</div>`;
  let o='';
  if(m==='read')o='<span class="pv-hint">Selecciona texto para subrayarlo · toca un subrayado o un dibujo para editarlo</span>';
  else if(m==='hl')o=sw+'<span class="pv-hint">Verde: lo preguntable. Rosa: cifras y plazos. Rojo: leyes y artículos.</span>'+`<div class="pv-seg">${[['bg','Fondo'],['ul','Subrayar'],['st','Tachar']].map(([k,t])=>`<button data-st="${k}" class="${PVO.st===k?'on':''}">${t}</button>`).join('')}</div>`;
  else if(m==='pen')o=sw+`<div class="pv-seg">${PWD.map((w,i)=>`<button data-w="${i}" class="${PVO.w===i?'on':''}">${w[0]}</button>`).join('')}</div>`;
  else if(m==='note')o=sw+'<span class="pv-hint">Toca donde quieras pegar la nota</span>';
  else o='<span class="pv-hint">Toca o arrastra sobre lo que quieras borrar</span>';
  $('#pv-opts').innerHTML=o;pvUR()}
$('#pv-tools').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!PV)return;
  if(b.dataset.m){PVO.m=b.dataset.m;if(PVO.m!=='read')getSelection().removeAllRanges();$('#pv-tool').hidden=true}
  else if(b.dataset.c)PVO.c=b.dataset.c;else if(b.dataset.st)PVO.st=b.dataset.st;else if(b.dataset.w)PVO.w=+b.dataset.w;
  else if(b.id==='pv-undo')return pvUndo();else if(b.id==='pv-redo')return pvRedo();else return;
  pvoSave();pvTools()});
// --- dibujo con el dedo, el ratón o el lápiz ---
const pvRel=(A,x,y)=>[(x-A.b.left)/A.b.width,(y-A.b.top)/A.b.height];
function pvCancel(){if(!PV||!PV.act)return;const d=PV.act.d.querySelector('.prev');if(d)d.innerHTML='';PV.act=null}
const pg$=$('#pv-pages');
pg$.addEventListener('pointerdown',e=>{if(!PV||!PV.doc)return;
  if(e.pointerType==='touch'){PV.tp.set(e.pointerId,[e.clientX,e.clientY]);if(PV.tp.size>=2){pvCancel();return}}
  if(e.target.closest('.pv-pin'))return;
  const d=e.target.closest('.pv-pg');if(!d||!d.dataset.r)return;const m=PVO.m;if(m==='read')return;
  e.preventDefault();try{d.setPointerCapture(e.pointerId)}catch(_){}
  const A=PV.act={m,d,p:+d.dataset.p,b:d.getBoundingClientRect(),id:e.pointerId,x0:e.clientX,y0:e.clientY};
  if(m==='pen')A.pts=[pvRel(A,e.clientX,e.clientY)];
  if(m==='hl')A.c0=caretNear(d,e.clientX,e.clientY);
  if(m==='erase')pvEraseAt(A,e.clientX,e.clientY)});
pg$.addEventListener('pointermove',e=>{if(!PV)return;
  if(e.pointerType==='touch'&&PV.tp.has(e.pointerId)){const o=PV.tp.get(e.pointerId);PV.tp.set(e.pointerId,[e.clientX,e.clientY]);
    if(PV.tp.size>=2&&PVO.m!=='read'){const sc=$('#pv-sc');sc.scrollTop-=(e.clientY-o[1])/PV.tp.size;sc.scrollLeft-=(e.clientX-o[0])/PV.tp.size;return}}
  const A=PV.act;if(!A||A.id!==e.pointerId)return;const pv=A.d.querySelector('.prev');const W=A.b.width,H=A.b.height;
  if(A.m==='pen'){const q=pvRel(A,e.clientX,e.clientY),l=A.pts[A.pts.length-1];if(Math.hypot(q[0]-l[0],q[1]-l[1])>.0025)A.pts.push(q);
    pv.innerHTML=pvSvg({k:'d',c:PVO.c,w:PVO.w,pts:A.pts},W,H)}
  else if(A.m==='hl'){const c1=caretNear(A.d,e.clientX,e.clientY);
    if(A.c0&&c1){A.rg=pvRange(A.c0,c1);A.r=pvRangeRects(A.rg,A.d)}
    else{const a=pvRel(A,A.x0,A.y0),b=pvRel(A,e.clientX,e.clientY);A.rg=null;A.r=[[Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.abs(a[0]-b[0]),Math.abs(a[1]-b[1])].map(r4)]}
    pv.innerHTML=pvSvg({k:'h',c:PVO.c,st:PVO.st,r:A.r},W,H)}
  else if(A.m==='erase')pvEraseAt(A,e.clientX,e.clientY)});
function pvUp(e){if(!PV)return;PV.tp.delete(e.pointerId);const A=PV.act;if(!A||A.id!==e.pointerId)return;PV.act=null;const pv=A.d.querySelector('.prev');if(pv)pv.innerHTML='';
  if(e.type==='pointercancel')return;
  if(A.m==='pen'&&A.pts.length){pvDo(null,{id:pvId(),k:'d',p:A.p,c:PVO.c,w:PVO.w,pts:A.pts.map(q=>q.map(r4))})}
  else if(A.m==='hl'&&A.r&&A.r.length&&(A.r[0][2]>.004||A.r.length>1)){const t=A.rg?A.rg.toString().replace(/\s+/g,' ').trim().slice(0,600):'';pvDo(null,{id:pvId(),k:'h',p:A.p,c:PVO.c,st:PVO.st,r:A.r,t})}
  else if(A.m==='note'&&Math.hypot(e.clientX-A.x0,e.clientY-A.y0)<12){const q=pvRel(A,e.clientX,e.clientY);pvEdit({id:pvId(),k:'n',p:A.p,x:r4(q[0]),y:r4(q[1]),c:PVO.c,n:''},true)}}
pg$.addEventListener('pointerup',pvUp);pg$.addEventListener('pointercancel',pvUp);
function pvEraseAt(A,cx,cy){const q=pvRel(A,cx,cy);const h=pvHit(A.p,q[0],q[1],A.b.width);if(h){const b=pvCl(h);h.del=1;pvDo(b,h)}}
// --- selección de texto (modo leer) ---
function pvSel(){const s=getSelection();if(!s||s.isCollapsed||!s.rangeCount||!PV)return null;const rg=s.getRangeAt(0);const el=rg.startContainer.nodeType===1?rg.startContainer:rg.startContainer.parentElement;
  const d=el&&el.closest('.pv-pg');if(!d)return null;const rs=pvRangeRects(rg,d);if(!rs.length)return null;return {p:+d.dataset.p,r:rs,t:s.toString().replace(/\s+/g,' ').trim().slice(0,600),rect:rg.getBoundingClientRect()}}
function pvToolShow(){const t=$('#pv-tool');if(!PV||PVO.m!=='read'){t.hidden=true;return}const x=pvSel();if(!x){t.hidden=true;return}PV.sel=x;
  t.innerHTML=Object.keys(PCOL).filter(c=>c!=='k').map(c=>`<button class="sw" data-c="${c}" style="--c:${PCOL[c]}" aria-label="${PCN[c]}"></button>`).join('')+
    `<span class="sep"></span><button data-st="ul" title="Subrayar">U̲</button><button data-st="st" title="Tachar">S̶</button><button data-act="note">+ Nota</button><button data-act="copy">Copiar</button>`;
  t.hidden=false;let top=x.rect.top-58;if(top<64)top=x.rect.bottom+12;top=Math.max(64,Math.min(innerHeight-130,top));t.style.top=top+'px';
  t.style.left=Math.max(8,Math.min(innerWidth-t.offsetWidth-8,x.rect.left+x.rect.width/2-t.offsetWidth/2))+'px'}
function pvAddSel(c,st,note){const x=PV.sel;if(!x)return;const h={id:pvId(),k:'h',p:x.p,r:x.r,t:x.t,c,st:st||'bg',n:''};pvDo(null,h);getSelection().removeAllRanges();$('#pv-tool').hidden=true;if(note)pvEdit(h)}
document.addEventListener('selectionchange',()=>{if(PV){clearTimeout(PV.ss);PV.ss=setTimeout(pvToolShow,250)}});
$('#pv-tool').addEventListener('pointerdown',e=>e.preventDefault());
$('#pv-tool').onclick=e=>{const b=e.target.closest('button');if(!b||!PV)return;
  if(b.dataset.c)pvAddSel(b.dataset.c,PVO.st==='bg'?'bg':'bg');else if(b.dataset.st)pvAddSel(PVO.c==='k'?'r':PVO.c,b.dataset.st);
  else if(b.dataset.act==='note')pvAddSel(PVO.c==='k'?'y':PVO.c,'bg',1);
  else if(b.dataset.act==='copy'){navigator.clipboard&&navigator.clipboard.writeText(PV.sel.t);toast('Texto copiado');getSelection().removeAllRanges();$('#pv-tool').hidden=true}};
pg$.addEventListener('click',e=>{if(!PV)return;const pin=e.target.closest('.pv-pin');
  if(pin){const h=pvL().find(x=>x.id===pin.dataset.h);if(!h)return;if(PVO.m==='erase'){const b=pvCl(h);h.del=1;pvDo(b,h)}else pvEdit(h);return}
  if(PVO.m!=='read')return;const s=getSelection();if(s&&!s.isCollapsed)return;
  const d=e.target.closest('.pv-pg');if(!d)return;const b=d.getBoundingClientRect();const h=pvHit(+d.dataset.p,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height,b.width);if(h)pvEdit(h)});
// --- editor de un subrayado, dibujo o nota ---
function pvEdit(h,isNew){const P=$('#pv-panel');P.hidden=false;const k=pvK(h);const e=pvCl(h);
  const ttl=k==='h'?'Subrayado':k==='d'?'Dibujo':'Nota';
  P.innerHTML=`<div class="pv-card"><div class="row between"><b>${ttl} · pág. ${h.p}</b><button class="x" id="pe-x" aria-label="Cerrar">✕</button></div>
  ${k==='h'&&h.t?`<p class="pv-q" style="--c:${PCOL[h.c]}">${esc(h.t)}</p>`:''}
  <div class="pv-sws">${Object.keys(PCOL).map(c=>`<button class="sw${c===e.c?' on':''}" data-c="${c}" style="--c:${PCOL[c]}" aria-label="${PCN[c]}"></button>`).join('')}</div>
  ${k==='h'?`<div class="pv-seg">${[['bg','Fondo'],['ul','Subrayar'],['st','Tachar']].map(([s,t])=>`<button data-st="${s}" class="${(e.st||'bg')===s?'on':''}">${t}</button>`).join('')}</div>`:''}
  ${k==='d'?`<div class="pv-seg">${PWD.map((w,i)=>`<button data-w="${i}" class="${(e.w??1)===i?'on':''}">${w[0]}</button>`).join('')}</div>`:''}
  <textarea id="pe-n" placeholder="${k==='n'?'Escribe la nota…':'Añade una nota (opcional)…'}">${esc(h.n||'')}</textarea>
  <div class="row between">${isNew?'<span></span>':'<button class="btn small danger-l" id="pe-del">Borrar</button>'}<div class="row">${k==='h'&&h.t?'<button class="btn small" id="pe-cp">Copiar texto</button>':''}<button class="btn small primary" id="pe-ok">Guardar</button></div></div></div>`;
  P.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{e.c=b.dataset.c;P.querySelectorAll('[data-c]').forEach(x=>x.classList.toggle('on',x===b))});
  P.querySelectorAll('[data-st]').forEach(b=>b.onclick=()=>{e.st=b.dataset.st;P.querySelectorAll('[data-st]').forEach(x=>x.classList.toggle('on',x===b))});
  P.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{e.w=+b.dataset.w;P.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b))});
  $('#pe-x').onclick=()=>P.hidden=true;
  if($('#pe-cp'))$('#pe-cp').onclick=()=>{navigator.clipboard&&navigator.clipboard.writeText(h.t);toast('Texto copiado')};
  $('#pe-ok').onclick=()=>{e.n=$('#pe-n').value.trim();P.hidden=true;if(k==='n'&&!e.n){if(!isNew){const b=pvCl(h);e.del=1;pvDo(b,e)}return}pvDo(isNew?null:h,e)};
  if($('#pe-del'))$('#pe-del').onclick=()=>{e.del=1;pvDo(h,e);P.hidden=true};
  if(k==='n'||isNew)setTimeout(()=>$('#pe-n').focus(),50)}
// --- lista de subrayados y notas ---
function pvNotes(f){const P=$('#pv-panel');f=f||'all';const A=pvL().sort((a,b)=>a.p-b.p||(a.r?a.r[0][1]:a.y||0)-(b.r?b.r[0][1]:b.y||0));const L=A.filter(h=>f==='all'||(f==='n'?h.n:h.c===f));
  const used=[...new Set(A.map(h=>h.c))];
  P.hidden=false;P.innerHTML=`<div class="pv-card"><div class="row between"><b>Subrayados y notas (${A.length})</b><button class="x" id="pn-x" aria-label="Cerrar">✕</button></div>
  ${A.length?`<div class="pv-filt"><button data-f="all" class="${f==='all'?'on':''}">Todo</button><button data-f="n" class="${f==='n'?'on':''}">Con nota</button>${used.map(c=>`<button data-f="${c}" class="${f===c?'on':''}"><i style="background:${PCOL[c]}"></i>${PCN[c]}</button>`).join('')}</div>`:''}
  <div class="pv-lst">${L.length?L.map(h=>{const k=pvK(h);return `<button class="pv-it" data-go="${h.p}" data-h="${h.id}"><span class="dot" style="background:${PCOL[h.c]}"></span><span><small>pág. ${h.p}${k==='d'?' · dibujo':k==='n'?' · nota':h.st==='ul'?' · subrayado':h.st==='st'?' · tachado':''}</small>${k==='h'&&h.t?'<br>'+esc(h.t.slice(0,160)):''}${h.n?`<em>📝 ${esc(h.n)}</em>`:''}</span></button>`}).join(''):'<p class="note">Aún no hay nada. Usa 🖍 para subrayar (o selecciona texto), ✏️ para dibujar y 📝 para pegar notas.</p>'}</div>
  ${A.length?'<button class="btn small" id="pn-cp">Copiar todo como texto</button>':''}</div>`;
  $('#pn-x').onclick=()=>P.hidden=true;
  P.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>pvNotes(b.dataset.f));
  P.querySelectorAll('.pv-it').forEach(b=>b.onclick=()=>{P.hidden=true;pvGo(+b.dataset.go,true)});
  if($('#pn-cp'))$('#pn-cp').onclick=()=>{const t=`${PDFS[PV.key].n}\n\n`+A.map(h=>{const k=pvK(h);return `· Pág. ${h.p} (${PCN[h.c]})${k==='h'&&h.t?': «'+h.t+'»':k==='d'?': dibujo':''}${h.n?'\n   Nota: '+h.n:''}`}).join('\n');navigator.clipboard&&navigator.clipboard.writeText(t);toast('Copiado al portapapeles')}}
// --- buscar en el PDF ---
async function pvPageTxt(n){if(PV.txt[n]==null){const pg=await PV.doc.getPage(n);const tc=await pg.getTextContent();PV.txt[n]=nrm(tc.items.map(i=>i.str).join(' '))}return PV.txt[n]}
async function pvSearch(q){q=nrm(q.trim());PV.q=q;PV.hits=[];PV.hi=-1;$$('#pv-pages .pv-an .hits').forEach(g=>g.innerHTML='');
  if(q.length<2){$('#pv-qn').textContent='';return}$('#pv-qn').textContent='Buscando…';const tok=PV.qt=Math.random();
  for(let n=1;n<=PV.doc.numPages;n++){const t=await pvPageTxt(n);if(PV.qt!==tok)return;let i=t.indexOf(q),c=0;while(i>=0){PV.hits.push(n);c++;i=t.indexOf(q,i+q.length)}}
  $$('#pv-pages .pv-pg').forEach(d=>{if(d.dataset.r)pvMarkHits(+d.dataset.p)});
  if(!PV.hits.length){$('#pv-qn').textContent='0 resultados';return}const k=PV.hits.findIndex(p=>p>=PV.cur);pvHitGo(k<0?0:k)}
function pvMarkHits(n){const d=pvPage(n);if(!d||!d.dataset.r)return;const an=d.querySelector('.pv-an');if(!an)return;let g=an.querySelector('.hits');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('class','hits');an.prepend(g)}
  if(!PV.q){g.innerHTML='';return}const b=d.getBoundingClientRect(),sx=d.clientWidth/b.width,sy=d.clientHeight/b.height;let o='',k=0;
  d.querySelectorAll('.textLayer span').forEach(s=>{const t=s.firstChild;if(!t||t.nodeType!==3)return;const nt=nrm(t.data);let i=nt.indexOf(PV.q);
    while(i>=0&&i+PV.q.length<=t.length){const rg=document.createRange();rg.setStart(t,i);rg.setEnd(t,i+PV.q.length);
      const sr=s.getBoundingClientRect();[...rg.getClientRects()].forEach(r0=>{const l=Math.max(r0.left,sr.left),rr=Math.min(r0.right,sr.right);if(rr-l<1)return;const r={left:l,width:Math.min(rr-l,PV.q.length*r0.height*.62),top:r0.top,height:r0.height};o+=`<rect class="pvhit" data-k="${k}" x="${(r.left-b.left)*sx}" y="${(r.top-b.top)*sy}" width="${r.width*sx}" height="${r.height*sy}" rx="2"/>`});k++;i=nt.indexOf(PV.q,i+PV.q.length)}});
  g.innerHTML=o}
function pvHitGo(i){if(!PV.hits.length)return;PV.hi=(i+PV.hits.length)%PV.hits.length;const n=PV.hits[PV.hi];$('#pv-qn').textContent=`${PV.hi+1}/${PV.hits.length}`;
  let k=0;for(let j=0;j<PV.hi;j++)if(PV.hits[j]===n)k++;
  pvGo(n);setTimeout(()=>{const d=pvPage(n);if(!d)return;pvMarkHits(n);$$('#pv-pages rect.pvhit.cur').forEach(s=>s.classList.remove('cur'));const hs=[...d.querySelectorAll('rect.pvhit')];const ks=[...new Set(hs.map(h=>h.dataset.k))];const kk=ks[Math.min(k,ks.length-1)];const cur=hs.filter(h=>h.dataset.k===kk);cur.forEach(h=>h.classList.add('cur'));if(cur[0]){const sc=$('#pv-sc'),r=cur[0].getBoundingClientRect(),rs=sc.getBoundingClientRect();sc.scrollTop+=r.top-rs.top-rs.height/3}},450)}
$('#pv-find').onclick=()=>{if(!PV||!PV.doc)return;const s=$('#pv-search');s.hidden=!s.hidden;if(!s.hidden)$('#pv-q').focus();else{$('#pv-q').value='';pvSearch('')}};
$('#pv-q').oninput=e=>{clearTimeout(PV.qd);PV.qd=setTimeout(()=>pvSearch(e.target.value),350)};
$('#pv-q').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();pvHitGo(PV.hi+(e.shiftKey?-1:1))}};
$('#pv-qd').onclick=()=>pvHitGo(PV.hi+1);$('#pv-qp').onclick=()=>pvHitGo(PV.hi-1);
$('#pv-qx').onclick=()=>{$('#pv-search').hidden=true;$('#pv-q').value='';pvSearch('')};
// --- navegación y zoom ---
$('#pv-sc').addEventListener('scroll',()=>{if(!PV||!PV.doc||PV.sr)return;PV.sr=requestAnimationFrame(()=>{PV.sr=0;const sc=$('#pv-sc');const mid=sc.scrollTop+sc.clientHeight/2;
  let n=1;for(const d of $$('#pv-pages .pv-pg')){if(d.offsetTop<=mid)n=+d.dataset.p;else break}if(n!==PV.cur){PV.cur=n;if(document.activeElement!==$('#pv-pi'))$('#pv-pi').value=n}})},{passive:true});
$('#pv-pi').onchange=e=>{if(!PV||!PV.doc)return;const n=Math.max(1,Math.min(PV.doc.numPages,parseInt(e.target.value)||1));e.target.value=n;pvGo(n);e.target.blur()};
function pvZoom(z){if(!PV||!PV.doc)return;PV.go=PV.cur;PV.z=Math.max(.5,Math.min(3,z));pvLayout()}
$('#pv-x').onclick=pvClose;
$('#pv-zp').onclick=()=>PV&&pvZoom(PV.z+.25);
$('#pv-zm').onclick=()=>PV&&pvZoom(PV.z-.25);
$('#pv-notes').onclick=()=>PV&&pvNotes();
$('#pv-sc').addEventListener('wheel',e=>{if(PV&&(e.ctrlKey||e.metaKey)){e.preventDefault();clearTimeout(PV.wz);PV.zt=(PV.zt||PV.z)*(e.deltaY<0?1.08:.93);PV.wz=setTimeout(()=>{pvZoom(PV.zt);PV.zt=0},180)}},{passive:false});
let pvRs;addEventListener('resize',()=>{if(!PV||!PV.doc)return;clearTimeout(pvRs);pvRs=setTimeout(()=>{PV.go=PV.cur;pvLayout()},300)});
document.addEventListener('keydown',e=>{if(!PV)return;const ty=/INPUT|TEXTAREA/.test(e.target.tagName);
  if(e.key==='Escape'&&!ty){if(!$('#pv-panel').hidden)$('#pv-panel').hidden=true;else pvClose();return}
  if(ty)return;const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?pvRedo():pvUndo();return}
  if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();pvRedo();return}
  if((e.ctrlKey||e.metaKey)&&k==='f'){e.preventDefault();$('#pv-search').hidden=false;$('#pv-q').focus();return}
  const mm={v:'read',h:'hl',p:'pen',n:'note',e:'erase'}[k];if(mm&&!e.ctrlKey&&!e.metaKey){PVO.m=mm;pvoSave();pvTools()}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-pdf]');if(!b)return;e.preventDefault();e.stopPropagation();const c=CBI[b.dataset.pdf];if(c)openPdf(PDFT[c.tema],typeof CPG!=='undefined'&&CPG[c.id]||null)},true);
// --- Ajustes: guardar sin conexión y PDF privados ---
async function renderPdfSet(){
  const el=$('#set-pdf');if(!el)return;const keys=Object.keys(PDFS),pub=keys.filter(k=>!PDFS[k].priv),priv=keys.filter(k=>PDFS[k].priv);
  const have=new Set(await idbKeys());const off=pub.filter(k=>have.has(k)).length;
  let cloud=new Set();if(SB.u&&priv.length){try{const r=await SB.c.storage.from(PDFB).list(SB.u.id,{limit:100});(r.data||[]).forEach(f=>cloud.add(f.name.replace(/\.pdf$/,'')))}catch(e){}}
  el.innerHTML=`<p>Los PDF de los temas ya vienen con la app: se abren desde cada tema del Temario (pestaña <b>PDF</b> de cada tema). Tus subrayados, dibujos y notas se guardan en tu cuenta y se sincronizan entre dispositivos.</p>
  <p><b>${off} de ${pub.length}</b> PDF guardados en este dispositivo. Las tarjetas y las preguntas ya funcionan siempre sin conexión.</p>
  <div class="row"><button class="btn small" id="pdf-all">Guardar PDF y dibujos (unos 150 MB)</button><button class="btn small" id="pdf-clr">Liberar espacio</button></div>
  ${priv.length?`<p class="note" style="margin-top:12px">${priv.map(k=>'Tema '+PDFS[k].t.join('-')).join(', ')}: este PDF no se publica en la web (es material propio de una academia). Se guarda solo en tu cuenta privada: súbelo una vez desde aquí${SB.u?'':' (inicia sesión primero)'}. ${priv.map(k=>`${k}: ${cloud.has(k)?'subido':'sin subir'}`).join(', ')}</p>${SB.u?'<button class="btn small" id="pdf-up">Subir PDF privado…</button>':''}`:''}
  <p class="note" id="pdf-msg"></p>`;
  $('#pdf-all').onclick=async()=>{const b=$('#pdf-all');b.disabled=true;let i=0,mal=0;
    // el visor de PDF y los dibujos de las tarjetas los guarda sw.js al pedirlos
    $('#pdf-msg').textContent='Guardando los dibujos de las tarjetas…';
    await Promise.all([pdfLib(),fetch(PJS+'pdf.worker.min.js'),...[...new Set(CARDS.map(c=>c.i).filter(Boolean))].map(u=>fetch(u))].map(x=>Promise.resolve(x).catch(()=>{mal++})));
    for(const k of pub){i++;$('#pdf-msg').textContent=`Descargando ${k} (${i}/${pub.length})…`;const c=await idbGet(k);if(c&&c.v===PDFV)continue;
      try{const r=await fetch('pdf/'+k+'.pdf?v='+PDFV);if(r.ok)await idbPut(k,{buf:await r.arrayBuffer(),v:PDFV,at:Date.now()});else mal++}catch(e){mal++}}
    toast(mal?'Algo no se ha podido guardar: inténtalo otra vez con conexión':'Todo guardado para usarlo sin conexión');renderPdfSet()};
  $('#pdf-clr').onclick=async()=>{await idbClear();toast('Espacio liberado');renderPdfSet()};
  if($('#pdf-up'))$('#pdf-up').onclick=()=>$('#pdf-in').click();
}
$('#pdf-in').onchange=async e=>{const fs=[...e.target.files];e.target.value='';if(!SB.u||!fs.length)return;let ok=0,bad=[];
  for(const f of fs){const k=f.name.replace(/\.pdf$/i,'').toUpperCase();if(!PDFS[k]||!PDFS[k].priv){bad.push(f.name);continue}
    const r=await SB.c.storage.from(PDFB).upload(SB.u.id+'/'+k+'.pdf',f,{upsert:true,contentType:'application/pdf'});
    if(r.error)bad.push(f.name+' ('+r.error.message+')');else{ok++;await idbPut(k,{buf:await f.arrayBuffer(),at:Date.now()})}}
  toast(`${ok} PDF subidos`);renderPdfSet().then(()=>{if(bad.length)$('#pdf-msg').textContent='No se subieron: '+bad.join(', ')})};

// ---------- estadísticas de tiempo ----------
let STM=null,SDAY=null;
const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const dKey=(y,m,dd)=>Math.round(Date.UTC(y,m,dd)/86400000);
const dParts=d=>{const x=new Date(d*86400000);return {y:x.getUTCFullYear(),m:x.getUTCMonth(),dd:x.getUTCDate(),wd:(x.getUTCDay()+6)%7}};
const dLabel=d=>{const p=dParts(d);return `${p.dd} de ${MESES[p.m]} de ${p.y}`};
function sumDays(a,b){let s=0;for(let d=a;d<=b;d++)s+=daySecs(d);return s}
function activeDays(){return Object.keys(S.time||{}).map(Number).filter(d=>daySecs(d)>0).sort((a,b)=>a-b)}
function lvl(m){return m<=0?0:m<30?1:m<60?2:m<120?3:4}
const minsOf=s=>Math.round(s/60);
function renderStats(){
  const t0=today(),pt=dParts(t0);
  if(!STM)STM={y:pt.y,m:pt.m};
  const act=activeDays(),first=act.length?act[0]:t0;
  const tot=act.reduce((a,d)=>a+daySecs(d),0);
  const wkS=sumDays(t0-6,t0);
  const mStart=dKey(pt.y,pt.m,1),mDays=t0-mStart+1;
  const monS=sumDays(mStart,t0);
  const weeks=Math.max(1,(t0-first+1)/7);
  const avg=(s,n)=>n?fmtMin(minsOf(s/n)):'–';
  $('#st-sub').textContent=SB.u?'Guardado en tu cuenta de Google':'Solo en este navegador. Inicia sesión con Google para guardarlo en tu cuenta.';
  const kpi=(v,l)=>`<div class="st-kpi"><b>${v}</b><span>${l}</span></div>`;
  let h=`<div class="st-kpis">${kpi(fmtMin(minOf(t0)),'hoy')}${kpi(fmtMin(minsOf(wkS)),'últimos 7 días')}${kpi(fmtMin(minsOf(monS)),'este mes')}${kpi(fmtMin(minsOf(tot)),'total')}</div>`;
  h+=`<div class="st-kpis">${kpi(avg(tot,act.length),'media por día con estudio')}${kpi(avg(monS,mDays),'media diaria este mes (incluye días sin estudio)')}${kpi(avg(tot,weeks),'media semanal desde el primer día')}${kpi(act.length,'días con estudio')}</div>`;
  // gráfico de los últimos 30 días
  const last=[];for(let k=29;k>=0;k--)last.push(t0-k);
  const mx=Math.max(60,...last.map(d=>minOf(d)));
  h+=`<h3 class="st-h">Últimos 30 días</h3><div class="st-bars">${last.map((d,k)=>{const m=minOf(d);return `<div class="st-bar" title="${dLabel(d)}: ${fmtMin(m)}"><i style="height:${Math.round(100*m/mx)}%"></i><em>${k%5===0?dParts(d).dd:''}</em></div>`}).join('')}</div>`;
  // calendario del mes elegido
  const dim=dKey(STM.y,STM.m+1,0)-dKey(STM.y,STM.m,1)+1;
  const off=dParts(dKey(STM.y,STM.m,1)).wd;
  const canNext=(STM.y*12+STM.m)<(pt.y*12+pt.m);
  h+=`<div class="st-nav"><button class="btn small" data-act="prev">‹ Mes anterior</button><b>${MESES[STM.m]} ${STM.y}</b><button class="btn small" data-act="next" ${canNext?'':'disabled'}>Mes siguiente ›</button></div>`;
  h+=`<div class="st-cal">${['L','M','X','J','V','S','D'].map(x=>`<span class="st-wd">${x}</span>`).join('')}`;
  for(let i=0;i<off;i++)h+=`<span></span>`;
  for(let dd=1;dd<=dim;dd++){const d=dKey(STM.y,STM.m,dd),m=minOf(d);
    h+=`<button class="st-cell l${lvl(m)}${d===t0?' today':''}${SDAY===d?' sel':''}" data-day="${d}" ${d>t0?'disabled':''}>${dd}</button>`}
  h+=`</div>`;
  // detalle del día elegido (por defecto hoy si estamos en este mes)
  const sd=SDAY!=null?SDAY:(STM.y===pt.y&&STM.m===pt.m?t0:null);
  if(sd!=null){const o=daySplit(sd);
    h+=`<div class="st-day"><b>${dLabel(sd)}</b><div class="st-split"><span>Hoy <b>${fmtMin(minsOf(o.h))}</b></span><span>Test <b>${fmtMin(minsOf(o.t))}</b></span><span>Practicar <b>${fmtMin(minsOf(o.p))}</b></span><span>Total <b>${fmtMin(minOf(sd))}</b></span></div></div>`}
  // lista día a día del mes elegido
  const mAct=act.filter(d=>{const p=dParts(d);return p.y===STM.y&&p.m===STM.m}).reverse();
  h+=`<h3 class="st-h">Día a día en ${MESES[STM.m]} de ${STM.y}</h3>`;
  h+=mAct.length?`<div class="st-list">${mAct.map(d=>{const o=daySplit(d);return `<div class="row between st-row" data-day="${d}"><span>${dParts(d).dd} ${MESES[STM.m].slice(0,3)}</span><span class="st-mini">Hoy ${minsOf(o.h)}, test ${minsOf(o.t)} y practicar ${minsOf(o.p)} min</span><b>${fmtMin(minOf(d))}</b></div>`}).join('')}</div>`:`<p class="note">Sin estudio registrado este mes.</p>`;
  // resumen por mes (todos los meses con estudio)
  const byM={};act.forEach(d=>{const p=dParts(d),k=p.y*12+p.m;(byM[k]=byM[k]||{y:p.y,m:p.m,s:0,n:0});byM[k].s+=daySecs(d);byM[k].n++});
  const ms=Object.values(byM).sort((a,b)=>(b.y*12+b.m)-(a.y*12+a.m));
  h+=`<h3 class="st-h">Por mes</h3>`+(ms.length?`<div class="st-list">${ms.map(x=>`<div class="row between st-row" data-m="${x.y}-${x.m}"><span>${MESES[x.m]} ${x.y}</span><span class="st-mini">${x.n} días, media de ${fmtMin(minsOf(x.s/x.n))} por día</span><b>${fmtMin(minsOf(x.s))}</b></div>`).join('')}</div>`:'<p class="note">Todavía no hay tiempo registrado.</p>');
  $('#st-body').innerHTML=h;
}
$('#st-body').onclick=e=>{const t=e.target.closest('[data-act],[data-day],[data-m]');if(!t||t.disabled)return;
  if(t.dataset.act){const dl=t.dataset.act==='prev'?-1:1;let y=STM.y,m=STM.m+dl;if(m<0){m=11;y--}if(m>11){m=0;y++}STM={y,m};SDAY=null}
  else if(t.dataset.day){SDAY=+t.dataset.day}
  else if(t.dataset.m){const [y,m]=t.dataset.m.split('-').map(Number);STM={y,m};SDAY=null}
  renderStats()};
$('#st-back').onclick=()=>go('prog');
$('#b-study').onclick=()=>{const P=blockPlan();if(SES||P.nr||P.nl)startStudy();else moreBlock()};
$('#st-exit').onclick=exitStudy;
$$('[data-npd]').forEach(b=>b.onclick=()=>{S.set.npd=Math.max(1,Math.min(30,S.set.npd+ +b.dataset.npd));save();renderHome();renderSet()});
$('#cele-x').onclick=()=>{$('#cele').hidden=true};
$('#cele-more').onclick=()=>{$('#cele').hidden=true;moreBlock()};
function moreBlock(){const P=blockPlan();if(!P.nr&&!P.nl){if(vuN()>1&&vuPending().length){startStudy({adv:1});return}if(CARDS.some(c=>!cs(c.id))){S.daily.extra+=Math.max(3,Math.round(P.B/T_NEW));save()}else{startStudy({free:true});return}}startStudy()}
$('#tt-all').onclick=()=>{T.forEach(t=>TT.sel.add(t.id));renderTestSetup()};
$('#tt-none').onclick=()=>{TT.sel.clear();renderTestSetup()};
$$('#tt-src button').forEach(b=>b.onclick=()=>{TT.src=b.dataset.v;renderTestSetup()});
$$('#tt-dif button').forEach(b=>b.onclick=()=>{TT.dif=b.dataset.v;renderTestSetup()});
$$('#tt-mode button').forEach(b=>b.onclick=()=>{TT.mode=b.dataset.v;renderTestSetup()});
$('#tt-time').onclick=()=>{TT.time=!TT.time;renderTestSetup()};
$$('[data-tn]').forEach(b=>b.onclick=()=>{const av=testPool().length;TT.n=Math.max(5,Math.min(90,Math.min(av||90,TT.n+ +b.dataset.tn)));if(+b.dataset.tn>0&&TT.n>av)TT.n=av;renderTestSetup()});
$('#tt-go').onclick=()=>{if(TR&&!TR.done){confirmDrop(()=>$('#tt-go').click());return}TRBACK='test';startTest(false)};
$('#tt-sim').onclick=()=>{if(TR&&!TR.done){confirmDrop(()=>$('#tt-sim').click());return}TRBACK='pl';showView('test');renderTestSetup();startTest(true)};
function leaveTest(){if(!TR||TR.done){closeTest();return}
  if(!TR.items.some(x=>x.a!==null)){closeTest();return}
  const d=dlg(`<div class="rep-box" role="dialog" aria-label="Salir del test"><b>¿Salir del ${TR.sim?'simulacro':'test'}?</b><p class="note">Llevas ${TR.items.filter(x=>x.a!==null).length} de ${TR.items.length} contestadas. Si lo dejas para luego, el reloj se para y lo encuentras en Hoy y en Practicar.</p>
    <div class="col"><button class="btn primary" id="lt-p">Dejarlo para luego</button><button class="btn" id="lt-c">Corregir lo que llevo</button><button class="btn" id="lt-x">Descartarlo</button><button class="btn" id="lt-n">Seguir con el test</button></div></div>`);
  $('#lt-n').onclick=()=>d.remove();$('#lt-p').onclick=()=>{d.remove();pauseTest();const b=TRBACK==='test'?'pl':TRBACK;go(b)};
  $('#lt-c').onclick=()=>{d.remove();endTest()};$('#lt-x').onclick=()=>{d.remove();closeTest()}}
$('#tr-exit').onclick=leaveTest;
TR=loadTR();
$('#set-exm').onchange=$('#set-exy').onchange=()=>{S.set.exam=$('#set-exy').value+'-'+$('#set-exm').value;save();renderSet();renderHome()};
$$('#set-hy button').forEach(b=>b.onclick=()=>{S.set.hy=+b.dataset.v;save();renderSet()});
$$('#set-theme button').forEach(b=>b.onclick=()=>{S.set.theme=b.dataset.v;save();applyTheme();renderSet()});
$$('#set-vf button').forEach(b=>b.onclick=()=>{S.set.vf=+b.dataset.v;save();renderSet()});
$$('#set-pre button').forEach(b=>b.onclick=()=>{S.set.pre=+b.dataset.v;save();renderSet()});
$$('#set-min button').forEach(b=>b.onclick=()=>{S.set.min=+b.dataset.v;save();renderSet()});
$$('#set-rf button').forEach(b=>b.onclick=()=>{S.set.rf=b.dataset.v;save();renderSet()});
$('#set-exp').onclick=async()=>{const box=$('#set-box');box.hidden=false;box.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));box.select();try{await navigator.clipboard.writeText(box.value);toast('Copia copiada al portapapeles')}catch(e){toast('Selecciona el texto y cópialo')}};
$('#set-imp').onclick=()=>{const box=$('#set-box');box.hidden=false;box.value='';box.focus();$('#set-imp-ok').hidden=false};
$('#set-imp-ok').onclick=()=>{try{const j=JSON.parse(decodeURIComponent(escape(atob($('#set-box').value.trim()))));if(!j.cards)throw 0;const rst=S.rst,uid=S.uid;S=deep(DEF,j);if(rst)S.rst=Math.max(rst,S.rst||0);if(uid)S.uid=uid;SETJ=JSON.stringify(S.set);S.sat=Date.now();SES=null;saveSES();save();if(SB.u)sbSync();applyTheme();toast('Progreso restaurado');$('#set-imp-ok').hidden=true;$('#set-box').hidden=true;renderSet()}catch(e){toast('Esa copia no es válida')}};
function resetStep(n){const box=$('#set-reset-box');box.hidden=false;
  if(n===1){box.innerHTML='<p><b>¿Borrar todo el progreso?</b><br>Se borrarán las tarjetas estudiadas, los tests, las notas y el tiempo de estudio. No se puede deshacer.</p><div class="row"><button class="btn small" id="rs-no">Cancelar</button><button class="btn small" id="rs-yes" style="background:#c62828;border-color:#c62828;color:#fff">Sí, seguir</button></div>';
    $('#rs-no').onclick=resetClose;$('#rs-yes').onclick=()=>resetStep(2);return}
  const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*8),r=a*b+a+b;
  box.innerHTML=`<p><b>Confirmación final</b><br>Para confirmar, resuelve: ¿cuánto es ${a} × ${b} + ${a} + ${b}?</p><div class="row"><input id="rs-ans" type="number" inputmode="numeric" style="width:90px"><button class="btn small" id="rs-no">Cancelar</button><button class="btn small" id="rs-go" disabled style="background:#c62828;border-color:#c62828;color:#fff">Borrar todo</button></div><p class="note" id="rs-err"></p>`;
  const inp=$('#rs-ans'),go=$('#rs-go');
  inp.oninput=()=>{go.disabled=(+inp.value!==r)};
  inp.focus();$('#rs-no').onclick=resetClose;
  go.onclick=()=>{if(+inp.value!==r){$('#rs-err').textContent='Respuesta incorrecta';return}resetClose();SES=null;saveSES();S=JSON.parse(JSON.stringify(DEF));S.rst=Date.now();save();if(SB.u)sbSync();applyTheme();toast('Progreso borrado');renderSet()};
}
function resetClose(){const box=$('#set-reset-box');box.hidden=true;box.innerHTML=''}
$('#set-reset').onclick=()=>resetStep(1);
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='TEXTAREA'||e.target.tagName==='INPUT')return;
  if(PV||VW||$('#rep-dlg')||e.ctrlKey||e.metaKey||e.altKey)return; // con el PDF, una tarjeta o un aviso delante, las teclas son suyas
  if((e.key==='Enter'||e.key===' ')&&e.target.closest&&e.target.closest('button,summary,a,select'))return; // el botón que tiene el foco manda
  if(!$('#cele').hidden&&(e.key==='Enter'||e.key==='Escape')){$('#cele').hidden=true;e.preventDefault();return}
  const k=e.key.toLowerCase();
  if(SES&&$('#v-study').classList.contains('on')){
    if((k==='enter'||k===' ')&&$('#go')){$('#go').click();e.preventDefault();return}
    if((k==='enter'||k===' ')&&$('#hy-show')){$('#hy-show').click();e.preventDefault();return}
    if(k==='d'&&$('#st-panel .doubt')){$('#st-panel .doubt').click();return}
    const it=SES.Q[SES.i];if(!it||it.k!=='q'||SES.ans!==null)return;
    if(it.form==='fc'||it.form==='tc'){if((k===' '||k==='enter')&&$('#fc-show')){$('#fc-show').click();e.preventDefault()}else if(k==='n'||k==='s'||k==='m'){const o=$(`#st-panel .opt[data-v="${k==='s'?1:k==='m'?'h':0}"]`);o&&o.click()}return}
    if(k==='0'&&$('#st-panel .idk')){$('#st-panel .idk').click();return}
    if(it.form==='vf'){if(k==='v')$('#st-panel .opt[data-v="1"]').click();if(k==='f')$('#st-panel .opt[data-v="0"]').click()}
    else{const i={'1':0,'2':1,'3':2,a:0,b:1,c:2}[k];if(i!==undefined)$$('#st-panel .opt')[i].click()}
  }else if(PR&&PR.k==='reto'&&!PR.done&&$('#v-prac').classList.contains('on')){const i={'1':0,'2':1,'3':2,a:0,b:1,c:2}[k];if(i!==undefined&&$$('#pr-panel .opt')[i])$$('#pr-panel .opt')[i].click()
  }else if(TR&&!TR.done&&!TR.pau&&CURV==='test'){const i={'1':0,'2':1,'3':2,a:0,b:1,c:2}[k];if(i!==undefined)$$('#tr-panel .opt')[i]&&$$('#tr-panel .opt')[i].click();
    if(k==='enter'&&TR.mode==='now'&&TR.items[TR.i].a!==null){($('#tq-next')||$('#tq-end')).click();e.preventDefault()}
    if(k==='arrowright'&&$('#tq-next'))$('#tq-next').click();if(k==='arrowleft'&&$('#tq-prev'))$('#tq-prev').click()}
});
if(!S.set.r2){S.set.r2=1;S.set.cur=ROUTE.find(id=>unseenOf(id).length)||ROUTE[0]}
if(!TM[S.set.cur])S.set.cur=ROUTE[0];
SETJ=JSON.stringify(S.set);
if(SESOLD){SES=SESOLD;SESOLD=null;closeOut(SES.d);SES=null;saveSES()}
applyTheme();renderHome();
// ---------- sincronización con tu cuenta (si la página la ofrece) ----------
function cloudPush(){if(!CL.doc)return;CL.dirty=true;clearTimeout(CL.t);CL.t=setTimeout(cloudFlush,2500)}
async function cloudFlush(){if(!CL.doc||CL.busy||!CL.dirty)return;CL.busy=true;CL.dirty=false;
  try{await CL.doc.set({s:JSON.stringify(S),at:S.at})}catch(e){const c=e&&e.code;if(c==='invalid_argument'||c==='revoked'||c==='not_granted'){CL.doc=null;syncNote(false)}else CL.dirty=true}
  CL.busy=false;if(CL.dirty&&CL.doc)CL.t=setTimeout(cloudFlush,4000)}
function syncNote(on){const n=$('#sync-n');if(n)n.textContent=on?'Se guarda en tu cuenta y se sincroniza entre tus dispositivos (móvil y PC) al abrir la página. También tienes la copia de seguridad manual.':'Se guarda en este navegador. Para pasarlo a otro dispositivo, copia la copia de seguridad aquí y pégala allí.'}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&CL.dirty){clearTimeout(CL.t);cloudFlush()}});
(async()=>{try{
  if(!window.claude||typeof claude.use!=='function')return;
  const db=await claude.use('db'),u=await claude.use('user');if(!db||!u)return;
  const id=await u.id();if(!id)return;
  const d=db.doc('data/users/'+id+'/progreso');const sn=await d.get();CL.doc=d;syncNote(true);
  const rm=sn.exists?sn.data():null;
  if(rm&&typeof rm.s==='string'&&(rm.at||0)>(S.at||0)){
    if(SES||TR){return}
    S=deep(DEF,JSON.parse(rm.s));try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
    applyTheme();renderHome();if($('#v-set').classList.contains('on'))renderSet();if($('#v-test').classList.contains('on'))renderTestSetup();toast('Progreso sincronizado');
  }else if(S.at&&(!rm||(rm.at||0)<S.at)){CL.dirty=true;cloudFlush()}
}catch(e){}})();

// ---------- cuenta (Supabase, misma que el Callejero) ----------
const SUPA={url:"https://idroicmqyqhisqxzyyga.supabase.co",key:"sb_publishable_Msw7aTL-DOkERMdMX0Uqkg_t4GbxGHC",tb:"temario_progreso"};
const SB={c:null,u:null,dirty:false,busy:false};
function mergeS(a,b){
  // si en un dispositivo se borró todo el progreso, lo anterior al borrado no vuelve desde la otra copia
  if((a.rst||0)>(b.rst||0))return deep(DEF,a);if((b.rst||0)>(a.rst||0))return deep(DEF,b);
  const o=deep(DEF,a);b=deep(DEF,b);
  if(b.vu&&(b.vu.n||1)>((o.vu&&o.vu.n)||1))o.vu=b.vu;
  o.prac.reto=Math.max(o.prac.reto||0,b.prac.reto||0);for(const k in b.prac.pj||{})if(!o.prac.pj[k]||b.prac.pj[k]<o.prac.pj[k])o.prac.pj[k]=b.prac.pj[k];
  for(const k in b.cards){const x=o.cards[k],y=b.cards[k];if(!x||(y.at||0)>(x.at||0)||(!y.at&&!x.at&&((y.n||0)>(x.n||0)||(y.st||0)>(x.st||0))))o.cards[k]=y}
  for(const k in b.qs){const x=o.qs[k]||{},y=b.qs[k]||{};o.qs[k]=Object.assign({},x,y,{ok:Math.max(x.ok||0,y.ok||0),ko:Math.max(x.ko||0,y.ko||0)})}
  const seen=new Set(o.tests.map(t=>t.at));b.tests.forEach(t=>{if(!seen.has(t.at))o.tests.push(t)});o.tests.sort((p,q)=>(p.at||0)-(q.at||0));o.tests=o.tests.slice(-50);
  if(b.daily.d>o.daily.d)o.daily=b.daily;else if(b.daily.d===o.daily.d){o.daily.nw=Math.max(o.daily.nw,b.daily.nw);o.daily.extra=Math.max(o.daily.extra,b.daily.extra);o.daily.rv=Math.max(o.daily.rv||0,b.daily.rv||0)}
  for(const k of ['maps','tc','nu','mq'])for(const t in (b[k]||{})){const x=o[k][t],y=b[k][t];if(!x||((y&&y.at)||0)>((x&&x.at)||0))o[k][t]=y}
  for(const f in (b.fs||{})){const x=o.fs[f],y=b.fs[f];if(!x||(y&&y[0]>x[0]))o.fs[f]=y}
  for(const d in (b.rs||{})){const x=o.rs[d]||[0,0],y=b.rs[d]||[0,0];if(y[0]>x[0])o.rs[d]=y}
  {const m={};(o.fz.log||[]).concat(b.fz.log||[]).forEach(e=>m[e.at+'|'+e.q]=e);o.fz.log=Object.values(m).sort((p,q)=>p.at-q.at).slice(-300);o.fz.chg=Math.max(o.fz.chg||0,b.fz.chg||0)}
  if((b.streak.last||0)>(o.streak.last||0)||(b.streak.last===o.streak.last&&b.streak.n>o.streak.n))o.streak=b.streak;
  for(const k in b.notes){const x=o.notes[k],y=b.notes[k];if(!x||(y.at||0)>(x.at||0))o.notes[k]=y}
  for(const d in (b.time||{})){const x=dayNorm(o.time[d]),y=dayNorm(b.time[d]);
    for(const dev in y){const a=x[dev]||{h:0,t:0,p:0},c=y[dev]||{};x[dev]={h:Math.max(a.h,c.h||0),t:Math.max(a.t,c.t||0),p:Math.max(a.p,c.p||0)}}
    o.time[d]=x}
  for(const k in (b.pdfh||{})){const m={};(o.pdfh[k]||[]).concat(b.pdfh[k]||[]).forEach(h=>{const x=m[h.id];if(!x||(h.at||0)>(x.at||0))m[h.id]=h});o.pdfh[k]=Object.values(m)}
  for(const k in (b.pdfp||{})){const x=o.pdfp[k],y=b.pdfp[k];if(!x||(y.at||0)>(x.at||0))o.pdfp[k]=y}
  // ajustes: gana el último cambio hecho a mano; si solo un dispositivo tiene cambios apuntados, gana ese
  if(b.sat?(b.sat>(o.sat||0)):(!o.sat&&(b.at||0)>(o.at||0))){o.set=b.set;if(b.sat)o.sat=b.sat}o.at=Math.max(o.at||0,b.at||0);return o}
const ADMIN='albertoraez1998@gmail.com';
const hasTok=()=>{try{return Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))}catch(e){return false}};
function gateUI(){const g=$('#gate');if(!g||!SB.gate)return;g.hidden=!!SB.u||((SB.off||navigator.onLine===false)&&hasTok())}
async function admList(){const el=$('#adm-list');if(!el||!SB.u||SB.u.email!==ADMIN)return;el.innerHTML='<p class="note">Cargando…</p>';
  const r=await SB.c.from('temario_accesos').select('*').order('ultimo_acceso',{ascending:false});
  if(r.error){el.innerHTML='<p class="note">Error: '+esc(r.error.message)+'</p>';return}
  const f=d=>new Date(d).toLocaleString('es-ES',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
  el.innerHTML=`<p><b>${r.data.length}</b> usuarios</p><div class="adm-l">${r.data.map(u=>`<div class="adm-u"><b>${esc(u.nombre||'(sin nombre)')}</b><span>${esc(u.email||'')}</span><small>Último acceso: ${f(u.ultimo_acceso)}. Primero: ${f(u.primer_acceso)}. ${u.accesos} ${u.accesos===1?'vez':'veces'}</small></div>`).join('')}</div>`}
function sbUI(m){const u=SB.u;gateUI();const ad=$('#adm-card');if(ad){ad.hidden=!(u&&u.email===ADMIN);if(!ad.hidden&&$('#v-set').classList.contains('on')&&!SB.admT){SB.admT=1;admList()}}
  if(u&&SB.c&&SB.logged!==u.id){SB.logged=u.id;SB.c.rpc('temario_log_acceso').then(()=>{},()=>{})}$('#sb-in').hidden=!!u;$('#sb-sync').hidden=!u;$('#sb-out').hidden=!u;
  $('#sb-msg').textContent=m||(u?'Sesión iniciada como '+(u.email||'usuario')+'. Tu progreso se sincroniza automáticamente.':'Inicia sesión con Google para guardar tu progreso en la nube y tenerlo igual en el móvil y el PC.')}
// Cada cuenta tiene su progreso: si entra otra en este dispositivo, lo de la anterior se aparta y se carga lo suyo
function uidOk(u){if(S.uid===u)return true;const put=(k,v)=>localStorage.setItem(k,v);
  if(!S.uid){S.uid=u;return true}
  let n=null;try{put(KEY+'@'+S.uid,JSON.stringify(S));put(RQK+'@'+S.uid,localStorage.getItem(RQK)||'[]');n=JSON.parse(localStorage.getItem(KEY+'@'+u))}catch(e){return false}
  S=n&&n.cards?deep(DEF,n):JSON.parse(JSON.stringify(DEF));S.uid=u;SETJ=JSON.stringify(S.set);SES=null;saveSES();if(TR){clearInterval(TR.tk);TR=null;saveTR()}
  try{put(RQK,localStorage.getItem(RQK+'@'+u)||'[]');put(KEY,JSON.stringify(S))}catch(e){}
  document.body.classList.remove('studying');applyTheme();go('home');return true}
const stab=o=>JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.keys(v).sort().reduce((a,x)=>{a[x]=v[x];return a},{}):v);
function pinta(){applyTheme();if(CURV==='home')renderHome();else if(CURV==='set')renderSet();else if(CURV==='prog')renderProg()}
// Primero pregunta solo la hora de la copia de la nube: si no ha cambiado, no la baja; y si aquí no hay nada nuevo, no sube nada.
// Devuelve true si han llegado cambios de otro dispositivo.
async function sbSync(manual){if(!SB.c||!SB.u||SB.busy)return false;SB.busy=true;let up=SB.dirty||!!manual,ch=false;SB.dirty=false;const id=SB.u.id,tb=()=>SB.c.from(SUPA.tb);
  try{if(!uidOk(id))throw new Error('no queda sitio en este dispositivo');
    let baja=true;
    if(SB.rev&&!manual){const q=await tb().select('updated_at').eq('user_id',id).maybeSingle();if(q.error)throw q.error;baja=!q.data||q.data.updated_at!==SB.rev}
    if(baja){const r=await tb().select('data,updated_at').eq('user_id',id).maybeSingle();if(r.error)throw r.error;
      const rm=r.data&&r.data.data;
      if(rm&&rm.cards){const antes=stab(S);S=mergeS(S,rm);S.uid=id;fsrsMigAll();SETJ=JSON.stringify(S.set);try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
        const ya=stab(S);SB.rev=r.data.updated_at;ch=ya!==antes;up=ya!==stab(rm)}
      else up=true}
    if(up){const w=await tb().upsert({user_id:id,data:S,updated_at:new Date().toISOString()}).select('updated_at').maybeSingle();if(w.error)throw w.error;SB.rev=w.data?w.data.updated_at:null;SB.up=Date.now()}
    rqFlush();if(ch)pinta();
    sbUI();if(manual)toast('Progreso sincronizado')}
  catch(e){SB.dirty=SB.dirty||up;sbUI(navigator.onLine===false?'Sin conexión: tu progreso está guardado en este dispositivo y se subirá al volver.':'No se pudo sincronizar: '+(e.message||e))}
  SB.busy=false;return ch}
function sbLoad(){return new Promise((ok,ko)=>{if(window.supabase)return ok();const s=document.createElement('script');s.src='estatico/supabase-2.45.4.js';s.onload=ok;s.onerror=ko;document.head.appendChild(s)})}
async function sbSes(){let x;try{x=await SB.c.auth.getSession()}catch(e){x={data:{},error:e}}SB.u=x.data.session&&x.data.session.user||null;SB.off=!SB.u&&!!x.error;sbUI();if(SB.u)await sbSync()}
async function sbInit(){if(!/^https?:/.test(location.protocol)||/claude/.test(location.host)){$('#sb-card').hidden=true;return}
  if(SB.c)return;
  const hadSes=hasTok();
  try{await sbLoad()}catch(e){sbUI('Sin conexión: el inicio de sesión no está disponible ahora.');if(!hadSes){SB.gate=1;$('#gate').hidden=false;$('#gate-msg').textContent='Sin conexión. Conéctate a internet para iniciar sesión.'}return}
  SB.gate=1;
  SB.c=supabase.createClient(SUPA.url,SUPA.key);
  SB.c.auth.onAuthStateChange((ev,ses)=>{const nu=ses&&ses.user||null;const ch=(nu&&nu.id)!==(SB.u&&SB.u.id);SB.u=nu;sbUI();if(nu&&ch)setTimeout(()=>sbSync(),0)});
  await sbSes();
}
sbInit();
$('#gate-in').onclick=()=>$('#sb-in').click();
$('#sb-in').onclick=()=>SB.c&&SB.c.auth.signInWithOAuth({provider:'google',options:{redirectTo:location.origin+location.pathname}});
$('#sb-out').onclick=async()=>{if(SB.c){await SB.c.auth.signOut();SB.u=null;sbUI()}};
$('#sb-sync').onclick=()=>sbSync(true);
const _save=save;save=function(){_save();SB.dirty=true};
addEventListener('online',()=>{if(SB.c)sbSes();else sbInit()});
setInterval(()=>{if(SB.dirty&&!PV)sbSync()},120000); // además se sube al salir de la app, al cerrar el PDF y al volver
// Al volver a la app otro día (en el móvil se queda abierta en segundo plano), la pantalla se pone al día
let DIA=today(),OCULTA=0;
function nuevoDia(){const t=today();if(t===DIA)return;DIA=t;
  if(SES&&SES.d<t&&(CURV!=='study'||(OCULTA&&Date.now()-OCULTA>3*36e5))){closeOut(SES.d);SES=null;saveSES();if(CURV==='study'){document.body.classList.remove('studying');go('home')}}
  rollDay();pinta()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)OCULTA=Date.now();else nuevoDia();if(SB.u&&(document.hidden?SB.dirty:true))sbSync()});
setInterval(()=>{if(!document.hidden)nuevoDia()},30000);
// Los dibujos de las tarjetas (unos 3 MB) se guardan poco a poco en segundo plano para que se vean sin conexión
setTimeout(async()=>{const K='temario-dib',n=String(CARDS.filter(c=>c.i).length);try{if(localStorage.getItem(K)===n||!navigator.serviceWorker||!navigator.serviceWorker.controller||(navigator.connection&&navigator.connection.saveData))return;
  for(const c of CARDS)if(c.i){const x=await fetch(c.i);if(!x.ok)return;await new Promise(r=>setTimeout(r,120))}localStorage.setItem(K,n)}catch(e){}},15000);
if('serviceWorker' in navigator&&location.protocol==='https:'&&!/claude/.test(location.host)){
  const had=!!navigator.serviceWorker.controller;let tocado=false;['pointerdown','keydown'].forEach(e=>addEventListener(e,()=>{tocado=true},{once:true}));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!had)return;
    if(!tocado){location.reload();return}
    const n=$('#nueva');n.hidden=false;$('#nueva-b').onclick=()=>{if(SES)saveSES();if(TR&&!TR.done)saveTR();save();location.reload()}});
  navigator.serviceWorker.register('sw.js').then(r=>{let u=Date.now();document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-u>36e5){u=Date.now();r.update().catch(()=>{})}})}).catch(()=>{})}
