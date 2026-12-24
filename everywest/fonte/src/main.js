import gsap from 'gsap';import {ScrollTrigger} from 'gsap/ScrollTrigger';import {Flip} from 'gsap/Flip';import Lenis from 'lenis';
import {prog,STAGE,TOPO,FROST} from './gl.js';
gsap.registerPlugin(ScrollTrigger,Flip);
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const A=window.EW,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const url={};const U=k=>{if(!url[k]){const b=atob(A[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);url[k]=URL.createObjectURL(new Blob([u],{type:'image/webp'}));A[k]=1}return url[k]};
const img=k=>new Promise((r,j)=>{const i=new Image;i.onload=()=>r(i);i.onerror=j;i.src=U(k)});
document.documentElement.style.setProperty('--frost',`url(${U('frost')})`);
const P=[['summit','Summit 01','Branco e azul aço','#eceae6','#647a92','cl','O casaco que abre a coleção. Corpo branco com recortes azul aço nos ombros e nas mangas.'],
['glacier','Glacier','Azul gelo e branco','#88adc6','#eef3f6','az','A cor do gelo quando a luz passa por dentro. Zíper e recortes em branco.'],
['black','Black Ridge','Preto e grafite','#2c2d32','#6a6f79','es','Pra quem quer sumir na sombra da pedra. Recortes em grafite fosco.'],
['ice','Ice Line','Branco e azul claro','#f0f3f6','#80b0cf','cl','Branco neve com uma linha azul que atravessa o peito e desce pelo zíper.'],
['whiteout','Whiteout','Branco e prata','#f4f4f1','#b9c4cf','cl','O mais cheio da coleção. Gomos largos, tudo claro, feito pra nevasca.'],
['deep','Deep Night','Marinho e azul aço','#22304b','#5c7492','es','O azul do céu uma hora depois do sol cair.'],
['sand','Sand Peak','Areia e off-white','#c4b296','#ece5d8','cl','O único tom quente da coleção. Pedra seca, sem neve.'],
['silver','Silver Storm','Cinza e grafite','#a8aeb7','#4a4f58','es','Cinza de tempestade com recortes escuros nos ombros.']].map(([id,n,c,a,b,t,d])=>({id,n,c,a,b,t,d}));
const by=id=>P.find(p=>p.id===id),SZ=['P','M','G','GG'],PR=1299,BRL=v=>'R$ '+v.toLocaleString('pt-BR');
const S={c:'summit',s:'M',bag:[]};const mob=()=>innerWidth<=760,port=()=>mob()||innerHeight>innerWidth;
/* scroll */
let lenis=null;if(!RM&&matchMedia('(hover:hover)').matches){lenis=new Lenis({lerp:.105});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const goTo=y=>lenis?lenis.scrollTo(y,{duration:1.5}):scrollTo({top:y,behavior:RM?'auto':'smooth'});
const M={x:0,y:0,tx:0,ty:0};addEventListener('pointermove',e=>{if(e.pointerType!=='touch'){M.tx=e.clientX/innerWidth*2-1;M.ty=1-e.clientY/innerHeight*2}},{passive:true});
/* option buttons */
const dot=p=>`<span class="dot" style="--a:${p.a};--b:${p.b}"></span>`;
const press=(box,v)=>$$('button',box).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
$$('.sz').forEach(b=>{b.innerHTML=SZ.map(s=>`<button data-v="${s}">${s}</button>`).join('');b.onclick=e=>{const v=e.target.dataset.v;if(v){S.s=v;$$('.sz').forEach(z=>press(z,v))}};press(b,S.s)});
const HC=['summit','glacier','ice','sand','silver','deep','black'];
$('.sw').innerHTML=HC.map(id=>`<button data-v="${id}" aria-label="${by(id).n}, ${by(id).c}"><em>${by(id).n}</em>${dot(by(id))}</button>`).join('');press($('.sw'),S.c);
/* ---------- opening shot ---------- */
const stage=$('.stage'),feats=$$('.feat'),pt=$('.pt'),bars=$$('.prog i');
const T0=[.14,.29,.44,.59],HOLD=.065,END=.86;
let Q=1,G=null,ready=false,texJ={},texC={},cA=null,cB=null,texL=[],mixA=null,mixB=null,mixT={v:0},open={f:1,l:0,j:0},vis=true;
function keys(asp){
  const m=port(),r=1400/1419,f=(u,w,h,sx,sy,spin)=>{const a=(u*2-1)*h*r,b=(1-2*w)*h,c=Math.cos(spin),d=Math.sin(spin);return{x:sx-(c*a-d*b),y:sy-(d*a+c*b),h,spin}};
  const s=m?0:.215*asp,y=m?.17:0,z=m?[.62,.68,.66,.66]:[1.02,1.18,1.12,1.06];
  return [m?{x:0,y:.075,h:Math.min(.235,.51*asp),spin:0}:{x:.085*asp,y:-.105,h:Math.min(.435,.28*asp),spin:0},
    f(.54,.17,z[0],s,y+(m?-.02:.02),.03),f(.787,.45,z[1],-s,y,-.05),f(.575,.42,z[2],s,y,.04),f(.365,.90,z[3],-s,y,-.03),
    wear(asp).j];
}
const wear=a=>{const m=port(),h=m?Math.min(.36,.70*a):.5,x=m?0:.085*a,y=m?.015:-.135;return{m:[x,y,h*1180/1653,h],j:{x:x-.012*h,y:y+.32*h-.734*h*.71,h:h*.71,spin:0}}};
const seg=p=>{ // returns eased index along keyframes
  const st=[.03,...T0.flatMap(t=>[t,t+HOLD]),END];let i=0;if(p<=st[0])return 0;
  for(let k=0;k<5;k++){const a=k?T0[k-1]+HOLD:.03,b=k<4?T0[k]:END;if(p<a)return k;if(p<=b)return k+gsap.parseEase('power2.inOut')((p-a)/(b-a))}return 5};
async function boot(){
  const cv=$('#gl');try{G=prog(cv,STAGE)}catch(e){console.error(e)}
  if(!G){document.documentElement.classList.add('nogl');$('.pin').style.backgroundImage=`url(${U(mob()?'mv':'mh')})`;cv.remove();return}
  const v=innerHeight>innerWidth,L=v?'em':'wm',n=A.n[L],mid=n>>1;
  const [mt,md,j,jd,fr,l,mo,mod]=await Promise.all([img(v?'mv':'mh'),img(v?'mvd':'mhd'),img('p_summit'),img('jd'),img('frost'),img(L+mid),img('m_summit'),img('mdd')]);
  const g=G;g.asp=mt.width/mt.height;g.s('tM',g.tex(mt));g.s('tMd',g.tex(md,false));g.s('tJd',g.tex(jd,false));g.s('tF',g.tex(fr));
  texJ.summit=g.tex(j);mixA=mixB=texJ.summit;texC.summit=cA=cB=g.tex(mo);g.s('tCd',g.tex(mod,false));g.lr=l.height/l.width;g.L=L;g.n=n;texL[mid]=g.tex(l);g.mid=mid;ready=true;
  gsap.timeline().to(open,{f:0,duration:RM?0:2.6,ease:'power2.inOut'},.1).to(open,{l:1,duration:RM?0:2.4,ease:'power3.out'},RM?0:.7).to(open,{j:1,duration:RM?0:1.9,ease:'power3.out'},RM?0:1.05);
  // remaining frames and colours arrive while the frost melts
  const order=[...Array(n).keys()].sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid));
  for(const k of order)if(!texL[k]){texL[k]=g.tex(await img(L+k));await new Promise(r=>setTimeout(r,8))}g.all=true;
  for(const id of HC)await cols(id);
}
async function cols(id){if(!texJ[id])texJ[id]=G.tex(await img('p_'+id));if(!texC[id])texC[id]=G.tex(await img('m_'+id))}
async function setColor(id){if(id===S.c)return;S.c=id;$$('.sw,.wsw').forEach(x=>press(x,id));const w=$('.wn'),nm=()=>{w.textContent=by(id).n;$('.wc').textContent=by(id).c};RM?nm():gsap.timeline().to(w,{y:-24,opacity:0,duration:.22,onComplete:nm}).fromTo(w,{y:34,opacity:0},{y:0,opacity:1,duration:.6,ease:'power3.out'});if(!ready)return;await cols(id);if(S.c!==id)return;gsap.killTweensOf(mixT);if(mixT.v>.5){mixA=mixB;cA=cB}mixB=texJ[id];cB=texC[id];mixT.v=0;gsap.to(mixT,{v:1,duration:RM?0:1.35,ease:'power1.inOut',onComplete(){mixA=mixB;cA=cB;mixT.v=0}})}
$('.wsw').innerHTML=HC.map(id=>`<button data-v="${id}" aria-label="${by(id).n}, ${by(id).c}">${dot(by(id))}</button>`).join('');press($('.wsw'),S.c);$$('.sw,.wsw').forEach(x=>x.onclick=e=>{const b=e.target.closest('button');if(b)setColor(b.dataset.v)});
let sp=0;
function drawStage(t){
  const r=stage.getBoundingClientRect(),H=innerHeight;if(r.bottom<0||r.top>H)return;
  const p=clamp(-r.top/(r.height-H));sp=RM?p:mix(sp,p,.16);if(Math.abs(sp-p)<1e-5)sp=p;
  const hero=$('.hero'),k=seg(sp),h0=clamp(1-k*2.6);hero.style.opacity=h0;hero.style.transform=`translate3d(0,${-(1-h0)*70}px,0)`;hero.style.visibility=h0<.02?'hidden':'visible';
  const asp=innerWidth/H,K=keys(asp),i=Math.min(4,Math.floor(k)),f=k-i,a=K[i],b=K[i+1],J={x:mix(a.x,b.x,f),y:mix(a.y,b.y,f),h:mix(a.h,b.h,f)-Math.sin(f*Math.PI)*(i&&i<4?.16:0),spin:mix(a.spin,b.spin,f)};
  let on=-1;feats.forEach((el,n)=>{const d=Math.abs(k-(n+1)),o=clamp(1-d*3.4),x=el.firstElementChild;el.style.pointerEvents=n===4&&d<.2?'auto':'none';el.style.visibility=o>.01?'visible':'hidden';el.style.opacity=o;x.style.translate=`0 ${(n+1-k)*150}px`;if(d<.12)on=n});
  bars.forEach((x,n)=>x.style.setProperty('--k',clamp((sp-(n?T0[n-1]+HOLD:.05))/(T0[n]+HOLD-(n?T0[n-1]+HOLD:.05)))));$('.prog').style.opacity=clamp((k-.6)*3)*clamp((4.4-k)*3);
  const m=port(),fo=clamp(1-Math.abs(k-Math.round(k))*7)*(k>.8&&k<4.2?1:0);pt.style.opacity=fo;if(fo){const n=Math.round(k);pt.style.left=(m?50:(n%2?71.5:28.5))+'%';pt.style.top=(m?33:50)+'%';pt.style.strokeDasharray=`${ss(.0,1,fo)} 1`;pt.style.transform=`rotate(${(1-fo)*40}deg)`}
  if(!ready)return;const g=G;g.size((m?1.6:1.75)*Q);
  const bob=RM?0:Math.sin(t*.85)*.008*(1-clamp(k)*.6),mx=M.x,my=M.y,tilt=.05+.03*clamp(k);
  g.f('uR',g.w,g.h);g.f('uT',RM?4:t%600);g.f('uM',mx+(RM?0:Math.sin(t*.45)*.22),my+(RM?0:Math.cos(t*.37)*.16));g.f('uAsp',g.asp);
  const wr=ss(4.1,4.95,k);g.f('uZoom',1+.05*open.f+.42*ss(0,1,k)-.34*wr);g.f('uSink',ss(0,1,k)*.5*(1-wr));g.f('uFoot',wr);g.f('uWear',ss(4.42,4.94,k));g.f('uB',...wear(asp).m);g.f('uVeil',m?Math.max(ss(.5,1,k),h0*.62):0);g.f('uFog',ss(.25,1.05,k)*.93*(1-ss(4.25,4.95,k)*.9));g.f('uFrost',open.f);g.f('uMix',mixT.v);g.f('uTilt',tilt);g.f('uDim',m?0:Math.max(h0,wr));
  const lw=m||g.L==='em'?Math.min(.47*asp*1.0,.27):Math.min(.485*asp,.98),lh=lw*g.lr,ly=(g.L==='em'?.275:.262)-(1-open.l)*.24+ss(0,.9,k)*(1-wr)*.42;
  g.f('uL',0,ly,lw,lh);g.f('uLogoA',open.l*(k<4?1-ss(.35,.9,k):wr));
  let fi=g.mid+clamp(mx,-1,1)*g.mid;if(!g.all)fi=g.mid;let f0=Math.floor(fi),f1=Math.min(f0+1,g.n-1);g.s('tLa',texL[f0]);g.s('tLb',texL[f1]);g.f('uBlend',ss(.2,.8,fi-f0));
  g.f('uJ',J.x+mx*.006,J.y+bob-(1-open.j)*1.15,J.h*1400/1419,J.h);g.f('uSpin',J.spin+(RM?0:Math.sin(t*.6)*.012)+mx*-.012+(1-open.j)*.22);g.s('tJa',mixA);g.s('tJb',mixB);g.s('tCa',cA);g.s('tCb',cB);g.draw();
}
/* ---------- collection ---------- */
const grid=$('.grid'),lay=['','w','s','s','s','s','','',''];
const cardHTML=(p,c)=>`<article class="card ${c}" data-id="${p.id}"><div class="ph"><div class="fc"></div>${c==='w'?'<canvas class="em" aria-hidden="true"></canvas>':''}<img src="${U('p_'+p.id)}" width="1400" height="1419" alt="Casaco ${p.n}, ${p.c.toLowerCase()}" decoding="async"><button class="addq" aria-label="Pôr ${p.n} na sacola"><svg><use href="#pl"/></svg></button></div><div class="inf"><h3 class="d"><button>${p.n}</button></h3><span class="m">R$ 1.299</span></div><p>${p.c}</p></article>`;
const ORD=[['glacier','w'],['summit','s'],['black','s'],['ice','s'],['whiteout','s'],['deep',''],['sand',''],['silver','']];
grid.innerHTML=ORD.map(([id,c])=>cardHTML(by(id),c)).join('');
const FL=[['','Todas'],['cl','Claras'],['az','Azul'],['es','Escuras']];$('.fl').innerHTML=FL.map(([v,n])=>`<button data-v="${v}">${n}</button>`).join('');press($('.fl'),'');
$('.fl').onclick=e=>{const v=e.target.dataset.v;if(v===undefined)return;press($('.fl'),v);const cs=$$('.card'),st=Flip.getState(cs);cs.forEach(c=>{const p=by(c.dataset.id);c.hidden=!!v&&p.t!==v;c.className='card '+(v?'':ORD.find(o=>o[0]===p.id)[1])});if(mob())grid.scrollTo({left:0});
  if(!RM)Flip.from(st,{duration:.8,ease:'power3.inOut',absolute:true,onEnter:x=>gsap.fromTo(x,{opacity:0,y:40},{opacity:1,y:0,duration:.6}),onLeave:x=>gsap.to(x,{opacity:0,duration:.3}),onComplete:()=>ScrollTrigger.refresh()});else ScrollTrigger.refresh()};
