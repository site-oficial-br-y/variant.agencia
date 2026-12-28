import re,base64,json
b=lambda p,m:f"data:{m};base64,"+base64.b64encode(open(p,'rb').read()).decode()
cam=[dict(b=c,a=b(f'l/a{i}.webp','image/webp'),f=b(f'l/f{i}.webp','image/webp')) for i,c in enumerate(json.load(open('camadas.json')))]
s=open('src.html').read()
s=re.sub(r'\{\{font:(.+?)\}\}',lambda m:b(m[1],'font/woff2'),s)
s=re.sub(r'\{\{img:(.+?)\}\}',lambda m:b(f'f/{m[1]}.webp','image/webp'),s)
s=re.sub(r'\{\{js:(.+?)\}\}',lambda m:re.sub(r'//# source.*','',open(m[1]).read()),s)
open('../brasa27.html','w').write(s.replace('{{cam}}',json.dumps(cam)))
