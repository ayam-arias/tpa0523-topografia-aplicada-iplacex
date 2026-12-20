(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var f=function(x,d){if(d===undefined)d=3;return (+x).toFixed(d).replace('.',',')};
var num=function(s){var v=parseFloat(String(s).trim().replace(',','.'));return isNaN(v)?null:v};
var rnd=function(a,b){return a+Math.random()*(b-a)};
var r3=function(x){return Math.round(x*1000)/1000};
var r2=function(x){return Math.round(x*100)/100};
var pick=function(a){return a[Math.floor(Math.random()*a.length)]};
function msg(el,cls,html){el.className='msg on '+cls;el.innerHTML=html}
function clr(el){el.className='msg';el.innerHTML=''}
function svg(w,h,inner){return '<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif">'+inner+'</svg>'}
function T(x,y,s,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.s||13)+'" fill="'+(o.c||'#1a1d3a')+'" text-anchor="'+(o.a||'start')+'" font-weight="'+(o.w||400)+'"'+(o.r?' transform="rotate('+o.r+' '+x+' '+y+')"':'')+'>'+s+'</text>'}
function L(x1,y1,x2,y2,c,w,d){return '<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+c+'" stroke-width="'+(w||1.5)+'"'+(d?' stroke-dasharray="'+d+'"':'')+'/>'}
function arrowV(x,y1,y2,c){ // doble flecha vertical
  var s=y1<y2?1:-1;
  return L(x,y1,x,y2,c,1.6)+'<path d="M'+(x-4)+' '+(y1+6*s)+' L'+x+' '+y1+' L'+(x+4)+' '+(y1+6*s)+'" fill="none" stroke="'+c+'" stroke-width="1.6"/>'+'<path d="M'+(x-4)+' '+(y2-6*s)+' L'+x+' '+y2+' L'+(x+4)+' '+(y2-6*s)+'" fill="none" stroke="'+c+'" stroke-width="1.6"/>';
}
function rodSvg(x,yBase,H,ppm,w){ // mira vertical SVG: H en metros
  var out='<rect x="'+(x-w/2)+'" y="'+(yBase-H*ppm)+'" width="'+w+'" height="'+(H*ppm)+'" fill="#f5f0d8" stroke="#333" stroke-width="1"/>';
  for(var i=0;i<H*10;i++){var y2=yBase-i*0.1*ppm;var hh=Math.min(0.1,H-i*0.1)*ppm;
    out+='<rect x="'+(x-w/2)+'" y="'+(y2-hh)+'" width="'+(w/2)+'" height="'+hh+'" fill="'+(i%2?'#c1121f':'#111')+'" opacity=".85"/>';}
  return out;
}

/* ------------ Navegación ------------ */
var MODS=[
 ['mira','1','Mira virtual','Aprende a leer la mira como lo hace el operador del nivel.'],
 ['niv','2','Nivelación','Suma, resta y encuentra la cota de un punto, paso a paso.'],
 ['pend','3','Pendientes','Da caída al agua en patios, radieres y rampas.'],
 ['corte','4','Corte y relleno','Compara el terreno con el proyecto: ¿saco o agrego tierra?'],
 ['nivel','5','El nivel','Partes del equipo y cómo se deja bien nivelado.'],
 ['ts','6','Estación total','Replantea las esquinas de una casa con ángulo y distancia.'],
 ['gnss','7','GNSS','Satélites, cielo abierto y precisión: los porqués.'],
 ['reto','8','Desafío','Preguntas de repaso con situaciones de obra.']
];
function go(t){
  document.querySelectorAll('main section').forEach(function(s){s.classList.toggle('on',s.id==='s-'+t)});
  document.querySelectorAll('#nav button').forEach(function(b){b.classList.toggle('on',b.dataset.t===t)});
  window.scrollTo(0,0);
}
document.querySelectorAll('#nav button').forEach(function(b){b.addEventListener('click',function(){go(b.dataset.t)})});
$('mods').innerHTML=MODS.map(function(m){return '<button class="mod" data-t="'+m[0]+'"><span class="n">'+m[1]+'</span><b>'+m[2]+'</b><span>'+m[3]+'</span></button>'}).join('');
document.querySelectorAll('.mod').forEach(function(b){b.addEventListener('click',function(){go(b.dataset.t)})});

/* ------------ 1. MIRA ------------ */
var M={r:1.31,ok:0,tot:0};
function drawTele(){
  var cv=$('tele'),W=600;cv.width=W;cv.height=W;var c=cv.getContext('2d');
  var dist=+$('mDist').value,mag=+$('mMag').value,inv=$('mInv').checked;
  var span=dist*0.0275*(24/mag);var ppm=W/span;var r=M.r;
  c.save();
  if(inv){c.translate(W,W);c.rotate(Math.PI)}
  var g=c.createLinearGradient(0,0,0,W);g.addColorStop(0,'#cfe6f7');g.addColorStop(.55,'#e8f1e0');g.addColorStop(.56,'#86a566');g.addColorStop(1,'#5f7d46');
  c.fillStyle=g;c.fillRect(0,0,W,W);
  c.fillStyle='rgba(70,90,60,.45)';
  [[60,300,70],[170,330,50],[470,310,80],[550,340,55]].forEach(function(a){c.beginPath();c.arc(a[0],a[1],a[2],0,7);c.fill()});
  var yOf=function(h){return W/2-(h-r)*ppm};
  var rw=Math.max(26,0.1*ppm),cx=W/2,x0=cx-rw/2;
  var hmin=Math.max(0,r-span/2-0.02),hmax=r+span/2+0.02;
  c.fillStyle='#f5f0d8';c.fillRect(x0,yOf(hmax),rw,yOf(hmin)-yOf(hmax));
  var k0=Math.floor(hmin*100),k1=Math.ceil(hmax*100);
  for(var k=k0;k<k1;k++){
    var ya=yOf((k+1)/100),yb=yOf(k/100);
    if(k%2===0){c.fillStyle=(Math.floor(k/10)%2===0)?'#111':'#c1121f';c.fillRect(x0+rw*0.42,ya,rw*0.58,yb-ya)}
    if(k%10===0){
      c.fillStyle=(Math.floor(k/10)%2===0)?'#111':'#c1121f';
      c.fillRect(x0,yb-2,rw*0.42,2);
      c.font='bold '+Math.max(11,Math.min(rw*0.34,34))+'px Arial';c.textAlign='center';c.textBaseline='bottom';
      c.fillText(String(k/10),x0+rw*0.21,yb-3);
    }
  }
  c.strokeStyle='#222';c.lineWidth=1;c.strokeRect(x0,yOf(hmax),rw,yOf(hmin)-yOf(hmax));
  if(r-span/2<0){c.fillStyle='#6b4a2b';c.fillRect(0,yOf(0),W,W)}
  c.restore();
  // retícula
  var half=ppm*dist/200;
  c.lineCap='round';
  [['rgba(255,255,255,.7)',4],['#0a0a0a',1.6]].forEach(function(s){
    c.strokeStyle=s[0];c.lineWidth=s[1];
    c.beginPath();c.moveTo(0,W/2);c.lineTo(W,W/2);c.stroke();
    c.beginPath();c.moveTo(W/2,0);c.lineTo(W/2,W);c.stroke();
    [-half,half].forEach(function(d){c.beginPath();c.moveTo(W/2-W*0.1,W/2+d);c.lineTo(W/2+W*0.1,W/2+d);c.stroke()});
  });
  c.fillStyle='#000';c.beginPath();c.rect(0,0,W,W);c.moveTo(W/2+W/2-3,W/2);c.arc(W/2,W/2,W/2-3,0,Math.PI*2,true);c.closePath();c.fill('evenodd');
  c.strokeStyle='#777';c.lineWidth=5;c.beginPath();c.arc(W/2,W/2,W/2-3,0,7);c.stroke();
  // mini
  var mc=$('mini');mc.width=86;mc.height=300;var m=mc.getContext('2d');var pp=290/4;
  m.fillStyle='#fff';m.fillRect(0,0,86,300);
  for(var i=0;i<40;i++){m.fillStyle=i%2?'#c1121f':'#111';m.globalAlpha=.8;m.fillRect(30,295-(i+1)*pp/10,22,pp/10)}
  m.globalAlpha=1;m.font='11px Arial';m.fillStyle='#333';m.textAlign='left';
  for(var j=0;j<=4;j++){m.fillText(j+' m',56,299-j*pp+(j===4?10:0))}
  var top=295-(r+span/2)*pp,hei=span*pp;
  m.fillStyle='rgba(245,184,0,.45)';m.fillRect(24,top,34,hei);m.strokeStyle='#b88600';m.lineWidth=2;m.strokeRect(24,top,34,hei);
  m.fillStyle='#333';m.font='10px Arial';m.fillText('Mira',2,12);m.fillText('4 m',2,24);
  $('dLbl').textContent=dist+' m';
  $('obsInfo').innerHTML='A <b>'+dist+' m</b> con el anteojo de <b>'+mag+'×</b> ves unos <b>'+Math.round(span*100)+' cm</b> de mira. Los hilos de arriba y abajo están separados <b>'+f(dist/100,3)+' m</b> en la mira: distancia = 100 × esa diferencia.';
  guide();
}
function parts(r){var mm=Math.round(r*1000);var m=Math.floor(mm/1000),dm=Math.floor(mm%1000/100),cm=Math.floor(mm%100/10),mi=mm%10;return {m:m,dm:dm,cm:cm,mm:mi}}
function guide(){
  var g=$('mGuideTxt');
  if($('mGuide').checked){var p=parts(M.r);msg(g,'info','Número bajo el hilo: <b>'+(p.m*10+p.dm)+'</b> (= '+(p.m*10+p.dm)+' dm = '+p.m+','+p.dm+' m). Luego <b>'+p.cm+' cm</b> sobre ese número y <b>'+p.mm+' mm</b> estimados entre bloques.<br>Lectura = '+p.m+' m + '+p.dm+' dm + '+p.cm+' cm + '+p.mm+' mm = <b>'+f(M.r)+' m</b>')}
  else clr(g);
}
function mStats(){$('mOk').textContent=M.ok;$('mTot').textContent=M.tot;$('mPct').textContent=M.tot?Math.round(100*M.ok/M.tot)+'%':'0%'}
function mNew(){M.r=r3(rnd(0.6,3.5));$('mIn').value='';$('mIn').className='big';clr($('mFb'));drawTele()}
$('mCheck').onclick=function(){
  var v=num($('mIn').value);if(v===null){msg($('mFb'),'bad','Escribe tu lectura en metros, por ejemplo 1,310.');return}
  M.tot++;var ok=Math.abs(v-M.r)<=0.0031;if(ok)M.ok++;mStats();
  $('mIn').className='big '+(ok?'ok':'bad');
  var p=parts(M.r);
  msg($('mFb'),ok?'ok':'bad',(ok?'¡Correcto! ':'Aún no. ')+'La lectura es <b>'+f(M.r)+' m</b> ('+p.m+' m + '+p.dm+' dm + '+p.cm+' cm + '+p.mm+' mm).');
};
$('mSol').onclick=function(){$('mGuide').checked=true;guide();msg($('mFb'),'info','La lectura es <b>'+f(M.r)+' m</b>. Intenta con una nueva.')};
$('mNew').onclick=mNew;
['mDist','mMag','mInv'].forEach(function(i){$(i).addEventListener('input',drawTele)});
$('mGuide').addEventListener('change',guide);

/* ------------ 2. NIVELACIÓN ------------ */
var N={lat:1.385,d:-0.145,s1:false,s2:false,op1:null,op2:null,op3:null};
var OPS=['Sumar','Restar','Multiplicar','Dividir'];
function opBtns(id,key){
  $(id).innerHTML=OPS.map(function(o){return '<button class="btn" data-o="'+o+'">'+o+'</button>'}).join('');
  $(id).querySelectorAll('button').forEach(function(b){b.onclick=function(){N[key]=b.dataset.o;$(id).querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)})}});
}
function nivVals(){var lat=r3(N.lat),d=r3(N.d);return {lat:lat,d:d,ci:r3(100+lat),lad:r3(lat-d),cp:r3(100+d)}}
function nivReset(){
  N.s1=N.s2=false;N.op1=N.op2=N.op3=null;
  ['in1','in2'].forEach(function(i){$(i).value='';$(i).className='big'});
  ['fb1','fb2','fb3'].forEach(function(i){clr($(i))});
  $('c2').style.opacity=.45;$('c3').style.opacity=.45;
  opBtns('op1','op1');opBtns('op2','op2');
  $('op3').innerHTML=['P más alto que el PR','P más bajo que el PR','A la misma altura'].map(function(o){return '<button class="btn" data-o="'+o+'">'+o+'</button>'}).join('');
  $('op3').querySelectorAll('button').forEach(function(b){b.onclick=function(){check3(b.dataset.o)}});
  var v=nivVals();
  $('nvA').textContent=f(v.lat)+' m';$('nvD').textContent=(v.d>=0?'+':'')+f(v.d)+' m';
  $('p1Txt').innerHTML='El nivel está entre el PR (cota <b>100,000 m</b>) y el punto P. La mira sobre el PR marca <b>'+f(v.lat)+' m</b>. Para conocer la altura de la visual (CI), ¿qué operación haces?';
  $('p2Txt').innerHTML='Ahora la mira sobre P marca <b>'+f(v.lad)+' m</b>. ¿Qué operación haces con la CI para obtener la cota de P?';
  nivDraw();
}
function nivDraw(){
  var v=nivVals(),ppm=70,y0=250,W=760,H=360;
  var ci=y0-v.lat*ppm,yP=y0-v.d*ppm,yI=y0+(yP-y0)*((380-230)/290);
  var o='<rect width="760" height="360" fill="#eaf3fb"/>';
  o+='<path d="M0 '+y0+' L230 '+y0+' L520 '+yP+' L760 '+yP+' L760 360 L0 360Z" fill="#b99a6b"/><path d="M0 '+y0+' L230 '+y0+' L520 '+yP+' L760 '+yP+'" fill="none" stroke="#6b4a2b" stroke-width="3"/>';
  o+=rodSvg(170,y0,v.lat+0.5,ppm,16)+rodSvg(560,yP,v.lad+0.5,ppm,16);
  o+=L(178,ci,552,ci,'#c98f00',2,'7 5')+T(380,ci-28,'Visual horizontal · CI = '+(N.s1?f(v.ci)+' m':'?'),{a:'middle',s:13,c:'#8a6200',w:700});
  o+=L(380-26,yI+8,380,ci+16,'#444',3)+L(380+26,yI+8,380,ci+16,'#444',3)+L(380,yI+2,380,ci+16,'#444',3);
  o+='<rect x="352" y="'+(ci-14)+'" width="56" height="28" rx="6" fill="#15157a"/><rect x="336" y="'+(ci-5)+'" width="20" height="10" rx="3" fill="#0000fc"/><circle cx="388" cy="'+(ci-17)+'" r="5" fill="#f5b800"/>';
  o+=arrowV(138,y0,ci,'#0000fc')+T(126,(y0+ci)/2,'Lectura atrás = '+f(v.lat)+' m',{s:13,c:'#0000fc',w:700,a:'middle',r:-90});
  o+=arrowV(600,yP,ci,'#c1121f')+T(612,(yP+ci)/2,'Lectura adelante',{s:13,c:'#c1121f',w:700}) +T(612,(yP+ci)/2+16,'= '+f(v.lad)+' m',{s:13,c:'#c1121f',w:700});
  o+=T(170,y0+22,'PR · cota 100,000 m',{a:'middle',w:700,s:13})+T(560,yP+22,'Punto P · cota '+(N.s2?f(v.cp)+' m':'?'),{a:'middle',w:700,s:13});
  o+=T(380,350,'Vista de perfil (esquema)',{a:'middle',c:'#3a2a10',s:12});
  if(N.s2)o+=T(380,24,'P está '+f(Math.abs(v.d))+' m '+(v.d>0.0005?'más alto':v.d<-0.0005?'más bajo':'a la misma altura')+' que el PR',{a:'middle',c:'#0a8a4a',w:700,s:14});
  $('nivSvg').innerHTML=svg(W,H,o);
  var t='<tr><th>Punto</th><th>L. atrás (+)</th><th>CI</th><th>L. adelante (−)</th><th>Cota</th></tr>';
  t+='<tr><td>PR</td><td class="num">'+f(v.lat)+'</td><td class="num">'+(N.s1?f(v.ci):'')+'</td><td></td><td class="num">100,000</td></tr>';
  t+='<tr><td>P</td><td></td><td></td><td class="num">'+f(v.lad)+'</td><td class="num">'+(N.s2?f(v.cp):'')+'</td></tr>';
  $('nivTab').innerHTML=t;
}
$('ck1').onclick=function(){
  var v=nivVals(),x=num($('in1').value),fb=$('fb1');
  if(!N.op1){msg(fb,'bad','Primero elige la operación.');return}
  if(N.op1!=='Sumar'){msg(fb,'bad','No es '+N.op1.toLowerCase()+'. La visual está <b>por encima</b> del PR, a la altura que marca la mira. Por eso se <b>suma</b> la lectura atrás a la cota del PR.');return}
  if(x===null){msg(fb,'bad','Escribe el resultado en metros.');return}
  if(Math.abs(x-v.ci)>0.0011){$('in1').className='big bad';msg(fb,'bad','La operación es correcta, pero revisa el cálculo: <b>CI = 100,000 + '+f(v.lat)+'</b>.');return}
  $('in1').className='big ok';N.s1=true;$('c2').style.opacity=1;nivDraw();
  msg(fb,'ok','¡Bien! <b>CI = 100,000 + '+f(v.lat)+' = '+f(v.ci)+' m</b>. <i>Por qué:</i> la CI es la altura del plano horizontal que ve el anteojo.');
};
$('ck2').onclick=function(){
  var v=nivVals(),x=num($('in2').value),fb=$('fb2');
  if(!N.s1){msg(fb,'bad','Resuelve primero el paso 1.');return}
  if(!N.op2){msg(fb,'bad','Primero elige la operación.');return}
  if(N.op2!=='Restar'){msg(fb,'bad','No es '+N.op2.toLowerCase()+'. La lectura adelante es la distancia que hay <b>hacia abajo</b> desde la visual hasta el suelo de P. Por eso se <b>resta</b> de la CI.');return}
  if(x===null){msg(fb,'bad','Escribe el resultado en metros.');return}
  if(Math.abs(x-v.cp)>0.0011){$('in2').className='big bad';msg(fb,'bad','La operación es correcta, pero revisa el cálculo: <b>Cota P = '+f(v.ci)+' − '+f(v.lad)+'</b>.');return}
  $('in2').className='big ok';N.s2=true;$('c3').style.opacity=1;nivDraw();
  msg(fb,'ok','¡Muy bien! <b>Cota P = '+f(v.ci)+' − '+f(v.lad)+' = '+f(v.cp)+' m</b>. Ya conoces la cota de P.');
};
function check3(o){
  var v=nivVals(),fb=$('fb3');
  if(!N.s2){msg(fb,'bad','Resuelve primero el paso 2.');return}
  var right=v.d>0.0005?'P más alto que el PR':v.d<-0.0005?'P más bajo que el PR':'A la misma altura';
  var why='Lectura adelante ('+f(v.lad)+') '+(v.lad<v.lat?'menor':v.lad>v.lat?'mayor':'igual')+' que lectura atrás ('+f(v.lat)+'). <b>Lectura menor ⇒ punto más alto; lectura mayor ⇒ punto más bajo.</b>';
  if(o===right)msg(fb,'ok','¡Correcto! '+why);else msg(fb,'bad','Piensa en la mira: '+why);
}
$('nivLat').addEventListener('input',function(){N.lat=+this.value;nivReset()});
$('nivD').addEventListener('input',function(){N.d=+this.value;nivReset()});
$('nivNew').onclick=function(){N.lat=r3(rnd(1.2,2.6));N.d=r3(rnd(-1.1,0.9));$('nivLat').value=N.lat;$('nivD').value=N.d;nivReset()};

