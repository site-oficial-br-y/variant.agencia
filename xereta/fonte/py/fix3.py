import re
exec(open('py/fix.py').read().split("ed('src/index.html'")[0])
s=open('src/index.html').read()
i=s.index('<div class="cb">');j=s.index('<a class="ins"')
s=s[:i]+'''<div class="cb"><h2>Fala direto com a loja</h2><div class="ln"><a data-n="zap" target="_blank" rel="noopener"><span><b>Quero comprar</b><em>(11) 91404-1504</em></span><i><svg><use href="#wa"/></svg></i></a><a data-n="vender" target="_blank" rel="noopener"><span><b>Quero vender minhas peças</b><em>(11) 99637-0022</em></span><i><svg><use href="#wa"/></svg></i></a></div></div>
 '''+s[j:]
i=s.index('<div class="mp">');j=s.index('</section>',i)
s=s[:i]+'''<div class="mw"><div class="sw" role="group" aria-label="Ver a rua ou o mapa" hidden><i class="ind"></i><button aria-pressed="true">Ver a rua</button><button aria-pressed="false">Mapa</button></div><div class="mp"><button id="vm"><img src="%mapa%" alt="" loading="lazy"><span class="pin"><svg viewBox="0 0 48 62"><path d="M24 0a24 24 0 0 0-24 24c0 17 24 38 24 38s24-21 24-38A24 24 0 0 0 24 0Zm0 33a9.500 9.500 0 1 1 0-19 9.500 9.500 0 0 1 0 19Z"/></svg></span><span class="bt lt"><span>Abrir o mapa aqui</span></span></button></div></div>'''+s[j:]
s=s.replace('<a class="bt lt" data-ask href="#contato"><span>Perguntar o que chegou</span><svg><use href="#ar"/></svg></a>','<a class="bt lt" data-zap href="#contato"><svg><use href="#wa"/></svg><span>Falar com a loja</span></a>').replace('Cada peça é única. Quando sai, não tem outra igual no estoque.','Isso é só uma amostra. O resto você descobre xeretando na loja.')
open('src/index.html','w').write(s)
c=open('src/style.css').read()
c=re.sub(r'\.ch\{display:flex;.*?(?=\n@media)','.ln{margin-top:clamp(26px,3.5vw,56px)}.ln a{position:relative;display:flex;align-items:center;justify-content:space-between;gap:16px;padding:clamp(18px,1.900vw,30px) 0;border-top:1.500px solid rgba(14,59,21,.25);transition:padding .6s var(--e),color .4s;isolation:isolate}.ln a:last-child{border-bottom:1.500px solid rgba(14,59,21,.25)}.ln a:before{content:"";position:absolute;z-index:-1;inset:-1.500px -18px;border-radius:20px;background:var(--g);transform:scaleY(0);transform-origin:50% 100%;transition:transform .55s var(--e)}.ln b{display:block;font-weight:500;font-size:clamp(24px,2.700vw,46px);letter-spacing:-.03em;line-height:1.05}.ln em{font-style:normal;display:block;margin-top:8px;color:#315a38;transition:color .4s}.ln i{flex:none;width:56px;height:56px;border-radius:20px;background:var(--g);color:#fff;display:grid;place-items:center;transition:background .4s,color .4s,border-radius .5s var(--e)}.ln svg{width:28px;height:28px}',c,count=1,flags=re.S)
c=c.replace('.ch button:hover{background:var(--s)}.ch button[aria-pressed=true]:hover{background:var(--g2)}.ms .bt:hover,.mp button:hover .bt{background:var(--g2)}','.ln a:hover{color:#fff;padding-left:10px;padding-right:10px}.ln a:hover:before{transform:none}.ln a:hover em{color:#cfe6c9}.ln a:hover i{background:#fff;color:var(--g);border-radius:28px}.mp button:hover .bt{background:var(--g2)}')
c=c.replace('.ms{flex-direction:column;align-items:stretch;padding:20px}.ms .bt{justify-content:center}','').replace('.mp{border-radius:26px;','.mw{display:flex;flex-direction:column;gap:14px;align-items:flex-start}.mw .sw{margin:0;color:var(--g)}.mw .mp{width:100%;flex:1}.mp iframe{background:var(--s)}.mp{border-radius:26px;')
open('src/style.css','w').write(c)
m=open('src/main.js').read()
i=m.index('// message builder');j=m.index('// living fabric')
m=m[:i]+'''// contacts
$$('[data-zap]').forEach(a=>{a.href=zap('Oi! Vi o site do brechó.');a.target='_blank';a.rel='noopener'});
$('[data-n=zap]').href=zap('Oi! Vi o site do brechó e quero saber mais.');$('[data-n=vender]').href=zap('Oi! Vi o site do brechó e quero vender minhas peças. Como funciona?',LOJA.vender);
$('.it em').textContent='@'+LOJA.insta;$('#ins').href='https://www.instagram.com/'+LOJA.insta+'/';
'''+m[j:]
i=m.index("$('#vm').onclick");j=m.index('if(LOJA.horario)')
m=m[:i]+'''// street view + map: each frame loads once, on demand
const mp=$('.mp'),fr={},show=(k,src,title)=>{if(!navigator.onLine)return toast('Sem internet pra abrir o mapa');if(!fr[k]){const f=fr[k]=document.createElement('iframe');f.title=title;f.allowFullscreen=true;f.referrerPolicy='no-referrer-when-downgrade';f.src=src;mp.append(f)}for(const q in fr)fr[q].style.zIndex=q===k?2:1;if(!RM)gsap.fromTo(fr[k],{clipPath:`inset(0% 0% 0% ${k==='mapa'?100:0}% round 26px)`,opacity:.4},{clipPath:'inset(0% 0% 0% 0% round 26px)',opacity:1,duration:.8,ease:'power4.inOut'})};
const mapa=()=>show('mapa','https://www.google.com/maps?output=embed&z=17&q='+encodeURIComponent(LOJA.end),'Mapa do Brechó Xereta'),rua=()=>show('rua',LOJA.rua,'Street View da rua do Brechó Xereta');$('#vm').onclick=()=>LOJA.rua?rua():mapa();
const sw=$$('.sw button'),sf=fluid($('.sw'));if(LOJA.rua){$('.sw').hidden=false;$('#vm .bt span').textContent='Ver a rua da loja';sw.forEach((b,i)=>b.onclick=()=>{sw.forEach((x,k)=>x.setAttribute('aria-pressed',k===i));sf(b);i?mapa():rua()})}
'''+m[j:]
m=m.replace("horario:'',","horario:'',rua:'',").replace("const w=sw[V?1:0];","const w=sw.find(x=>x.getAttribute('aria-pressed')==='true');").replace(' Pergunta o seu número no WhatsApp.','')
open('src/main.js','w').write(m)
