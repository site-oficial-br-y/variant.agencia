import bpy,os
bpy.ops.wm.open_mainfile(filepath='scene.blend');S=bpy.context.scene
S.camera=bpy.data.objects['scrcam'];S.render.resolution_x=960;S.render.resolution_y=600;S.render.resolution_percentage=100
S.eevee.taa_render_samples=24;S.frame_start=int(os.environ['A']);S.frame_end=int(os.environ['B']);S.render.filepath='seq/sc/'
S.render.use_overwrite=False;S.render.image_settings.file_format='PNG';bpy.ops.render.render(animation=True)
