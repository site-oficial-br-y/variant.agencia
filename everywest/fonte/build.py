import base64,glob,json,os,subprocess
from PIL import Image
b=lambda p:base64.b64encode(open(p,'rb').read()).decode()
E={os.path.basename(f)[:-5]:b(f) for f in glob.glob('a/*.webp')}; n={}
for k,d,w in(('wm','../ice_wm',1800),('em','../ice_em',760)):
    fs=sorted(glob.glob(d+'/*.png'));  os.makedirs('f',exist_ok=True); n[k]=len(fs)
    for i,f in enumerate(fs):
        o=f'f/{k}{i}.webp'
        if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f):
            im=Image.open(f); im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS) if im.width!=w else im; im.save(o,quality=74,alpha_quality=80,method=4)
        E[f'{k}{i}']=b(o)
E['n']=n
L=json.load(open('../art/logo.json'))
js=subprocess.run(['npx','esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2021'],capture_output=True,text=True); 
if js.returncode: raise SystemExit(js.stderr)
fo=f"@font-face{{font-family:ArchivoC;font-weight:400;src:url(data:font/woff2;base64,{b('fc.woff2')})}}@font-face{{font-family:Archivo;font-weight:400 800;font-stretch:88% 100%;src:url(data:font/woff2;base64,{b('fb.woff2')})}}@font-face{{font-family:MMono;font-weight:400 500;src:url(data:font/woff2;base64,{b('fm.woff2')})}}"
h=open('src/index.html').read().replace('%EM%',L['em']).replace('%WM%',L['wm']).replace('/*FONTS*/',fo).replace('/*CSS*/',open('src/style.css').read()).replace('/*DATA*/','window.EW='+json.dumps(E)).replace('/*JS*/',js.stdout.replace('</script','<\\/script'))
open('everywest.html','w').write(h);print(round(len(h)/1e6,2),'MB',n)
