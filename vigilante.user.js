// ==UserScript==
// @name         Citas huellas Madrid (vigilante)
// @match        https://icp.administracionelectronica.gob.es/icpplus/*
// @grant        none
// @run-at       document-end
// @downloadURL  https://dayows1983.github.io/citas-extranjeria/vigilante.user.js
// @updateURL    https://dayows1983.github.io/citas-extranjeria/vigilante.user.js
// ==/UserScript==
(function(){
function parseBloc(t){
  const o={};
  for(const raw of t.split(/\r?\n/)){
    const ln=raw.trim();if(!ln)continue;
    const m=ln.match(/^([^:=]{2,32})[:=]\s*(.+)$/);
    const k=m?m[1].toLowerCase():'',v=(m?m[2]:ln).trim();
    let key=null;
    if(m){
      if(/tipo/.test(k))key='tipo';
      else if(/mail|correo/.test(k))key='email';
      else if(/tel|m[oó]vil|celular/.test(k))key='tel';
      else if(/nie|pasaporte|documento|\bdoc/.test(k))key='doc';
      else if(/nombre|apellid/.test(k))key='nombre';
      else if(/a[nñ]o|nacim/.test(k))key='anio';
      else if(/pa[ií]s|nacionalidad/.test(k))key='pais';
    }
    if(!key){
      const c=v.replace(/[\s-]/g,'');
      if(/@/.test(v))key='email';
      else if(/^[XYZ]\d{7}[A-Z]$/i.test(c))key='doc';
      else if(/^(19|20)\d\d$/.test(c))key='anio';
      else if(/^\+?\d{9,14}$/.test(c))key='tel';
      else continue;
    }
    if(key==='tipo'){o.tipo=/pas/i.test(v)?'Pasaporte':'NIE';continue}
    if(key==='doc'){o.doc=v.replace(/[\s-]/g,'').toUpperCase();if(m&&/pasaporte/.test(k))o.tipo='Pasaporte';else if(/^[XYZ]\d{7}[A-Z]$/.test(o.doc))o.tipo='NIE';continue}
    o[key]=key==='nombre'||key==='pais'?v.toUpperCase():v;
  }
  return o;
}
function fill(D,q){var n=0,N=function(s){return String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase().trim()};var ev=function(e){['input','change','blur'].forEach(function(t){e.dispatchEvent(new Event(t,{bubbles:true}))})};var all=[].slice.call(document.querySelectorAll('input,select'));var key=function(e){return ((e.id||'')+' '+(e.name||'')).toLowerCase()};var put=function(re,v){if(!v)return;all.forEach(function(e){if(!re.test(key(e))||e.type==='hidden'||e.type==='radio'||e.type==='checkbox')return;if(e.tagName==='SELECT'){var t=N(v);for(var i=0;i<e.options.length;i++){var o=N(e.options[i].text);if(o===t||o.indexOf(t)===0){e.selectedIndex=i;ev(e);n++;return}}}else{e.value=v;ev(e);n++}})};var r=all.filter(function(e){return e.type==='radio'&&(D.tipo==='Pasaporte'?/pas/i:/nie/i).test(key(e)+' '+e.value)})[0];if(r){r.click();n++}put(/idcitado|documento|txtnie/,D.doc);put(/descitado|nombre/,D.nombre);put(/anno|anio|nacim/,D.anio);put(/paisnac|pais/,D.pais);put(/telefono|telef/,D.tel);put(/email/,D.email);if(!q)alert(n?'Rellenados '+n+' campos. Revisa y pulsa Aceptar.':'En esta pantalla no hay campos para rellenar.');return n}
function vig(D,fill){
  var K='vigHuellas',s={};
  var rd=function(){try{s=JSON.parse(localStorage.getItem(K))||{}}catch(e){s={}}};
  var wr=function(){localStorage.setItem(K,JSON.stringify(s))};
  rd();
  var START='https://icp.administracionelectronica.gob.es/icpplus/index.html';
  var txt=function(){return (document.body&&document.body.innerText)||''};
  var bar=document.createElement('div');
  bar.style.cssText='position:fixed;top:0;left:0;right:0;z-index:2147483647;background:#141210;color:#fff;font:600 15px system-ui;padding:10px;text-align:center';
  var msg=document.createElement('span'),bt=document.createElement('button');
  bt.style.cssText='margin-left:12px;padding:6px 12px;font:inherit;cursor:pointer';
  bar.appendChild(msg);bar.appendChild(bt);document.body.appendChild(bar);
  var timer=null,cd=null;
  var lg=function(r,o){var a=[];try{a=JSON.parse(localStorage.getItem('vigLog'))||[]}catch(e){}a.push({t:Date.now(),r:r,o:o||0});if(a.length>5000)a=a.slice(-5000);localStorage.setItem('vigLog',JSON.stringify(a))};
  var cpb=document.createElement('button');cpb.textContent='Copiar registro';cpb.style.cssText='margin-left:8px;padding:6px 12px;font:inherit;cursor:pointer';
  cpb.onclick=function(){var v=localStorage.getItem('vigLog')||'[]';var done=function(){cpb.textContent='Copiado ✓';setTimeout(function(){cpb.textContent='Copiar registro'},1500)};try{navigator.clipboard.writeText(v).then(done)}catch(e){prompt('Copia el registro:',v)}};
  bar.appendChild(cpb);
  var btn=function(re){var l=[].slice.call(document.querySelectorAll('input[type=submit],input[type=button],button,a'));for(var i=0;i<l.length;i++){var t=(l[i].value||l[i].innerText||'').trim();if(re.test(t)||re.test(l[i].id||''))return l[i]}return null};
  var later=function(f,ms){timer=setTimeout(function(){if(s.on)f()},ms)};
  var wait=function(secs,text,f){var left=secs;clearInterval(cd);cd=setInterval(function(){left--;msg.textContent=text+' · reintento en '+left+' s';if(!s.on){clearInterval(cd);return}if(left<=0){clearInterval(cd);f()}},1000)};
  var alarm=function(m,hit){
    if(hit)lg('h',document.querySelectorAll('select option').length);
    s.on=false;wr();clearInterval(cd);bar.style.background='#c8371e';msg.textContent=m;bt.textContent='Silenciar';
    var iv,k=0,t0=document.title,j=0;
    try{var c=new (window.AudioContext||window.webkitAudioContext)();iv=setInterval(function(){var o=c.createOscillator();o.connect(c.destination);o.frequency.value=k++%2?880:660;o.start();o.stop(c.currentTime+.25)},400)}catch(e){}
    try{if(navigator.vibrate)navigator.vibrate([400,200,400,200,400])}catch(e){}
    try{new Notification('Citas huellas',{body:m,requireInteraction:true})}catch(e){}
    var tt=setInterval(function(){document.title=j++%2?t0:'🚨 '+m},700);
    setTimeout(function(){alert('🚨 '+m)},500);
    bt.onclick=function(){clearInterval(iv);clearInterval(tt);document.title=t0;bt.textContent='Activar vigilante';bt.onclick=toggle;bar.style.background='#141210';msg.textContent='Vigilante apagado'};
  };
  var render=function(){msg.textContent=s.on?'Vigilando citas · intentos sin hueco: '+(s.n||0)+(s.last?' · '+s.last:''):'Vigilante apagado';bt.textContent=s.on?'Parar':'Activar vigilante'};
  var toggle=function(){
    s.on=!s.on;if(s.on&&window.Notification&&Notification.permission==='default')Notification.requestPermission();
    wr();clearTimeout(timer);clearInterval(cd);render();if(s.on)step();
  };
  bt.onclick=toggle;
  var pick=function(re){var sel=document.querySelectorAll('select');for(var i=0;i<sel.length;i++)for(var j=0;j<sel[i].options.length;j++)if(re.test(sel[i].options[j].text))return [sel[i],j];return null};
  var choose=function(p,okRe){later(function(){p[0].selectedIndex=p[1];p[0].dispatchEvent(new Event('change',{bubbles:true}));var b=btn(okRe);if(b)b.click()},800+Math.random()*700)};
  var step=function(){
    if(!s.on)return;
    var t=txt();
    if(document.querySelector('img[src*=captcha i],input[name*=captcha i],#captcha')){alarm('Hay un captcha: resuélvelo y pulsa Activar');return}
    if(/no hay citas|no hay horas|no quedan citas/i.test(t)){
      lg('n');s.n=(s.n||0)+1;var d=new Date();s.last='último sin hueco '+d.getHours()+':'+('0'+d.getMinutes()).slice(-2);wr();
      wait(30+Math.floor(Math.random()*30),'Sin hueco (intento '+s.n+')',function(){location.href=START});return;
    }
    if(/demasiad|excedido|bloquead|sesi[oó]n.*caduc/i.test(t)){wait(300,'La web pide esperar',function(){location.href=START});return}
    msg.textContent='Vigilando citas · intentos sin hueco: '+(s.n||0);
    var p=pick(/toma de huellas.*expedici/i);
    if(p){choose(p,/^aceptar$|btnaceptar/i);return}
    p=pick(/^\s*madrid\s*$/i);
    if(p){choose(p,/^aceptar$|btnaceptar/i);return}
    var b=btn(/sin cl@ve/i);if(b){later(function(){b.click()},900);return}
    b=btn(/^entrar$|btnentrar/i);if(b){later(function(){b.click()},900);return}
    if(document.querySelector('[id*=IdCitado i],[id*=DesCitado i]')){later(function(){fill(D,true);var a=btn(/^aceptar$|btnenviar/i);if(a)a.click()},900+Math.random()*600);return}
    b=btn(/solicitar cita/i);if(b){later(function(){b.click()},900);return}
    if(document.querySelector('[id*=elefono i],[id*=mail i]')){fill(D,true);alarm('¡HAY CITA! Completa los datos y elige hueco ya',true);return}
    if(document.querySelector('select')&&/oficina|sede|comisar/i.test(t)){alarm('¡HAY CITAS! Elige oficina y hueco ya',true);return}
    msg.textContent='Página no reconocida: continúa a mano y vuelve a pulsar Activar';
  };
  render();if(s.on)step();
}
var D={tipo:'NIE'};
try{Object.assign(D,JSON.parse(localStorage.getItem('vigDatos'))||{})}catch(e){}
var b=document.createElement('button');
b.textContent=D.doc?'Cambiar mis datos':'Pegar mis datos';
b.style.cssText='position:fixed;top:56px;right:8px;z-index:2147483647;padding:8px 12px;font:600 14px system-ui;border-radius:8px';
b.onclick=async function(){
  var t='';try{t=await navigator.clipboard.readText()}catch(e){t=prompt('Pega aquí tus datos (copiados con «Copiar todo el bloc»):')||''}
  var o=parseBloc(t);
  if(!o.doc||!o.nombre){alert('No encontré documento y nombre. En la app pulsa «Copiar todo el bloc» y vuelve a probar.');return}
  Object.assign(D,o);localStorage.setItem('vigDatos',JSON.stringify(D));b.textContent='Datos guardados ✓';
};
document.body.appendChild(b);
vig(D,fill);
})();
