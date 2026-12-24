def ed(f,R):
    s=open(f).read()
    for a,b in R:
        assert a in s,(f,a[:70]);s=s.replace(a,b)
    open(f,'w').write(s)
ed('src/index.html',[
('Feminino, masculino, infantil e calçados, numa loja só. Fica na Vila Mariana, do lado do metrô Ana Rosa.','Há mais de 20 anos na Vila Mariana, do lado do metrô Ana Rosa. Moda feminina, masculina e infantil, mais casa e decoração.'),
('Sustenta&shy;bilidade','Sustentabilidade'),
('<h2>Tá procurando o quê?</h2><p>Escolhe aqui e a mensagem já vai pronta pro WhatsApp da loja.</p>','<div class="sw" role="group" aria-label="Comprar ou vender"><i class="ind"></i><button aria-pressed="true">Quero comprar</button><button aria-pressed="false">Quero vender</button></div><h2 id="ch2">Tá procurando o quê?</h2><p id="cp2">Escolhe aqui e a mensagem já vai pronta pro WhatsApp da loja.</p>')])
ed('src/style.css',[
('.top{position:fixed;','.top:before{content:"";position:absolute;z-index:-1;inset:0 0 -26px;background:linear-gradient(rgba(11,48,17,.97) 58%,rgba(11,48,17,0));opacity:0;transition:opacity .5s}.top.on:before{opacity:1}.top{position:fixed;'),
('.nav,.tabs{position:relative;','.nav,.tabs,.sw{position:relative;'),
('.wl p{font-size:clamp(46px,8.8vw,164px)','.wl p{font-size:clamp(42px,6.7vw,128px)'),
('.pc{padding:clamp(80px,12vw,190px)','.pc{padding:clamp(84px,8.5vw,150px)'),
('height:min(74svh,760px)','height:min(66svh,720px)'),
('.fr img{position:absolute;inset:-6% 0;height:112%;object-position:50% 40%;','.fr{background:#0b3011}.fr img{position:absolute;top:-6%;left:33%;width:67%;height:112%;object-position:30% 40%;'),
('linear-gradient(90deg,rgba(9,40,15,.93),rgba(9,40,15,.72) 34%,rgba(9,40,15,.12) 66%,transparent)','linear-gradient(90deg,#0b3011 34%,rgba(11,48,17,.86) 41%,rgba(11,48,17,.3) 58%,transparent 74%)'),
('.fr img{object-position:44% 0;height:74%;inset:0 0 auto}','.fr img{object-position:26% 0;height:66%;top:0;left:0;width:100%}'),
('rgba(9,40,15,.97) 22%,rgba(9,40,15,.80) 46%,rgba(9,40,15,.05) 74%','#0b3011 34%,rgba(11,48,17,.9) 48%,rgba(11,48,17,.05) 76%'),
('.ch{display:flex;','.sw{display:inline-flex;background:#fff;margin-bottom:30px;max-width:100%}.sw button{position:relative;z-index:1;min-height:46px;padding:0 clamp(14px,2vw,26px);font-weight:600;border-radius:24px;transition:color .35s;white-space:nowrap}.sw .ind{background:var(--g)}.sw [aria-pressed=true]{color:#fff}.ch{display:flex;')])
ed('src/main.js',[
("zap:'',insta:'',","zap:'5511914041504',vender:'5511996370022',insta:'brechoxereta',"),
("p+=normalize(p-m+1e-4)*exp(-d*d*9.)*-.10;","p-=(p-m)*exp(-d*d*7.)*.42;"),
("const zap=m=>`https://wa.me/${LOJA.zap}?","const zap=(m,n=LOJA.zap)=>`https://wa.me/${n}?"),
("'Pares conferidos e com etiqueta, da festa ao parquinho.'","'Do adulto ao infantil, da festa ao parquinho. Pergunta o seu número no WhatsApp.'"),
("'Roupa infantil','Sapato'],t:","'Roupa infantil','Sapato','Casa e decoração'],t:"),
("const G2={","let V=false;const NT={'Casa e decoração':1};const G2={"),
("const msg=()=>`Oi! Vi o site do brechó. Vocês têm","const ob={'Casa e decoração':'coisas de casa e decoração'},msg=()=>V?`Oi! Vi o site do brechó. Quero vender ${ob[S.q]||S.q.toLowerCase()}. Como funciona?`:`Oi! Vi o site do brechó. Vocês têm"),
("${S.q.toLowerCase()}${S.t?","${ob[S.q]||S.q.toLowerCase()}${S.t?"),
("$('.ms p').textContent=msg();$('#env').href=LOJA.zap?zap(msg()):'#contato'}","$('.ch.s').hidden=V||!!NT[S.q];$('.ms p').textContent=msg();$('#env').href=zap(msg(),V?LOJA.vender:LOJA.zap)}\nconst sw=$$('.sw button'),sf=fluid($('.sw'));sw.forEach((b,i)=>b.onclick=()=>{V=!!i;if(V)S.t='';sw.forEach((x,k)=>x.setAttribute('aria-pressed',k===i));sf(b);$('#ch2').textContent=V?'Quer vender o quê?':'Tá procurando o quê?';$('#cp2').textContent=V?'A mensagem vai pro número de quem cuida das compras da loja.':'Escolhe aqui e a mensagem já vai pronta pro WhatsApp da loja.';chips();if(!RM)gsap.fromTo('#ch2,#cp2,.ms p',{opacity:0,x:i?40:-40},{opacity:1,x:0,duration:.6,stagger:.05,ease:'power3.out'})});"),
("cur=-1;setN(c);tab(0);","cur=-1;setN(c);tab(0);sf(sw[0]);"),
("gsap.set('.tabs .ind',{x:b.offsetLeft,width:b.offsetWidth})","gsap.set('.tabs .ind',{x:b.offsetLeft,width:b.offsetWidth});const w=sw[V?1:0];gsap.set('.sw .ind',{x:w.offsetLeft,width:w.offsetWidth})"),
("const v=e.target.dataset.v,g=b.dataset.g;","const v=e.target.dataset.v,g=b.dataset.g;")])
