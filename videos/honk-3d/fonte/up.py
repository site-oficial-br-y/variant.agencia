import onnxruntime as ort,numpy as np,os,sys
from PIL import Image
s=ort.InferenceSession('../mod/x4v3.onnx',providers=['CPUExecutionProvider']);n=s.get_inputs()[0].name
os.makedirs('up',exist_ok=True)
for f in range(int(sys.argv[1]),int(sys.argv[2])+1):
    src=f'frames/{f:04d}.png';dst=f'up/{f:04d}.jpg'
    if os.path.exists(dst) or not os.path.exists(src) or os.path.getsize(src)==0: continue
    x=(np.asarray(Image.open(src).convert('RGB')).astype(np.float32)/255).transpose(2,0,1)[None]
    y=s.run(None,{n:x})[0][0].transpose(1,2,0)
    Image.fromarray((np.clip(y,0,1)*255).astype(np.uint8)).resize((1080,1920),Image.LANCZOS).save(dst,quality=95)
