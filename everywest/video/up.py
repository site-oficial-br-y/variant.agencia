import onnxruntime as ort,numpy as np
from PIL import Image
o=ort.SessionOptions();o.intra_op_num_threads=2
s=ort.InferenceSession('../mod/x4v3.onnx',o)
U='/root/.claude/uploads/d602722c-012a-5dc7-9c23-bb5704ae8c56/'
for f,n,W in(('a48189df-image.jpg','lista',2160),('bbbb7a25-image.jpg','pc',2898)):
    a=np.asarray(Image.open(U+f).convert('RGB')).astype(np.float32)/255;h,w,_=a.shape;out=np.zeros((h*4,w*4,3),np.uint8);t,p=256,16
    for y in range(0,h,t):
        for x in range(0,w,t):
            y0,x0,y1,x1=max(0,y-p),max(0,x-p),min(h,y+t+p),min(w,x+t+p);b=a[y0:y1,x0:x1]
            r=s.run(None,{'x':b.transpose(2,0,1)[None]})[0][0].transpose(1,2,0).clip(0,1);ye,xe=min(h,y+t),min(w,x+t)
            out[y*4:ye*4,x*4:xe*4]=(r[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]*255+.5).astype(np.uint8)
    im=Image.fromarray(out);im=im.resize((W,round(W*h/w)),Image.LANCZOS);src=Image.open(U+f).convert('RGB').resize(im.size,Image.LANCZOS)
    Image.blend(src,im,.65).save(f'a/{n}.jpg',quality=95);print(n,im.size,flush=True)
