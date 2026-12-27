import bpy, math, random, os, sys
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__)); R=random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene; S.render.fps=30; S.frame_start=0; S.frame_end=821
X0=200.0
def M(name,base=(0.1,0.1,0.1),rough=0.5,metal=0.0,emit=None,es=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*emit,1); b.inputs['Emission Strength'].default_value=es
    return m
def emis_img(name,path,strength=1.0,seq=None,alpha=False):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear()
    out=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value=strength
    tx=nt.nodes.new('ShaderNodeTexImage'); img=bpy.data.images.load(path); tx.image=img; tx.interpolation='Cubic'
    if seq:
        img.source='SEQUENCE'; u=tx.image_user; u.frame_duration=seq[0]; u.frame_start=seq[1]; u.frame_offset=-1; u.use_auto_refresh=True; u.use_cyclic=False
    nt.links.new(tx.outputs['Color'],em.inputs['Color'])
    if alpha:
        tr=nt.nodes.new('ShaderNodeBsdfTransparent'); mx=nt.nodes.new('ShaderNodeMixShader')
        nt.links.new(tx.outputs['Alpha'],mx.inputs[0]); nt.links.new(tr.outputs[0],mx.inputs[1]); nt.links.new(em.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs[0])
        m.surface_render_method='BLENDED' if hasattr(m,'surface_render_method') else None
    else: nt.links.new(em.outputs[0],out.inputs[0])
    return m,tx
def box(name,size,loc,mat,bevel=0.0,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.scale=size
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bevel: md=o.modifiers.new('b','BEVEL'); md.width=bevel; md.segments=3
    o.data.materials.append(mat); return o
def plane(name,w,h,loc,rot,mat):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.scale=(w,h,1)
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); o.data.materials.append(mat); return o
def key(o,f,loc=None,rot=None,sc=None):
    if loc is not None: o.location=loc; o.keyframe_insert('location',frame=f)
    if rot is not None: o.rotation_euler=rot; o.keyframe_insert('rotation_euler',frame=f)
    if sc is not None: o.scale=sc; o.keyframe_insert('scale',frame=f)
