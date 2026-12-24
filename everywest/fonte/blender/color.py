import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G,binary_fill_holes,median_filter
A='../art/'
def load(n):
    a=np.asarray(Image.open(A+n+'2.png')).astype(np.float32)/255
    m=np.asarray(Image.open(A+n+'_m.png').convert('L')).astype(np.float32)/255
    f=binary_fill_holes(m>.5); inner=G(f.astype(np.float32),2)>.98
    # only solid body gets filled; cord loops stay open
    core=binary_fill_holes(m>.5)&~(m>.5)
    from scipy.ndimage import label
    lb,k=label(core); 
    m=np.clip((m-.12)/.8,0,1)
    for i in range(1,k+1):
        if (lb==i).sum()>4000 or n=='wo' and (lb==i).sum()>1500: m[lb==i]=1
    if n=='wo': m=np.where(inner,np.maximum(m,1),m)
    # defringe: pull edge colour from inside
    s=(m>.97).astype(np.float32); den=G(s,3)+1e-4
    ins=np.stack([G(a[...,c]*s,3)/den for c in range(3)],-1)
    w=np.clip((m-.0)/.97,0,1)[...,None]; ok=(G(s,3)>.01)[...,None]
    a=np.where((m<.97)[...,None]&ok,ins*(1-w*.3)+a*w*.3,a)
    return a,m
a,m=load('jk'); wo,wm=load('wo')
L=a@np.array([.299,.587,.114],np.float32)
sat=(a[...,2]-a[...,0]); s=G(sat,3.0)
wp=np.clip((s-.035)/.05,0,1); wp=wp*wp*(3-2*wp)
# neutral dark hardware (zips, toggles, lining shadows): keep own colour
mk=m>.5
medW=np.percentile(L[mk&(wp<.05)],60); medP=np.percentile(L[mk&(wp>.95)],60); print(medW,medP,(wp[mk]>.5).mean())
hw=np.clip((.30-L)/.14,0,1)*np.clip((.06-np.abs(s-.02))/.03,0,1)
tw=L/medW; tp=L/medP
def ramp(t,col,g,hi):
    col=np.array(col,np.float32)/255; t=np.clip(t,0,2)**g; t=t[...,None]
    return np.where(t<=1,col*t,col+(1-col)*np.clip((t-1)*hi,0,1))
# text mask
y0,y1,x0,x1=930,994,1046,1234
Lb=G(L,14); tm=np.zeros_like(L); tm[y0:y1,x0:x1]=np.clip((Lb-L-.12)/.18,0,1)[y0:y1,x0:x1]
Lt=np.where(tm>.02,Lb,L); tw_t=L*0+tw; fill=G(tm,1.2)>.04; tw_t[fill]=(Lb/medW)[fill]; wp2=wp.copy(); wp2[y0-10:y1+10,x0-8:x1+10]=0
cw={ #  body, panel, gBody, gPanel, hiBody, hiPanel, text
 'black':((44,46,51),(92,97,106),.95,.75,.28,.16,(196,202,210)),
 'glacier':((136,173,198),(226,232,238),.95,.42,.55,.2,(247,249,251)),
 'deep':((34,47,74),(92,116,146),.95,.75,.3,.18,(206,216,228)),
 'sand':((196,178,150),(236,229,216),.95,.42,.5,.2,(84,74,60)),
 'ice':((240,243,246),(128,176,207),1.0,.75,.6,.3,(58,98,130)),
 'silver':((168,174,183),(74,79,88),1.9,.9,.9,.25,(52,56,64)),
}
out={'summit':(a,m),'whiteout':(wo,wm)}
for n,(B,P,gb,gp,hb,hp,T) in cw.items():
    o=ramp(tw_t,B,gb,hb)*(1-wp2[...,None])+ramp(tp,P,gp,hp)*wp2[...,None]
    o=o*(1-hw[...,None]*.8)+a*hw[...,None]*.8
    o=o*(1-tm[...,None])+np.array(T,np.float32)/255*tm[...,None]
    out[n]=(o.clip(0,1),m)
for n,(o,mm) in out.items():
    Image.fromarray((np.dstack([o,mm])*255+.5).astype(np.uint8),'RGBA').save(A+f'p_{n}.png')
W=430;sh=Image.new('RGB',(W*4,560*2),(150,178,200))
for i,n in enumerate(['summit','whiteout','black','glacier','deep','sand','ice','silver']):
    im=Image.open(A+f'p_{n}.png').crop((80,330,1728,2010)).resize((W,int(W*1680/1648)),Image.LANCZOS); sh.paste(im,((i%4)*W,(i//4)*560+40),im)
sh.save(A+'chk.png')