/* ------------ 3. PENDIENTES ------------ */
var P={L:8,p:2,A:1.5,cota:100};
function pCalc(){var desn=P.L*P.p/100;return {desn:desn,cd:P.cota-desn,lec:P.A+desn}}
function pDraw(){
  var c=pCalc(),ex=$('pEx').checked,x0=100,x1=660;
  var pxm=(x1-x0)/P.L;
  var drop=ex?Math.min(110,Math.max(40,c.desn*500)):c.desn*pxm;
  var hHi=ex?70:Math.max(26,P.A*pxm);
  var yHi=150,yLo=150+drop,yS=yHi-hHi;
  var o='<rect width="760" height="340" fill="#eaf3fb"/>';
  o+='<polygon points="0,'+(yHi+14)+' '+x0+','+(yHi+14)+' '+x1+','+(yLo+14)+' 760,'+(yLo+14)+' 760,340 0,340" fill="#b99a6b"/>';
  o+='<polygon points="'+x0+','+yHi+' '+x1+','+yLo+' '+x1+','+(yLo+14)+' '+x0+','+(yHi+14)+'" fill="#9aa0a6" stroke="#555" stroke-width="1.5"/>';
  o+=L(x0,yHi,x1,yLo,'#444',3);
  o+=L(x0,yS,x1,yS,'#c98f00',2,'7 5')+T(380,yS-26,'Visual horizontal del nivel',{a:'middle',c:'#8a6200',w:700,s:13});
  o+=rodSvg(x0,yHi,ex?hHi/58:hHi/pxm,ex?58:pxm,14);
  o+=rodSvg(x1,yLo,ex?(hHi+drop)/58:(hHi+drop)/pxm,ex?58:pxm,14);
  var xm=380,ym=yHi+drop/2;
  o+=L(xm-24,ym+30,xm,yS+16,'#444',3)+L(xm+24,ym+30,xm,yS+16,'#444',3)+L(xm,ym+22,xm,yS+16,'#444',3);
  o+='<rect x="'+(xm-26)+'" y="'+(yS-12)+'" width="52" height="26" rx="6" fill="#15157a"/><rect x="'+(xm-42)+'" y="'+(yS-4)+'" width="18" height="9" rx="3" fill="#0000fc"/>';
  // desagüe
  o+='<rect x="'+(x1+12)+'" y="'+(yLo-3)+'" width="46" height="9" fill="#333"/>'+T(x1+35,yLo+24,'Desagüe',{a:'middle',s:12,w:700});
  for(var i=1;i<=4;i++){var ax=x0+(x1-x0)*i/5,ay=yHi+drop*i/5-8;o+='<path d="M'+(ax-9)+' '+ay+' l16 '+(drop/6)+' m-5 -3 l5 3 l-7 3" fill="none" stroke="#0a74da" stroke-width="2.5"/>'}
  o+=T(x0,yHi+36,'Punto alto',{a:'middle',w:700})+T(x0,yHi+52,'cota '+f(P.cota),{a:'middle',s:12});
  o+=T(x1,yLo+38,'cota '+f(c.cd),{a:'middle',s:12,w:700});
  o+=L(x0,yLo+66,x1,yLo+66,'#15157a',1.6)+T(380,yLo+84,'Largo L = '+P.L+' m   ·   pendiente '+f(P.p,1)+' %',{a:'middle',w:700,c:'#15157a',s:14});
  o+=arrowV(700,yHi,yLo,'#c1121f')+T(712,(yHi+yLo)/2+4,'desnivel',{s:12,c:'#c1121f',w:700})+T(712,(yHi+yLo)/2+19,f(c.desn*100,1)+' cm',{s:13,c:'#c1121f',w:700});
  o+=T(x0-6,yS-14+0,'Mira: '+f(P.A)+' m',{a:'middle',w:700,c:'#0000fc',s:13});
  o+=T(x1-6,yS-14,'Mira: '+f(c.lec)+' m',{a:'middle',w:700,c:'#c1121f',s:13});
  if(ex)o+=T(380,24,'Dibujo exagerado para que se vea la inclinación',{a:'middle',c:'#5b6080',s:12});
  $('pSvg').innerHTML=svg(760,340,o);
  $('pLv').textContent=P.L+' m';$('pPv').textContent=f(P.p,1)+' %';$('pAv').textContent=f(P.A)+' m';
  var ang=Math.atan(P.p/100)*180/Math.PI;
  $('pConv').innerHTML='<b>Pendiente</b><span>'+f(P.p,1)+' %</span><b>Significa</b><span>'+f(P.p,1)+' cm de caída por cada metro</span><b>Razón</b><span>1 : '+f(100/P.p,1)+' (baja 1 m cada '+f(100/P.p,1)+' m)</span><b>Ángulo</b><span>'+f(ang,2)+'°</span><b>Desnivel total</b><span>'+f(P.L,1)+' m × '+f(P.p,1)+' % = <b>'+f(c.desn)+' m</b></span><b>Cota desagüe</b><span>'+f(P.cota)+' − '+f(c.desn)+' = <b>'+f(c.cd)+' m</b></span><b>Lectura en desagüe</b><span>'+f(P.A)+' + '+f(c.desn)+' = <b>'+f(c.lec)+' m</b></span>';
  $('pQ').innerHTML='Un paño de <b>'+P.L+' m</b> debe caer <b>'+f(P.p,1)+' %</b> hacia el desagüe. La cota del punto alto es <b>'+f(P.cota)+' m</b> y allí la mira marca <b>'+f(P.A)+' m</b>.';
}
function pClear(){['pI1','pI2','pI3'].forEach(function(i){$(i).value='';$(i).className='big'});clr($('pFb'))}
function pChange(){P.L=+$('pL').value;P.p=+$('pP').value;P.A=+$('pA').value;pClear();pDraw()}
['pL','pP','pA','pEx'].forEach(function(i){$(i).addEventListener('input',pChange)});
$('pNew').onclick=function(){
  P.L=pick([3,4,5,6,8,10,12,15,20]);P.p=pick([1,1.5,2,2.5,3]);P.A=r3(rnd(1.2,1.9));P.cota=r2(rnd(99.5,101.5));
  $('pL').value=P.L;$('pP').value=P.p;$('pA').value=P.A;pClear();pDraw();
};
$('pCk').onclick=function(){
  var c=pCalc(),vals=[num($('pI1').value),num($('pI2').value),num($('pI3').value)],exp=[c.desn,c.cd,c.lec],names=['Desnivel','Cota del desagüe','Lectura en el desagüe'];
  var hint=['L × p/100 = '+P.L+' × '+f(P.p,1)+'/100','cota alto − desnivel','lectura en el punto alto + desnivel (el punto bajo lee más)'];
  var html='',ok=0;
  for(var i=0;i<3;i++){var good=vals[i]!==null&&Math.abs(vals[i]-exp[i])<=0.0021;$('pI'+(i+1)).className='big '+(vals[i]===null?'':(good?'ok':'bad'));if(good)ok++;html+=(good?'✔ ':'✘ ')+names[i]+(good?': correcto.':': revisa → '+hint[i]+'.')+'<br>'}
  msg($('pFb'),ok===3?'ok':'bad',html+(ok===3?'<b>¡Excelente!</b> Con esa lectura en el desagüe, la mira te dice dónde termina el hormigón.':''));
};
$('pSol').onclick=function(){var c=pCalc();$('pI1').value=f(c.desn);$('pI2').value=f(c.cd);$('pI3').value=f(c.lec);['pI1','pI2','pI3'].forEach(function(i){$(i).className='big ok'});msg($('pFb'),'info','Solución: desnivel '+f(c.desn)+' m; cota del desagüe '+f(c.cd)+' m; lectura '+f(c.lec)+' m.')};

