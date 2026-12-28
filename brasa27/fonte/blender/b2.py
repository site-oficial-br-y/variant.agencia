import bpy, math, random, os, bmesh
from mathutils import Vector, noise
D=os.path.dirname(os.path.abspath(__file__)); R=random.Random(5)
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
N=47
def ramp(nt,els):
    c=nt.nodes.new('ShaderNodeValToRGB'); e=c.color_ramp.elements
    while len(e)<len(els): e.new(0.5)
    for k,(p,col) in zip(e,els): k.position=p; k.color=(*col,1)
    return c
def mat(name,els,by='noise',scale=5,rough=0.5,sss=0,srad=(.3,.12,.05),coat=0,bump=0,bscale=30,bdist=0.02,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; L=nt.links.new
    tc=nt.nodes.new('ShaderNodeTexCoord')
    if by=='noise':
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=10; L(tc.outputs['Object'],n.inputs['Vector']); f=n.outputs[0]
    else:
        sx=nt.nodes.new('ShaderNodeSeparateXYZ'); L(tc.outputs['Generated'],sx.inputs[0])
        n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=6; L(tc.outputs['Object'],n.inputs['Vector'])
        a=nt.nodes.new('ShaderNodeMath'); a.operation='MULTIPLY_ADD'; a.inputs[1].default_value=.35; L(n.outputs[0],a.inputs[0])
        s=nt.nodes.new('ShaderNodeMath'); s.operation='SUBTRACT'; s.inputs[1].default_value=.175; L(sx.outputs[2],s.inputs[0]); L(s.outputs[0],a.inputs[2]); f=a.outputs[0]
    c=ramp(nt,els); L(f,c.inputs[0]); L(c.outputs[0],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=rough; b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=srad; b.inputs['Subsurface Scale'].default_value=.12
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.18
    if bump:
        n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=bscale; n2.inputs['Detail'].default_value=8; L(tc.outputs['Object'],n2.inputs['Vector'])
        bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=bump; bp.inputs['Distance'].default_value=bdist; L(n2.outputs[0],bp.inputs['Height']); L(bp.outputs[0],b.inputs['Normal'])
    return m
bun=mat('bun',[(0,(.72,.42,.14)),(.25,(.55,.21,.035)),(.6,(.36,.095,.012)),(1,(.24,.05,.006))],'z',3,.33,.1,coat=.45,bump=.12,bscale=18)
heel=mat('heel',[(0,(.34,.10,.015)),(.6,(.52,.21,.04)),(1,(.8,.52,.22))],'z',3,.5,.1,bump=.15,bscale=18)
crumb=mat('crumb',[(.3,(.50,.22,.05)),(.6,(.80,.52,.22))],'noise',5,.9,.1,bump=.8,bscale=45,bdist=.03)
meat=mat('meat',[(.32,(.012,.005,.003)),(.5,(.075,.024,.010)),(.68,(.20,.075,.028))],'noise',7,.42,0,coat=.35,bump=1,bscale=22,bdist=.05)
def photo(m,path,sc,mul):
    nt=m.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(sc,sc,sc); mp.inputs['Location'].default_value=(.5,.5,.5)
    im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(path); im.projection='BOX'; im.projection_blend=.35; im.extension='MIRROR'
    g=nt.nodes.new('ShaderNodeGamma'); g.inputs[1].default_value=mul; nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],im.inputs[0]); nt.links.new(im.outputs[0],g.inputs[0]); nt.links.new(g.outputs[0],b.inputs['Base Color'])
