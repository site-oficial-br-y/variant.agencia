exec(open('py/fix.py').read().split("ed('src/index.html'")[0])
ed('src/index.html',[('<picture><img','<picture><source media="(max-width:860px)" srcset="%fachadam%"><img'),('<a href="#visita">Onde fica</a></nav>','<a href="#visita">Onde fica</a><a href="#contato">Contato</a></nav>')])
ed('src/style.css',[('top:-6%;left:33%;width:67%;height:112%;object-position:30% 40%;','top:-6%;left:0;width:100%;height:112%;object-position:0 45%;'),
('linear-gradient(90deg,#0b3011 34%,rgba(11,48,17,.86) 41%,rgba(11,48,17,.3) 58%,transparent 74%)','linear-gradient(90deg,rgba(11,48,17,.95),rgba(11,48,17,.88) 30%,rgba(11,48,17,.45) 46%,transparent 62%)'),
('.fr img{object-position:26% 0;height:66%;','.nav a:first-of-type{display:none}.fr img{object-position:50% 0;height:68%;'),('.nav a{padding:0 15px;','.nav a{padding:0 14px;')])
ed('src/main.js',[("'#loja','#visita'].map","'#loja','#visita','#contato'].map"),("if($('.ct').getBoundingClientRect().top<H*.4)i=3;","")])
ed('build.py',[("'fachada fem","'fachada fachadam fem")])
