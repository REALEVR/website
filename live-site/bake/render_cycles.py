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
# --- double-height remodel: ceiling from 2.92 m to 5.84 m, upper walls with clerestory windows
import numpy as np
H0, DH = 2.92, 2.92
H1 = H0 + DH
def mat(name):
    return bpy.data.materials.get(name)
def new_mat(name, color, rough=.5, emit=None, strength=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value = (*color, 1); bs.inputs['Roughness'].default_value = rough
    if emit: bs.inputs['Emission Color'].default_value = (*emit, 1); bs.inputs['Emission Strength'].default_value = strength
    return m
def quad_mesh(name, quads, material, uv_fit=None):
    """quads: list of 4 blender-space corners. uv_fit: list of (A) 3x2 affine maps world(y,z,1)->uv per UV layer."""
    me = bpy.data.meshes.new(name); verts = []; faces = []
    for q in quads:
        i = len(verts); verts += [tuple(v) for v in q]; faces.append((i, i + 1, i + 2, i + 3))
    me.from_pydata(verts, [], faces); me.update()
    layers = uv_fit or [None]
    for li, A in enumerate(layers):
        uv = me.uv_layers.new(name='UVMap' if li == 0 else 'UVMap.%03d' % li)
        for poly in me.polygons:
            for k, loop in zip(poly.vertices, poly.loop_indices):
                v = me.vertices[k].co
                uv.data[loop].uv = (A.T @ np.array([v.y, v.z, 1.0])) if A is not None else (v.x * .25 + v.y * .25, v.z * .25)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); me.materials.append(material)
    OFFICE_OBJS.append(o); return o
def box(name, center, size, material):
    bpy.ops.mesh.primitive_cube_add(size=1, location=center); o = bpy.context.object
    o.name = name; o.scale = size; o.data.materials.append(material)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    OFFICE_OBJS.append(o); return o
def wall_quad(x0, z0, x1, z1, y0, y1):    # three.js coords: a vertical rectangle from (x0,z0) to (x1,z1)
    return [B(x0, y0, z0), B(x1, y0, z1), B(x1, y1, z1), B(x0, y1, z0)]

# lift the roof and the ceiling track lights
for o in OFFICE_OBJS:
    names = [sl.material.name for sl in o.material_slots if sl.material]
    if 'Roof' in names or o.name.startswith('Cylinder') or o.name.startswith('Cube.001'):
        o.matrix_world.translation.z += DH

# brick: continue the existing pattern by fitting the old wall's world->UV maps
brick_src = next(o for o in OFFICE_OBJS if any(sl.material and sl.material.name == 'Material.002' for sl in o.material_slots) and o.dimensions.z > 2)
mw = brick_src.matrix_world; me = brick_src.data
P = np.array([[*(mw @ me.vertices[l.vertex_index].co)][1:] + [1.0] for l in me.loops])
fits = []
for uvl in me.uv_layers:
    UV = np.array([d.uv[:] for d in uvl.data]); A, *_ = np.linalg.lstsq(P, UV, rcond=None); fits.append(A)
WALL, BRICK, FRAME = mat('Wall'), mat('Material.002'), mat('Black_Frame_Window')
GLASS_UP = new_mat('Window_Glass_Upper', (.9, .93, .95), .9, (1.0, .98, .95), 3.0)
X0, X1, Z0, Z1 = -4.12, 4.12, -5.91, 4.55
quad_mesh('UpperWall_Back', [wall_quad(X0, Z0, X1, Z0, H0, H1)], WALL)
quad_mesh('UpperWall_Front', [wall_quad(X1, Z1, X0, Z1, H0, H1)], WALL)
quad_mesh('UpperWall_Left', [wall_quad(X0, Z1, X0, Z0, H0, H1)], WALL)
quad_mesh('UpperWall_Right', [wall_quad(4.11, Z0, 4.11, Z1, H0, H1)], BRICK, fits)

# clerestory windows: frosted panes with black frames and mullions (back wall + left wall)
def clerestory(axis, at, centers, width, y0, y1, inward):
    for i, c0 in enumerate(centers):
        if axis == 'z':
            q = wall_quad(c0 - width / 2, at + inward * .02, c0 + width / 2, at + inward * .02, y0, y1)
        else:
            q = wall_quad(at + inward * .02, c0 + width / 2, at + inward * .02, c0 - width / 2, y0, y1)
        quad_mesh('UpperGlass_%s_%d' % (axis, i), [q], GLASS_UP)
        t, d = .06, .07
        for (dx, dy, sx, sy) in ((0, (y0 + y1) / 2 - y0, width + t, t), (0, 0, width + t, t), (0, y1 - y0, width + t, t), (-width / 2, (y1 - y0) / 2, t, y1 - y0 + t), (width / 2, (y1 - y0) / 2, t, y1 - y0 + t), (0, (y1 - y0) / 2, t, y1 - y0)):
            yc = y0 + dy
            if axis == 'z': box('UpperFrame', B(c0 + dx, yc, at + inward * .045), (sx, d, sy), FRAME)
            else: box('UpperFrame', B(at + inward * .045, yc, c0 + dx), (d, sx, sy), FRAME)