up=(math.pi/2,0,0)
# ---------------- world
W=bpy.data.worlds.new('W'); S.world=W; W.use_nodes=True; W.node_tree.nodes['Background'].inputs[0].default_value=(0.004,0.004,0.008,1); W.node_tree.nodes['Background'].inputs[1].default_value=1
# ---------------- ROOM
floor=M('floor',(0.02,0.018,0.022),0.45); box('floor',(10,10,0.02),(0,0,-0.01),floor)
wallm=M('wall',(0.035,0.036,0.05),0.85)
box('wallB',(10,0.05,4),(0,2.35,2),wallm); box('wallL',(0.05,10,4),(-2.2,0,2),wallm)
wood=bpy.data.materials.new('wood'); wood.use_nodes=True; nt=wood.node_tree; b=nt.nodes['Principled BSDF']
nz=nt.nodes.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value=3; nz.inputs['Detail'].default_value=8
mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(40,1,1); tc=nt.nodes.new('ShaderNodeTexCoord')
nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],nz.inputs[0])
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.018,0.011,0.007,1); cr.color_ramp.elements[1].color=(0.05,0.03,0.018,1)
nt.links.new(nz.outputs['Fac'],cr.inputs[0]); nt.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=0.32
box('desk',(1.8,0.8,0.045),(0,1.75,0.725),wood,0.004)
for lx in (-0.85,0.85): box('leg',(0.05,0.7,0.7),(lx,1.75,0.35),M('legm',(0.02,0.02,0.022),0.4,0.8))
dark=M('plastic',(0.012,0.012,0.014),0.35)
SC=(0,1.905,1.12); SW,SH=0.62,0.3875
box('bezel',(SW+0.024,0.022,SH+0.03),(0,1.918,1.12),dark,0.004)
box('neck',(0.05,0.03,0.33),(0,1.95,0.9),dark,0.006); bpy.ops.mesh.primitive_cylinder_add(radius=0.12,depth=0.012,location=(0,1.9,0.753)); bpy.context.object.data.materials.append(dark)
scrBD,txBD=emis_img('scr_bd',os.path.join(D,'seq/bd/0000.jpg'),0.95,seq=(120,0,0))
scrEW,txEW=emis_img('scr_ew',os.path.join(D,'seq/ew/0000.jpg'),0.95,seq=(150,117,0))
scrm=bpy.data.materials.new('screen'); scrm.use_nodes=True; nt=scrm.node_tree; nt.nodes.clear()
o=nt.nodes.new('ShaderNodeOutputMaterial'); mix=nt.nodes.new('ShaderNodeMixRGB'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value=0.95
t1=nt.nodes.new('ShaderNodeTexImage'); t1.image=txBD.image; t1.image_user.frame_duration=120; t1.image_user.frame_start=0; t1.image_user.use_auto_refresh=True; t1.image_user.frame_offset=-1
t2=nt.nodes.new('ShaderNodeTexImage'); t2.image=txEW.image; t2.image_user.frame_duration=150; t2.image_user.frame_start=117; t2.image_user.use_auto_refresh=True; t2.image_user.frame_offset=-1
nt.links.new(t1.outputs[0],mix.inputs[1]); nt.links.new(t2.outputs[0],mix.inputs[2]); nt.links.new(mix.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],o.inputs[0])
fac=mix.inputs[0]; fac.default_value=0; fac.keyframe_insert('default_value',frame=112); fac.default_value=1; fac.keyframe_insert('default_value',frame=122)
scr=plane('screen',SW,SH,(0,1.905,1.12),up,scrm)
# keyboard
box('kbbase',(0.36,0.125,0.018),(0,1.53,0.757),dark,0.004)
glow=bpy.data.materials.new('kglow'); glow.use_nodes=True; nt=glow.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value=6
gr=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); cr=nt.nodes.new('ShaderNodeValToRGB')
cr.color_ramp.elements[0].color=(1,0.08,0.35,1); cr.color_ramp.elements[1].color=(0.15,0.3,1,1); e=cr.color_ramp.elements.new(0.5); e.color=(0.6,0.1,1,1)
nt.links.new(tc.outputs['Generated'],gr.inputs[0]); nt.links.new(gr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],o.inputs[0])
plane('kglow',0.355,0.12,(0,1.53,0.7665),(0,0,0),glow)
capm=M('cap',(0.015,0.015,0.018),0.5)
for r in range(5):
    for c in range(15):
        box('k',(0.0185,0.0185,0.011),(-0.165+c*0.0236,1.483+r*0.0236,0.773),capm,0.002)
bpy.ops.mesh.primitive_uv_sphere_add(radius=0.03,location=(0.3,1.56,0.762)); ms=bpy.context.object; ms.scale=(0.9,1.5,0.5); ms.data.materials.append(dark)
bpy.ops.mesh.primitive_cylinder_add(radius=0.04,depth=0.1,location=(-0.6,1.68,0.8)); bpy.context.object.data.materials.append(M('mug',(0.6,0.58,0.55),0.3))
# lights room
def area(name,loc,rot,size,power,col):
    bpy.ops.object.light_add(type='AREA',location=loc,rotation=rot); l=bpy.context.object; l.name=name; l.data.size=size; l.data.energy=power; l.data.color=col; return l