/* ------------ 4. CORTE Y RELLENO ------------ */
var C={t:[100.8,101.2,100.2,99.7,100.4],p:100.5};
(function(){
  var h='';for(var i=0;i<5;i++)h+='<label>Punto '+(i+1)+' · '+(i*10)+' m: <span class="pill" id="ct'+i+'"></span></label><input type="range" id="cr'+i+'" min="99" max="102" step="0.01" value="'+C.t[i]+'">';
  $('cSl').innerHTML=h;
  for(var k=0;k<5;k++)(function(k){$('cr'+k).addEventListener('input',function(){C.t[k]=+this.value;cDraw()})})(k);
})();
$('cP').addEventListener('input',function(){C.p=+this.value;cDraw()});
function cDraw(){
  var X=function(i){return 60+i*160},Y=function(c){return 300-(c-98.5)*80};
  var o='<rect width="760" height="340" fill="#eaf3fb"/>';
  var cut=0,fill=0;
  for(var i=0;i<4;i++){
    var d0=C.t[i]-C.p,d1=C.t[i+1]-C.p,xa=X(i),xb=X(i+1);
    var poly=function(pts,col){return '<polygon points="'+pts+'" fill="'+col+'"/>'};
    if(d0*d1>=0){
      var col=(d0+d1)>=0?'rgba(232,116,59,.6)':'rgba(59,123,232,.5)';
      o+=poly(xa+','+Y(C.t[i])+' '+xb+','+Y(C.t[i+1])+' '+xb+','+Y(C.p)+' '+xa+','+Y(C.p),col);
      var a=Math.abs((d0+d1)/2)*10;if(d0+d1>=0)cut+=a;else fill+=a;
    }else{
      var s=d0/(d0-d1),xc=xa+s*(xb-xa);
      o+=poly(xa+','+Y(C.t[i])+' '+xc+','+Y(C.p)+' '+xa+','+Y(C.p),d0>0?'rgba(232,116,59,.6)':'rgba(59,123,232,.5)');
      o+=poly(xc+','+Y(C.p)+' '+xb+','+Y(C.t[i+1])+' '+xb+','+Y(C.p),d1>0?'rgba(232,116,59,.6)':'rgba(59,123,232,.5)');
      var a0=Math.abs(d0)*s*10/2,a1=Math.abs(d1)*(1-s)*10/2;
      if(d0>0)cut+=a0;else fill+=a0;if(d1>0)cut+=a1;else fill+=a1;
    }
  }
  var pts='';for(i=0;i<5;i++)pts+=X(i)+','+Y(C.t[i])+' ';
  o+='<polyline points="'+pts+'" fill="none" stroke="#6b4a2b" stroke-width="4"/>';
  o+=L(30,Y(C.p),730,Y(C.p),'#15157a',3,'10 6')+T(36,Y(C.p)+18,'Cota de proyecto '+f(C.p,2)+' m',{c:'#15157a',w:700,s:13});
  var tb='<tr><th>Punto</th><th>Terreno</th><th>Dif.</th><th>Qué hacer</th></tr>';
  for(i=0;i<5;i++){
    var d=C.t[i]-C.p,txt=Math.abs(d)<0.005?'Ya está a nivel':(d>0?'<b style="color:#c4501a">Corte</b> '+f(d,2)+' m':'<b style="color:#1d56c4">Relleno</b> '+f(-d,2)+' m');
    o+='<circle cx="'+X(i)+'" cy="'+Y(C.t[i])+'" r="6" fill="#fff" stroke="#6b4a2b" stroke-width="3"/>'+T(X(i),Y(C.t[i])-14,f(C.t[i],2),{a:'middle',s:12,w:700})+T(X(i),326,(i*10)+' m',{a:'middle',s:12,c:'#5b6080'});
    tb+='<tr><td>'+(i+1)+'</td><td class="num">'+f(C.t[i],2)+'</td><td class="num">'+(d>=0?'+':'')+f(d,2)+'</td><td>'+txt+'</td></tr>';
    $('ct'+i).textContent=f(C.t[i],2)+' m';
  }
  o+='<rect x="520" y="8" width="14" height="14" fill="rgba(232,116,59,.8)"/>'+T(540,20,'Corte (sacar)',{s:12})+'<rect x="630" y="8" width="14" height="14" fill="rgba(59,123,232,.7)"/>'+T(650,20,'Relleno (agregar)',{s:12});
  $('cSvg').innerHTML=svg(760,340,o);$('cTab').innerHTML=tb;$('cPv').textContent=f(C.p,2)+' m';
  var net=cut-fill;
  msg($('cBal'),'info','Para un ancho de 10 m: <b>corte ≈ '+Math.round(cut*10)+' m³</b> y <b>relleno ≈ '+Math.round(fill*10)+' m³</b>. '+(Math.abs(net)<1?'Casi se compensan.':net>0?'Sobran ≈ <b>'+Math.round(net*10)+' m³</b> que hay que retirar.':'Faltan ≈ <b>'+Math.round(-net*10)+' m³</b> que hay que traer.')+' <small>(no incluye esponjamiento ni compactación)</small>');
}
$('cNewT').onclick=function(){for(var i=0;i<5;i++){C.t[i]=r2(rnd(99.6,101.6));$('cr'+i).value=C.t[i]}cDraw()};
var CQ={t:100.8,p:100.3,op:null};
function cNew(){
  CQ.t=r2(rnd(99.5,101.5));do{CQ.p=r2(rnd(99.5,101.5))}while(Math.abs(CQ.t-CQ.p)<0.08);CQ.op=null;
  $('cQ').innerHTML='En un punto el terreno natural está en cota <b>'+f(CQ.t,2)+' m</b> y el proyecto pide cota <b>'+f(CQ.p,2)+' m</b>. ¿Hay que hacer corte o relleno, y cuánto?';
  $('cOp').innerHTML=['Corte','Relleno'].map(function(o){return '<button class="btn" data-o="'+o+'">'+o+'</button>'}).join('');
  $('cOp').querySelectorAll('button').forEach(function(b){b.onclick=function(){CQ.op=b.dataset.o;$('cOp').querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)})}});
  $('cIn').value='';$('cIn').className='big';clr($('cFb'));
}
$('cNew').onclick=cNew;
$('cCk').onclick=function(){
  var d=CQ.t-CQ.p,right=d>0?'Corte':'Relleno',x=num($('cIn').value);
  if(!CQ.op){msg($('cFb'),'bad','Elige primero corte o relleno.');return}
  if(CQ.op!==right){msg($('cFb'),'bad','Compara: terreno '+f(CQ.t,2)+' '+(d>0?'>':'<')+' proyecto '+f(CQ.p,2)+'. Si el terreno está '+(d>0?'<b>sobre</b> el proyecto, hay que <b>cortar</b>.':'<b>bajo</b> el proyecto, hay que <b>rellenar</b>.'));return}
  if(x===null||Math.abs(x-Math.abs(d))>0.0051){$('cIn').className='big bad';msg($('cFb'),'bad','Tipo correcto ('+right.toLowerCase()+'). Revisa la resta: |'+f(CQ.t,2)+' − '+f(CQ.p,2)+'|.');return}
  $('cIn').className='big ok';msg($('cFb'),'ok','¡Correcto! '+right+' de <b>'+f(Math.abs(d),2)+' m</b>.');
};

