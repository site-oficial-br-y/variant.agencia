from PIL import Image,ImageFilter
import numpy as np
def g(n,box,w,out,ex=1.0,q=80):
    im=Image.open(f'a/u{n}.png').convert('RGB');W,H=im.size;im=im.crop(tuple(int(v*(W if i%2==0 else H)) for i,v in enumerate(box)));im=im.resize((w,round(w*im.height/im.width)),Image.LANCZOS)
    a=np.asarray(im).astype(np.float32)/255;a=a**(1/ex);L=(a@np.float32([.3,.59,.11]))[...,None]
    a=L+(a-L)*1.06;a=a+(a*a*(3-2*a)-a)*.28;a=a*(np.float32([.94,1.0,.95])*(1-L)+np.float32([1.02,1.0,.965])*L)
    a+=np.random.default_rng(1).normal(0,.011,a.shape[:2])[...,None]
    im=Image.fromarray((a.clip(0,1)*255).astype(np.uint8));im.save(f'a/{out}.webp',quality=q,method=5);print(out,im.size)
g(18,(.12,0,1,1),1800,'fachada',1.0)
g(23,(.11,.12,.52,1),1200,'fem',1.12)
g(23,(.54,.03,.965,1),1200,'masc',1.25)
g(20,(.0,.16,1,1),1600,'inf',1.05)
g(26,(.12,.5,1,1),1600,'calc',1.0)
g(26,(.38,.02,1,.72),1500,'arara',1.05)
g(21,(.03,0,1,.93),1500,'dentro',1.0)
g(22,(0,.06,1,1),1500,'bebe',.96)
g(19,(.2,.2,1,1),1000,'araras',.95)
g(23,(.74,.68,.9,1),900,'quadro',1.1)