area('scrlight',(0,1.8,1.12),(math.pi/2,0,0),0.6,18,(0.75,0.82,1))
area('rim',(-1.6,2.2,2.2),(math.radians(60),math.radians(-35),0),1.2,60,(1,0.25,0.55))
area('fill',(1.5,0.2,2.4),(math.radians(50),math.radians(30),0),1.5,12,(0.5,0.55,1))
# bills
bm,_=emis_img('bill',os.path.join(D,'bill.png'),1.0)
bm2=M('billpbr',(0.25,0.55,0.45),0.6); nt=bm2.node_tree; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(os.path.join(D,'bill.png')); nt.links.new(tx.outputs[0],nt.nodes['Principled BSDF'].inputs['Base Color']); nt.links.new(tx.outputs[0],nt.nodes['Principled BSDF'].inputs['Emission Color']); nt.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=0.45
for i in range(46):
    bpy.ops.mesh.primitive_plane_add(size=1); o=bpy.context.object; o.scale=(0.17,0.077,1); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.subdivide(number_cuts=8); bpy.ops.object.mode_set(mode='OBJECT')
    o.data.materials.append(bm2); md=o.modifiers.new('bend','SIMPLE_DEFORM'); md.deform_method='BEND'; md.deform_axis='Y'
    f0=128+int(i*0.7)+R.randint(0,6); dur=R.randint(34,52)
    st=Vector((R.uniform(-0.18,0.18),1.86,1.12+R.uniform(-0.1,0.1))); en=Vector((R.uniform(-1.3,1.3),R.uniform(1.0,1.5),R.uniform(0.6,1.8)))
    if abs(en.x)<0.45: en.x=0.45*(1 if en.x>=0 else -1)
    o.scale=(0.01,0.01,0.01); o.location=st; o.keyframe_insert('scale',frame=f0-1); o.keyframe_insert('location',frame=f0-1)
    r0=(R.uniform(0,6),R.uniform(0,6),R.uniform(0,6)); sp=(R.uniform(-9,9),R.uniform(-9,9),R.uniform(-9,9))
    for k in range(0,dur+1,3):
        t=k/dur; e=1-(1-t)**2.2; p=st.lerp(en,e); p.z-=0.25*t*t
        o.location=p; o.keyframe_insert('location',frame=f0+k)
        o.rotation_euler=(r0[0]+sp[0]*t,r0[1]+sp[1]*t,r0[2]+sp[2]*t); o.keyframe_insert('rotation_euler',frame=f0+k)
        md.angle=math.radians(35*math.sin(k*0.55+i)); md.keyframe_insert('angle',frame=f0+k)
    o.scale=(1,1,1); o.keyframe_insert('scale',frame=f0+3)
    o.hide_render=True; o.keyframe_insert('hide_render',frame=f0-2); o.hide_render=False; o.keyframe_insert('hide_render',frame=f0)
    o.hide_render=True; o.keyframe_insert('hide_render',frame=212)
# ---------------- INSIDE WORLD
gl=M('glossfloor',(0.006,0.006,0.012),0.14); box('ifloor',(120,120,0.02),(X0,10,-0.01),gl)
bg=bpy.data.materials.new('bg'); bg.use_nodes=True; nt=bg.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission'); em.inputs['Strength'].default_value=1
gr=nt.nodes.new('ShaderNodeTexGradient'); tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value=(0,math.pi/2,0)
cr=nt.nodes.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].color=(0.006,0.005,0.014,1); cr.color_ramp.elements[1].color=(0.045,0.012,0.04,1)
nt.links.new(tc.outputs['Generated'],mp.inputs[0]); nt.links.new(mp.outputs[0],gr.inputs[0]); nt.links.new(gr.outputs[0],cr.inputs[0]); nt.links.new(cr.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],o.inputs[0])
plane('backdrop',160,60,(X0,45,20),up,bg)
K=8.0; PW,PH=SW*K,SH*K
def panel(name,mat,loc,rz):
    p=plane(name,PW,PH,loc,(math.pi/2,0,rz),mat)
    fr=box(name+'fr',(PW+0.12,PH+0.12,0.08),(0,0,0),M('frame',(0.02,0.02,0.025),0.25,0.9),0.02); fr.parent=p; fr.location=(0,0,-0.05); fr.rotation_euler=(0,0,0); fr.scale=(1,1,1)
    bar=box(name+'bar',(PW*0.9,0.03,0.02),(0,0,0),M('pinkbar',(1,0.2,0.5),0.3,0,(1,0.18,0.48),18)); bar.parent=p; bar.location=(0,-PH/2-0.25,0.0); bar.rotation_euler=(0,0,0)
    return p
pEW_m,_=emis_img('pEW',os.path.join(D,'seq/ew/0000.jpg'),0.95,seq=(150,117,0))
pAL_m,_=emis_img('pAL',os.path.join(D,'seq/al/0000.jpg'),0.95,seq=(150,250,0))
EWP=Vector((X0,0,2.6)); pEW=panel('pEW',pEW_m,EWP,0)
ALP=Vector((X0+7,3,2.7)); pAL=panel('pAL',pAL_m,ALP,math.radians(-28))
for p,c in ((pEW,(0.75,0.85,1)),(pAL,(1,0.85,0.6))):
    l=area('pl',(p.location.x,p.location.y-1.5,p.location.z),(math.pi/2,0,p.rotation_euler.z),4,400,c)
