# fotos na proporção original; nada maior que ~2x o arquivo recebido
from PIL import Image,ImageFilter
from multiprocessing import Pool
import numpy as np,json
I='/tmp/claude-0/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/images/'
X={18:'webp',19:'png',20:'webp',21:'webp',22:'png',23:'webp',26:'webp',31:'png',32:'png',33:'png',34:'png',35:'webp',36:'png'}
J=[(33,(0,.05,1,1),'fem1',1.0),(36,(.10,.10,.555,1),'fem2',1.08),(36,(.555,.15,.955,1),'masc1',1.08),(23,(.655,.03,.985,.80),'masc2',1.55),(20,(0,0,1,1),'inf',1.08),(35,(.09,.235,.985,1),'brinq',1.06),(26,(0,.06,1,1),'calc',1.02),
(34,(0,0,1,1),'p1',1.0),(36,(0,0,1,1),'p2',1.06),(21,(0,0,1,1),'p3',1.0),(22,(0,0,1,1),'p4',1.0),(19,(.17,.10,1,1),'p5',1.0),(23,(0,0,1,1),'quadro',1.18),(31,(0,0,1,1),'liv',1.08),(32,(0,0,1,1),'toy',1.05)]
def go(j):
    n,bx,o,ex=j;u=Image.open(f'a/u{n}.png').convert('RGB');s=Image.open(I+f'{n}.{X[n]}').convert('RGB').resize(u.size,Image.LANCZOS)
    a=np.asarray(u).astype(np.float32);b=np.asarray(s).astype(np.float32);a=a*.86+b*.14   # devolve textura real por cima do liso da IA
    W,H=u.size;m=Image.fromarray(a.clip(0,255).astype(np.uint8)).crop((int(bx[0]*W),int(bx[1]*H),int(bx[2]*W),int(bx[3]*H)))
    k=min(1,1500/m.width,1500/m.height);m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS)
    a=np.asarray(m).astype(np.float32)/255;L=(a@np.float32([.3,.59,.11]));lo,hi=np.percentile(L,[.6,99.3]);a=((a-lo*.85)/(max(hi,.75)-lo*.85)).clip(0,1);a=a**(1/ex)
    g=a.reshape(-1,3).mean(0);a=a*(1+(g.mean()/g-1)*.35);L=(a@np.float32([.3,.59,.11]))[...,None];a=L+(a-L)*1.12
    bl=np.asarray(Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(26))).astype(np.float32)/255;a=a+(a-bl)*.16   # contraste local
    m=Image.fromarray((a.clip(0,1)*255).astype(np.uint8)).filter(ImageFilter.UnsharpMask(1.6,55,2));a=np.asarray(m).astype(np.float32)+np.random.default_rng(1).normal(0,2,(m.height,m.width))[...,None]
    Image.fromarray(a.clip(0,255).astype(np.uint8)).save(f'a/{o}.webp',quality=80,method=4);return o,round(m.width/m.height,4)
if __name__=='__main__':
    with Pool(4) as p:R=dict(p.map(go,J))
    json.dump(R,open('a/ar.json','w'));print(R)
    s=Image.new('RGB',(1800,1250));x=y=0
    for j in J:
        m=Image.open(f'a/{j[2]}.webp');m=m.resize((round(410*m.width/m.height),410))
        if x+m.width>1800:x=0;y+=415
        s.paste(m,(x,y));x+=m.width+5
    s.save('s/P.png')