photo(meat,os.path.join(D,'meat.png'),.55,1.25)
cheese=mat('cheese',[(.3,(.95,.33,.012)),(.7,(1,.43,.025))],'noise',2,.28,.35,(.4,.16,.02),coat=.5,bump=.35,bscale=4,bdist=.05)
lett=mat('lett',[(.3,(.05,.20,.012)),(.55,(.14,.38,.03)),(.75,(.42,.60,.13))],'noise',2.5,.38,.15,(.1,.3,.03),coat=.2,bump=.5,bscale=9,bdist=.04)
tom=mat('tom',[(.3,(.42,.012,.006)),(.7,(.68,.045,.018))],'noise',4,.2,.3,(.4,.05,.02),coat=.6,bump=.2,bscale=12)
onion=mat('onion',[(.3,(.42,.05,.16)),(.6,(.85,.62,.70))],'noise',3,.25,.3,coat=.4)
pick=mat('pick',[(.3,(.10,.17,.015)),(.7,(.30,.36,.05))],'noise',5,.22,.3,(.1,.2,.02),coat=.6,bump=.4,bscale=16)
ses=mat('ses',[(.3,(.80,.58,.30)),(.7,(.95,.80,.55))],'noise',3,.4,.2)
def fin(name,bm,m):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    return o
def fb(v,o=4): return noise.fractal(v,1.0,2.0,o)
def blob(name,r,h,ex,m,edge=0,surf=0,seed=0,top=None,u=160,vv=80):
    bm=bmesh.new(); bmesh.ops.create_uvsphere(bm,u_segments=u,v_segments=vv,radius=1)
    for v in bm.verts:
        x,y,z=v.co; q=math.hypot(x,y); a=math.atan2(y,x); q2=q**ex if q>1e-6 else 0; z2=math.copysign(abs(z)**(ex if top is None else 1),z)
        if top is not None and z<0: z2=-abs(z)**ex*top
        e=1+edge*fb(Vector((math.cos(a)*2.2+seed,math.sin(a)*2.2,z*1.2)))
        p=Vector((math.cos(a)*q2*r*e,math.sin(a)*q2*r*e,z2*h))
        if surf:
            w=fb(p*5+Vector((seed,0,0)),5)*surf; p+=Vector((x*w,y*w,z*w*1.2))
        v.co=p
    return fin(name,bm,m)
def sheet(name,half,th,m,rot,start,droop,seed,kind):
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=110,y_segments=110,size=half)
    for v in bm.verts:
        x,y=v.co.x/half,v.co.y/half
        if kind=='lett': # quadrado -> disco
            v.co.x,v.co.y=half*x*math.sqrt(1-y*y/2),half*y*math.sqrt(1-x*x/2)
        else:
            k=(abs(x)**6+abs(y)**6)**(1/6); mx=max(abs(x),abs(y)); 
            if k>0: v.co.x*=mx/k; v.co.y*=mx/k
        a=math.atan2(v.co.y,v.co.x)+rot; q=math.hypot(v.co.x,v.co.y)
        z=0
        if kind=='lett':
            t=q/half; q*=1+.09*noise.noise(Vector((math.cos(a)*4,math.sin(a)*4,seed)))
            z=t**4*(.075*math.sin(a*17+seed+2*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,3))))+.05*math.sin(a*37+seed))-.30*max(0,t-.78)+.03*fb(Vector((v.co.x*3,v.co.y*3,seed)))
            v.co=Vector((q*math.cos(a),q*math.sin(a),z))
        else:
            d=max(0,q-start); w=.8+.5*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,seed)))
            fall=min(d,.09)*.35+max(0,d-.05)*droop*w; qq=min(q,start)+ (d*.42 if d>0 else 0)
            v.co=Vector((qq*math.cos(a),qq*math.sin(a),-fall+.012*fb(Vector((v.co.x*2,v.co.y*2,seed)))))
    o=fin(name,bm,m); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=th; s.offset=1
    b=o.modifiers.new('b','SUBSURF'); b.levels=0; b.render_levels=1 if kind=='ch' else 0; return o
def tor(r,t,loc,rot,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=r,minor_radius=t,major_segments=72,minor_segments=14,location=loc,rotation=rot); o=bpy.context.object; o.scale.z=1.5; o.data.materials.append(m); bpy.ops.object.shade_smooth(); return o
G=[]  # (objs, z0, abertura, giro)
def grp(z,sp,rz,tilt,*obs):
    e=bpy.data.objects.new('g',None); bpy.context.collection.objects.link(e); e.location.z=z
    for o in obs: o.parent=e
    G.append((e,z,sp,rz,tilt)); return e
b0=blob('heel',1.03,.20,.42,heel,.02,.006,1); c0=blob('cr0',.97,.03,.35,crumb,.02,.01,2); c0.location.z=.17
grp(.2,0,0,0,b0,c0)
grp(.47,.42,.5,.03,sheet('lett',1.24,.012,lett,.3,1,0,4,'lett'))
ts=[]
for i,(x,y) in enumerate([(.45,.08),(-.32,.36),(-.22,-.45)]):
    t=blob('t',.50,.05,.3,tom,.02,.006,i*3); t.location=(x,y,i*.012); t.rotation_euler=(.03*i,.04,0); ts.append(t)
