import numpy as np,potrace,json
from PIL import Image
im=Image.open('/root/.claude/projects/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/tool-results/image-92a8460d97d5824a76cb80ba5c0ce7b4332bbea4d9def58fa0c4d1d0efa3d519.png').convert('L')
print(im.size);k=4;im=im.resize((im.width*k,im.height*k),Image.LANCZOS)
a=np.asarray(im)>120
pl=potrace.Bitmap(a).trace(turdsize=200,alphamax=0.9,opttolerance=1.2)
f=lambda p:f'{p.x/k:.1f} {p.y/k:.1f}'
P=[]
for c in pl:
    s='M'+f(c.start_point); ys=[c.start_point.y/k]
    for g in c.segments:
        if g.is_corner: s+='L'+f(g.c)+'L'+f(g.end_point)
        else: s+='C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point)
        ys.append(g.end_point.y/k)
    P.append((min(ys),s+'Z'))
em=''.join(s for y,s in P if y<360); wm=''.join(s for y,s in P if y>=360)
json.dump({'em':em,'wm':wm},open('../art/logo.json','w'));print(len(em),len(wm))
open('../art/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1344 756"><path fill-rule="evenodd" d="{em+wm}"/></svg>')
