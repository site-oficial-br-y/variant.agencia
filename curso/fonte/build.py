# python3 build.py          -> prévia em um arquivo só (../curso-honkponk.html)
# python3 build.py site DIR -> versão do site: DIR/conteudo/curso (protegido) e DIR/public/curso (imagens)
import base64,html,re,os,json,sys,hashlib,random,shutil,mimetypes
os.chdir(os.path.dirname(os.path.abspath(__file__)))
from telas import M
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
usadas=set();SITE=sys.argv[2] if sys.argv[1:2]==['site'] else None
def img(n): usadas.add(n); return '{{img:%s}}'%n
def ico(n,c='currentColor'): return open(f'icons/{n}.svg').read().replace('<svg',f'<svg fill="{c}" aria-hidden="true"')
COR={'claudecode':('#D97757','#fff'),'github':('#181717','#fff'),'vercel':('#fff','#000'),'cloudflare':('#F38020','#fff'),'supabase':('#1c1c1c','#3FCF8E'),'mercadopago':('#00B1EA','#fff'),'stripe':('#635BFF','#fff'),'pix':('#32BCAD','#fff'),'blender':('#E87D0D','#fff')}
def sel(n): b,c=COR[n]; return f'<i class="ic" style="background:{b}">{ico(n,c)}</i>'
def t(s):
    s=html.escape(s,quote=False)
    s=re.sub(r'`([^`]+)`',r'<code>\1</code>',s)
    return re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
SITES=[('brasa','Hamburgueria'),('everywest','Loja de roupa'),('alvorada','Casa à venda'),('doceria','Doceria'),('estetica','Estética automotiva')]
DEMO='<div class="dem">'+''.join(f'<button type="button" class="dm {c}" data-demo><span class="ce">{x}</span><b>{t1}</b><small>{t2}</small></button>' for c,x,t1,t2 in (
 ('d1','<i>Brasa</i><i>27</i><i class="bb">Ver cardápio</i>','Entrada da capa','Os elementos surgem em sequência'),
 ('d2','<i class="ft"><img src="{{img:foto}}" alt=""></i><i class="l1"></i><i class="l2"></i>','Revelação na rolagem','A foto se abre e o texto sobe'),
 ('d3','<i class="bb">Fazer pedido</i>','Resposta ao toque','O botão muda e afunda de leve'),
 ('d4','<i class="f1"></i><i class="f2">BRASA</i><i class="f3"><img src="{{img:burger}}" alt=""></i>','Profundidade','Cada camada anda uma distância')))+'</div>'
def galeria(): return '<div class="gal" tabindex="0" aria-label="Sites de exemplo">'+''.join(f'<figure><img data-z class="gd" src="{img(k+"_d")}" alt="{v}, no computador"><img data-z class="gm" src="{img(k+"_m")}" alt="{v}, no celular"><figcaption>{v}</figcaption></figure>' for k,v in SITES)+'</div>'
ZAP='''<figure class="zap"><div class="fone"><header><i></i><div><b>Hamburgueria</b><small>conversa de exemplo</small></div></header><p class="eu">Olá, tudo bem? Vi o Instagram de vocês e gostei muito do smash duplo.</p><p class="eu">Procurei o site para ver o cardápio completo, mas não encontrei. Eu crio sites para hamburguerias e tenho um exemplo pronto. Posso enviar para você ver?</p></div><ol class="leg"><li><b class="mk">1</b><span>Um elogio verdadeiro e específico</span></li><li><b class="mk">2</b><span>O problema, apresentado com respeito</span></li><li><b class="mk">3</b><span>Uma pergunta simples, fácil de responder</span></li></ol></figure>'''
def baixa(f): return '/curso/baixar/'+f if SITE else '#baixar:'+f
FT=(('hero.png','Capa, sem fundo'),('hero.jpg','Capa, com fundo'),('burger-1.jpg','Brasa Clássica'),('burger-2.jpg','Brasa Bacon'),('batata.jpg','Batata da casa'),('preparo.jpg','Preparo'),('salao.jpg','Salão'))
FOTOS='<div class="fts"><button type="button" class="bt gr" data-salva>Salvar as 7 fotos</button><p class="ft0" aria-live="polite" hidden></p><div>'+''.join(f'<figure><img src="#foto:{f}" alt="{l}" loading="lazy"><figcaption>{l}</figcaption><a href="#foto:{f}" download="{f}">Salvar</a></figure>' for f,l in FT)+'</div></div>'
def metodo(curto):
    t=open('baixar/metodo-honk.md').read();n=len(t.split())
    if curto: return '<div class="met"><button type="button" class="bt gr" data-copy="met">Copiar método</button></div>'
    return f'<div class="met cod0"><button type="button" class="bt gr" data-copy="met">Copiar método</button><p>Texto completo, com {n//1000}.{n%1000:03d} palavras</p><details class="mais vt"><summary>Ver o texto completo</summary><div><pre data-met>\n{html.escape(t,quote=False)}</pre></div></details></div>'
