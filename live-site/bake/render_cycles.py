import bpy, sys, math, mathutils, os
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
glb, outdir, which, samples, res = argv[0], argv[1], argv[2], int(argv[3]), argv[4]
W, H = map(int, res.split('x'))
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=glb)
OFFICE_OBJS = [o for o in bpy.data.objects if o.type == 'MESH']
sc = bpy.context.scene
sc.render.engine = 'CYCLES'; c = sc.cycles
c.device = 'CPU'; c.samples = samples; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
c.max_bounces = 8; c.diffuse_bounces = 4; c.glossy_bounces = 4; c.transmission_bounces = 8
c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
sc.render.resolution_x, sc.render.resolution_y = W, H
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
sc.view_settings.exposure = 0.35

def B(x, y, z): return mathutils.Vector((x, -z, y))   # three.js (y-up) -> blender (z-up)

# --- materials
for m in bpy.data.materials:
    if not m.use_nodes: continue
    nt = m.node_tree; bsdf = next((n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'), None)
    if not bsdf: continue
    n = m.name
    if 'Window_Glass' in n:
        bsdf.inputs['Base Color'].default_value = (0.95, 0.97, 0.97, 1)
        bsdf.inputs['Transmission Weight'].default_value = 1.0; bsdf.inputs['Roughness'].default_value = 0.0
        bsdf.inputs['IOR'].default_value = 1.45; bsdf.inputs['Alpha'].default_value = 1.0
        out = next(x for x in nt.nodes if x.type == 'OUTPUT_MATERIAL')
        tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = 0.02
        mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs['Fac'].default_value = 0.12
        nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(gl.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs['Surface'])
    if 'emission' in n.lower():
        bsdf.inputs['Emission Color'].default_value = (1.0, 0.86, 0.68, 1); bsdf.inputs['Emission Strength'].default_value = 40
    if 'SCREEN' in n or 'Wallpaper' in n:
        tex = next((l.from_node for l in nt.links if l.to_socket == bsdf.inputs['Base Color']), None)
        if tex: nt.links.new(tex.outputs['Color'], bsdf.inputs['Emission Color']); bsdf.inputs['Emission Strength'].default_value = 1.6
    if n == 'Floor':
        bsdf.inputs['Coat Weight'].default_value = 0.35; bsdf.inputs['Coat Roughness'].default_value = 0.15

# --- world: physical sky + sun (late morning, Kampala)
w = bpy.data.worlds.new('Sky'); sc.world = w; w.use_nodes = True; nt = w.node_tree
bg = nt.nodes['Background']; sky = nt.nodes.new('ShaderNodeTexSky')
sky.sky_type = 'MULTIPLE_SCATTERING' if 'MULTIPLE_SCATTERING' in [e.identifier for e in sky.bl_rna.properties['sky_type'].enum_items] else 'NISHITA'
sky.sun_elevation = math.radians(38); sky.sun_rotation = math.radians(215); sky.sun_disc = True
try: sky.sun_intensity = 0.5
except Exception: pass
nt.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = 0.35

# outside ground and distant hills so the windows look onto something
bpy.ops.mesh.primitive_plane_add(size=600, location=(0, 0, -12))
g = bpy.context.object; gm = bpy.data.materials.new('Grass'); gm.use_nodes = True
gm.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.07, 0.085, 0.045, 1)
gm.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = 0.95; g.data.materials.append(gm)
for i in range(40):
    a = i / 40 * math.tau; r = 160 + (i % 3) * 30
    bpy.ops.mesh.primitive_uv_sphere_add(radius=45 + (i * 7) % 25, location=(math.cos(a) * r, math.sin(a) * r, -28))
    h = bpy.context.object; h.scale.z = 0.7; h.data.materials.append(gm); bpy.ops.object.shade_smooth()

import random; random.seed(7)
roof = bpy.data.materials.new('Roofs'); roof.use_nodes = True; roof.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.26, 0.07, 0.035, 1)
wall = bpy.data.materials.new('Walls'); wall.use_nodes = True; wall.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.5, 0.46, 0.38, 1)
for i in range(140):
    a = random.uniform(0, math.tau); r = random.uniform(30, 160)
    x, y = math.cos(a) * r, math.sin(a) * r
    w_, d_, h_ = random.uniform(4, 10), random.uniform(4, 10), random.uniform(4, 10)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, -12 + h_ / 2)); o = bpy.context.object; o.scale = (w_, d_, h_); o.data.materials.append(wall)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, -12 + h_ + .3)); o = bpy.context.object; o.scale = (w_ * 1.05, d_ * 1.05, .6); o.data.materials.append(roof)
for i in range(60):
    a = random.uniform(0, math.tau); r = random.uniform(25, 140)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=random.uniform(2, 4), location=(math.cos(a) * r, math.sin(a) * r, random.uniform(-9, -7)))
    o = bpy.context.object; o.scale.z = .45; o.data.materials.append(gm)
# --- interior lights: the 9 track spots over the desk + a soft fill at the entrance
for x in (-1.9, 0.0, 1.9):
    for z in (-2.28, -0.63, 0.98):
        bpy.ops.object.light_add(type='SPOT', location=B(x, 2.62, z))
        L = bpy.context.object; L.data.energy = 45; L.data.color = (1.0, 0.85, 0.66)
        L.data.spot_size = math.radians(55); L.data.spot_blend = 0.6; L.data.shadow_soft_size = 0.04
        L.rotation_euler = (0, 0, 0)  # points down -Z
bpy.ops.object.light_add(type='AREA', location=B(2.8, 2.85, 3.4)); L = bpy.context.object
L.data.size = 1.2; L.data.energy = 60; L.data.color = (1.0, 0.92, 0.82)

STOPS = {
 'reception': ((3.2, 1.65, 1.9), (-1.0, 1.0, -2.6)),
 'tours':     ((2.4, 1.5, 0.85), (0.5, 1.12, 0.45)),
 'vr':        ((2.6, 1.62, -3.6), (-0.4, 0.75, -4.6)),
 'heritage':  ((2.3, 1.62, -2.95), (4.1, 1.8, -1.78)),
 'estates':   ((0.7, 1.62, -4.3), (0.6, 1.55, -6.2)),
 'art':       ((-2.75, 1.6, 0.85), (-4.2, 1.55, 1.1)),
 'services':  ((-3.0, 1.65, -0.35), (-0.3, 1.75, 1.8)),
 'reviews':   ((-3.1, 1.64, 3.3), (-0.2, 1.3, -5.4)),
 'project':   ((-3.35, 1.75, -5.2), (1.4, 1.0, 1.9)),
}
cam = bpy.data.cameras.new('cam'); cam.lens_unit = 'FOV'; cam.angle = math.radians(80); cam.clip_start = 0.05
co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co); sc.camera = co
os.makedirs(outdir, exist_ok=True)
for name in ([] if which == 'none' else STOPS if which == 'all' else which.split(',')):
    p, t = STOPS[name]; P, T = B(*p), B(*t)
    co.location = P; co.rotation_euler = (T - P).to_track_quat('-Z', 'Y').to_euler()
    sc.render.filepath = os.path.join(outdir, name + '.png')
    bpy.ops.render.render(write_still=True)
    print('rendered', name, flush=True)
