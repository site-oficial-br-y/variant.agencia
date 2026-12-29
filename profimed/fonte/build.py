import base64
b=lambda f,m:'data:'+m+';base64,'+base64.b64encode(open('a/'+f,'rb').read()).decode()
s=open('src.html').read()
for k,v in dict(outfit=b('outfit.woff2','font/woff2'),hanken=b('hanken-grotesk.woff2','font/woff2'),recepcao=b('recepcao.webp','image/webp'),espera=b('espera.webp','image/webp'),consultorio=b('consultorio.webp','image/webp'),lenis=open('a/lenis.min.js').read()).items(): s=s.replace('{{'+k+'}}',v)
open('profimed.html','w').write(s);print(len(s)//1024,'KB')
