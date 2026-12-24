import numpy as np,potrace,json
from PIL import Image
from scipy import ndimage as nd
im=Image.open('a/u27.png').convert('RGB');W=im.width;a=np.asarray(im).astype(float)/255;k=W/900
mn=nd.gaussian_filter(a.min(2),1.2*k/1);m=mn>.52
yy,xx=np.mgrid[:W,:W]/k
hat=((xx<395)&(yy<343)&~((xx>288)&(yy>262)));m&=~hat
lab,n=nd.label(m);sz=nd.sum(m,lab,range(1,n+1));print(W,n,[int(s) for s in sz if s>50*k*k])
for i,s in enumerate(sz):
    if s<40*k*k:m[lab==i+1]=False
ys,xs=np.where(m);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();print(x0/k,x1/k,y0/k,y1/k)
def tr(mm):
    b=potrace.Bitmap(~mm);pl=b.trace(turdsize=60,alphamax=1.15,opttolerance=.9);S=1000/(x1-x0);f=lambda p:f"{(p.x-x0)*S:.1f} {(p.y-y0)*S:.1f}";d=''
    for c in pl:
        d+='M'+f(c.start_point)
        for s in c.segments:d+=('L'+f(s.c)+'L'+f(s.end_point)) if s.is_corner else ('C'+f(s.c1)+' '+f(s.c2)+' '+f(s.end_point))
        d+='Z'
    return d
sp=345*k;b=m.copy();b[int(330*k):]=False;x=m.copy();x[:int(330*k)]=False
L={'b':tr(b),'x':tr(x),'h':round((y1-y0)*1000/(x1-x0),1)};json.dump(L,open('a/logo.json','w'));print(L['h'],len(L['b']),len(L['x']))
open('a/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="-20 -20 1040 {L["h"]+40}"><rect x="-20" y="-20" width="1040" height="700" fill="#0e3b15"/><path fill="#fff" fill-rule="evenodd" d="{L["b"]+L["x"]}"/></svg>')
