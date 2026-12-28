import re,base64,json
b=lambda p,m:f"data:{m};base64,"+base64.b64encode(open(p,'rb').read()).decode()
s=open('src.html').read()
s=re.sub(r'\{\{font:(.+?)\}\}',lambda m:b(m[1],'font/woff2'),s)
s=re.sub(r'\{\{img:(.+?)\}\}',lambda m:b(f'f/{m[1]}.webp','image/webp'),s)
s=s.replace('{{seq}}',json.dumps([b(f'w/{i:02d}.webp','image/webp') for i in range(48)])).replace('{{pos}}',open('pos.json').read())
open('../brasa27.html','w').write(s)