grp(.56,.85,-.3,-.05,*ts)
grp(.80,1.32,.25,.04,blob('m1',1.08,.14,.36,meat,.07,.055,3,u=220,vv=110))
grp(.955,1.62,.25,.04,sheet('c1',1.02,.026,cheese,.55,1.09,2.6,2,'ch'))
grp(1.13,2.12,-.3,-.05,blob('m2',1.06,.14,.36,meat,.07,.055,9,u=220,vv=110))
grp(1.285,2.42,-.3,-.05,sheet('c2',1.00,.026,cheese,1.2,1.07,2.6,6,'ch'))
on=[tor(.52,.032,(.3,.1,0),(.05,0,0),onion),tor(.40,.03,(-.42,.2,.01),(0,.06,0),onion),tor(.45,.032,(-.05,-.42,.02),(.04,.03,0),onion)]
pk=[]
for i in range(5):
    a=i*1.256+.4; p=blob('pk',.23,.028,.3,pick,.03,.004,i,u=64,vv=32); p.location=(.62*math.cos(a),.62*math.sin(a),.05); p.rotation_euler=(.1*math.cos(a),.1,0); pk.append(p)
grp(1.36,2.86,.6,.04,*on,*pk)
tb=blob('crown',1.10,.70,.78,bun,.018,.008,12,top=.16); ct=blob('cr1',1.0,.03,.35,crumb,.02,.01,8); ct.location.z=-.10
top=[tb,ct]; pts=[]
tries=0
while len(pts)<120 and tries<6000:
    tries+=1; a=R.uniform(0,6.283); q=math.sqrt(R.uniform(0,.80)); z=math.sqrt(1-q*q)
    p=Vector((math.cos(a)*q**.78*1.10,math.sin(a)*q**.78*1.10,z*.70))
    if any((p-k).length<.10 for k in pts): continue
    pts.append(p); n=Vector((p.x/1.21,p.y/1.21,p.z/.49)).normalized()
    s=blob('s',1,1,1,ses,0,0,0,u=16,vv=10)
    for v in s.data.vertices: v.co.x*=.047*(1-.0); v.co.y*=.027*(1-.35*(v.co.x/.047)); v.co.z*=.016
    s.location=p+n*.006; s.rotation_mode='QUATERNION'; s.rotation_quaternion=n.to_track_quat('Z','Y')@__import__('mathutils').Quaternion((0,0,1),R.uniform(0,6.28)); top.append(s)
grp(1.50,3.30,-.5,.10,*top)
def ez(t): return t*t*(3-2*t)
for i,(e,z,sp,rz,ti) in enumerate(G):
    for f in range(0,N+1):
        t=ez(min(1,max(0,(f/N*1.25-.25*(1-i/(len(G)-1)))))) if i else 0
        e.location.z=z+sp*t; e.rotation_euler=(ti*t,ti*.7*t,rz*t); e.keyframe_insert('location',frame=f); e.keyframe_insert('rotation_euler',frame=f)
tg=bpy.data.objects.new('tg',None); bpy.context.collection.objects.link(tg)
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); bpy.context.collection.objects.link(cam); S.camera=cam; cd.lens=70
k=cam.constraints.new('TRACK_TO'); k.target=tg; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'
for f in range(0,N+1):
    t=ez(f/N); u=ez(min(1,f/N*1.25)); a=math.radians(-90+22*t); d=6.5+6.9*u; tg.location=(0,0,1.02+1.60*u); cam.location=(d*math.cos(a),d*math.sin(a),tg.location.z+1.15+.9*u)
    tg.keyframe_insert('location',frame=f); cam.keyframe_insert('location',frame=f)
def area(loc,to,size,e,col):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; o=bpy.data.objects.new('l',l); o.location=loc; o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
area((-4.5,-4,5.5),(0,0,1.8),2.2,520,(1,.86,.70))
area((4.5,3,2.5),(0,0,1.8),2.5,850,(1,.32,.07))
area((-4,3.5,4),(0,0,2),2,380,(1,.55,.25))
area((3.5,-5,1.5),(0,0,1.8),4,70,(1,.75,.6))
W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(.05,.03,.02,1)
S.render.engine='CYCLES'; S.cycles.device='CPU'; S.cycles.samples=40; S.cycles.use_adaptive_sampling=True; S.cycles.adaptive_threshold=.05; S.cycles.use_denoising=True; S.cycles.denoiser='OPENIMAGEDENOISE'; S.cycles.max_bounces=5
S.render.use_persistent_data=True; S.render.film_transparent=True; S.render.resolution_x=900; S.render.resolution_y=1100
S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='PNG'; S.render.image_settings.color_mode='RGBA'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D,'b2.blend')); print('OK')