clerestory('z', Z0, [-2.6, 0, 2.6], 2.3, 3.35, 5.45, +1)
clerestory('x', X0, [-4.4, -1.9, 0.6, 3.1], 2.2, 3.35, 5.45, +1)

# ceiling lighting: two long linear pendants over the desk island + recessed downlights
HOUSING = new_mat('Pendant_Housing', (.03, .03, .032), .35)
LED = new_mat('Light_emission_pendant', (1, 1, 1), .5, (1.0, .9, .78), 18)
DOWN = new_mat('Light_emission_downlight', (1, 1, 1), .5, (1.0, .92, .82), 25)
WIRE = new_mat('Pendant_Wire', (.02, .02, .02), .6)
for px in (-0.55, 0.55):
    box('Pendant', B(px, 3.05, -0.7), (.07, 3.2, .06), HOUSING)
    quad_mesh('PendantLED', [[B(px - .028, 3.018, -2.28), B(px + .028, 3.018, -2.28), B(px + .028, 3.018, 0.88), B(px - .028, 3.018, 0.88)]], LED)
    for wz in (-2.0, 0.6):
        box('PendantWire', B(px, (3.08 + H1) / 2, wz), (.006, .006, H1 - 3.08), WIRE)
    bpy.ops.object.light_add(type='AREA', location=B(px, 3.0, -0.7)); L = bpy.context.object
    L.data.shape = 'RECTANGLE'; L.data.size = .06; L.data.size_y = 3.1; L.data.energy = 260; L.data.color = (1.0, .86, .7)
for x in (-2.7, 0, 2.7):
    for z in (-4.4, -1.6, 1.2, 3.4):
        box('Downlight', B(x, H1 - .015, z), (.16, .16, .02), HOUSING)
        quad_mesh('DownlightLED', [[B(x - .06, H1 - .027, z + .06), B(x + .06, H1 - .027, z + .06), B(x + .06, H1 - .027, z - .06), B(x - .06, H1 - .027, z - .06)]], DOWN)
        bpy.ops.object.light_add(type='SPOT', location=B(x, H1 - .05, z)); L = bpy.context.object
        L.data.energy = 110; L.data.color = (1.0, .88, .74); L.data.spot_size = math.radians(70); L.data.spot_blend = .7; L.data.shadow_soft_size = .05
# the original track spots, now on the higher ceiling
for x in (-1.9, 0.0, 1.9):
    for z in (-2.28, -0.63, 0.98):
        bpy.ops.object.light_add(type='SPOT', location=B(x, H1 - .3, z))
        L = bpy.context.object; L.data.energy = 70; L.data.color = (1.0, 0.85, 0.66)
        L.data.spot_size = math.radians(40); L.data.spot_blend = 0.6; L.data.shadow_soft_size = 0.04
bpy.ops.object.light_add(type='AREA', location=B(2.8, 2.85, 3.4)); L = bpy.context.object
L.data.size = 1.2; L.data.energy = 60; L.data.color = (1.0, 0.92, 0.82)

STOPS = {
 'reception': ((3.2, 1.65, 1.9), (-1.0, 2.0, -2.6)),
 'tours':     ((2.4, 1.5, 0.85), (0.5, 1.12, 0.45)),
 'vr':        ((2.6, 1.62, -3.6), (-0.4, 0.75, -4.6)),
 'heritage':  ((2.3, 1.62, -2.95), (4.1, 1.8, -1.78)),
 'estates':   ((0.7, 1.62, -4.3), (0.6, 1.55, -6.2)),
 'art':       ((-2.75, 1.6, 0.85), (-4.2, 1.55, 1.1)),
 'services':  ((-3.0, 1.65, -0.35), (-0.3, 1.75, 1.8)),
 'reviews':   ((-3.1, 1.64, 3.3), (-0.2, 1.3, -5.4)),
 'project':   ((-3.35, 1.75, -5.2), (1.4, 2.2, 1.9)),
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
