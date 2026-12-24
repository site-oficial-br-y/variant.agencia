import sys;sys.argv=['x'];exec(open('py/up.py').read())
from PIL import Image
im=Image.open('/root/.claude/projects/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/tool-results/image-44c71079aeb4d0d02c4f2191cea45d381c02f0a9e2c1c970fb33a486e29d7da9.webp').convert('RGB');print(im.size)
b=Image.fromarray((up(np.asarray(im).astype(np.float32)/255)*255+.5).astype(np.uint8));W,H=b.size
def sv(m,n,q):
    a=np.asarray(m).astype(np.float32)+np.random.default_rng(1).normal(0,2.2,(m.height,m.width))[...,None];Image.fromarray(a.clip(0,255).astype(np.uint8)).save(n,quality=q,method=5)
sv(b.resize((2560,round(2560*H/W)),Image.LANCZOS),'a/fachada.webp',80)
m=b.crop((int(W*.285),0,int(W*.645),int(H*.93)));sv(m.resize((1180,round(1180*m.height/m.width)),Image.LANCZOS),'a/fachadam.webp',78);print(m.size)
