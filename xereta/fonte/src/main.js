import gsap from 'gsap';import {ScrollTrigger} from 'gsap/ScrollTrigger';import Lenis from 'lenis';
gsap.registerPlugin(ScrollTrigger);
// ==== DADOS DA LOJA: preencher aqui ====
const LOJA={zap:'5511914041504',vender:'5511996370022',insta:'brechoxereta',rua:'https://www.google.com/maps/embed?pb=!4v1798150868513!6m8!1m7!1sPxq2E_NvbX8xZPYJ9ITJ0A!2m2!1d-23.580953563813!2d-46.63787233558568!3f138.11954474768004!4f1.6343691656548458!5f0.7820865974627469',end:'Rua Dr. José de Queirós Aranha, 74, Vila Mariana, São Paulo'};
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],I=window.IM,RM=matchMedia('(prefers-reduced-motion:reduce)').matches,HV=matchMedia('(hover:hover)').matches,mob=()=>innerWidth<=860;
let lenis=null;if(!RM&&HV){lenis=new Lenis({lerp:.11});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}
const goTo=h=>{const e=$(h),y=h==='#inicio'?0:e.getBoundingClientRect().top+scrollY-(mob()?48:40);lenis?lenis.scrollTo(y,{duration:1.3}):scrollTo({top:y,behavior:RM?'auto':'smooth'})};
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const h=a.getAttribute('href');if(h[0]==='#'&&h.length>1){e.preventDefault();goTo(h)}}));
let tt;const toast=m=>{const t=$('.to');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2600)};
const zap=(m,n=LOJA.zap)=>`https://wa.me/${n}?text=${encodeURIComponent(m)}`;
// fluid indicator: the leading edge moves first, the trailing edge catches up
function fluid(box,sel){const ind=$('.ind',box);let L=0,R=0,first=true;return el=>{const l=el.offsetLeft,r=l+el.offsetWidth;if(first||RM){first=false;L=l;R=r;gsap.set(ind,{x:l,width:r-l});return}
  const s={l:L,r:R},go=r>R;gsap.killTweensOf(ind);const up=()=>{L=s.l;R=s.r;ind.style.transform=`translateX(${s.l}px)`;ind.style.width=(s.r-s.l)+'px'};box._t&&box._t.kill();box._t=gsap.timeline({onUpdate:up}).to(s,{[go?'r':'l']:go?r:l,duration:.42,ease:'power3.out'},0).to(s,{[go?'l':'r']:go?l:r,duration:.62,ease:'power3.out'},.09)}}
