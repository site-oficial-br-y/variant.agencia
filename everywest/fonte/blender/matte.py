from rembg import remove,new_session
from PIL import Image
s=new_session('isnet-general-use')
for n in ['jk','wo']:
    im=Image.open(f'../art/{n}4.png').convert('RGB').resize((1728,2304),Image.LANCZOS)
    im.save(f'../art/{n}2.png'); remove(im,session=s,only_mask=True).save(f'../art/{n}_m.png')