# cenario completo
stm=M('strip',(1,1,1),0.3,0,(1,0.85,0.92),2.2)
for i in range(7):
    x=X0-12+i*4.5; box('strip',(0.05,70,0.03),(x,15,15),stm)
import glob
pool=sorted(glob.glob(os.path.join(D,'seq/ew/*.jpg')))[::12]+sorted(glob.glob(os.path.join(D,'seq/al/*.jpg')))[::12]
for i in range(14):
    im=pool[i%len(pool)]; m=bpy.data.materials.new('bgs'); m.use_nodes=True; n=m.node_tree; n.nodes.clear(); o_=n.nodes.new('ShaderNodeOutputMaterial'); e_=n.nodes.new('ShaderNodeEmission'); e_.inputs['Strength'].default_value=0.75
    t_=n.nodes.new('ShaderNodeTexImage'); t_.image=bpy.data.images.load(im); n.links.new(t_.outputs[0],e_.inputs[0]); n.links.new(e_.outputs[0],o_.inputs[0])
    side=-1 if i%2==0 else 1; xx=X0+1+side*R.uniform(11,22); yy=R.uniform(-4,30); zz=R.uniform(1.5,8.5); sc=R.uniform(0.6,1.3)
    p_=plane('bgs',PW*sc,PH*sc,(xx,yy,zz),(math.pi/2,0,math.radians(-side*R.uniform(25,45))),m)
vm=bpy.data.materials.new('fog'); vm.use_nodes=True; n=vm.node_tree; n.nodes.remove(n.nodes['Principled BSDF']); pv=n.nodes.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value=0.0035; pv.inputs['Color'].default_value=(1,0.85,0.92,1)
n.links.new(pv.outputs[0],n.nodes['Material Output'].inputs['Volume'])
bpy.ops.mesh.primitive_cube_add(size=1,location=(X0,15,10)); fb=bpy.context.object; fb.scale=(120,90,24); fb.data.materials.append(vm)
# tiles wall
tm=bpy.data.materials.new('tile'); tm.use_nodes=True; nt=tm.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); em=nt.nodes.new('ShaderNodeEmission')
tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(os.path.join(D,'tile.png'))
oi=nt.nodes.new('ShaderNodeObjectInfo'); sep=nt.nodes.new('ShaderNodeSeparateColor'); mx=nt.nodes.new('ShaderNodeMixRGB'); mx.inputs[2].default_value=(1,0.16,0.46,1)
ms=nt.nodes.new('ShaderNodeMath'); ms.operation='MULTIPLY_ADD'; ms.inputs[1].default_value=1.1; ms.inputs[2].default_value=0.55
nt.links.new(oi.outputs['Color'],sep.inputs[0]); nt.links.new(sep.outputs[0],mx.inputs[0]); nt.links.new(tx.outputs[0],mx.inputs[1]); nt.links.new(mx.outputs[0],em.inputs[0])
nt.links.new(sep.outputs[0],ms.inputs[0]); nt.links.new(ms.outputs[0],em.inputs['Strength']); nt.links.new(em.outputs[0],o.inputs[0])
cols,rows=24,12; TW,TH,G=0.9,0.54,0.12; WC=Vector((X0+2,22,4.6)); Rr=26.0
tiles=[]
for r in range(rows):
    for c in range(cols):
        a=(c-(cols-1)/2)*(TW+G)/Rr
        x=WC.x+Rr*math.sin(a); y=WC.y-Rr*(1-math.cos(a)); z=WC.z+(r-(rows-1)/2)*(TH+G)
        t=plane('tile',TW,TH,(x,y,z),(math.pi/2,0,a),tm); t.color=(0,0,0,1); tiles.append(t)
LOGO=Vector((X0+2,15.5,3.4))
pink=R.sample(range(len(tiles)),37)
LM=[]
for k in range(8):
    m=tm.copy(); m.name=f'lead{k}'; n2=m.node_tree; tl=n2.nodes.new('ShaderNodeTexImage'); tl.image=bpy.data.images.load(os.path.join(D,f'lead{k}.png'))
    mxn=[n for n in n2.nodes if n.type=='MIX_RGB'][0]; n2.links.new(tl.outputs[0],mxn.inputs[2]); LM.append(m)
