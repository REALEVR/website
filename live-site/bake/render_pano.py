# 360° equirect of the outside (office hidden from camera rays) for the web sky backdrop.
import bpy, sys, os, math
argv = sys.argv[sys.argv.index('--') + 1:]
glb, PANO_OUT, res, samples, markers = argv[0], argv[1], argv[2], int(argv[3]), argv[4] == '1'
sys.argv = ['x', '--', glb, '/tmp', 'none', str(samples), res]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'render_cycles.py')).read())
sc = bpy.context.scene
for o in OFFICE_OBJS: o.visible_camera = False; o.visible_shadow = False
if markers:   # calibration: red at three.js +X, blue at three.js -Z, green at +Z
    for col, loc in (((1, 0, 0, 1), (40, 0, 2)), ((0, 0, 1, 1), (0, 40, 2)), ((0, 1, 0, 1), (0, -40, 2))):
        bpy.ops.mesh.primitive_cube_add(size=14, location=(loc[0]*.6, loc[1]*.6, 6)); o = bpy.context.object
        m = bpy.data.materials.new('mk'); m.use_nodes = True; bs = m.node_tree.nodes['Principled BSDF']
        bs.inputs['Emission Color'].default_value = col; bs.inputs['Emission Strength'].default_value = 20; o.data.materials.append(m)
cam = bpy.data.cameras.new('pano'); cam.type = 'PANO'
try: cam.panorama_type = 'EQUIRECTANGULAR'
except Exception: cam.cycles.panorama_type = 'EQUIRECTANGULAR'
co = bpy.data.objects.new('pano', cam); sc.collection.objects.link(co); sc.camera = co
co.location = (0, 1.0, 1.6); co.rotation_euler = (math.radians(90), 0, 0)
sc.render.filepath = PANO_OUT; bpy.ops.render.render(write_still=True); print('pano done', flush=True)
