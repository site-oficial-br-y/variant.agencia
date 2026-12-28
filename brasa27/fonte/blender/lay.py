import bpy,os,time
bpy.ops.wm.open_mainfile(filepath='b2.blend');S=bpy.context.scene;S.frame_set(0)
E=sorted([o for o in S.objects if o.type=='EMPTY' and o.name.startswith('g')],key=lambda o:o.name)
c=S.camera;c.animation_data_clear();tg=S.objects['tg'];tg.animation_data_clear();tg.location=(0,0,1.0);c.location=(0,-7.0,3.0);c.data.lens=85
S.world.node_tree.nodes['Background'].inputs[0].default_value=(.42,.30,.20,1);S.world.node_tree.nodes['Background'].inputs[1].default_value=.75
S.render.resolution_x=1400;S.render.resolution_y=1400;S.render.resolution_percentage=int(os.environ.get('PCT','100'));S.cycles.samples=int(os.environ.get('SPP','20'))
for m in bpy.data.materials:
    if m.name=='cheese':
        for n in m.node_tree.nodes:
            if n.type=='VALTORGB': n.color_ramp.elements[0].color=(.93,.30,.0,1); n.color_ramp.elements[1].color=(1,.42,.004,1)
K=[list(e.children) for e in E];o=os.environ['OUT'];os.makedirs(o,exist_ok=True)
def go(n):
    p=f'{o}/{n}.png'
    if os.path.exists(p): return
    t=time.time();S.render.filepath=p;bpy.ops.render.render(write_still=True);print('L',n,round(time.time()-t,1),flush=True)
only=os.environ.get('ONLY')
if not only or 'full' in only: go('full')
for i in range(9):
    if only and str(i) not in only.split(','): continue
    for mode in ('f','a'):
        for j,k in enumerate(K):
            for ob in k:
                ob.visible_camera=(j==i) if mode=='f' else True; ob.hide_render=False if mode=='f' else j!=i
        go(f'{mode}{i}')
