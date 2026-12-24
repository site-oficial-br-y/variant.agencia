import numpy as np
from PIL import Image,ImageDraw,ImageFilter
src=open('color.py').read()
pre=src.split("a,m=load('jk')")[0]; exec(pre)
exec("def ramp"+src.split("def ramp")[1].split("# text mask")[0])
exec("cw={"+src.split("cw={")[1].split("out={")[0])
from scipy.ndimage import binary_erosion
a=np.asarray(Image.open(A+'md2.png')).astype(np.float32)/255; m=np.asarray(Image.open(A+'md_m.png').convert('L')).astype(np.float32)/255
f=binary_fill_holes(m>.5); f[2130:2186]|=False; inner=G(f.astype(np.float32),3)>.97; m=np.where(inner,1,np.clip((m-.12)/.8,0,1))
s=(m>.97).astype(np.float32);den=G(s,3)+1e-4; ins=np.stack([G(a[...,c]*s,3)/den for c in range(3)],-1); w=m[...,None]; a=np.where((m<.97)[...,None]&(G(s,3)>.01)[...,None],ins*(1-w*.3)+a*w*.3,a)
L=a@np.array([.299,.587,.114],np.float32); r_b=a[...,0]-a[...,2]
# keep face, goggles, hands, trousers
im=Image.new('L',(1728,2304),0);d=ImageDraw.Draw(im)
d.polygon([(700,250),(760,205),(870,190),(970,215),(1040,290),(1075,400),(1078,520),(1052,600),(1010,690),(950,742),(860,750),(770,735),(715,690),(690,610),(660,540),(648,420),(665,320)],fill=255)
d.polygon([(425,2190),(440,2148),(700,2190),(850,2215),(1010,2190),(1290,2130),(1300,2304),(425,2304)],fill=255)
keep=np.asarray(im.filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255
skin=np.clip((G(r_b,2)-.055)/.04,0,1)*np.clip((.62-L)/.1,0,1); keep=np.maximum(keep,G(skin,1.2)); yy=np.arange(2304)[:,None]; keep=np.where((yy>2195)&(L<.55),1,keep)
sat=a[...,2]-a[...,0]; s=G(sat,3); wp=np.clip((s-.03)/.05,0,1);wp=wp*wp*(3-2*wp)
hd=np.zeros_like(L);hd[:772,540:1150]=1;hd[:850,565:700]=1;wp*=1-G(hd,3)
mk=(m>.5)&(keep<.1); medW=np.percentile(L[mk&(wp<.05)],60); medP=np.percentile(L[mk&(wp>.95)],60); print(medW,medP)
hw=np.clip((.30-L)/.14,0,1)*np.clip((.06-np.abs(s-.02))/.03,0,1); tp=L/medP
y0,y1,x0,x1=1156,1200,1012,1236
Lb=G(L,16); tm=np.zeros_like(L); tm[y0:y1,x0:x1]=np.clip((Lb-L-.06)/.16,0,1)[y0:y1,x0:x1]
tw=L/medW; fill=G(tm,1.4)>.03; tw[fill]=(np.asarray(Image.fromarray((L*255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(5))).astype(np.float32)/255/medW)[fill]; wp[y0-12:y1+12,x0-10:x1+10]=0
box=(120,90,1612,2180); O='../site/a/'
sh=Image.new('RGB',(1750,700),(70,100,128))
for i,n in enumerate(['summit','glacier','black','ice','deep','sand','silver']):
    if n=='summit': o=a
    else:
        B,P,gb,gp,hb,hp,T=cw[n]; o=ramp(tw,B,gb,hb)*(1-wp[...,None])+ramp(tp,P,gp,hp)*wp[...,None]
        o=o*(1-hw[...,None]*.8)+a*hw[...,None]*.8; o=o*(1-tm[...,None])+np.array(T,np.float32)/255*tm[...,None]; o=o.clip(0,1)*(1-keep[...,None])+a*keep[...,None]
    im=Image.fromarray((np.dstack([o,m])*255+.5).clip(0,255).astype(np.uint8),'RGBA').crop(box); im.resize((1180,1653),Image.LANCZOS).save(O+f'm_{n}.webp',quality=80,alpha_quality=88,method=4)
    t=im.resize((250,350)); sh.paste(t,(i*250,0),t)
    if i in(1,4,5): z=im.crop((300,0,1500,900)).resize((440,330)); sh.paste(z,([1,4,5].index(i)*450,360),z)
sh.save(A+'chk.png')
Image.open(A+'md_d.png').resize((1728,2304)).crop(box).resize((420,588)).save(O+'mdd.webp',quality=88)
w=Image.open(A+'wd2.png').convert('RGB'); x=np.asarray(w.resize((2560,1440),Image.LANCZOS)).astype(np.float32)/255
l=(x@np.array([.3,.59,.11],np.float32))[...,None]; x=x*.7+l*.3; mm=np.asarray(Image.open(A+'wd_m.png').convert('L').resize((2560,1440))).astype(np.float32)[...,None]/255
g=x**1.9*np.array([.56,.72,.86],np.float32); p=x**1.25*np.array([.86,.94,1.0],np.float32)*.93; Image.fromarray(((g*(1-mm)+p*mm).clip(0,1)*255).astype(np.uint8)).save(O+'wd.webp',quality=74,method=5)
Image.open(A+'wd_m.png').convert('L').resize((1280,720),Image.LANCZOS).save(O+'wdm.webp',quality=80); Image.open(A+'wd_d.png').save(O+'wdd.webp',quality=85)