grid.onclick=e=>{const c=e.target.closest('.card');if(!c)return;if(e.target.closest('.addq'))add(c.dataset.id);else openP(c.dataset.id)};
if(matchMedia('(hover:hover)').matches&&!RM)$$('.card').forEach(c=>{const i=$('img',c);c.onpointermove=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;i.style.cssText=`--rx:${-y*16}deg;--ry:${x*22}deg;--x:${x*18}px;--y:${-16+y*12}px`};c.onpointerleave=()=>i.style.cssText=''});
if(!RM&&!mob()){gsap.set('.card',{y:110,opacity:0});ScrollTrigger.batch('.card',{start:'top 92%',once:true,onEnter:b=>gsap.to(b,{y:0,opacity:1,duration:1.15,stagger:.09,ease:'power3.out',clearProps:'transform,opacity'})})}
if(!RM)gsap.fromTo('.ch h2',{xPercent:-9},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.ch',start:'top bottom',end:'top 25%',scrub:.6}});
/* ice emblem: turns only while the cursor is over the card */
let em=[],emOn=false,emV=0,emT=0,emLast=-1;const emC=$('.card.w .em'),emX=emC.getContext('2d'),emMid=A.n.em>>1;
async function loadEm(){if(emOn)return;emOn=true;const o=[...Array(A.n.em).keys()].sort((a,b)=>Math.abs(a-emMid)-Math.abs(b-emMid));for(const k of o){em[k]=await img('em'+k);if(k===emMid){emC.width=em[k].width;emC.height=em[k].height}}}
{const c=emC.closest('.card');c.addEventListener('pointermove',e=>{if(e.pointerType==='touch'||RM)return;const r=c.getBoundingClientRect();emT=((e.clientX-r.left)/r.width*2-1)});c.addEventListener('pointerleave',()=>emT=0)}
function drawEm(){if(!em[emMid])return;emV+=(emT-emV)*.09;const k=Math.round(emMid+clamp(emV,-1,1)*emMid);if(k===emLast||!em[k])return;emLast=k;emX.clearRect(0,0,emC.width,emC.height);emX.drawImage(em[k],0,0)}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){loadEm();o.disconnect()}},{rootMargin:'1200px'}).observe(grid);
/* living background */
let B=null;try{B=prog($('#topoc'),TOPO)}catch(e){console.error(e)}
function drawTopo(t){if(!B)return;const r=$('.col').getBoundingClientRect(),H=innerHeight;if(r.bottom<0||r.top>H)return;B.size(1);B.f('uR',B.w,B.h);B.f('uM',M.x,M.y);B.f('uT',RM?2:t);B.f('uS',-r.top/H*.55);B.f('uE',1-r.top/H,1-r.bottom/H);B.draw()}
/* ---------- manifesto under frost ---------- */
const fz=$('#fz'),mk=document.createElement('canvas'),mx=mk.getContext('2d'),wd=document.createElement('canvas');mk.width=200;mk.height=120;mx.fillRect(0,0,200,120);let F=null,Fr=false,Ft,Fk,ptr=null,wk='';
function words(){const w=fz.clientWidth,h=fz.clientHeight,d=Math.min(devicePixelRatio||1,1.75),k=w+'x'+h;if(k===wk)return;wk=k;wd.width=w*d;wd.height=h*d;const c=wd.getContext('2d');c.scale(d,d);c.fillStyle='#fff';const L=['Nascida na montanha.','Feita pro frio.','Construída pra durar.'],m=h>w,X=m?L:L;let s=200;c.font=`400 ${s}px ArchivoC`;const mw=Math.max(...X.map(l=>c.measureText(l).width)),pad=clamp(w*.032,18,56);s=m?Math.min(s*(w-pad*2)/mw,h*.05):Math.min(s*(w-pad*2)*.44/mw,h*.12);c.font=`400 ${s}px ArchivoC`;c.letterSpacing=-s*.035+'px';const lh=s*1.12,y0=m?h*.90-lh*X.length+s*.78-s*.5:(h-lh*X.length)/2+s*.78;X.forEach((l,i)=>c.fillText(l,m?pad:pad+0,y0+i*lh));F.upd(Ft,wd)}
async function bootF(){try{F=prog(fz,FROST)}catch(e){console.error(e)}if(!F)return;const[a,b,f,,mm]=await Promise.all([img('wd'),img('wdd'),img('frost'),document.fonts.load('400 80px ArchivoC'),img('wdm')]);F.s('tMm',F.tex(mm));F.asp=a.width/a.height;F.s('tM',F.tex(a));F.s('tMd',F.tex(b,false));F.s('tF',F.tex(f));wd.width=wd.height=4;Ft=F.tex(wd,false);Fk=F.tex(mk,false);F.s('tW',Ft);F.s('tK',Fk);Fr=true}
new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){bootF();o.disconnect()}},{rootMargin:'1400px'}).observe(fz);
const wipe=e=>{const r=fz.getBoundingClientRect();ptr=[(e.clientX-r.left)/r.width*200,(e.clientY-r.top)/r.height*120]};fz.addEventListener('pointermove',wipe,{passive:true});fz.addEventListener('pointerdown',wipe,{passive:true});fz.addEventListener('touchmove',e=>wipe(e.touches[0]),{passive:true});
$('.hint').textContent=matchMedia('(hover:hover)').matches?'Passa o mouse pra derreter o gelo':'Arrasta o dedo pra derreter o gelo';let wiped=0;
function drawF(t){if(!Fr)return;const r=$('.frz').getBoundingClientRect(),H=innerHeight;if(r.bottom<0||r.top>H)return;const p=clamp(-r.top/(r.height-H));words();F.size((mob()?1.4:1.5)*Q);
  mx.globalCompositeOperation='source-over';mx.fillStyle='rgba(0,0,0,.010)';mx.fillRect(0,0,200,120);
  const a=RM?1:ss(.06,.72,p+clamp(-r.top/H+.15)*.12);if(a>0){mx.globalCompositeOperation='lighten';const R=40+a*190,gr=mx.createRadialGradient(100,60,0,100,60,R);const v=Math.round(a*255);gr.addColorStop(0,`rgb(${v},${v},${v})`);gr.addColorStop(.55,`rgb(${v*.8|0},${v*.8|0},${v*.8|0})`);gr.addColorStop(1,'rgb(0,0,0)');mx.fillStyle=gr;mx.fillRect(0,0,200,120)}
  if(ptr){mx.globalCompositeOperation='lighter';const q=mob()?20:17,g=mx.createRadialGradient(ptr[0],ptr[1],0,ptr[0],ptr[1],q);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');mx.fillStyle=g;mx.fillRect(0,0,200,120);ptr=null;if(++wiped>40)$('.hint').style.opacity=0}
  F.upd(Fk,mk);F.f('uR',F.w,F.h);F.f('uM',M.x,M.y);F.f('uT',RM?2:t);F.f('uAsp',F.asp);F.f('uP',p);F.f('uFoc',.755);F.f('uTop',1-ss(0,.14,p));F.f('uFront',innerHeight>innerWidth?1:0);F.draw()}
/* ---------- loop ---------- */
let fN=0,fT=0;const tune=dt=>{if(open.f>0||dt>250)return;fT+=dt;if(++fN>=50){if(fT/fN>25&&Q>.5)Q=Math.max(.5,Q*.8);fN=fT=0}};
const topb=$('.top');let ly=0;
gsap.ticker.add((t,dt)=>{if(document.hidden)return;tune(dt);M.x+=(M.tx-M.x)*.06;M.y+=(M.ty-M.y)*.06;if($('#pd').classList.contains('full'))return;drawStage(t);drawTopo(t);drawEm(t);drawF(t);const y=scrollY;if(Math.abs(y-ly)>6){topb.classList.toggle('up',y>ly&&y>innerHeight*.5);ly=y}});
if(!RM)gsap.from('.hero h1 i',{yPercent:110,duration:1.3,stagger:.12,ease:'power4.out',delay:.9});if(!RM)gsap.from('.hero p,.hero .buy,.hero .sw button',{opacity:0,y:26,duration:.9,stagger:.05,ease:'power3.out',delay:1.45});
$$('a[href^="#"]').forEach(a=>a.onclick=e=>{e.preventDefault();const h=a.getAttribute('href');goTo(h==='#topo'?0:h==='#casaco'?stage.offsetTop+(stage.offsetHeight-innerHeight)*(T0[0]+.03):$(h).offsetTop+(h==='#manifesto'?innerHeight*.75:0))});
/* ---------- dialogs ---------- */
function show(d){if(d.open)return;d.showModal();lenis?lenis.stop():document.documentElement.style.overflow='hidden';d.getBoundingClientRect();d.classList.add('on');if(d.id==='pd')setTimeout(()=>d.open&&d.classList.add('full'),900)}
function hide(d){d.classList.remove('on','full');setTimeout(()=>{d.close();if(!$$('dialog[open]').length)lenis?lenis.start():document.documentElement.style.overflow=''},RM?0:600)}
$$('dialog').forEach(d=>{d.setAttribute('data-lenis-prevent','');d.addEventListener('cancel',e=>{e.preventDefault();hide(d)});d.onclick=e=>{if(e.target===d||e.target.closest('.x'))hide(d)}});
let cur='summit';const pd=$('#pd');$('.cs',pd).innerHTML=P.map(p=>`<button data-v="${p.id}" aria-label="${p.n}, ${p.c}">${dot(p)}</button>`).join('');
function fill(id,an){cur=id;const p=by(id),i=$('.pic img',pd);const set=()=>{i.src=U('p_'+id);i.alt=`Casaco ${p.n}, ${p.c.toLowerCase()}`;$('#pdn').textContent=p.n;$('.ds',pd).textContent=p.d;$('.cn',pd).textContent=p.c;press($('.cs',pd),id)};if(an&&!RM)gsap.timeline().to(i,{y:-40,opacity:0,rotate:-4,duration:.28,ease:'power2.in',onComplete:set}).fromTo(i,{y:60,opacity:0,rotate:4},{y:0,opacity:1,rotate:0,duration:.75,ease:'power3.out'});else set()}
function openP(id){fill(id);show(pd);if(!RM)gsap.fromTo($('.pic img',pd),{y:140,rotate:7,opacity:0},{y:0,rotate:0,opacity:1,duration:1.2,ease:'power3.out',delay:.25})}
$('.cs',pd).onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.v!==cur)fill(b.dataset.v,true)};
const count=()=>S.bag.reduce((a,i)=>a+i.q,0);let tt;
function add(id){const it=S.bag.find(i=>i.id===id&&i.s===S.s);it?it.q++:S.bag.push({id,s:S.s,q:1});render();const x=$('.toast');x.textContent=`${by(id).n}, tamanho ${S.s}, na sacola`;x.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>x.classList.remove('on'),2200)}
$('#hb').onclick=()=>add(S.c);$('#pb').onclick=()=>{add(cur);hide(pd);setTimeout(()=>{show($('#bg'))},RM?0:650)};
let pay=0;const its=$('.its'),bt=$('.bt');
function render(){$$('.n').forEach(n=>n.textContent=count());const h=$('#bgh');
  if(pay===2){h.textContent='Pedido feito';its.innerHTML='<p style="padding:8px 0">É assim que o cliente veria a confirmação. Como a loja é de demonstração, nada foi cobrado.</p>';bt.innerHTML='<button class="cta" data-a="end"><span>Voltar pra loja</span></button>';return}
  if(!S.bag.length){pay=0;h.textContent='Sacola';its.innerHTML='<p style="padding:8px 0">Ainda não tem nada aqui.</p>';bt.innerHTML='<button class="cta" data-a="shop"><span>Ver a coleção</span></button>';return}
  const tot=`<div class="tot"><span>Total</span><b>${BRL(count()*PR)}</b></div>`;
  if(pay===1){h.textContent='Pagamento';its.innerHTML=`<div class="lb">Como quer pagar?</div><div class="py"><label><input type="radio" name="py" checked>Pix</label><label><input type="radio" name="py">Cartão de crédito</label><label><input type="radio" name="py">Boleto</label></div>`;bt.innerHTML=tot+'<button class="cta" data-a="done"><span>Concluir pedido de teste</span></button><small>Loja de demonstração, nenhum valor é cobrado.</small>';return}
  h.textContent='Sacola';its.innerHTML=S.bag.map((i,k)=>`<div class="it"><img src="${U('p_'+i.id)}" alt=""><div><h3 class="d">${by(i.id).n}</h3><span>Tamanho ${i.s}</span><div class="q"><button data-k="${k}" data-d="-1" aria-label="Tirar um">−</button><span>${i.q}</span><button data-k="${k}" data-d="1" aria-label="Mais um">+</button></div></div><span class="m">${BRL(i.q*PR)}</span></div>`).join('');bt.innerHTML=tot+'<button class="cta" data-a="pay"><span>Ir pro pagamento</span></button>'}
its.onclick=e=>{const b=e.target.closest('[data-k]');if(!b)return;const i=S.bag[b.dataset.k];i.q+=+b.dataset.d;if(i.q<1)S.bag.splice(b.dataset.k,1);render()};
bt.onclick=e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='pay')pay=1;if(a==='done'){pay=2;S.bag=[]}if(a==='end'||a==='shop'){hide($('#bg'));pay=0;if(a==='shop')setTimeout(()=>goTo($('#colecao').offsetTop),620)}setTimeout(render,a==='end'?650:0)};
$$('[data-bag]').forEach(b=>b.onclick=()=>{pay=0;render();show($('#bg'))});render();
window.__ew={S,open,get ready(){return ready&&(G&&G.all)}};
boot();document.fonts.ready.then(()=>ScrollTrigger.refresh());
