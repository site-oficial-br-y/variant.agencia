import re
exec(open('py/fix.py').read().split("ed('src/index.html'")[0])
ed('src/index.html',[('id="t3" aria-controls="pn">Calçados</button>','id="t3" aria-controls="pn">Brinquedos</button><button role="tab" id="t4" aria-controls="pn">Calçados</button>'),
('alt="Quadro de giz da loja: brechó, qualidade, preço justo, sustentabilidade"','alt="Vitrine da loja com o quadro de giz: brechó, qualidade, preço justo, sustentabilidade"'),('O quadro que fica na vitrine','Tá escrito no quadro da vitrine')])
s=open('src/main.js').read()
i=s.index('const T=[[');j=s.index('const tabs=')
s=s[:i]+'''const AR=window.AR,T=[[['fem2','fem1'],'Vestido, saia, blusa e short','Montado no manequim da vitrine, do jeito que dá pra sair usando.'],[['masc1','masc2'],'Da bermuda ao terno','Camiseta, boné, camisa e gravata, na vitrine da frente.'],[['inf'],'Criança cresce, a roupa continua boa','Camisetas, casacos, vestidinhos, sapatinhos e meias, com espaço próprio dentro da loja.'],[['brinq'],'Velotrol, triciclo e carrinho','Tem brinquedo e coisa de bebê também, logo na entrada.'],[['calc'],'Salto, sapatilha e sandália','Na vitrine e nas prateleiras, do adulto ao infantil.']];
'''+s[j:]
i=s.index('const [k,h,p,o]=T[i]');j=s.index('const w=document.createElement',i)
s=s[:i]+'''const [ks,h,p]=T[i],l=document.createElement('div');l.className='l';l.style.zIndex=++z;const ar=ks.reduce((a,k)=>a+AR[k],0);l.style.setProperty('--ar',ar);l.style.setProperty('--n',ks.length-1);im.style.setProperty('--ar',ar);im.style.setProperty('--n',ks.length-1);l.innerHTML=ks.map(k=>`<img src="${I[k]}" alt="${tabs[i].textContent}: peças expostas na loja" style="flex:${AR[k]} 1 0">`).join('');im.append(l);'''+s[j:]
s=s.replace("gsap.fromTo($('img',l),{xPercent:d*24,scale:1.18},{xPercent:0,scale:1,duration:1.15,ease:'power3.inOut'});ol.forEach(x=>gsap.to($('img',x),{xPercent:-d*14,duration:.95,ease:'power4.inOut'}));","gsap.fromTo($$('img',l),{x:d*90},{x:0,duration:1.15,stagger:.06,ease:'power3.inOut'});ol.forEach(x=>gsap.to(x,{opacity:0,duration:.35,delay:.6}));")
s=s.replace('(i+d+4)%4','(i+d+5)%5').replace('Math.min(3,ti','Math.min(4,ti')
i=s.index('const PL=[[');j=s.index("const pls=$$('.pl')")
s=s[:i]+'''const PL=[['p2','A vitrine'],['p1','Araras'],['p3','Infantil e meias'],['p5','Casacos e lenços'],['p4','Roupa de bebê']];
$('.pls').innerHTML=PL.map(([k,n],i)=>`<button class="pl" style="--a:${AR[k]}" aria-expanded="${i===0}"><img src="${I[k]}" alt="" loading="lazy"><b>${n}</b></button>`).join('');'''+s[j:]
i=s.index('const qi=');j=s.index("$('.fd').innerHTML")
s=s[:i]+'''const qi=$('.qd img').src,FD=['toy','p3','masc1','inf','fem2','brinq','p1','calc','liv','p4','masc2','p2'];'''+s[j:]
s=re.sub(r"FD\.filter\(\(_,i\)=>i%3===c\)\.map\(.*?\)\.join\(''\)","FD.filter((_,i)=>i%3===c).map(k=>`<img src=\"${I[k]}\" alt=\"\" loading=\"lazy\" style=\"aspect-ratio:${AR[k]}\">`).join('')",s,count=1,flags=re.S).replace("const qi=$('.qd img').src,","const ")
open('src/main.js','w').write(s)
c=open('src/style.css').read()
def r(a,b):
    global c
    assert a in c,a[:60];c=c.replace(a,b)
