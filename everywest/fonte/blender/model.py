import re,numpy as np
src=open('up.py').read().split('import os;os.makedirs')[0]; exec(src.split("I='/tmp")[0])
T='/root/.claude/projects/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/tool-results/'
from PIL import Image,ImageFilter
from rembg import remove,new_session
ses=new_session('isnet-general-use')
src2=open('depth.py').read().split('for n,sz')[0]; 
s2=ort.InferenceSession('../mod/midas.onnx')
for f,n,sz in[('image-84a3da58aa8ffdc8f6f875bdb42a59443d2c850548de27ca3ac885eb300c0b71.webp','md',(1728,2304)),('image-f66927aff2fe9c0b8c8b6628fb784edae6610541eb0d7f6014d8f68d249e80c5.webp','wd',(2688,1512))]:
    a=np.asarray(Image.open(T+f).convert('RGB')).astype(np.float32)/255
    im=Image.fromarray((up(a)*255+.5).astype(np.uint8)).resize(sz,Image.LANCZOS); im.save(f'../art/{n}2.png')
    remove(im,session=ses,only_mask=True).save(f'../art/{n}_m.png')
    q=np.asarray(im.resize((384,384),Image.LANCZOS)).astype(np.float32)/255; q=((q-[.485,.456,.406])/[.229,.224,.225]).transpose(2,0,1)[None].astype(np.float32)
    r=s2.run(None,{s2.get_inputs()[0].name:q})[0].squeeze(); r=(r-r.min())/(r.max()-r.min())
    Image.fromarray((r*255).astype(np.uint8)).resize((sz[0]//3,sz[1]//3),Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)).save(f'../art/{n}_d.png')
b=Image.new('RGB',(1500,560),(60,90,115)); x=0
for f in('md2','md_m','md_d','wd_m','wd_d'):
    i=Image.open(f'../art/{f}.png').convert('RGB'); w=int(i.width*400/i.height*(.62 if 'wd' in f else .72)); b.paste(i.resize((w,int(400*(.62 if 'wd' in f else .72)))),(x,0)); x+=w+8
b.save('../art/chk.png')