// nav
const nav=$('.nav'),na=$$('a',nav),nf=fluid(nav);let cur=-1;const setN=i=>{if(i===cur)return;cur=i;na.forEach((a,k)=>k===i?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));nf(na[i])};
const secs=['#inicio','#pecas','#loja','#visita','#contato'].map(s=>$(s));
// tabs
const T=[['fem','Vestido, saia, blusa e lenço','Montado no manequim da vitrine, do jeito que dá pra sair usando.','50% 30%'],['masc','Terno, camisa e gravata','Roupa social pronta pra usar, dividindo a vitrine com o feminino.','62% 24%'],['inf','Criança cresce, a roupa continua boa','Camisetas, casacos, vestidinhos, sapatinhos e meias, com espaço próprio dentro da loja.','50% 50%'],['calc','Salto, sapatilha, sandália e tênis','Do adulto ao infantil, da festa ao parquinho.','60% 60%']];
const tabs=$$('.tabs button'),tf=fluid($('.tabs')),im=$('.im'),wd=$('.wd');let ti=-1,z=1;tabs.forEach(b=>b.innerHTML=`<span>${b.textContent}</span>`);
function tab(i,foc){if(i===ti)return;const d=i>ti?1:-1,f=ti<0;ti=i;tabs.forEach((b,k)=>{b.setAttribute('aria-selected',k===i);b.tabIndex=k===i?0:-1});tf(tabs[i]);$('#pn').setAttribute('aria-labelledby','t'+i);if(foc)tabs[i].focus({preventScroll:true});
  const tb=$('.tabs');if(tb.scrollWidth>tb.clientWidth)tb.scrollTo({left:tabs[i].offsetLeft-40,behavior:RM?'auto':'smooth'});
  const [k,h,p,o]=T[i],l=document.createElement('div');l.className='l';l.style.zIndex=++z;l.innerHTML=`<img src="${I[k]}" alt="${tabs[i].textContent}: peças expostas na loja" style="object-position:${o}">`;im.append(l);const w=document.createElement('div');w.innerHTML=`<h3>${h}</h3><p>${p}</p>`;const ow=[...wd.children],ol=$$('.l',im).filter(x=>x!==l);wd.append(w);
  if(f||RM){ow.forEach(x=>x.remove());ol.forEach(x=>x.remove());return}
  const a=d>0?'inset(0% 0% 0% 100% round 26px)':'inset(0% 100% 0% 0% round 26px)';gsap.fromTo(l,{clipPath:a},{clipPath:'inset(0% 0% 0% 0% round 26px)',duration:.95,ease:'power4.inOut',onComplete(){ol.forEach(x=>x.remove());l.style.clipPath=''}});gsap.fromTo($('img',l),{xPercent:d*24,scale:1.18},{xPercent:0,scale:1,duration:1.15,ease:'power3.inOut'});ol.forEach(x=>gsap.to($('img',x),{xPercent:-d*14,duration:.95,ease:'power4.inOut'}));
  ow.forEach(x=>gsap.to(x,{opacity:0,x:-d*46,duration:.3,ease:'power2.in',onComplete(){x.remove()}}));gsap.fromTo(w.children,{opacity:0,x:d*64},{opacity:1,x:0,duration:.8,stagger:.08,ease:'power3.out',delay:.3});
  tabs.forEach((b,k)=>gsap.fromTo(b,{rotate:d*(k===i?9:4)},{rotate:0,duration:1.5,ease:'elastic.out(1.1,.32)',delay:k*.03,overwrite:true}))}