/* ------------ 5. NIVEL ------------ */
var B={n:[3,-2,1]};
var U=[[0,-1],[0.866,0.5],[-0.866,0.5]],SN=['A','B','C'];
function bVec(){var x=0,y=0;for(var i=0;i<3;i++){x+=B.n[i]*0.1*U[i][0];y+=B.n[i]*0.1*U[i][1]}return [x,y]}
function bDraw(){
  var v=bVec(),mag=Math.hypot(v[0],v[1]),cx=180,cy=150;
  var bx=cx+v[0]*45,by=cy+v[1]*45;var r=Math.hypot(bx-cx,by-cy);if(r>56){bx=cx+(bx-cx)*56/r;by=cy+(by-cy)*56/r}
  var o='<rect width="360" height="300" fill="#eef0ff"/>';
  o+='<circle cx="180" cy="150" r="70" fill="#dfe8ff" stroke="#15157a" stroke-width="4"/><circle cx="180" cy="150" r="16" fill="none" stroke="#15157a" stroke-width="2" stroke-dasharray="4 3"/>'+L(180,134,180,166,'#15157a',1)+L(164,150,196,150,'#15157a',1);
  for(var i=0;i<3;i++){var sx=cx+U[i][0]*118,sy=cy+U[i][1]*108;
    o+=L(cx,cy,sx,sy,'#9aa0d0',2,'4 4')+'<circle cx="'+sx+'" cy="'+sy+'" r="17" fill="#15157a"/>'+T(sx,sy+5,SN[i],{a:'middle',c:'#fff',w:700,s:15})+T(sx,sy+(i===0?-24:34),'altura '+(B.n[i]>0?'+':'')+B.n[i],{a:'middle',s:11,c:'#5b6080'})}
  var cen=mag<0.05;
  o+='<circle cx="'+bx+'" cy="'+by+'" r="15" fill="'+(cen?'rgba(10,138,74,.75)':'rgba(245,184,0,.85)')+'" stroke="#333" stroke-width="1.5"/>';
  $('bSvg').innerHTML=svg(360,300,o);
  var fb=$('bFb');
  if(cen)msg(fb,'ok','<b>¡Burbuja centrada!</b> El equipo está nivelado: ahora la visual es horizontal y las lecturas son confiables.');
  else{var best=0,bd=-9;for(var j=0;j<3;j++){var dd=v[0]*U[j][0]+v[1]*U[j][1];if(dd>bd){bd=dd;best=j}}
    msg(fb,'info','La burbuja se fue hacia el tornillo <b>'+SN[best]+'</b> (está más alto). Bájalo o sube los otros. A 40 m este desnivel del equipo daría un error aproximado de <b>'+f(mag*2,1)+' cm</b> en la mira (valor ilustrativo).')}
}
function bBuild(){
  $('bCtl').innerHTML=SN.map(function(s,i){return '<div style="text-align:center"><b>Tornillo '+s+'</b><div class="btns" style="justify-content:center"><button class="btn sm" data-i="'+i+'" data-k="-1">−</button><button class="btn sm" data-i="'+i+'" data-k="1">+</button></div></div>'}).join('');
  $('bCtl').querySelectorAll('button').forEach(function(b){b.onclick=function(){var i=+b.dataset.i;B.n[i]=Math.max(-8,Math.min(8,B.n[i]+ +b.dataset.k));bDraw()}});
}
$('bNew').onclick=function(){do{B.n=[0,0,0].map(function(){return Math.floor(rnd(-6,6))})}while(B.n[0]===B.n[1]&&B.n[1]===B.n[2]);bDraw()};
bBuild();
var PARTS={
 oc:['Ocular','Aquí pones el ojo. Se gira hasta ver nítidos los hilos de la retícula.','Cada persona ve distinto: si los hilos salen borrosos, la lectura se vuelve dudosa.'],
 ob:['Objetivo','Es la lente frontal: reúne la luz y forma la imagen de la mira.','Un objetivo sucio o rayado da una imagen pobre y lecturas con más error.'],
 en:['Tornillo de enfoque','Lleva la imagen de la mira justo al plano de los hilos.','Si la mira no está bien enfocada, la lectura cambia al mover la cabeza (paralaje).'],
 bu:['Nivel esférico (burbuja)','Indica si el equipo está nivelado.','Con la burbuja centrada, el eje vertical queda vertical y la visual horizontal. En el nivel automático, un compensador interno hace el ajuste fino.'],
 tor:['Tornillos nivelantes','Tres tornillos que suben o bajan la base del equipo.','Con tres apoyos se define un plano: moviéndolos centras la burbuja.'],
 tri:['Trípode','Sostiene el equipo a la altura del operador.','Debe estar firme y pisado: si se hunde o se mueve entre lecturas, todas las cotas quedan con error.']
};
(function(){
  var o='<rect width="420" height="210" fill="#f6f7ff"/>';
  o+='<g id="g-tri"><line x1="210" y1="150" x2="120" y2="205" stroke="#7a5a2b" stroke-width="7"/><line x1="210" y1="150" x2="300" y2="205" stroke="#7a5a2b" stroke-width="7"/><line x1="210" y1="150" x2="210" y2="207" stroke="#7a5a2b" stroke-width="7"/></g>';
  o+='<g id="g-tor"><rect x="160" y="138" width="100" height="12" rx="3" fill="#555"/><circle cx="170" cy="144" r="6" fill="#999"/><circle cx="250" cy="144" r="6" fill="#999"/><circle cx="210" cy="148" r="6" fill="#999"/></g>';
  o+='<rect x="150" y="104" width="120" height="34" rx="6" fill="#15157a"/>';
  o+='<g id="g-ob"><rect x="46" y="82" width="46" height="32" rx="5" fill="#0000fc"/></g><rect x="92" y="88" width="238" height="20" fill="#1f1fb0"/>';
  o+='<g id="g-oc"><rect x="330" y="90" width="38" height="16" rx="4" fill="#0000fc"/></g>';
  o+='<g id="g-en"><circle cx="238" cy="120" r="9" fill="#f5b800" stroke="#333"/></g>';
  o+='<g id="g-bu"><circle cx="150" cy="82" r="11" fill="#dfe8ff" stroke="#333" stroke-width="2"/><circle cx="150" cy="82" r="3" fill="#f5b800"/></g>';
  o+=T(70,70,'objetivo',{a:'middle',s:11,c:'#5b6080'})+T(349,80,'ocular',{a:'middle',s:11,c:'#5b6080'});
  $('hot').insertAdjacentHTML('beforebegin','<div class="svgw" style="margin-bottom:8px">'+svg(420,210,o)+'</div>');
  $('hot').innerHTML=Object.keys(PARTS).map(function(k){return '<button class="btn sm" data-k="'+k+'">'+PARTS[k][0]+'</button>'}).join('');
  $('hot').querySelectorAll('button').forEach(function(b){b.onclick=function(){
    var k=b.dataset.k;$('hot').querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});
    Object.keys(PARTS).forEach(function(p){var g=$('g-'+p);if(g)g.style.filter=p===k?'drop-shadow(0 0 5px #f5b800) brightness(1.25)':'none'});
    msg($('hotTxt'),'info','<b>'+PARTS[k][0]+'.</b> '+PARTS[k][1]+'<br><i>¿Por qué importa?</i> '+PARTS[k][2]);
  }});
})();

