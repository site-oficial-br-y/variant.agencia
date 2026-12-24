import zipfile,pickle,numpy as np,onnx,sys
from collections import OrderedDict
from onnx import helper as H,numpy_helper as N,TensorProto as T
z=zipfile.ZipFile('../mod/x4v3.pth'); root=z.namelist()[0].split('/')[0]
class U(pickle.Unpickler):
    def persistent_load(s,p): return (p[1],z.read(f'{root}/data/{p[2]}'))
    def find_class(s,m,n):
        if n=='_rebuild_tensor_v2': 
            def f(st,off,size,stride,*a):
                d=np.frombuffer(st[1],dtype=st[0]); c=int(np.prod(size)); return d[off:off+c].reshape(size)
            return f
        if n=='FloatStorage': return np.float32
        if n=='HalfStorage': return np.float16
        if n=='OrderedDict': return OrderedDict
        raise Exception('blocked '+m+n)
d=U(z.open(f'{root}/data.pkl')).load(); d=d.get('params',d)
ks=sorted({int(k.split('.')[1]) for k in d}); nodes=[];init=[];x='x'
for i in ks:
    w=d[f'body.{i}.weight'].astype(np.float32); o=f'y{i}'
    if w.ndim==4:
        init+= [N.from_array(w.copy(),f'w{i}'),N.from_array(d[f'body.{i}.bias'].astype(np.float32).copy(),f'b{i}')]
        nodes.append(H.make_node('Conv',[x,f'w{i}',f'b{i}'],[o],pads=[1,1,1,1]))
    else:
        init.append(N.from_array(w.reshape(-1,1,1).copy(),f'w{i}')); nodes.append(H.make_node('PRelu',[x,f'w{i}'],[o]))
    x=o
nodes.append(H.make_node('DepthToSpace',[x],['ps'],blocksize=4,mode='CRD'))
init.append(N.from_array(np.array([1,1,4,4],np.float32),'sc'))
nodes.append(H.make_node('Resize',['x','','sc'],['up'],mode='nearest',nearest_mode='floor',coordinate_transformation_mode='asymmetric'))
nodes.append(H.make_node('Add',['ps','up'],['out']))
g=H.make_graph(nodes,'g',[H.make_tensor_value_info('x',T.FLOAT,[1,3,None,None])],[H.make_tensor_value_info('out',T.FLOAT,[1,3,None,None])],init)
m=H.make_model(g,opset_imports=[H.make_opsetid('',17)]);m.ir_version=9;onnx.save(m,'../mod/x4v3.onnx')
import onnxruntime as ort
from PIL import Image
s=ort.InferenceSession('../mod/x4v3.onnx')
def up(a):
    h,w,_=a.shape;out=np.zeros((h*4,w*4,3),np.float32);t=256;p=16
    for y in range(0,h,t):
        for x in range(0,w,t):
            y0,x0=max(0,y-p),max(0,x-p);y1,x1=min(h,y+t+p),min(w,x+t+p)
            r=s.run(None,{'x':a[y0:y1,x0:x1].transpose(2,0,1)[None]})[0][0].transpose(1,2,0)
            ye,xe=min(h,y+t),min(w,x+t)
            out[y*4:ye*4,x*4:xe*4]=r[(y-y0)*4:(ye-y0)*4,(x-x0)*4:(xe-x0)*4]
    return out.clip(0,1)
I='/tmp/claude-0/-home-user-variant-agencia/d602722c-012a-5dc7-9c23-bb5704ae8c56/images/'
import os;os.makedirs('../art',exist_ok=True)
for f,n in [('4.webp','jk'),('6.webp','mh'),('5.webp','mv'),('9.webp','wo')]:
    a=np.asarray(Image.open(I+f).convert('RGB')).astype(np.float32)/255
    Image.fromarray((up(a)*255+.5).astype(np.uint8)).save(f'../art/{n}4.png')