tabs.forEach((b,i)=>{b.onclick=()=>tab(i);b.onkeydown=e=>{const d={ArrowRight:1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();tab((i+d+4)%4,true)}}});
let sx=null,sy;im.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY});addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx;if(Math.abs(d)>46&&Math.abs(d)>Math.abs(e.clientY-sy))tab(Math.max(0,Math.min(3,ti+(d<0?1:-1))));sx=null});im.addEventListener('dragstart',e=>e.preventDefault());
// store panels
const PL=[['araras','Araras cheias','38% 50%'],['dentro','Infantil e meias','50% 50%'],['arara2','A vitrine','60% 40%'],['bebe','Roupa de bebê','35% 50%']];
$('.pls').innerHTML=PL.map(([k,n,o],i)=>`<button class="pl" aria-expanded="${i===0}"><img src="${I[k]}" alt="" style="object-position:${o}" loading="lazy"><b>${n}</b></button>`).join('');const pls=$$('.pl'),op=b=>pls.forEach(x=>x.setAttribute('aria-expanded',x===b));pls.forEach(b=>{b.onclick=()=>op(b);b.onfocus=()=>b.matches(':focus-visible')&&op(b);if(HV)b.onmouseenter=()=>op(b)});
// visit
$('#rota').href='https://maps.app.goo.gl/GCAx5mMCpBYUuMTq5';$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(LOJA.end)}catch{const t=document.createElement('textarea');t.value=LOJA.end;document.body.append(t);t.select();document.execCommand('copy');t.remove()}toast('Endereço copiado')};
// street view + map: each frame loads once, on demand
const mp=$('.mp'),fr={},show=(k,src,title)=>{if(!navigator.onLine)return toast('Sem internet pra abrir o mapa');if(!fr[k]){const f=fr[k]=document.createElement('iframe');f.title=title;f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';f.src=src;mp.append(f)}for(const q in fr)fr[q].style.zIndex=q===k?2:1;if(!RM)gsap.fromTo(fr[k],{clipPath:`inset(0% 0% 0% ${k==='mapa'?100:0}% round 26px)`,opacity:.4},{clipPath:'inset(0% 0% 0% 0% round 26px)',opacity:1,duration:.8,ease:'power4.inOut'})};
const mapa=()=>show('mapa','https://www.google.com/maps?output=embed&z=17&q='+encodeURIComponent(LOJA.end),'Mapa do Brechó Xereta'),rua=()=>show('rua',LOJA.rua,'Street View da rua do Brechó Xereta');$('#vm').onclick=()=>LOJA.rua?rua():mapa();
const sw=$$('.sw button'),sf=fluid($('.sw'));if(LOJA.rua){$('.sw').hidden=false;$('#vm .bt span').textContent='Ver a rua da loja';sw.forEach((b,i)=>b.onclick=()=>{sw.forEach((x,k)=>x.setAttribute('aria-pressed',k===i));sf(b);i?mapa():rua()})}
const hj={Sun:0,Mon:1,Tue:2,Wed:3,Thu:4,Fri:5,Sat:6}[new Intl.DateTimeFormat('en-US',{weekday:'short',timeZone:'America/Sao_Paulo'}).format(new Date())];$$('.hr div').forEach(d=>d.classList.toggle('hj',d.dataset.d.split(' ').includes(String(hj))));
// contacts
$$('[data-zap]').forEach(a=>{a.href=zap('Oi! Vi o site do brechó.');a.target='_blank';a.rel='noopener'});
$('[data-n=zap]').href=zap('Oi! Vi o site do brechó e quero saber mais.');$('[data-n=vender]').href=zap('Oi! Vi o site do brechó e quero vender minhas peças. Como funciona?',LOJA.vender);
$('.it em').textContent='@'+LOJA.insta;$('#ins').href='https://www.instagram.com/'+LOJA.insta+'/';
// living fabric: green cloth that folds, reacts to the cursor and shifts tone with the scroll
const cv=$('#bg'),gl=cv.getContext('webgl',{alpha:false,antialias:false});let U=null;const M={x:.5,y:.5,tx:.5,ty:.5,v:0};
if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o},P=gl.createProgram();gl.attachShader(P,sh(35633,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(P,sh(35632,`precision highp float;uniform vec2 r,m;uniform float t,s,v;
float h(vec2 p){p=fract(p*vec2(123.3,456.2));p+=dot(p,p+45.3);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float H(vec2 p){float d=length(p-m);p-=(p-m)*exp(-d*d*7.)*.42;float w=n(p*vec2(1.1,.55)+vec2(t*.05,s*.35))*2.2+n(p*vec2(2.3,.8)-vec2(0.,t*.04))*.7;return sin(p.x*5.2+w*3.4+p.y*1.1+s*.6)*.5+sin(p.x*11.+w*5.+p.y*2.4)*.13;}
void main(){vec2 u=gl_FragCoord.xy/r.y;vec2 e=vec2(.004,0.);float a=H(u);vec3 N=normalize(vec3(a-H(u+e),a-H(u+e.yx),.062));vec2 l=m-u;vec3 L=normalize(vec3(l*.7+vec2(-.35,.55),.8));float d=max(dot(N,L),0.);float k=smoothstep(.0,1.,.5+.5*sin(s*1.15-1.2));
vec3 A=mix(vec3(.030,.135,.048),vec3(.055,.215,.085),k),B=mix(vec3(.085,.300,.115),vec3(.150,.420,.185),k);vec3 c=mix(A,B,d*d*1.05);c+=vec3(.55,.80,.50)*pow(d,26.)*.10;c+=vec3(.35,.62,.34)*exp(-dot(l,l)*7.)*.07;c+=(h(gl_FragCoord.xy+t)-.5)*.018;gl_FragColor=vec4(c,1.);}`));gl.linkProgram(P);if(gl.getProgramParameter(P,gl.LINK_STATUS)){gl.useProgram(P);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array([-1,-1,3,-1,-1,3]),35044);const a=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,5126,false,0,0);U=k=>gl.getUniformLocation(P,k);U={r:U('r'),m:U('m'),t:U('t'),s:U('s')}}}
let Q=.75,bw=0,bh=0,fn=0,ft=0;const size=()=>{bw=cv.width=Math.max(2,Math.round(cv.clientWidth*Q));bh=cv.height=Math.max(2,Math.round(cv.clientHeight*Q));gl&&gl.viewport(0,0,bw,bh)};size();
addEventListener('pointermove',e=>{M.tx=e.clientX/innerWidth;M.ty=1-e.clientY/innerHeight},{passive:true});
const heroF=$('.fr'),heroI=$('.fr img'),hero=$('.hero'),top=$('.top'),fig=$('.qd figure');let ly=0;
gsap.ticker.add((t,dt)=>{if(document.hidden)return;const y=scrollY,H=innerHeight;M.x+=(M.tx-M.x)*.05;M.y+=(M.ty-M.y)*.05;
  if(U&&y>H*.1){if(dt<250){ft+=dt;if(++fn>50){if(ft/fn>24&&Q>.3){Q*=.75;size()}fn=ft=0}}gl.uniform2f(U.r,bw,bh);gl.uniform2f(U.m,M.x*bw/bh,M.y);gl.uniform1f(U.t,RM?4:t);gl.uniform1f(U.s,y/H);gl.drawArrays(4,0,3)}
  if(y<H*1.3){const p=Math.min(1,y/(H*.9)),q=mob()?0:1;heroF.style.clipPath=`inset(${p*5}% ${p*4.2}% ${p*3}% ${p*4.2}% round ${p*30}px)`;heroI.style.transform=`translate3d(${RM?0:(M.x-.5)*-22*q}px,${y*.10+(RM?0:(M.y-.5)*12*q)}px,0) scale(${1.05+p*.08})`}
  if(fig&&!RM)fig.style.transform=`rotate(${-3+(M.x-.5)*3}deg) translateY(${(fig.parentNode.getBoundingClientRect().top)/H*-40}px)`;
  top.classList.toggle('on',y>H*.55);let i=0;secs.forEach((s,k)=>{if(s.getBoundingClientRect().top<H*.45)i=k});setN(i)});