r('.pn{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(0,1fr);','.pn{--h:min(64svh,620px,44vw);display:flex;')
r('.im{position:relative;height:min(66svh,720px);border-radius:26px;overflow:hidden;background:var(--g2)}.im .l{position:absolute;inset:0;overflow:hidden}','.im{position:relative;flex:none;height:var(--h);width:calc(var(--h)*var(--ar,1.33) + var(--n,0)*10px);max-width:100%;border-radius:26px;overflow:hidden;transition:width .95s cubic-bezier(.76,0,.24,1)}.im .l{position:absolute;left:0;top:0;height:100%;width:calc(var(--h)*var(--ar) + var(--n)*10px);display:flex;gap:10px;overflow:hidden}.im .l img{min-width:0;border-radius:26px}')
r('.tt{padding-bottom:10px}','.tt{flex:1 1 0;min-width:0;max-width:480px;padding-bottom:10px}')
r('font-size:clamp(32px,4.300vw,80px)','font-size:clamp(32px,3.500vw,66px)')
# painéis abrem na proporção exata da foto
r('.pls{display:flex;gap:12px;height:min(72svh,720px);','.pls{--ph:min(66svh,620px,46vw);display:flex;gap:12px;height:var(--ph);')
r('transition:flex-grow .9s var(--e);text-align:left}.pl[aria-expanded=true]{flex-grow:5.500}','transition:flex-basis .9s var(--e);text-align:left}.pl[aria-expanded=true]{flex:0 0 calc(var(--ph)*var(--a))}')
r('width:max(100%,56vw);max-width:none;transform:translateX(-50%) scale(1.02)','width:max(100%,calc(var(--ph)*var(--a)));max-width:none;transform:translateX(-50%)')
r('.qd{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.6fr)','.qd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr)')
r('aspect-ratio:.68}','aspect-ratio:4/3}');r('font-size:clamp(42px,6.7vw,128px)','font-size:clamp(42px,6.100vw,116px)')
r('.ph,.pn,.qd,.vs,.ct{grid-template-columns:minmax(0,1fr)}','.ph,.qd,.vs,.ct{grid-template-columns:minmax(0,1fr)}.pn{--h:calc((100vw - 2*var(--pad) - var(--n,0)*10px)/var(--ar,1.33));flex-direction:column;align-items:flex-start}.im{width:100%;transition:height .8s cubic-bezier(.76,0,.24,1)}.im .l{width:100%}.im .l,.im .l img{border-radius:18px}.tt{flex:none;max-width:none}')
r('.im{height:min(43svh,440px)}','')
r('.qd figure{width:72%;}.pls{flex-direction:column;height:min(150svh,860px)}','.qd figure{width:96%}.pls{flex-direction:column;height:auto}.pl{flex:none!important;height:84px;transition:height .9s var(--e)}.pl[aria-expanded=true]{height:calc((100vw - 2*var(--pad))/var(--a))}')
r('.pl img{width:100%;left:0;transform:scale(1.020)!important}.pl[aria-expanded=true]{flex-grow:4.500}','.pl img{width:100%;height:auto;left:0;top:50%;transform:translateY(-50%)!important}')
r('.fd img{flex:none;height:auto;','.fd img{flex:none;height:auto;')
open('src/style.css','w').write(c)
b=open('build.py').read()
b=re.sub(r"for k in 'fachada .*?'\.split\(\)","for k in 'fachada fachadam fem1 fem2 masc1 masc2 inf brinq calc p1 p2 p3 p4 p5 quadro liv toy'.split()",b);b=re.sub(r"for k in 'fem masc .*?'\.split\(\)\}\)","for k in 'fem1 fem2 masc1 masc2 inf brinq calc p1 p2 p3 p4 p5 liv toy'.split()})+';window.AR='+json.dumps(json.load(open('a/ar.json')))",b);open('build.py','w').write(b)
