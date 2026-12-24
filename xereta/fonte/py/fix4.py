import re
exec(open('py/fix.py').read().split("ed('src/index.html'")[0])
s=open('src/index.html').read()
s=re.sub(r'<img src="%mapa%" alt="" loading="lazy"><span class="pin">.*?</span>','<img src="%fachadam%" alt="Entrada da loja" loading="lazy">',s,flags=re.S).replace('<img src="%arara%" alt="" loading="lazy"><span class="ig">','<img src="%terno%" alt="" loading="lazy"><span class="ig">')
open('src/index.html','w').write(s)
ed('src/style.css',[
('.mp .bt{position:absolute;left:22px;bottom:22px;background:var(--g);color:#fff}','.mp img{object-position:50% 62%;transition:transform 1.200s var(--e)}.mp button:hover img{transform:scale(1.04)}.mp .bt{position:absolute;left:22px;bottom:22px;background:var(--g);color:#fff}'),
('align-items:end;margin-top:28px;outline-offset','align-items:center;margin-top:28px;outline-offset'),
('font-size:clamp(34px,3.6vw,64px)','font-size:clamp(32px,4.300vw,80px)'),
('.im{height:min(58svh,500px)}','.im{height:min(43svh,440px)}.pn{gap:22px}.wd{margin-bottom:20px}'),
('background:rgba(9,38,14,.94)}','background:#09260e}'),
('@media(prefers-reduced-motion','@media(max-width:350px){.nav a{padding:0 11px}}@media(max-width:860px) and (max-height:760px){.big{width:min(52vw,200px);margin-bottom:12px}.hero h1{font-size:27px}.hero p{margin-top:10px;font-size:16px;line-height:1.4}.ht{padding-bottom:88px}.ht .ac{margin-top:16px;gap:10px 18px;flex-wrap:nowrap}.ht .bt{padding:0 18px;font-size:16px;min-height:50px}.ht .tx{white-space:nowrap;font-size:16px}.fr img{height:60%;top:-9%}}@media(prefers-reduced-motion')])
ed('src/main.js',[
("-(mob()?10:40)","-(mob()?48:40)"),
("'Do vestido de festa ao jeans do dia a dia','Vestidos, blusas, calças e lenços, separados na arara pra você achar rápido.'","'Vestido, calça, salto e lenço','É a parte que mais muda na vitrine. Passa lá pra ver o que entrou.'"),
("'Terno, camisa e o que mais aparecer','Peças sociais e casuais. Vale provar com calma, porque o caimento decide.'","'Terno, camisa e gravata','Do social ao casual, dividindo a vitrine com o feminino.'"),
("pra várias idades.'","e meias, com espaço próprio dentro da loja.'"),
("['arara','A vitrine','60% 40%']","['arara2','A vitrine','60% 40%']")])
ed('src/main.js',[("  gsap.from('.pin',{y:-160,opacity:0,duration:1,ease:'bounce.out',scrollTrigger:{trigger:'.mp',start:'top 65%'}});",'')])
b=open('build.py').read().replace("quadro'.split()","quadro terno arara2'.split()").replace("arara dentro bebe araras'.split()","arara2 dentro bebe araras'.split()").replace(";I['mapa']=b('a/mapa.svg','image/svg+xml')",'');open('build.py','w').write(b)
t=open('shot.js').read().replace("l:[1280,640]","l:[1280,640],s:[375,667],x:[320,640]").replace("m==='m'","'msx'.includes(m)");open('shot.js','w').write(t)