/* ------------ 6. ESTACIÓN TOTAL ------------ */
var COR={A:[6,14],B:[18,14],C:[18,26],D:[6,26]};
var TS={sel:'A',hint:false};
function tsDraw(){
  var A=+$('tsA').value,D=+$('tsD').value,E=D*Math.sin(A*Math.PI/180),Nn=D*Math.cos(A*Math.PI/180);
  var X=function(e){return 40+12*e},Y=function(n){return 500-12*n};
  var o='<rect width="560" height="540" fill="#f3f7ee"/>';
  for(var g=0;g<=40;g+=10){o+=L(X(g),Y(0),X(g),Y(40),'#d9dcef',1)+L(X(0),Y(g),X(40),Y(g),'#d9dcef',1)+T(X(g),524,g+' m',{a:'middle',s:11,c:'#5b6080'})+T(8,Y(g)+4,g,{s:11,c:'#5b6080'})}
  var pts=['A','B','C','D'].map(function(k){return X(COR[k][0])+','+Y(COR[k][1])}).join(' ');
  o+='<polygon points="'+pts+'" fill="rgba(0,0,252,.08)" stroke="#15157a" stroke-width="2.5" stroke-dasharray="7 4"/>'+T(X(12),Y(20),'Casa (plano)',{a:'middle',c:'#15157a',w:700,s:14});
  var hit=false,errD=null;
  ['A','B','C','D'].forEach(function(k){
    var sel=TS.sel===k;o+='<circle cx="'+X(COR[k][0])+'" cy="'+Y(COR[k][1])+'" r="'+(sel?9:6)+'" fill="'+(sel?'#f5b800':'#fff')+'" stroke="#15157a" stroke-width="2.5"/>'+T(X(COR[k][0])+(k==='A'||k==='D'?-14:14),Y(COR[k][1])+(k==='A'||k==='B'?20:-10),k,{a:'middle',w:700,s:14,c:'#15157a'});
  });
  if(TS.sel&&COR[TS.sel]){var c=COR[TS.sel];errD=Math.hypot(E-c[0],Nn-c[1]);hit=errD<0.15}
  // línea de visual y arco
  o+=L(X(0),Y(0),X(0),Y(10),'#999',1.5,'4 3')+T(X(0)+6,Y(11),'Norte 0°',{s:11,c:'#5b6080'});
  o+=L(X(0),Y(0),X(E),Y(Nn),'#c1121f',2.2)+'<circle cx="'+X(E)+'" cy="'+Y(Nn)+'" r="8" fill="'+(hit?'#0a8a4a':'#c1121f')+'" stroke="#fff" stroke-width="2"/><path d="M'+X(0)+' '+(Y(0)-58)+' A58 58 0 '+(A>180?1:0)+' 1 '+(X(0)+58*Math.sin(A*Math.PI/180))+' '+(Y(0)-58*Math.cos(A*Math.PI/180))+'" fill="none" stroke="#c98f00" stroke-width="3"/>';
  o+='<polygon points="'+X(0)+','+(Y(0)-10)+' '+(X(0)-9)+','+(Y(0)+8)+' '+(X(0)+9)+','+(Y(0)+8)+'" fill="#15157a"/>'+T(X(0)+14,Y(0)+22,'Estación',{s:12,w:700,c:'#15157a'});
  $('tsSvg').innerHTML=svg(560,540,o);
  $('tsAv').textContent=f(A,1)+'°';$('tsDv').textContent=f(D,1)+' m';
  var kv='<b>Este (E)</b><span>'+f(E,2)+' m = D · sen(ángulo)</span><b>Norte (N)</b><span>'+f(Nn,2)+' m = D · cos(ángulo)</span>';
  if(TS.sel&&COR[TS.sel]){kv+='<b>Esquina '+TS.sel+'</b><span>E '+f(COR[TS.sel][0],2)+' · N '+f(COR[TS.sel][1],2)+'</span><b>Te falta mover</b><span>'+f(errD,2)+' m</span>';
    if(TS.hint){var c2=COR[TS.sel],dd=Math.hypot(c2[0],c2[1]),aa=Math.atan2(c2[0],c2[1])*180/Math.PI;kv+='<b>Solución</b><span>ángulo '+f(aa,1)+'° · distancia '+f(dd,1)+' m</span>'}}
  $('tsKv').innerHTML=kv;
  if(TS.sel&&COR[TS.sel]){if(hit)msg($('tsFb'),'ok','<b>¡Esquina '+TS.sel+' replanteada!</b> En obra aquí clavarías una estaca con el prisma en este punto.');else clr($('tsFb'))}
}
$('tsCorner').innerHTML=['A','B','C','D'].map(function(k){return '<button class="btn" data-k="'+k+'">Esquina '+k+'</button>'}).join('');
$('tsCorner').querySelectorAll('button').forEach(function(b){b.onclick=function(){TS.sel=b.dataset.k;TS.hint=false;$('tsCorner').querySelectorAll('button').forEach(function(x){x.classList.toggle('on',x===b)});tsDraw()}});
$('tsCorner').firstChild.classList.add('on');
$('tsHint').onclick=function(){TS.hint=true;tsDraw()};
$('tsA').addEventListener('input',tsDraw);$('tsD').addEventListener('input',tsDraw);
var ST={s:1.6,i:1.4};
function stDraw(){
  var s=ST.s,i=ST.i,D=100*(s-i),hm=(s+i)/2;
  var Y=function(h){return 285-(h-0.9)*150};
  var o='<rect width="560" height="300" fill="#eaf3fb"/><rect x="0" y="285" width="560" height="15" fill="#b99a6b"/>';
  o+=rodSvg(440,285,2.55-0.9+0.25,150,18).replace(/y="[^"]*"/,function(m){return m});
  o+='<rect x="491" y="'+Y(2.5)+'" width="18" height="'+(285-Y(2.5))+'" fill="none"/>';
  o+=L(90,Y(hm),440,Y(s),'#c1121f',2)+L(90,Y(hm),440,Y(i),'#c1121f',2)+L(90,Y(hm),440,Y(hm),'#c98f00',2,'6 4');
  o+='<rect x="64" y="'+(Y(hm)-14)+'" width="40" height="26" rx="5" fill="#15157a"/>'+L(84,Y(hm)+12,70,285,'#444',3)+L(84,Y(hm)+12,98,285,'#444',3);
  [[s,'HS'],[hm,'HM'],[i,'HI']].forEach(function(a){o+='<circle cx="440" cy="'+Y(a[0])+'" r="4" fill="#fff" stroke="#c1121f" stroke-width="2"/>'+T(462,Y(a[0])+4,a[1]+' '+f(a[0]),{s:12,w:700})});
  o+=L(100,Y(hm)+34,434,Y(hm)+34,'#15157a',1.6)+T(270,Y(hm)+54,'Distancia D = 100 × ('+f(s)+' − '+f(i)+') = '+f(D,1)+' m',{a:'middle',w:700,c:'#15157a',s:14});
  $('stSvg').innerHTML=svg(560,300,o);
  $('stH').textContent=f(s)+' m';$('stI').textContent=f(i)+' m';
  $('stKv').innerHTML='<b>HS − HI</b><span>'+f(s-i)+' m</span><b>Distancia</b><span>100 × '+f(s-i)+' = <b>'+f(D,1)+' m</b></span><b>Lectura media</b><span>'+f(hm)+' m</span>';
}
$('stS').addEventListener('input',function(){ST.s=+this.value;if(ST.s-ST.i<0.02){ST.i=ST.s-0.02;$('stIn').value=ST.i}if(ST.s-ST.i>0.6){ST.i=ST.s-0.6;$('stIn').value=ST.i}stDraw()});
$('stIn').addEventListener('input',function(){ST.i=+this.value;if(ST.s-ST.i<0.02){ST.s=ST.i+0.02;$('stS').value=ST.s}if(ST.s-ST.i>0.6){ST.s=ST.i+0.6;$('stS').value=ST.s}stDraw()});

