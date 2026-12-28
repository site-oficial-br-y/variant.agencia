import bpy,json
from bpy_extras.object_utils import world_to_camera_view as w
bpy.ops.wm.open_mainfile(filepath='b2.blend');S=bpy.context.scene;E=sorted([o for o in S.objects if o.type=='EMPTY' and o.name.startswith('g')],key=lambda o:o.name)
out=[]
for f in range(48):
    S.frame_set(f);out.append([[round(c,4) for c in (lambda p:(p.x,1-p.y))(w(S,S.camera,e.matrix_world.translation))] for e in E])
json.dump(out,open('pos.json','w'));print(len(E),out[47])
