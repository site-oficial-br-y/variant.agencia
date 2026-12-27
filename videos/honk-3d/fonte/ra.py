import bpy,os,time
bpy.ops.wm.open_mainfile(filepath='scene.blend');S=bpy.context.scene
S.render.resolution_percentage=int(os.environ.get('PCT','50'));S.eevee.taa_render_samples=int(os.environ.get('SPP','16'))
S.frame_start=int(os.environ['A']);S.frame_end=int(os.environ['B']);S.render.filepath=os.environ.get('OUT','frames/')
S.render.image_settings.file_format='PNG';S.render.use_overwrite=False;S.render.use_placeholder=True
t=time.time();bpy.ops.render.render(animation=True);print('DONE',round(time.time()-t,1))
