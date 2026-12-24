import bpy,sys,json,math,os,numpy as np
from mathutils import Vector
which,outdir,resx,spp=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); yaws=[float(v) for v in sys.argv[5].split(',')]
A=os.path.abspath('../art'); outdir=os.path.abspath(outdir); os.makedirs(outdir,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
import re
d=json.load(open(A+'/logo.json'))[which]
subs=[s for s in d.split('M') if s]
allp=[]
def parse(s):
    toks=re.findall(r'[LCZ]|-?\d+\.?\d*',s); i=0; cur=(float(toks[0]),float(toks[1])); i=2; pts=[cur]; cmd=None
    while i<len(toks):
        if toks[i] in 'LCZ': cmd=toks[i]; i+=1
        if cmd=='Z': break
        if cmd=='L': cur=(float(toks[i]),float(toks[i+1])); i+=2; pts.append(cur)
        else:
            c=[float(v) for v in toks[i:i+6]]; i+=6; p0=cur
            for k in range(1,7):
                t=k/6;u=1-t; pts.append((u**3*p0[0]+3*u*u*t*c[0]+3*u*t*t*c[2]+t**3*c[4],u**3*p0[1]+3*u*u*t*c[1]+3*u*t*t*c[3]+t**3*c[5]))
            cur=(c[4],c[5])
    o=[pts[0]]
    for p in pts[1:]:
        if math.hypot(p[0]-o[-1][0],p[1]-o[-1][1])>.6:o.append(p)
    if math.hypot(o[0][0]-o[-1][0],o[0][1]-o[-1][1])<.6:o.pop()
    r=[]
    n=len(o)
    for k in range(n):
        a,b,c=o[k-1],o[k],o[(k+1)%n]
        cr=abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))/(math.hypot(c[0]-a[0],c[1]-a[1])+1e-6)
        if cr>.12: r.append(b)
    return r