for j,i in enumerate(pink): tiles[i].data=tiles[i].data.copy(); tiles[i].data.materials[0]=LM[j%8]
center=min(pink,key=lambda i:(tiles[i].location-Vector((WC.x,WC.y,WC.z))).length)
for i,t in enumerate(tiles):
    d=(Vector((t.location.x,t.location.z))-Vector((LOGO.x,LOGO.z))).length
    fon=590+int(d*13)
    t.keyframe_insert('color',frame=max(fon-1,586))
    if i in pink:
        t.color=(1,0,0,1); t.keyframe_insert('color',frame=fon+6)
        a=t.rotation_euler.z; L=t.location.copy(); t.keyframe_insert('location',frame=fon); t.location=L+Vector((math.sin(a)*0.5,-math.cos(a)*0.5,0)); t.keyframe_insert('location',frame=fon+9)
    else:
        t.color=(0.06,0,0,1); t.keyframe_insert('color',frame=fon+2); t.color=(0,0,0,1); t.keyframe_insert('color',frame=fon+10)
for t in R.sample(tiles,70):
    f=R.randint(345,495)
    if any(abs(k.co.x-f)<40 for fc in [] for k in fc.keyframe_points): pass
    t.color=(0,0,0,1); t.keyframe_insert('color',frame=f); t.color=(0.3,0,0,1); t.keyframe_insert('color',frame=f+3); t.color=(0,0,0,1); t.keyframe_insert('color',frame=f+9)
