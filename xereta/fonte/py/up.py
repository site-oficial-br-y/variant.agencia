import onnxruntime as ort,numpy as np,sys
from PIL import Image
o=ort.SessionOptions();o.intra_op_num_threads=1
s=ort.InferenceSession('../mod/x4v3.onnx',o);I='/tmp/claude-0/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/images/'
def up(a):
    h,w,_=a.shape;out=np.zeros((h*4,w*4,3),np.float32);t,p=256,16
    for y in range(0,h,t):
        for x in range(0,w,t):
            y0,x0,y1,x1=max(0,y-p),max(0,x-p),min(h,y+t+p),min(w,x+t+p);r=s.run(None,{'x':a[y0:y1,x0:x1].transpose(2,0,1)[None]})[0][0].transpose(1,2,0);ye,xe=min(h,y+t),min(w,x+t)
            out[y*4:ye*4,x*4:xe*4]=r[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]
    return out.clip(0,1)
for f in sys.argv[1:]:
    im=Image.open(I+f).convert('RGB');a=np.asarray(im).astype(np.float32)/255;b=up(a)
    if f=='27.png': b=up(np.asarray(Image.fromarray((b*255).astype(np.uint8)).resize((450,450),Image.LANCZOS)).astype(np.float32)/255)
    Image.fromarray((b*255+.5).astype(np.uint8)).save('a/u'+f.split('.')[0]+'.png');print(f,im.size,flush=True)