def tela_cel(n,m):
    tr=dict(caminho=[('GitHub','Na conversa'),('>guarda cada versão','>todas as versões ficam lá')],chat=[('Baixe e salve na pasta do projeto','Baixe e abra no Chrome')],projeto=[('exemplo-hamburgueria','site.zip')]).get(n,[])
    for a,x in tr: assert a in m,(n,a);m=m.replace(a,x)
    if n=='caminho': m=re.sub(r'<i class="ic" style="background:#181717">.*?</i>','<i class="ic" style="background:#1f6f43"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h6l2 2h8v9H4z" fill="#fff"/></svg></i>',m,flags=re.S)
    return m
def quiz(num,rs):
    o='<section class="qz"><h2>Teste rápido</h2>'
    for k,(p,c,e1,e2,x) in enumerate(rs):
        op=[(c,1),(e1,0),(e2,0)];random.Random(num*100+k).shuffle(op)
        o+=f'<div class="q1" role="group" aria-label="Pergunta {k+1}"><p>{t(p)}</p>'+''.join(f'<button type="button" data-q="{v}">{t(a)}</button>' for a,v in op)+f'<p class="ex" aria-live="polite" hidden><b></b> {t(x)}</p></div>'
    return o+'</section>'
VIAS=(('cel','Celular','de graça','Você usa o aplicativo do Claude e faz tudo no próprio celular.'),('gratis','Computador','de graça','Você usa o site do Claude, e o projeto fica na conversa.'),('code','Claude Code','pago','O Claude trabalha direto no projeto. Funciona no computador e no celular.'))
def versao(tx,v):
    # <<cel,gratis: texto>> na linha e :::cel,gratis ... ::: em bloco. Some tudo o que não é da versão v
    ve=lambda q:v in q.replace('livre','cel,gratis').split(',')
    s=[];p=[]
    for l in tx.split('\n'):
        m=re.fullmatch(r':::([a-z,]+)',l.strip())
        if m: p.append(ve(m[1]));continue
        if l.strip()==':::': p.pop();continue
        if not all(p): continue
        n=l
        while (k:=re.sub(r'<<([a-z,]+): ((?:(?!<<).)*?)>>',lambda m:m[2] if ve(m[1]) else '',n))!=n: n=k
        if n!=l and re.fullmatch(r'\s*(\d+\.|-)?\s*',n): continue
        if v=='gratis': n=re.sub(r'\b([Tt])oque(?= (?:no|na|nos|nas|em)\b)',lambda m:('C' if m[1]=='T' else 'c')+'lique',n)
        if v=='cel': n=re.sub(r'\b([Cc])lique(?= (?:no|na|nos|nas|em|ali|com o)\b)',lambda m:('T' if m[1]=='C' else 't')+'oque',n)
        assert '<<' not in n and '>>' not in n,n
        s.append(n)
    assert not p,'bloco ::: aberto';return '\n'.join(s)
