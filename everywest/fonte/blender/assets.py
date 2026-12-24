from PIL import Image
import numpy as np,os
A='../art/';O='../site/a/';os.makedirs(O,exist_ok=True)
box=(100,360,1728,2010)  # same frame for every colour
for n in 'summit whiteout black glacier deep sand ice silver'.split():
    im=Image.open(A+f'p_{n}.png').crop(box); im.resize((1400,round(1400*im.height/im.width)),Image.LANCZOS).save(O+f'p_{n}.webp',quality=80,alpha_quality=88,method=5)
# depth of jacket cropped same way
d=Image.open(A+'jk_d.png').resize((1728,2304),Image.BICUBIC).crop(box).resize((512,519),Image.LANCZOS); d.save(O+'jd.webp',quality=88)
def grade(p,sz,top):
    a=np.asarray(Image.open(p).convert('RGB').resize(sz,Image.LANCZOS)).astype(np.float32)/255
    L=(a@np.array([.3,.59,.11],np.float32))[...,None]; a=a*.62+L*.38
    a=a**1.55; h=np.linspace(0,1,sz[1])[:,None,None]
    tint=np.array([.60,.755,.885],np.float32)*(1-h)+np.array([.82,.92,1.0],np.float32)*h
    a=a*tint*(top+(1.0-top)*np.clip(h*1.7,0,1))
    a+=np.random.default_rng(1).normal(0,.008,a.shape[:2])[...,None]
    return Image.fromarray((a.clip(0,1)*255).astype(np.uint8))
grade(A+'mh4.png',(2560,1440),.74).save(O+'mh.webp',quality=74,method=5); grade(A+'mv4.png',(1080,1920),.74).save(O+'mv.webp',quality=74,method=5)
for n in('mh','mv'): Image.open(A+n+'_d.png').save(O+n+'d.webp',quality=85)
Image.open(A+'frost.png').resize((1536,960),Image.LANCZOS).save(O+'frost.webp',quality=62,method=5)
os.system('ls -la '+O)
s=Image.new('RGB',(1500,900)); s.paste(Image.open(O+'mh.webp').resize((960,540)),(0,0)); s.paste(Image.open(O+'mv.webp').resize((304,540)),(970,0)); s.paste(Image.open(O+'frost.webp').resize((576,360)),(0,540)); s.save(A+'chk.png')
