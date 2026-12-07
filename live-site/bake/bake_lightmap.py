# Bake path-traced lighting (direct + indirect, no albedo) for the whole office into one shared
# lightmap atlas on UV channel 2, then export the office as GLB with that second UV set.
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]
glb, out_glb, out_exr, size, samples = argv[0], argv[1], argv[2], int(argv[3]), int(argv[4])
sys.argv = ['x', '--', glb, '/tmp', 'none', str(samples), '64x64']
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_cycles.py')).read())
sc = bpy.context.scene
objs = [o for o in OFFICE_OBJS if not any('Window_Glass' in (s.material.name if s.material else '') for s in o.material_slots)]
glass = [o for o in OFFICE_OBJS if o not in objs]
print('bake objects', len(objs), 'glass', len(glass), flush=True)

# apply transforms so every object's lightmap texel density matches world size
bpy.ops.object.select_all(action='DESELECT')
for o in OFFICE_OBJS:
    o.select_set(True)
    if o.data.users > 1: o.data = o.data.copy()
bpy.context.view_layer.objects.active = OFFICE_OBJS[0]
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)

for o in OFFICE_OBJS:
    uvs = o.data.uv_layers
    keep = 2 if any(sl.material and sl.material.name == 'Material.002' for sl in o.material_slots) else 1   # brick wall uses UV2 for its normal map
    while len(uvs) > keep: uvs.remove(uvs[-1])
    if len(uvs) == 0: uvs.new(name='UVMap')
    lm = uvs.new(name='LM'); uvs.active = lm
for o in glass:                       # glass gets an empty LM so it exports a TEXCOORD_1 too
    pass

bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
bpy.ops.uv.pack_islands(rotate=True, margin=0.004)
bpy.ops.object.mode_set(mode='OBJECT')
print('uv packed', flush=True)

img = bpy.data.images.new('LM', size, size, float_buffer=True, alpha=False)
nodes_added = []
for o in objs:
    for s in o.material_slots:
        m = s.material
        if not m or not m.node_tree: continue
        if any(n.name == 'LM_BAKE' for n in m.node_tree.nodes):
            continue
        n = m.node_tree.nodes.new('ShaderNodeTexImage'); n.name = 'LM_BAKE'; n.image = img
        m.node_tree.nodes.active = n; nodes_added.append((m, n))
for m, n in nodes_added: m.node_tree.nodes.active = n

sc.cycles.samples = samples; sc.cycles.use_denoising = False
sc.cycles.bake_type = 'DIFFUSE'
b = sc.render.bake; b.use_pass_direct = True; b.use_pass_indirect = True; b.use_pass_color = False
b.margin = 6; b.target = 'IMAGE_TEXTURES'; b.use_clear = True
bpy.ops.object.select_all(action='DESELECT')
for o in objs: o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
print('baking', flush=True)
bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=6, use_clear=True)
img.filepath_raw = out_exr; img.file_format = 'OPEN_EXR'; img.save()
print('baked', flush=True)

for m, n in nodes_added: m.node_tree.nodes.remove(n)
for o in OFFICE_OBJS: o.data.uv_layers.active = o.data.uv_layers[0]
bpy.ops.object.select_all(action='DESELECT')
for o in OFFICE_OBJS: o.select_set(True)
bpy.ops.export_scene.gltf(filepath=out_glb, export_format='GLB', use_selection=True, export_texcoords=True,
                          export_normals=True, export_tangents=False, export_lights=False, export_cameras=False,
                          export_apply=False, export_yup=True)
print('exported', flush=True)
