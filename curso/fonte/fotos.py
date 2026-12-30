import glob
from PIL import Image,ImageOps
S='/tmp/claude-0/s/284666684470/scratchpad/';U='/root/.claude/uploads/d602722c-012a-5dc7-9c23-bb5704ae8c56/'
def sv(a,n,w,q=80): a=a.convert('RGB');a.thumbnail((w,4000),Image.LANCZOS);a.save(f'img/{n}.webp',quality=q,method=6)
for n in ('hamburgueria','loja','alvorada','doceria','estetica'):
    k={'hamburgueria':'brasa','loja':'everywest'}.get(n,n)
    sv(Image.open(f'{S}curso/img/{n}_d.jpg'),k+'_d',1300);sv(Image.open(f'{S}curso/img/{n}_m.jpg'),k+'_m',620)
# telas da Honk: capturas da plataforma com empresas fictícias (honkhome, honk1-3, lista)
sv(Image.open(S+'curso/img/fraco.png'),'fraco',1300)
