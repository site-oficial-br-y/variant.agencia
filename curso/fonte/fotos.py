import glob
from PIL import Image,ImageOps
S='/tmp/claude-0/s/284666684470/scratchpad/';U='/root/.claude/uploads/d602722c-012a-5dc7-9c23-bb5704ae8c56/'
def sv(a,n,w,q=80): a=a.convert('RGB');a.thumbnail((w,4000),Image.LANCZOS);a.save(f'img/{n}.webp',quality=q,method=6)
for n in ('hamburgueria','loja','alvorada','doceria','estetica'):
    k={'hamburgueria':'brasa','loja':'everywest'}.get(n,n)
    sv(Image.open(f'{S}curso/img/{n}_d.jpg'),k+'_d',1300);sv(Image.open(f'{S}curso/img/{n}_m.jpg'),k+'_m',620)
def up(h,box,n):
    a=ImageOps.exif_transpose(Image.open(glob.glob(U+h+'*')[0]));k=a.width/498;sv(a.crop([int(v*k) for v in box]),n,1000,82)
up('8ec807ed',(48,205,440,565),'honk1');up('122677a3',(60,250,430,480),'honk2');up('9969c0ab',(70,295,470,460),'honk3')
up('12fe0fe0',(0,205,498,555),'honkhome');up('bbbb7a25',(40,200,498,640),'setup')
sv(Image.open(S+'dq/p6.jpg').crop((90,470,1050,1290)),'lista',1000,84)
sv(Image.open(S+'curso/img/fraco.png'),'fraco',1300)
