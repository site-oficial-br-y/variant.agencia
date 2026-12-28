import bpy,os,time
bpy.ops.wm.open_mainfile(filepath='b2.blend');S=bpy.context.scene
S.render.resolution_percentage=int(os.environ.get('PCT','50'));S.cycles.samples=int(os.environ.get('SPP','24'));o=os.environ['OUT']
for f in [int(x) for x in os.environ['FR'].split(',')]:
    p=f'{o}/{f:04d}.png'
    if os.path.exists(p): continue
    t=time.time();S.frame_set(f);S.render.filepath=p;bpy.ops.render.render(write_still=True);print('F',f,round(time.time()-t,1),flush=True)