polys=[parse(s) for s in subs]
xs=[p[0] for q in polys for p in q]; ys=[p[1] for q in polys for p in q]
cx,cy=(min(xs)+max(xs))/2,(min(ys)+max(ys))/2; sc=10/(max(xs)-min(xs)) if which=='wm' else 4.4/(max(xs)-min(xs))
W,Hh=(max(xs)-min(xs))*sc,(max(ys)-min(ys))*sc
cu=bpy.data.curves.new('l','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'
cu.extrude=.20 if which=='wm' else .26; cu.bevel_depth=.055 if which=='wm' else .07; cu.bevel_resolution=3; cu.offset=-.045 if which=='wm' else -.05
for q in polys:
    sp=cu.splines.new('POLY'); sp.points.add(len(q)-1); sp.use_cyclic_u=True
    for p,v in zip(sp.points,q): p.co=((v[0]-cx)*sc,-(v[1]-cy)*sc,0,1)
ob=bpy.data.objects.new('l',cu); S.collection.objects.link(ob); bpy.context.view_layer.objects.active=ob; ob.select_set(True)
bpy.ops.object.convert(target='MESH')
rm=ob.modifiers.new('r','REMESH'); rm.mode='VOXEL'; rm.voxel_size=.022 if which=='wm' else .02; rm.use_smooth_shade=True
sm=ob.modifiers.new('s','SMOOTH'); sm.iterations=3; sm.factor=.5
def tex(n,t,size,st,**k):
    x=bpy.data.textures.new(n,t); x.noise_scale=size
    for a,b in k.items(): setattr(x,a,b)
    m=ob.modifiers.new(n,'DISPLACE'); m.texture=x; m.strength=st; m.mid_level=.5; m.texture_coords='LOCAL'
tex('big','CLOUDS',.7,.045); tex('chip','VORONOI',.4,-.03); tex('fine','CLOUDS',.12,.014)
# ice material
m=bpy.data.materials.new('ice'); m.use_nodes=True; nt=m.node_tree; N=nt.nodes; Lk=nt.links.new; N.clear()
out=N.new('ShaderNodeOutputMaterial'); P=N.new('ShaderNodeBsdfPrincipled')
P.inputs['Transmission Weight'].default_value=1; P.inputs['IOR'].default_value=1.31; P.inputs['Base Color'].default_value=(.93,.97,1,1)
co=N.new('ShaderNodeTexCoord')
def noise(s,det=6,dist=0):
    n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=det; n.inputs['Distortion'].default_value=dist; Lk(co.outputs['Object'],n.inputs['Vector']); return n
def ramp(inp,a,b,ca=(0,0,0,1),cb=(1,1,1,1)):
    r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=a; r.color_ramp.elements[1].position=b; r.color_ramp.elements[0].color=ca; r.color_ramp.elements[1].color=cb; Lk(inp,r.inputs[0]); return r
fr=ramp(noise(1.7,9,.6).outputs[0],.47,.66)       # frosted patches
rg=N.new('ShaderNodeMapRange'); rg.inputs[3].default_value=.03; rg.inputs[4].default_value=.38; Lk(fr.outputs[0],rg.inputs[0]); Lk(rg.outputs[0],P.inputs['Roughness'])
b=N.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.22; b.inputs['Distance'].default_value=.05; Lk(noise(9,10,.4).outputs[0],b.inputs['Height']); Lk(b.outputs[0],P.inputs['Normal'])
# internal fracture veins
vo=N.new('ShaderNodeTexVoronoi'); vo.feature='DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value=1.9
mx=N.new('ShaderNodeVectorMath'); mx.operation='ADD'; nn=noise(2.2,5); sc2=N.new('ShaderNodeVectorMath'); sc2.operation='SCALE'; sc2.inputs['Scale'].default_value=.55; Lk(nn.outputs[1],sc2.inputs[0]); Lk(co.outputs['Object'],mx.inputs[0]); Lk(sc2.outputs[0],mx.inputs[1]); Lk(mx.outputs[0],vo.inputs['Vector'])
vein=ramp(vo.outputs['Distance'],.0,.035,(1,1,1,1),(0,0,0,1))
diff=N.new('ShaderNodeBsdfDiffuse'); diff.inputs[0].default_value=(.9,.96,1,1); tl=N.new('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value=(.85,.94,1,1); ad=N.new('ShaderNodeMixShader'); Lk(diff.outputs[0],ad.inputs[1]); Lk(tl.outputs[0],ad.inputs[2])
mm=N.new('ShaderNodeMath'); mm.operation='MULTIPLY'; mm.inputs[1].default_value=.38; Lk(vein.outputs[0],mm.inputs[0])
m2=N.new('ShaderNodeMath'); m2.operation='MULTIPLY_ADD'; m2.inputs[1].default_value=.22; Lk(fr.outputs[0],m2.inputs[0]); Lk(mm.outputs[0],m2.inputs[2])
mix=N.new('ShaderNodeMixShader'); Lk(m2.outputs[0],mix.inputs[0]); Lk(P.outputs[0],mix.inputs[1]); Lk(ad.outputs[0],mix.inputs[2]); 
lw=N.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; e=ramp(lw.outputs['Facing'],.55,1.0); e2=N.new('ShaderNodeMath'); e2.operation='MULTIPLY'; e2.inputs[1].default_value=.5; Lk(e.outputs[0],e2.inputs[0])
mixe=N.new('ShaderNodeMixShader'); Lk(e2.outputs[0],mixe.inputs[0]); Lk(mix.outputs[0],mixe.inputs[1]); Lk(ad.outputs[0],mixe.inputs[2]); Lk(mixe.outputs[0],out.inputs['Surface'])
va=N.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(.50,.72,.86,1); va.inputs['Density'].default_value=1.7; Lk(va.outputs[0],out.inputs['Volume'])
ob.data.materials.clear(); ob.data.materials.append(m)
# world from the real mountain
w=bpy.data.worlds.new('w'); S.world=w; w.use_nodes=True; wn=w.node_tree.nodes; wl=w.node_tree.links.new
im=wn.new('ShaderNodeTexEnvironment'); im.image=bpy.data.images.load(A+'/env.png'); bg=wn['Background']; wl(im.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=.95
def area(loc,size,e,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('a',l); o.location=loc; S.collection.objects.link(o); o.rotation_euler=(Vector((0,0,0))-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-5,5,4),2.2,900); area((6,3,-4),2.5,700,(.75,.9,1)); area((1,-5,3),2,120,(.7,.85,1))
cam=bpy.data.cameras.new('c'); co_=bpy.data.objects.new('c',cam); S.collection.objects.link(co_); S.camera=co_
cam.lens=85; dist=24 if which=='wm' else 12; co_.location=(0,0,dist)
fw=W*1.12 if which=='wm' else W*1.22; fh=Hh*1.5 if which=='wm' else Hh*1.22
cam.sensor_width=fw/dist*85*1.0; cam.sensor_fit='HORIZONTAL'
S.render.resolution_x=resx; S.render.resolution_y=int(resx*fh/fw/2)*2; S.render.film_transparent=True
S.render.engine='CYCLES'; c=S.cycles; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=10; c.transmission_bounces=10; c.caustics_refractive=False; c.caustics_reflective=False; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
S.render.use_persistent_data=True; S.view_settings.view_transform='AgX' ; S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
for i,y in enumerate(yaws):
    ob.rotation_euler=(math.radians(-6+ (y*.12 if which=='wm' else 0)),math.radians(y),0)
    S.render.filepath=f'{outdir}/{which}_{i:03d}.png'; bpy.ops.render.render(write_still=True)
