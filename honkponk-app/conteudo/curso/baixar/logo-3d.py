# Logo em 3D. Troque os valores abaixo e execute no Blender.
TEXTO = "Brasa 27"
FONTE = ""                      # caminho de um arquivo .ttf ou .otf. Vazio usa a letra do Blender
COR = (0.62, 0.015, 0.012)      # vermelho, verde e azul, de 0 a 1
METAL = 0.15                    # 0 = plastico, 1 = metal
BRILHO = 0.22                   # menor = mais polido
GIRO = -14                      # inclinacao para o lado, em graus
LARGURA, ALTURA = 1600, 760
ARQUIVO = ""                    # vazio salva logo-3d.png na sua pasta de usuario

import bpy, math, os

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
cena = bpy.context.scene

# letra, com espessura e bordas arredondadas
letra = bpy.data.curves.new("logo", "FONT")
letra.body = TEXTO
if FONTE:
    letra.font = bpy.data.fonts.load(FONTE)
letra.extrude, letra.bevel_depth, letra.bevel_resolution = 0.16, 0.028, 6
letra.align_x, letra.align_y = "CENTER", "CENTER"
material = bpy.data.materials.new("material")
material.use_nodes = True
b = material.node_tree.nodes["Principled BSDF"]
b.inputs["Base Color"].default_value = (*COR, 1)
b.inputs["Metallic"].default_value = METAL
b.inputs["Roughness"].default_value = BRILHO
letra.materials.append(material)
logo = bpy.data.objects.new("logo", letra)
cena.collection.objects.link(logo)
logo.rotation_euler = (math.radians(82), 0, math.radians(GIRO))
bpy.context.view_layer.update()

# tres luzes: principal, lateral e de contorno
for lugar, forca, tamanho, cor in [((-3, -5, 5), 700, 4, (1, .96, .9)), ((5, -2, 2), 350, 3, (1, .8, .5)), ((0, 4, 4), 500, 5, (1, 1, 1))]:
    luz = bpy.data.lights.new("luz", "AREA")
    luz.energy, luz.size, luz.color = forca, tamanho, cor
    l = bpy.data.objects.new("luz", luz)
    l.location = lugar
    cena.collection.objects.link(l)
    l.constraints.new("TRACK_TO").target = logo
mundo = bpy.data.worlds.new("mundo")
cena.world = mundo
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = (1, .85, .6, 1)
mundo.node_tree.nodes["Background"].inputs[1].default_value = 0.5

# camera: a distancia acompanha o tamanho do texto
camera = bpy.data.cameras.new("camera")
camera.lens = 60
c = bpy.data.objects.new("camera", camera)
c.location = (0, -max(4, logo.dimensions.x * 2.05), 1.1)
cena.collection.objects.link(c)
c.constraints.new("TRACK_TO").target = logo
cena.camera = c

# imagem final com fundo transparente
cena.render.engine = "CYCLES"
cena.cycles.samples = 64
cena.cycles.use_denoising = True
cena.render.film_transparent = True
cena.view_settings.view_transform = "Standard"
cena.render.resolution_x, cena.render.resolution_y = LARGURA, ALTURA
cena.render.image_settings.file_format = "PNG"
cena.render.image_settings.color_mode = "RGBA"
cena.render.filepath = ARQUIVO or os.path.join(os.path.expanduser("~"), "logo-3d.png")
bpy.ops.render.render(write_still=True)
print("Pronto:", cena.render.filepath)