/* ------------ 7. GNSS ------------ */
var SATS=(function(){
  var seed=7;var rn=function(){seed=(seed*1664525+1013904223)%4294967296;return seed/4294967296};
  var a=[];for(var i=0;i<28;i++)a.push({az:rn()*360,el:6+rn()*82,c:i%4});
  return a;
})();
var COLS=['#0000fc','#c1121f','#0a8a4a','#d79a00'];
function blocked(s){
  if(!$('gObs').checked)return false;
  if(s.az>=140&&s.az<=320&&s.el<72)return true;
  if(s.az>=10&&s.az<=90&&s.el<45)return true;
  return false;
}
function gDraw(){
  var cv=$('gCv'),W=600;cv.width=W;cv.height=W;var c=cv.getContext('2d'),R=W/2-30,cx=W/2,cy=W/2;
  var mask=+$('gM').value;$('gMv').textContent=mask+'°';
  c.fillStyle='#eaf3fb';c.fillRect(0,0,W,W);
  c.fillStyle='#fff';c.beginPath();c.arc(cx,cy,R,0,7);c.fill();c.strokeStyle='#15157a';c.lineWidth=3;c.stroke();
  c.strokeStyle='#cfd3ea';c.lineWidth=1;[30,60].forEach(function(e){c.beginPath();c.arc(cx,cy,R*(90-e)/90,0,7);c.stroke()});
  c.beginPath();c.moveTo(cx,cy-R);c.lineTo(cx,cy+R);c.moveTo(cx-R,cy);c.lineTo(cx+R,cy);c.stroke();
  c.fillStyle='#15157a';c.font='bold 16px Arial';c.textAlign='center';c.fillText('N',cx,cy-R-8);c.fillText('S',cx,cy+R+20);c.fillText('E',cx+R+14,cy+5);c.fillText('O',cx-R-14,cy+5);
  c.fillStyle='#8c919e';c.font='11px Arial';c.fillText('30°',cx+4,cy-R*60/90+12);c.fillText('60°',cx+4,cy-R*30/90+12);
  var pos=function(az,el){var r=R*(90-el)/90,t=az*Math.PI/180;return [cx+r*Math.sin(t),cy-r*Math.cos(t)]};
  if($('gObs').checked){
    [[140,320,72,'rgba(90,90,100,.5)'],[10,90,45,'rgba(46,125,50,.45)']].forEach(function(w){
      c.fillStyle=w[3];c.strokeStyle='rgba(60,60,70,.7)';c.lineWidth=2;c.beginPath();
      var first=true;for(var a=w[0];a<=w[1];a+=3){var p=pos(a,w[2]);if(first){c.moveTo(p[0],p[1]);first=false}else c.lineTo(p[0],p[1])}
      for(var a2=w[1];a2>=w[0];a2-=3){var q=pos(a2,0);c.lineTo(q[0],q[1])}
      c.closePath();c.fill();c.stroke();
    });
  }
  // máscara de elevación
  c.strokeStyle='#c1121f';c.setLineDash([6,5]);c.lineWidth=1.5;c.beginPath();c.arc(cx,cy,R*(90-mask)/90,0,7);c.stroke();c.setLineDash([]);
  var vis=[],lost=0;
  SATS.forEach(function(s,i){
    var p=pos(s.az,s.el),ok=s.el>=mask&&!blocked(s);
    if(ok)vis.push(s);else if(s.el>=mask)lost++;
    c.beginPath();c.arc(p[0],p[1],ok?9:6,0,7);
    if(ok){c.fillStyle=COLS[s.c];c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.stroke()}
    else{c.strokeStyle='#9aa0b4';c.lineWidth=1.5;c.stroke()}
  });
  var n=vis.length;
  var sec={};vis.forEach(function(s){sec[Math.floor(s.az/45)]=1});var cov=Object.keys(sec).length/8;
  var pd=n>=4?Math.max(0.8,14/n)*(1.8-0.8*cov):null;
  var mode=$('gMode').value,st,acc,uso;
  if(n<4){st='Sin posición';acc='—';uso='Faltan satélites: se necesitan al menos 4.'}
  else if(mode==='a'){st='Autónomo';acc='≈ 2 a 5 m';uso='Reconocimiento y navegación. No sirve para replantear.'}
  else if(mode==='d'){st='Diferencial';acc='≈ 0,3 a 1 m';uso='Levantamientos generales, SIG. Aún no sirve para fundaciones.'}
  else if(n>=8&&pd<2.2&&cov>=0.6&&lost<5){st='RTK fijo';acc='≈ 1 a 3 cm';uso='Topografía inicial, ubicación de ejes y puntos de control en terreno abierto.'}
  else if(n>=5){st='RTK flotante';acc='≈ 20 a 50 cm';uso='Aún no sirve para replantear. '+(lost>=5?'Los edificios y árboles bloquean y rebotan la señal: busca un lugar con cielo más abierto.':'Espera la solución fija o sube la calidad del cielo.')}
  else{st='RTK sin solución';acc='≈ varios decímetros o más';uso='Pocos satélites: no se puede fijar.'}
  $('gKv').innerHTML='<b>Satélites usados</b><span>'+n+' de '+SATS.length+'</span><b>Geometría (PDOP)</b><span>'+(pd?f(pd,1)+(pd<2?' · buena':pd<4?' · regular':' · mala'):'—')+'</span><b>Estado</b><span>'+st+'</span><b>Precisión horizontal</b><span>'+acc+'</span>';
  msg($('gMsg'),st==='RTK fijo'?'ok':'info','<b>¿Sirve para obra?</b> '+uso+'<br><small>Valores de orden de magnitud, solo con fines didácticos.</small>');
}
['gObs','gM','gMode'].forEach(function(i){$(i).addEventListener('input',gDraw)});

