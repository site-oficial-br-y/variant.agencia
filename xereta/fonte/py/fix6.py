exec(open('py/fix.py').read().split("ed('src/index.html'")[0])
ed('src/main.js',[("vestidinhos e sapatinhos e meias, com","vestidinhos, sapatinhos e meias, com"),("'Vestido, calça, salto e lenço'","'Vestido, saia, blusa e lenço'"),("Do social ao casual, dividindo a vitrine com o feminino.","Roupa social pronta pra usar, dividindo a vitrine com o feminino.")])
ed('src/style.css',[('.mp img{object-position:50% 62%;','.mp img{object-position:50% 26%;'),('.ins img{position:absolute;inset:0;','.ins img{position:absolute;inset:0;object-position:50% 12%;'),('.top .bt{padding:0 16px}}','.top .bt{padding:0 14px;min-height:44px}.fr img{top:-5%}}')])
s=open('py/ph2.py').read().replace('(.38,.02,1,.60)','(.38,.02,1,.50)');open('py/ph2.py','w').write(s)