def aula(num,via):
    L=versao(open(f'aulas/{num}.md').read(),via).split('\n');meta={};i=0
    while L[i].strip(): k,v=L[i].split(': ',1);meta[k]=v;i+=1
    o=[];idx=[];ck=0;et=[]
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
        elif s.startswith('=== '):
            et.append(s[4:]);o.append(f'\0{len(et)}\0');i+=1
        elif s=='+++': o.append('</div></details>');i+=1
        elif s.startswith('+++ '):
            h=s[4:]
            if h.startswith('Passo '): a=f'{via}-a{num}-{len(idx)+1}';idx.append((a,h.split(' (')[0]))
            else: a=''
            o.append(f'<details class="mais"{f" id={chr(34)}{a}{chr(34)}" if a else ""}><summary>{t(h)}</summary><div>');i+=1
        elif s.startswith('@baixar '):
            f,a,b=[x.strip() for x in s[8:].split('|')];kb=os.path.getsize('baixar/'+f)/1024
            o.append(f'<a class="bx" download="{f}" href="{baixa(f)}"><i aria-hidden="true">{f.rsplit(".",1)[1].upper()}</i><span><b>{t(a)}</b>{t(b)}</span><em>Baixar{f" · {kb/1024:.1f} MB".replace(".",",") if kb>900 else ""}</em></a>');i+=1
        elif s.startswith('@img '):
            f,a=[x.strip() for x in s[5:].split('|')];o.append(f'<figure class="im {f}"><img data-z loading="lazy" src="{img(f)}" alt="{html.escape(a)}"><figcaption>{t(a)}</figcaption></figure>');i+=1
        elif s=='@quiz': o.append(quiz(num,bloco()))
        elif s=='@resumo': o.append('<section class="rsm"><h2>Em resumo</h2><ul>'+''.join(f'<li>{t(x[0])}</li>' for x in bloco())+'</ul></section>')
        elif s.startswith('# Parte '):
            h,x=[y.strip() for y in s[2:].split('|')];p,h=h.split(': ',1);a=f'{via}-a{num}-{len(idx)+1}';idx.append((a,f'{p}: {h}'))
            o.append(f'<header class="pt" id="{a}"><small>{p}</small><h2>{t(h)}</h2><p>{t(x)}</p></header>');i+=1
        elif s.startswith('## '):
            h=s[3:];a=f'{via}-a{num}-{len(idx)+1}';idx.append((a,h));m=re.match(r'Passo (\d+): (.)(.*)',h)
            o.append(f'<h2 id="{a}">'+(f'<small>Passo {m[1]}</small>{t(m[2].upper()+m[3])}' if m else t(h))+'</h2>');i+=1
        elif s.startswith('### '): o.append(f'<h3>{t(s[4:])}</h3>');i+=1
        elif s.startswith('> '):
            k,v=s[2:].split(': ',1);o.append(f'<aside class="nota {k}"><b>{dict(dica="Dica",cuidado="Cuidado",custo="Custo",travou="Se algo der errado")[k]}</b><p>{t(v)}</p></aside>');i+=1
        elif s.startswith('```'):
            tt=s[3:];i+=1;c=[]
            while not L[i].startswith('```'): c.append(L[i]);i+=1
            i+=1;o.append(f'<div class="cod"><header><span>{t(tt)}</span><button type="button" data-copy>Copiar</button></header><pre>'+re.sub(r'(\[[^\]\n]+\])',r'<mark>\1</mark>',html.escape('\n'.join(c),quote=False))+'</pre></div>')
        elif re.match(r'\d+\. ',s):
            c=[];n0=int(s.split('.')[0])
            while i<len(L) and re.match(r'\d+\. ',L[i]): c.append('<li><span>'+t(L[i].split('. ',1)[1])+'</span></li>');i+=1
            o.append(f'<ol class="ps" start="{n0}"{f" style={chr(34)}counter-reset:s {n0-1}{chr(34)}" if n0>1 else ""}>'+''.join(c)+'</ol>')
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
        elif s.startswith('@foto '):
            f,a=[x.strip() for x in s[6:].split('|')];o.append(f'<figure class="par um"><div><img data-z src="{img(f)}" alt="{html.escape(a)}"><figcaption>{t(a)}</figcaption></div></figure>');i+=1
        elif s.startswith('@par '):
            a,x,c,d=[x.strip() for x in s[5:].split('|')];o.append('<figure class="par">'+''.join(f'<div><img data-z src="{img(f)}" alt="{html.escape(l)}"><figcaption>{t(l)}</figcaption></div>' for f,l in((a,x),(c,d)))+'</figure>');i+=1
        elif s in('@metodo','@metodo curto'): o.append(metodo('curto' in s));i+=1
        elif s=='@fotos': o.append(FOTOS);i+=1
        elif s=='@feito': o.append('<ul class="feito">'+''.join(f'<li>{t(x[0])}</li>' for x in bloco())+'</ul>')
        elif s=='@zap': o.append(ZAP);i+=1
        elif s=='@demo': o.append(DEMO);i+=1
        elif s=='@gallery': o.append(galeria());i+=1
        elif s=='@phones': o.append('<div class="phs">'+''.join(f'<img data-z loading="lazy" src="{img(k+"_m")}" alt="{v} no celular">' for k,v in SITES[:4])+'</div>');i+=1
        elif s.startswith('@duo '):
            a,b,c,d=[x.strip() for x in s[5:].split('|')];o.append(f'<div class="duo"><figure class="ruim"><img data-z src="{img(a)}" alt="{html.escape(c)}"><figcaption>{t(c)}</figcaption></figure><figure class="bom"><img data-z src="{img(b)}" alt="{html.escape(d)}"><figcaption>{t(d)}</figcaption></figure></div>');i+=1
        elif s.startswith('@mock '): m=M[s[6:]];m=tela_cel(s[6:],m) if via!='code' else m;usadas.update(re.findall(r'{{img:(\w+)}}',m));o.append(m);i+=1
        elif s.startswith('@'): raise SystemExit('bloco desconhecido '+s)
        else: o.append(f'<p>{t(s)}</p>');i+=1
    c=''.join(o)
    assert c.count('class="mais"')==sum(x.strip()=='+++' for x in L),f'aula {num}: +++ aberto'
    tx='\n'.join(L);tx=re.sub(r'(?s)```.*?\n```',' ',tx);
    meta['tempo']=f'Leitura de {5*round(len(tx.split())/170/5+.3)} min · prática: '+meta['pratica']
    cx=f'<div class="nesta"><div><b>O que você fará</b><ul>'+''.join(f'<li>{t(x.strip())}</li>' for x in meta['fara'].split(';'))+f'</ul></div><div><b>O que você precisa</b><p>{t(meta["precisa"])}</p></div></div>'
    n=next(x for x in VIAS if x[0]==via)
    cx=f'<div class="sv"><p>Versão: <b>{n[1]}, {n[2]}</b></p><button type="button" data-troca>Trocar</button></div>'+cx
    if et: cx,c,idx=etapas(num,via,meta,et,c)
    return meta,idx,cx+c