# logo real (logo.png extrudado)
import json
LC=json.load(open(os.path.join(D,'logo_contours.json')))
cu=bpy.data.curves.new('logo','CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=0.07; cu.bevel_depth=0.022; cu.bevel_resolution=4
LW=2.3
for c in LC['cs']:
    sp=cu.splines.new('POLY'); sp.points.add(len(c)-1)
    for i,(x,y) in enumerate(c): sp.points[i].co=(x*LW,y*LW,0,1)
    sp.use_cyclic_u=True
bpy.ops.object.empty_add(location=LOGO); pig=bpy.context.object; pig.name='pig'
lg=bpy.data.objects.new('logo',cu); bpy.context.collection.objects.link(lg); lg.parent=pig; lg.rotation_euler=(math.pi/2,0,0); lg.location=(0,0,0.25)
lm=bpy.data.materials.new('logom'); lm.use_nodes=True; bb=lm.node_tree.nodes['Principled BSDF']
bb.inputs['Base Color'].default_value=(0.86,0.36,0.46,1); bb.inputs['Roughness'].default_value=0.28
for k,v in (('Coat Weight',0.6),('Coat Roughness',0.08),('Subsurface Weight',0.12),('Sheen Weight',0.3)):
    if k in bb.inputs: bb.inputs[k].default_value=v
bb.inputs['Emission Color'].default_value=(1,0.3,0.5,1); bb.inputs['Emission Strength'].default_value=0.15
cu.materials.append(lm)
fnt=bpy.data.fonts.load('/usr/share/fonts/opentype/inter/Inter-Black.otf')
bpy.ops.object.text_add(location=(0,0,0)); tx=bpy.context.object; tx.data.body='Honk Ponk'; tx.data.font=fnt; tx.data.align_x='CENTER'; tx.data.size=0.46; tx.data.extrude=0.012; tx.data.space_character=0.95
tx.rotation_euler=(math.pi/2-0.12,0,0); tx.location=(0,-0.05,-1.45); tx.parent=pig
tm2=M('txt',(1,1,1),0.25,0,(1,0.94,0.97),1.5); tx.data.materials.append(tm2)
pig.scale=(0.001,0.001,0.001); pig.location=LOGO-Vector((0,0,1.2))
key(pig,509,loc=pig.location.copy(),sc=pig.scale.copy(),rot=(0,0,math.radians(-80)))
key(pig,534,loc=LOGO+Vector((0,0,0.12)),sc=(1.04,1.04,1.04),rot=(0,0,math.radians(6))); key(pig,548,loc=LOGO,sc=(1,1,1),rot=(0,0,0))
key(pig,822,loc=LOGO+Vector((0,0,0.12)),rot=(0,0,math.radians(-10)))
bpy.ops.object.light_add(type='POINT',location=LOGO+Vector((0,-1.8,0.6))); lp=bpy.context.object; lp.data.color=(1,0.8,0.88); lp.data.shadow_soft_size=0.8
lp.data.energy=0; lp.data.keyframe_insert('energy',frame=508); lp.data.energy=500; lp.data.keyframe_insert('energy',frame=520); lp.data.energy=120; lp.data.keyframe_insert('energy',frame=570)
area('keyp',LOGO+Vector((-2,-3,2.5)),(math.radians(55),math.radians(-35),0),2,120,(1,0.92,0.95))
rp=area('rimp',LOGO+Vector((1.5,2.2,1.8)),(math.radians(-60),math.radians(30),0),2,350,(1,0.25,0.55))
# feixe de luz varrendo o logo
sw=area('sweep',LOGO+Vector((-4,-1.2,0.3)),(math.radians(90),0,math.radians(-90)),0.25,0,(1,1,1)); sw.data.shape='RECTANGLE'; sw.data.size=0.15; sw.data.size_y=4
key(sw,536,loc=LOGO+Vector((-3,-1.0,0.3))); key(sw,566,loc=LOGO+Vector((3,-1.0,0.3)))
sw.data.energy=0; sw.data.keyframe_insert('energy',frame=535); sw.data.energy=900; sw.data.keyframe_insert('energy',frame=545); sw.data.keyframe_insert('energy',frame=557); sw.data.energy=0; sw.data.keyframe_insert('energy',frame=567)
# pulse ring
bpy.ops.mesh.primitive_torus_add(major_radius=1,minor_radius=0.025,location=LOGO,rotation=up); ring=bpy.context.object
rm=M('ring',(1,0.2,0.5),0.3,0,(1,0.2,0.5),30); ring.data.materials.append(rm)
key(ring,585,sc=(0.01,0.01,0.01)); key(ring,700,sc=(16,16,16))
bsdf=rm.node_tree.nodes['Principled BSDF'].inputs['Emission Strength']; bsdf.default_value=0; bsdf.keyframe_insert('default_value',frame=584); bsdf.default_value=40; bsdf.keyframe_insert('default_value',frame=590); bsdf.default_value=0; bsdf.keyframe_insert('default_value',frame=700)
# card
cm,_=emis_img('card',os.path.join(D,'card.png'),1.0,alpha=True)
ct=tiles[center]
card=plane('card',1.0,0.58,ct.location.copy(),(math.pi/2,0,ct.rotation_euler.z),cm); card.scale=(TW,TH/0.58,1)
card.hide_render=True; card.keyframe_insert('hide_render',frame=0); card.hide_render=False; card.keyframe_insert('hide_render',frame=690); key(card,689,sc=(TW*0.5,)*3)
key(card,690,loc=ct.location+Vector((0,-0.02,0)),sc=(TW,TW,TW),rot=(math.pi/2,0,ct.rotation_euler.z))
key(card,700,loc=ct.location+Vector((0,-0.8,0.15)),rot=(math.pi/2-0.15,0.1,0))
key(card,716,loc=Vector((X0+2,16.6,5.0)),sc=(1.2,1.2,1.2),rot=(math.pi/2-0.05,0.03,0))
key(card,736,loc=Vector((X0+2,13.25,4.95)),sc=(1.5,1.5,1.5),rot=(math.pi/2,0,0))
key(card,822,loc=Vector((X0+2,13.25,5.05)),sc=(1.5,1.5,1.5),rot=(math.pi/2,0,math.radians(4)))
# ---------------- CAMERA
def mkcam(name,lens,fit):
    bpy.ops.object.empty_add(location=(0,1.9,1.1)); tg=bpy.context.object; tg.name=name+'_t'
    bpy.ops.object.camera_add(); c=bpy.context.object; c.name=name; c.data.lens=lens; c.data.sensor_width=36; c.data.sensor_fit=fit; c.data.clip_start=0.01; c.data.clip_end=400
    k=c.constraints.new('TRACK_TO'); k.target=tg; k.track_axis='TRACK_NEGATIVE_Z'; k.up_axis='UP_Y'
    c.data.dof.use_dof=True; c.data.dof.focus_object=tg; c.data.dof.aperture_fstop=2.8; return c,tg
cam,tg=mkcam('cam',30,'AUTO'); S.camera=cam
A=lambda v:Vector(v)
DIN=0.285
CK=[(0,(0.42,1.2,0.86),(0.05,1.75,0.98)),(90,(0.16,0.92,1.03),(0,1.9,1.1)),(150,(0.02,1.12,1.1),(0,1.9,1.12)),(190,(0,1.45,1.12),(0,1.905,1.12)),(209,(0,1.905-DIN,1.12),(0,1.905,1.12)),
(210,(X0,-DIN*K,2.6),(X0,0,2.6)),(285,(X0-1.3,-7.2,2.0),(X0+0.4,0,2.7)),(318,(X0+3.4,-5.8,2.3),(X0+6.6,3,2.7)),(338,(X0+6.06,1.23,2.7),(X0+7,3,2.7)),(352,(X0+7.75,4.4,2.8),(X0+7,12,3.4)),
(420,(X0+4,7.5,4.6),(X0+2,22,4.6)),(505,(X0+2,10.5,4.5),(X0+2,22,4.6)),(580,(X0+2,9.2,4.3),(X0+2,18,4.1)),(740,(X0+2,10.9,4.4),(X0+2,18,4.3))]
# screen camera: continues the inside pull-back, rendered onto the room monitor for the exit
hw=10.125/30*(SW/(DIN*10.125/30*2))*1.0
sc,stg=mkcam('scrcam',18/(10.125/30*SW/(2*DIN*10.125/30)),'HORIZONTAL')
for f,p,t in ((740,(X0+2,10.9,4.4),(X0+2,18,4.3)),(822,(X0+2,4.6,4.15),(X0+2,18,4.5))): key(sc,f,loc=A(p)); key(stg,f,loc=A(t))
S.frame_set(751); p751=sc.location.copy(); t751=stg.location.copy()
CK+=[(751,tuple(p751),tuple(t751)),(752,(0,1.905-DIN,1.12),(0,1.905,1.12)),(822,(0.42,0.62,1.32),(0,1.86,1.06))]
for f,p,t in CK: key(cam,f,loc=A(p)); key(tg,f,loc=A(t))
def fcs(ob):
    ad=ob.animation_data.action
    if hasattr(ad,'layers') and ad.layers: return ad.layers[0].strips[0].channelbag(ad.slots[0]).fcurves
    return ad.fcurves
for ob in (cam,tg):
    for fc in fcs(ob):
        for kp in fc.keyframe_points:
            if int(kp.co.x) in (209,751): kp.interpolation='CONSTANT'
# room monitor shows the scrcam render after the exit
t3=nt3=None
nt=scrm.node_tree; mx2=nt.nodes.new('ShaderNodeMixRGB'); t3=nt.nodes.new('ShaderNodeTexImage')
t3.image=bpy.data.images.load(os.path.join(D,'seq/sc/0740.png'),check_existing=False); t3.image.source='SEQUENCE'; t3.image_user.frame_duration=900; t3.image_user.frame_start=1; t3.image_user.frame_offset=0; t3.image_user.use_auto_refresh=True
em=[n for n in nt.nodes if n.type=='EMISSION'][0]; old=[n for n in nt.nodes if n.type=='MIX_RGB' and n!=mx2][0]
nt.links.new(old.outputs[0],mx2.inputs[1]); nt.links.new(t3.outputs[0],mx2.inputs[2]); nt.links.new(mx2.outputs[0],em.inputs[0])
f2=mx2.inputs[0]; f2.default_value=0; f2.keyframe_insert('default_value',frame=750); f2.default_value=1; f2.keyframe_insert('default_value',frame=751)
# ---------------- render
S.render.engine='BLENDER_EEVEE'; S.render.resolution_x=1080; S.render.resolution_y=1920
ee=S.eevee; ee.taa_render_samples=int(os.environ.get('SPP','24'))
for a,v in (('use_raytracing',True),('use_shadows',True),('use_volumetric_shadows',False)):
    if hasattr(ee,a): setattr(ee,a,v)
S.view_settings.view_transform='Standard'; S.view_settings.look='Medium High Contrast'
S.render.use_motion_blur=True; S.render.motion_blur_shutter=0.35; S.render.motion_blur_position='START'
S.render.image_settings.file_format='PNG'
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(D,'scene.blend'))
print('SCENE OK')
