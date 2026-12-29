import cv2,numpy as np
from PIL import Image
U='/root/.claude/uploads/d602722c-012a-5dc7-9c23-bb5704ae8c56/'
def go(f,n,wb,lift,vin,W):
    a=cv2.imread(U+f).astype(np.float32)/255
    if n=='recepcao': a=cv2.copyMakeBorder(a,125,0,130,0,cv2.BORDER_REPLICATE)
    h,w=a.shape[:2]
    y,x=np.mgrid[0:h,0:w];r=((x/w-.5)**2+(y/h-.5)**2)/.5
    a=a*(1+vin*r)[...,None]
    a=a*np.array(wb[::-1],np.float32)
    a=np.clip(a,0,1)
    a=a**(1/lift)
    a=np.clip(a,0,1)
    a=cv2.resize(a,(W,round(W*h/w)),interpolation=cv2.INTER_LANCZOS4)
    bl=cv2.GaussianBlur(a,(0,0),1.6);a=np.clip(a+.45*(a-bl),0,1)
    Image.fromarray((a[...,::-1]*255).astype(np.uint8)).save(f'a/{n}.webp',quality=82,method=6)
go('0259f298-image.jpg','recepcao',(1.03,1.0,.985),1.08,.12,1400)
go('428aa74b-image.jpg','espera',(1.0,1.0,1.0),1.06,.05,1500)
go('a3490746-image.jpg','consultorio',(1.03,1.0,.975),1.12,.2,1300)
