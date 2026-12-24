import numpy as np,math,random
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G
random.seed(7);np.random.seed(7);W,H=2048,1280
acc=np.zeros((H,W),np.float32)
def fern(d,x,y,a,l,w,b,lev):
    n=max(3,int(l/9)); cur=random.uniform(-.012,.012); st=l/n; side=1
    for i in range(n):
        a+=cur+random.uniform(-.03,.03); nx,ny=x+math.cos(a)*st,y+math.sin(a)*st; f=1-i/n
        d.line([x,y,nx,ny],fill=int(b*(.45+.55*f)),width=max(1,int(round(w*f))))
        if lev>0 and i>0:
            for sd in ((-1,1) if lev>1 else (-1,1)):
                if random.random()<.86: fern(d,nx,ny,a+sd*random.uniform(.85,1.1),l*f*random.uniform(.26,.42)*(1 if lev>1 else .9),w*.55,b*.86,lev-1)
        x,y=nx,ny
for layer in range(4):
    im=Image.new('L',(W,H),0);d=ImageDraw.Draw(im)
    for k in range(26):
        if k<18:
            e=random.randrange(4); t=random.random()
            x,y,a=[(t*W,-10,math.pi/2),(W+10,t*H,math.pi),(t*W,H+10,-math.pi/2),(-10,t*H,0)][e]; a+=random.uniform(-.7,.7)
        else: x,y,a=random.random()*W,random.random()*H,random.random()*6.28
        fern(d,x,y,a,random.uniform(260,620),5,random.uniform(150,255),2)
    acc=np.maximum(acc,G(np.asarray(im).astype(np.float32),[.6,.8,1.4,2.4][layer])*[1,.85,.7,.6][layer])
n=sum(G(np.random.randn(H,W),s)*s for s in (2,6,20,60)); n=(n-n.min())/(n.max()-n.min())
o=acc/255; o=o*.8+G(o,14)*.55+n*.22-.05+np.random.randn(H,W)*.02
Image.fromarray((o.clip(0,1)*255).astype(np.uint8)).save('../art/frost.png')
