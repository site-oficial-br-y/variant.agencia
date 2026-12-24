import base64,json,subprocess,re,glob
b=lambda p,m:f'data:{m};base64,'+base64.b64encode(open(p,'rb').read()).decode()
L=json.load(open('a/logo.json'));I={k:b(f'a/{k}.webp','image/webp') for k in 'fachada fachadam fem masc inf calc arara dentro bebe araras quadro terno arara2'.split()}
js=subprocess.run(['node_modules/.bin/esbuild','src/main.js','--bundle','--minify','--format=iife','--target=es2020'],capture_output=True,text=True)
if js.returncode:raise SystemExit(js.stderr)
h=open('src/index.html').read().replace('%B%',L['b']).replace('%X%',L['x']).replace('/*CSS*/',open('src/style.css').read().replace('%FONT%',b('f.woff2','font/woff2')))
for k in I:h=h.replace(f'%{k}%',I[k])
h=h.replace('/*DATA*/','window.IM='+json.dumps({k:I[k] for k in 'fem masc inf calc arara2 dentro bebe araras'.split()})).replace('/*JS*/',js.stdout.replace('</script','<\\/script'));open('xereta.html','w').write(h);print(round(len(h)/1e6,2),'MB')
