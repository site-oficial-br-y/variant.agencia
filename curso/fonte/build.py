import base64,html,re,os,json
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from telas import M
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
usadas=set()
def img(n): usadas.add(n); return '{{img:%s}}'%n
def ico(n,c='currentColor'): return open(f'icons/{n}.svg').read().replace('<svg',f'<svg fill="{c}" aria-hidden="true"')
COR={'claudecode':('#D97757','#fff'),'github':('#181717','#fff'),'vercel':('#fff','#000'),'cloudflare':('#F38020','#fff'),'supabase':('#1c1c1c','#3FCF8E'),'mercadopago':('#00B1EA','#fff')}
def sel(n): b,c=COR[n]; return f'<i class="ic" style="background:{b}">{ico(n,c)}</i>'
def t(s):
    s=html.escape(s,quote=False)
    s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
    return re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
SITES=[('brasa','Hamburgueria'),('everywest','Loja de roupa'),('alvorada','Casa à venda'),('doceria','Doceria'),('estetica','Estética automotiva')]
def galeria(): return '<div class="gal" tabindex="0" aria-label="Sites de exemplo">'+''.join(f'<figure><img data-z class="gd" src="{img(k+"_d")}" alt="{v}, no computador"><img data-z class="gm" src="{img(k+"_m")}" alt="{v}, no celular"><figcaption>{v}</figcaption></figure>' for k,v in SITES)+'</div>'
ZAP='''<figure class="zap"><div class="fone"><header><i></i><div><b>Hamburgueria</b><small>conversa de exemplo</small></div></header><p class="eu">Olá, tudo bem? Vi o Instagram de vocês e gostei muito do smash duplo.</p><p class="eu">Procurei o site para ver o cardápio completo, mas não encontrei. Eu crio sites para hamburguerias e tenho um exemplo pronto. Posso enviar para você ver?</p></div><ol class="leg"><li><b class="mk">1</b><span>Um elogio verdadeiro e específico</span></li><li><b class="mk">2</b><span>O problema, apresentado com respeito</span></li><li><b class="mk">3</b><span>Uma pergunta simples, fácil de responder</span></li></ol></figure>'''
def aula(num):
    L=open(f'aulas/{num}.md').read().split('\n');meta={};i=0
    while L[i].strip(): k,v=L[i].split(': ',1);meta[k]=v;i+=1
    o=[];idx=[];ck=0
    def bloco():
        nonlocal i
        r=[];i+=1
        while L[i].strip()!='@end':
            if L[i].strip(): r.append([c.strip() for c in L[i].split('|')])
            i+=1
        i+=1;return r
    while i<len(L):
        s=L[i].rstrip()
        if not s: i+=1
        elif s in(':::gratis',':::code'): o.append(f'<div class="via" data-via="{s[3:]}"><p class="vr">{dict(gratis="No plano gratuito",code="No Claude Code")[s[3:]]}</p>');i+=1
        elif s==':::': o.append('</div>');i+=1
        elif s.startswith('## '):
            h=s[3:];a=f'a{num}-{len(idx)+1}';idx.append((a,h));m=re.match(r'Passo (\d+): (.)(.*)',h)
            o.append(f'<h2 id="{a}">'+(f'<small>Passo {m[1]}</small>{t(m[2].upper()+m[3])}' if m else t(h))+'</h2>');i+=1
        elif s.startswith('### '): o.append(f'<h3>{t(s[4:])}</h3>');i+=1
        elif s.startswith('> '):
            k,v=s[2:].split(': ',1);o.append(f'<aside class="nota {k}"><b>{dict(dica="Dica",cuidado="Cuidado",custo="Custo",travou="Se algo der errado")[k]}</b><p>{t(v)}</p></aside>');i+=1
        elif s.startswith('```'):
            tt=s[3:];i+=1;c=[]
            while not L[i].startswith('```'): c.append(L[i]);i+=1
            i+=1;o.append(f'<div class="cod"><header><span>{t(tt)}</span><button type="button" data-copy>Copiar</button></header><pre>'+re.sub(r'(\[[^\]\n]+\])',r'<mark>\1</mark>',html.escape('\n'.join(c),quote=False))+'</pre></div>')
        elif re.match(r'\d+\. ',s):
            c=[]
            while i<len(L) and re.match(r'\d+\. ',L[i]): c.append('<li><span>'+t(L[i].split('. ',1)[1])+'</span></li>');i+=1
            o.append('<ol class="ps">'+''.join(c)+'</ol>')
        elif s.startswith('- '):
            c=[]
            while i<len(L) and L[i].startswith('- '): c.append('<li>'+t(L[i][2:])+'</li>');i+=1
            o.append('<ul>'+''.join(c)+'</ul>')
        elif s=='@tools': o.append('<div class="tools">'+''.join(f'<div>{sel(a)}<div><b>{t(b)}</b><p>{t(c)}</p></div></div>' for a,b,c in bloco())+'</div>')
        elif s=='@table':
            r=bloco();o.append('<div class="tab"><table><thead><tr>'+''.join(f'<th>{t(c)}</th>' for c in r[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join(f'<td data-l="{html.escape(r[0][j].rstrip('?'))}">{t(c)}</td>' for j,c in enumerate(x))+'</tr>' for x in r[1:])+'</tbody></table></div>')
        elif s=='@faq': o.append('<div class="faq">'+''.join(f'<details><summary>{t(a)}</summary><p>{t(b)}</p></details>' for a,b in bloco())+'</div>')
        elif s=='@check':
            ck+=1;o.append(f'<div class="chk"><b>{"Confira antes de avançar"}</b>'+''.join(f'<label><input type="checkbox" data-k="{num}.{ck}.{j}"><span>{t(x[0])}</span></label>' for j,x in enumerate(bloco()))+'</div>')
        elif s=='@steps': o.append('<div class="stp">'+''.join(f'<figure><img data-z loading="lazy" src="{img(a)}" alt="{b}"><figcaption><b>{t(b)}</b>{t(c)}</figcaption></figure>' for a,b,c in bloco())+'</div>')
        elif s=='@placar': o.append('<div class="plc">'+''.join(f'<p style="--n:{a}"><b>{a}</b><span>{b}</span></p>' for a,b in bloco())+'</div>')
        elif s=='@zap': o.append(ZAP);i+=1
        elif s=='@gallery': o.append(galeria());i+=1
        elif s=='@phones': o.append('<div class="phs">'+''.join(f'<img data-z loading="lazy" src="{img(k+"_m")}" alt="{v} no celular">' for k,v in SITES[:4])+'</div>');i+=1
        elif s.startswith('@duo '):
            a,b,c,d=[x.strip() for x in s[5:].split('|')];o.append(f'<div class="duo"><figure class="ruim"><img data-z src="{img(a)}" alt="{html.escape(c)}"><figcaption>{t(c)}</figcaption></figure><figure class="bom"><img data-z src="{img(b)}" alt="{html.escape(d)}"><figcaption>{t(d)}</figcaption></figure></div>');i+=1
        elif s.startswith('@mock '): m=M[s[6:]];usadas.update(re.findall(r'{{img:(\w+)}}',m));o.append(m);i+=1
        elif s.startswith('@'): raise SystemExit('bloco desconhecido '+s)
        else: o.append(f'<p>{t(s)}</p>');i+=1
    c=''.join(o);assert c.count('class="via"')==sum(x.strip()==':::' for x in L),f'aula {num}: bloco ::: aberto'
    cx=f'<div class="nesta"><div><b>O que você fará</b><ul>'+''.join(f'<li>{t(x.strip())}</li>' for x in meta['fara'].split(';'))+f'</ul></div><div><b>O que você precisa</b><p>{t(meta["precisa"])}</p></div></div>'
    if 'class="via"' in c: cx+='<div class="sv"><span>Mostrar as instruções para:</span><div role="group" aria-label="Escolha o caminho"><button type="button" data-v="gratis">Plano gratuito</button><button type="button" data-v="code">Claude Code</button></div></div>'
    return meta,idx,cx+c
N=len([f for f in os.listdir('aulas') if re.match(r'\d+\.md',f)])
A=[aula(k) for k in range(1,N+1)]
MOD=[('Preparação',[1,2]),('Criação do site',[3,4,5]),('Vendas',[6,7]),('Próximo nível',[8])]
usadas.update(m['capa'] for m,_,_ in A)
def linha(k): m=A[k-1][0];return f'<a href="#/aula/{k}" class="r"><span class="nn">{k}</span><div><h3>{m["titulo"]}</h3><p>{m["resumo"]}</p><small>{m["tempo"]} · {m["curto"]}</small></div><img src="{img(m["capa"])}" alt="" loading="lazy"></a>'
lista=''.join(f'<h3 class="md"><small>Módulo {q}</small>{n}</h3>'+''.join(linha(k) for k in ks if k<=N) for q,(n,ks) in enumerate(MOD,1))
def item(k): m,ix,_=A[k-1];return f'<div class="tl" data-a="{k}"><a href="#/aula/{k}"><i></i><span>{k}. {m["titulo"]}</span></a><nav>'+''.join(f'<button type="button" data-ir="{a}">{html.escape(h)}</button>' for a,h in ix)+'</nav></div>'
trilho=''.join(f'<p class="mt">Módulo {q}. {n}</p>'+''.join(item(k) for k in ks if k<=N) for q,(n,ks) in enumerate(MOD,1))
def fim(k):
    v=f'<a class="vt" href="#/aula/{k-1}">Voltar para a aula {k-1}</a>' if k>1 else '<a class="vt" href="#/">Voltar ao início</a>'
    p=f'<a class="bt" href="#/aula/{k+1}" data-fim="{k}"><small>Concluir e ir para a aula {k+1}</small>{A[k][0]["titulo"]}</a>' if k<N else f'<a class="bt" href="#/" data-fim="{N}"><small>Concluir o curso</small>Voltar ao início</a>'
    return f'<footer class="nx">{v}{p}</footer>'
corpo=''.join(f'<article id="aula-{k}" hidden><header class="cab"><div><p class="tp">Aula {k} de {N} · {m["tempo"]}</p><h1>{m["titulo"]}</h1><p class="rs">{m["resumo"]}</p></div><img data-z src="{img(m["capa"])}" alt=""></header>{c}{fim(k)}</article>' for k,(m,_,c) in enumerate(A,1))
H=open('src.html').read()
for k,v in dict(N=str(N),LISTA=lista,TRILHO=trilho,AULAS=corpo,GALERIA=galeria(),ZAPICO=ico('whatsapp'),FERR=''.join(sel(x) for x in ('claudecode','github','cloudflare','vercel','supabase','mercadopago'))).items(): H=H.replace('{{%s}}'%k,v)
usadas.update(re.findall(r'{{img:(\w+)}}',H))
H=re.sub(r'src="{{img:(\w+)}}"',r'data-i="\1" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="',H)
H=H.replace('{{IMGS}}',json.dumps({k:'data:image/webp;base64,'+b64(f'img/{k}.webp') for k in sorted(usadas)})).replace('{{INTER}}',b64('fonts/inter.woff2')).replace('{{MONO}}',b64('fonts/mono.woff2')).replace('{{TOPO}}',b64('img/topografia.svg')).replace('{{PIG}}',b64('icons/pig.png'))
assert '{{' not in re.sub(r'<script>.*?</script>','',H,flags=re.S),re.findall(r'{{.{0,30}',H)[:4]
open('../curso-honkponk.html','w').write(H);print(round(len(H)/1e6,2),'MB')