// reveals
$$('.wl p').forEach(p=>{p.innerHTML=`<span>${p.innerHTML}</span>`;const s=p.firstChild;if(RM)s.style.setProperty('--k',1);else gsap.fromTo(s,{'--k':0},{'--k':1,ease:'none',scrollTrigger:{trigger:p,start:'top 86%',end:'top 42%',scrub:.5}})});
if(!RM){const dr=$('#dr'),n=dr.getTotalLength();gsap.set(dr,{strokeDasharray:n+20,strokeDashoffset:n+20});gsap.timeline().to(dr,{strokeDashoffset:0,duration:2.1,ease:'power2.inOut'},.2).from('.lb',{opacity:0,y:18,duration:.8,ease:'power3.out'},1).from('.hero h1,.hero .ht>p,.hero .ac',{opacity:0,y:34,duration:.95,stagger:.1,ease:'power3.out'},1);gsap.from(heroF,{opacity:0,duration:.9});
  $$('.pc h2,.lj h2,.vs h2,.ph p,.vt p').forEach(e=>gsap.from(e,{y:60,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 90%'}}));
  gsap.from('.im',{clipPath:'inset(100% 0% 0% 0% round 26px)',duration:1.3,ease:'power4.inOut',clearProps:'clipPath',scrollTrigger:{trigger:'.pn',start:'top 82%'}});gsap.from('.pl',{y:130,opacity:0,duration:1.1,stagger:.09,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.pls',start:'top 84%'}});gsap.from('.tabs button',{rotate:-16,duration:1.9,ease:'elastic.out(1.2,.28)',stagger:.07,scrollTrigger:{trigger:'.rail',start:'top 88%'}});
gsap.from('.mp',{clipPath:'inset(0% 0% 0% 100% round 26px)',duration:1.2,ease:'power4.inOut',clearProps:'clipPath',scrollTrigger:{trigger:'.vs',start:'top 62%'}});gsap.from('.cb,.ins',{y:90,opacity:0,duration:1.1,stagger:.1,ease:'power3.out',clearProps:'transform,opacity',scrollTrigger:{trigger:'.ct',start:'top 80%'}})}
document.fonts.ready.then(()=>{const c=cur<0?0:cur;cur=-1;setN(c);tab(0);sf(sw[0]);ScrollTrigger.refresh()});addEventListener('resize',()=>{size();const nn=fluid(nav),a=na[cur]||na[0];nn(a);const b=tabs[Math.max(0,ti)];gsap.set('.tabs .ind',{x:b.offsetLeft,width:b.offsetWidth});const w=sw.find(x=>x.getAttribute('aria-pressed')==='true');gsap.set('.sw .ind',{x:w.offsetLeft,width:w.offsetWidth})});
