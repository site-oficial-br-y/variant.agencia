# desenho abstrato (não é mapa em escala)
import random,math
random.seed(4);s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 900" preserveAspectRatio="xMidYMid slice"><rect width="900" height="900" fill="#a3d39c"/><g transform="rotate(-14 450 450)">'
ys=[-200,-40,110,250,405,560,700,860,1040,1200];xs=[-200,-30,150,300,455,640,790,960,1120]
for i in range(len(ys)-1):
    for j in range(len(xs)-1):
        w=xs[j+1]-xs[j]-(34 if j in(3,) else 16);h=ys[i+1]-ys[i]-(38 if i==4 else 16);c=random.choice(['#b9e0b2','#b9e0b2','#c8e8c1','#8fc588']);s+=f'<rect x="{xs[j]}" y="{ys[i]}" width="{w}" height="{h}" rx="9" fill="{c}"/>'
open('a/mapa.svg','w').write(s+'</g></svg>')