def etapas(num,via,m,et,c):
    # aula em telas: a capa é a etapa 0, a última é a conclusão
    n=next(x for x in VIAS if x[0]==via);T=len(et)-1;p=re.split(r'\0\d+\0',c);assert not p[0].strip(),'texto antes da primeira etapa'
    capa=f'<div class="ab1"><div class="sv"><p>Versão: <b>{n[1]}, {n[2]}</b></p><button type="button" data-troca>Trocar</button></div><ol class="le">'+''.join(f'<li><a href="#/aula/{num}/{k+1}">{t(x)}</a></li>' for k,x in enumerate(et[:-1]))+f'</ol><p class="pz"><b>Você precisa de:</b> {t(m["precisa"])}</p><a class="bt gr" data-come="{num}" href="#/aula/{num}/1">Começar</a></div>'
    o=''
    for k,x in enumerate(et,1):
        fimd=k==T+1
        barra=f'<div class="eb"><p>{"Concluída" if fimd else f"Etapa {k} de {T}"}</p><i>'+''.join(f'<b{" class=on" if j<=k else ""}></b>' for j in range(1,T+1))+'</i></div>'
        volta=f'#/aula/{num}/{k-1}' if k>1 else f'#/aula/{num}'
        pe='' if fimd else f'<nav class="en"><a class="vt" href="{volta}">Voltar</a><a class="bt" href="#/aula/{num}/{k+1}"><small>{"Terminar" if k==T else "Próxima etapa"}</small>{t(et[k])}</a></nav>'
        o+=f'<section class="etp{" fe1" if fimd else ""}" data-e="{k}">{barra}<h2>{t(x)}</h2>{p[k]}{pe}</section>'
    return capa,o,[(f'/{num}/{k}',x) for k,x in enumerate(et,1)]
