import onnxruntime as ort,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter,distance_transform_edt
s=ort.InferenceSession('../mod/midas.onnx');inp=s.get_inputs()[0];print(inp.shape)
def d(p):
    im=Image.open(p).convert('RGB').resize((384,384),Image.LANCZOS)
    a=np.asarray(im).astype(np.float32)/255
    if True: a=(a-[.485,.456,.406])/[.229,.224,.225]
    r=s.run(None,{inp.name:a.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    return r
for n,sz in [('mh',(768,432)),('mv',(432,768)),('jk',(432,576))]:
    r=d(f'../art/{n}4.png'); r=(r-r.min())/(r.max()-r.min())
    im=Image.fromarray((r*255).astype(np.uint8)).resize(sz,Image.BICUBIC).filter(ImageFilter.GaussianBlur(3)); im.save(f'../art/{n}_d.png')