/* ------------ 8. DESAFÍO ------------ */
var QS=[
 {q:'La mira sobre el punto P marca 1,820 m y sobre el PR marca 1,385 m. ¿Cuál punto está más alto?',o:['El PR, porque su lectura es menor','P, porque su lectura es mayor','Quedaron a la misma altura','No se puede saber'],a:0,e:'Lectura menor significa que el suelo está más cerca de la visual: el punto está más alto.'},
 {q:'Cota del PR = 100,000 m. Lectura atrás = 1,500 m. ¿Cuánto vale la altura instrumental CI?',o:['101,500 m','98,500 m','150,000 m','66,667 m'],a:0,e:'CI = cota del PR + lectura atrás = 100,000 + 1,500 = 101,500 m. La lectura atrás se suma.'},
 {q:'CI = 101,500 m. La mira en el punto P marca 1,820 m. ¿Cuál es la cota de P?',o:['99,680 m','103,320 m','100,320 m','98,180 m'],a:0,e:'Cota P = CI − lectura adelante = 101,500 − 1,820 = 99,680 m. La lectura adelante se resta.'},
 {q:'Un patio de 10 m debe tener 2 % de pendiente hacia el desagüe. ¿Cuánto es el desnivel entre sus extremos?',o:['0,20 m','2,00 m','0,02 m','5,00 m'],a:0,e:'Desnivel = 10 m × 2 / 100 = 0,20 m, o sea 20 cm.'},
 {q:'En el desagüe de ese patio, ¿cómo será la lectura de la mira respecto de la del punto alto?',o:['Mayor, porque el desagüe queda más bajo','Menor, porque el desagüe queda más bajo','Igual, porque el nivel es el mismo','Depende solo de la distancia'],a:0,e:'El punto más bajo está más lejos de la visual: la lectura es mayor. Aquí, la del punto alto más 0,20 m.'},
 {q:'El terreno natural está en cota 100,80 m y el proyecto pide cota 100,30 m. ¿Qué hay que hacer?',o:['Corte de 0,50 m','Relleno de 0,50 m','Corte de 1,10 m','Nada, ya está a nivel'],a:0,e:'El terreno está sobre el proyecto: hay que cortar (sacar) 100,80 − 100,30 = 0,50 m.'},
 {q:'Quieres marcar la esquina de una zapata con una estación total. ¿Qué datos usas?',o:['Un ángulo horizontal y una distancia','Solo la altura del trípode','Solo la hora y la fecha','Solo la lectura de la mira'],a:0,e:'Con ángulo y distancia desde un punto conocido, la estación ubica el punto en el plano.'},
 {q:'Para controlar la cota final de un radier de bodega con precisión de milímetros, ¿qué conviene usar?',o:['Nivel con mira','GNSS autónomo','Una huincha sola','Un teléfono celular'],a:0,e:'El nivel entrega un plano horizontal y compara alturas con milímetros de precisión. El GNSS es menos preciso en altura.'},
 {q:'¿Cuántos satélites como mínimo necesita un receptor GNSS para calcular su posición?',o:['4','2','1','10'],a:0,e:'Son cuatro incógnitas: este, norte, altura y error del reloj del receptor.'},
 {q:'Un taquímetro lee hilo superior 1,700 m e hilo inferior 1,500 m. ¿A qué distancia está la mira?',o:['20 m','2 m','200 m','0,2 m'],a:0,e:'Distancia = 100 × (1,700 − 1,500) = 100 × 0,200 = 20 m.'},
 {q:'¿Por qué se debe centrar la burbuja antes de medir con el nivel?',o:['Para que la visual sea horizontal y las lecturas sean confiables','Para que el equipo pese menos','Para que se vea más grande la mira','Porque lo pide el trípode'],a:0,e:'Con el equipo inclinado, la visual no es horizontal y el error crece con la distancia.'},
 {q:'¿Qué pasa con un receptor GNSS junto a un edificio alto?',o:['Pierde satélites y empeora la posición','Mejora porque hay más sombra','No cambia nada','Mide mejor la altura'],a:0,e:'El edificio bloquea o rebota señales: se ven menos satélites y la geometría empeora.'}
];
var RS={ok:0,done:0,list:[]};
function rBuild(){
  var qs=QS.slice().sort(function(){return Math.random()-.5}).slice(0,10);
  RS={ok:0,done:0,list:qs};
  $('rOk').textContent=0;$('rTot').textContent='0 / 10';clr($('rFin'));
  $('rQs').innerHTML=qs.map(function(q,qi){
    var idx=[0,1,2,3].sort(function(){return Math.random()-.5});
    return '<div class="q" id="rq'+qi+'"><p>'+(qi+1)+'. '+q.q+'</p>'+idx.map(function(k){return '<button class="o" data-q="'+qi+'" data-k="'+k+'">'+q.o[k]+'</button>'}).join('')+'<div class="ex">'+q.e+'</div></div>';
  }).join('');
  $('rQs').querySelectorAll('.o').forEach(function(b){b.onclick=function(){
    var qi=+b.dataset.q,box=$('rq'+qi);if(box.classList.contains('done'))return;
    box.classList.add('done');var good=+b.dataset.k===RS.list[qi].a;
    b.classList.add(good?'ok':'bad');if(!good)box.querySelectorAll('.o').forEach(function(x){if(+x.dataset.k===RS.list[qi].a)x.classList.add('ok')});
    RS.done++;if(good)RS.ok++;$('rOk').textContent=RS.ok;$('rTot').textContent=RS.done+' / 10';
    if(RS.done===10){var pct=RS.ok*10;msg($('rFin'),RS.ok>=7?'ok':'info','<b>Terminaste: '+RS.ok+' de 10.</b> '+(RS.ok>=9?'¡Excelente nivel!':RS.ok>=7?'Muy bien, vas por buen camino.':'Repasa los módulos 1 y 2 y vuelve a intentarlo.'))}
  }});
}
$('rNew').onclick=function(){rBuild();window.scrollTo(0,0)};

/* ------------ inicio ------------ */
cNew();nivReset();pDraw();cDraw();bDraw();tsDraw();stDraw();gDraw();rBuild();mNew();mStats();
})();