N=len([f for f in os.listdir('aulas') if re.match(r'\d+\.md',f)])
AV={v[0]:[aula(k,v[0]) for k in range(1,N+1)] for v in VIAS}
A=AV['gratis']
usadas.update(m['capa'] for m,_,_ in A)
ESC='<section id="esc" hidden><h1>Como você vai fazer o curso?</h1><p class="in">As aulas mostrarão somente as instruções da sua escolha. Você pode trocar quando quiser.</p><div role="group" aria-label="Escolha a versão">'+''.join(f'<button type="button" data-v="{a}"><b>{x}</b><em>{y}</em><span>{z}</span></button>' for a,x,y,z in VIAS)+'</div></section>'
GRATIS=3
CAD='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V7a5 5 0 0 1 10 0v3m-11 0h12v10H6z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/></svg>'
SETA='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
def linha(k,modo):
    m=A[k-1][0];livre=modo=='aluno' or k<=GRATIS
    tg='' if modo=='aluno' else '<span class="sel">Grátis</span>' if livre else '<span class="sel pg2">Curso completo</span>'
    ex=f'<p class="oq">{m["explica"]}</p>' if m.get('explica') else ''
    href='/signup?next=/curso' if modo=='vitrine' and livre else '#opcoes' if modo=='vitrine' else f'#/aula/{k}'
    bt='Abrir aula' if livre else 'Desbloquear'
    return f'<a href="{href}" class="r{"" if livre else " trc"}" data-l="{k}"><span class="cp"><img src="{img(m["capa"])}" alt="" loading="lazy"></span><div class="infa"><p class="al"><b>Aula {k}</b>{tg}<em></em></p><h3>{m["titulo"]}</h3>{ex}<p>Você termina com {m["final"]}.</p></div><span class="go"><span>{bt}</span>{SETA if livre else CAD}</span></a>'
def item(k): return f'<div class="tl" data-a="{k}"><a href="#/aula/{k}"><i></i><span>{k}. {A[k-1][0]["titulo"]}</span></a>'+''.join(f'<nav data-via="{v}">'+''.join(f'<button type="button"{" class=np" if h.startswith("Parte ") else ""} {"data-et" if a[0]=="/" else "data-ir"}="{a}">{html.escape(h)}</button>' for a,h in AV[v][k-1][1])+'</nav>' for v in AV)+'</div>'
MAT=(('contrato.docx','Contrato','Aula 8'),('proposta.docx','Proposta','Aula 8'),('planilha-contatos.xlsx','Planilha de contatos','Aula 7'),('briefing.docx','Perguntas para o cliente','Aula 2'),('prototipo-volta-ja.html','Protótipo Volta Já','Aula 9'),('logo-3d.py','Logo em 3D, para computador','Aula 5'))
def materiais(): return '<section class="w s mat"><h2>Seus materiais</h2><p class="in">Tudo o que você vai usar de novo, sem procurar nas aulas.</p><div class="mt1"><div><b>Método Honk</b><p>Cole no começo de cada conversa em que for criar um site.</p></div><button type="button" class="bt" data-copy="met">Copiar método</button></div><div class="mtg">'+''.join(f'<a class="bx" download="{f}" href="{baixa(f)}"><i aria-hidden="true">{f.rsplit(".",1)[1].upper()}</i><span><b>{a}</b>{b}</span><em>Baixar</em></a>' for f,a,b in MAT)+'</div></section>'
def fechada(k): return f'<div class="tl fx" data-a="{k}"><a href="#/aula/{k}"><i></i><span>{k}. {A[k-1][0]["titulo"]}</span></a></div>'
def tranca(k):
    m=A[k-1][0]
    h,x=('Você já criou o seu primeiro site','Agora falta deixá-lo com acabamento profissional, publicar e vender. Escolha como continuar.') if k==GRATIS+1 else ('Esta aula faz parte do curso completo','Escolha uma das opções para abrir as aulas 4 a 10.')
    return f'<article id="aula-{k}" class="tranca" hidden><header class="cab"><div><p class="tp">Aula {k} de {N}</p><h1>{m["titulo"]}</h1><p class="rs">{m["resumo"]}</p></div><img data-z src="{img(m["capa"])}" alt=""></header><h2>{h}</h2><p>{x}</p>{open("ops.html").read()}<p class="o">Pagamento único, por Pix ou cartão. Nada é cobrado de novo. O mês de Honk Ponk não se renova sozinho. Reembolso em até 7 dias, se você não gostar.</p><p class="japg">Já pagou? <a href="/checkout/success?curso=curso&amp;espera=1">Verificar o meu pagamento</a></p><footer class="nx"><a class="vt" href="#/aula/{GRATIS if k==GRATIS+1 else 1}">Voltar para as aulas grátis</a></footer></article>'
def fim(k):
    v=f'<a class="vt" href="#/aula/{k-1}">Voltar para a aula {k-1}</a>' if k>1 else '<a class="vt" href="#/">Voltar ao início</a>'
    p=f'<a class="bt" href="#/aula/{k+1}" data-fim="{k}"><small>Concluir e ir para a aula {k+1}</small>{A[k][0]["titulo"]}</a>' if k<N else f'<a class="bt" href="#/" data-fim="{N}"><small>Concluir o curso</small>Voltar ao início</a>'
    return f'<footer class="nx">{v}{p}</footer>'
def versao_html(k,v):
    m,_,c=AV[v][k-1];cab=f'<header class="cab"><div><p class="tp">Aula {k} de {N} · {m["tempo"]}</p><h1>{m["titulo"]}</h1><p class="rs">{m["resumo"]}</p></div><img data-z src="{img(m["capa"])}" alt=""></header>'
    i=c.find('<section class="etp')
    return f'<div class="ver" data-via="{v}">'+(cab+c if i<0 else f'<section class="etp" data-e="0">{cab}{c[:i]}</section>{c[i:]}')+'</div>'
def artigo(k): return f'<article id="aula-{k}" hidden>'+''.join(versao_html(k,v) for v in AV)+f'{fim(k)}</article>'
def monta(modo):
    H=open('src.html').read();am=modo=='amostra';K=range(1,N+1)
    lista=''.join(linha(k,modo) for k in K)
    trilho=''.join(fechada(k) if am and k>GRATIS else item(k) for k in K)
    corpo=ESC+''.join(tranca(k) if am and k>GRATIS else artigo(k) for k in K)
    for k,v in dict(N=str(N),MODO=modo,LISTA=lista,TRILHO='' if modo=='vitrine' else trilho,MATERIAIS=materiais() if modo in('aluno','previa') else '',AULAS='' if modo=='vitrine' else corpo,GALERIA=galeria(),ZAPICO=ico('whatsapp'),FERR=''.join(sel(x) for x in ('claudecode','github','blender','cloudflare','supabase','pix'))).items(): H=H.replace('{{%s}}'%k,v)
    u=sorted(set(re.findall(r'{{img:(\w+)}}',H)))
    if SITE:
        d=SITE+'/public/curso';os.makedirs(d,exist_ok=True)
        def pub(f):
            x=open(f,'rb').read();n,e=os.path.basename(f).rsplit('.',1);n=f'{n}-{hashlib.md5(x).hexdigest()[:8]}.{e}';open(f'{d}/{n}','wb').write(x);return '/curso/'+n
        fim={k:pub(f'img/{k}.webp') for k in u}
        for a,f in (('data:font/woff2;base64,{{INTER}}','fonts/inter.woff2'),('data:font/woff2;base64,{{MONO}}','fonts/mono.woff2'),('data:image/svg+xml;base64,{{TOPO}}','img/topografia.svg'),('data:image/png;base64,{{PIG}}','icons/pig.png')): H=H.replace(a,pub(f))
        H=re.sub(r'#foto:([\w.-]+)',lambda m:pub('brasa/'+m[1]),H)
        H=re.sub(r'{{img:(\w+)}}',lambda m:fim[m[1]],H).replace('{{IMGS}}','{}')
    else:
        H=re.sub(r'src="{{img:(\w+)}}"',r'data-i="\1" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="',H)
        ft={f:'data:%s;base64,%s'%(mimetypes.guess_type(f)[0],b64('brasa/'+f)) for f in sorted(set(re.findall(r'#foto:([\w.-]+)',H)))}
        if ft: H=re.sub(r'src="#foto:([\w.-]+)"',r'data-ft="\1" src="data:image/gif;base64,R0lGODlhAQABAAAAACw="',H).replace('</body>','<script>const FTS='+json.dumps(ft)+';document.querySelectorAll("[data-ft]").forEach(a=>a.src=FTS[a.dataset.ft]);document.querySelectorAll(\'a[href^="#foto:"]\').forEach(a=>a.href=FTS[a.getAttribute("href").slice(6)])</script></body>')
        dl={f:'data:%s;base64,%s'%(mimetypes.guess_type(f)[0] or 'application/octet-stream',b64('baixar/'+f)) for f in sorted(set(re.findall(r'href="#baixar:([^"]+)"',H)))}
        H=H.replace('</body>','<script>const DL='+json.dumps(dl)+';document.querySelectorAll(\'a[href^="#baixar:"]\').forEach(a=>a.href=DL[a.getAttribute("href").slice(8)])</script></body>')
        H=H.replace('{{IMGS}}',json.dumps({k:'data:image/webp;base64,'+b64(f'img/{k}.webp') for k in u})).replace('{{INTER}}',b64('fonts/inter.woff2')).replace('{{MONO}}',b64('fonts/mono.woff2')).replace('{{TOPO}}',b64('img/topografia.svg')).replace('{{PIG}}',b64('icons/pig.png'))
    assert '{{' not in re.sub(r'<script>.*?</script>','',H,flags=re.S),re.findall(r'{{.{0,30}',H)[:4]
    return H
if SITE:
    c=SITE+'/conteudo/curso';shutil.rmtree(c,ignore_errors=True);shutil.rmtree(SITE+'/public/curso',ignore_errors=True);os.makedirs(c);shutil.copytree('baixar',c+'/baixar')
    shutil.copy('instavel.html',c)
    for m,f in (('vitrine','vitrine.html'),('amostra','amostra.html'),('aluno','aulas.html')):
        x=monta(m);assert m=='aluno' or 'contrato.docx' not in x;open(f'{c}/{f}','w').write(x);print(f,round(len(x.encode())/1024),'KB')
else:
    x=monta('previa');open('../curso-honkponk.html','w').write(x);print(round(len(x)/1e6,2),'MB')
    # demonstrações separadas: visitante, quem só criou a conta e quem comprou
    for m,f in (('vitrine','1-visitante.html'),('amostra','2-aulas-gratis.html'),('aluno','3-ja-comprou.html')):
        x=monta(m).replace('href="/signup?next=/curso" data-gratis','href="2-aulas-gratis.html"').replace('href="/login?next=/curso"','href="3-ja-comprou.html"').replace('href="/checkout/success?curso=curso&amp;espera=1"','href="#/"')
        a="if(MODO!=='previa'){location.href='/checkout/curso?opcao='+x.dataset.pagar;return}";assert a in x
        open('../'+f,'w').write(x.replace(a,'').replace(' Por enquanto, todas as aulas estão abertas para avaliação.','').replace('<a class="bt" href="#/aula/1" data-fecha>Abrir a aula 1</a>','').replace('O pagamento por Pix aparecerá aqui','Aqui abre o pagamento'))
