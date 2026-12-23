"""Shrink a glTF binary: webp textures (EXT_texture_webp), int16 positions / int8 normals /
uint16 UVs (KHR_mesh_quantization), uint16 indices, drop unused attributes."""
import sys, json, struct, io
import numpy as np
from PIL import Image

src, dst = sys.argv[1], sys.argv[2]
KEEP_UV1 = '--keep-uv1' in sys.argv
d = open(src, 'rb').read()
clen = struct.unpack_from('<I', d, 12)[0]
doc = json.loads(d[20:20 + clen]); BIN = d[20 + clen + 8:]
acc, bvs = doc['accessors'], doc['bufferViews']
CT = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8, 5122: np.int16, 5120: np.int8}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}

def read(ai):
    a = acc[ai]; v = bvs[a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
    off = v.get('byteOffset', 0) + a.get('byteOffset', 0); stride = v.get('byteStride', dt.itemsize * n)
    raw = np.frombuffer(BIN, np.uint8, count=stride * (a['count'] - 1) + dt.itemsize * n, offset=off)
    if stride == dt.itemsize * n:
        return raw.view(dt).reshape(a['count'], n).copy()
    return np.lib.stride_tricks.as_strided(raw, (a['count'], dt.itemsize * n), (stride, 1)).copy().view(dt).reshape(a['count'], n)

out = bytearray(); new_bv = []; new_acc = []
def add_view(b, target=None, stride=None):
    while len(out) % 4: out.append(0)
    v = {'buffer': 0, 'byteOffset': len(out), 'byteLength': len(b)}
    if target: v['target'] = target
    if stride: v['byteStride'] = stride
    out.extend(b); new_bv.append(v); return len(new_bv) - 1
def add_acc(arr, ctype, typ, normalized=False, target=34962, minmax=False, stride=None):
    a = {'bufferView': add_view(arr.tobytes(), target, stride), 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
    if normalized: a['normalized'] = True
    if minmax:
        a['min'] = [int(x) if ctype != 5126 else float(x) for x in arr.min(0)[:NC[typ]]]
        a['max'] = [int(x) if ctype != 5126 else float(x) for x in arr.max(0)[:NC[typ]]]
    new_acc.append(a); return len(new_acc) - 1

def mat_texcoords(mi):
    if mi is None: return {0}
    m = doc['materials'][mi]; s = set()
    for k, v in list(m.get('pbrMetallicRoughness', {}).items()) + list(m.items()):
        if isinstance(v, dict) and 'index' in v: s.add(v.get('texCoord', 0))
    return s or {0}
def uses_normalmap(mi):
    return mi is not None and 'normalTexture' in doc['materials'][mi]

mesh_node = {n['mesh']: i for i, n in enumerate(doc['nodes']) if 'mesh' in n}
for mi_, mesh in enumerate(doc['meshes']):
    prims = mesh['primitives']
    pos_all = np.concatenate([read(p['attributes']['POSITION']) for p in prims])
    lo, hi = pos_all.min(0), pos_all.max(0); c = (lo + hi) / 2; s = float(max((hi - lo).max() / 2, 1e-6))
    for p in prims:
        A = p['attributes']; na = {}
        P = (read(A['POSITION']) - c) / s
        q = np.clip(np.round(P * 32767), -32767, 32767).astype(np.int16)
        q4 = np.zeros((len(q), 4), np.int16); q4[:, :3] = q
        na['POSITION'] = add_acc(q4, 5122, 'VEC3', True, minmax=True, stride=8)
        new_acc[-1]['min'] = [int(x) for x in q.min(0)]; new_acc[-1]['max'] = [int(x) for x in q.max(0)]
        if 'NORMAL' in A:
            N = read(A['NORMAL']); N /= np.maximum(np.linalg.norm(N, axis=1, keepdims=True), 1e-9)
            n4 = np.zeros((len(N), 4), np.int8); n4[:, :3] = np.round(N * 127).astype(np.int8)
            na['NORMAL'] = add_acc(n4, 5120, 'VEC3', True, stride=4)
        for k in sorted(mat_texcoords(p.get('material')) | ({1, 2} if KEEP_UV1 else set())):
            key = 'TEXCOORD_%d' % k
            if key not in A: continue
            U = read(A[key])
            if U.min() >= 0 and U.max() <= 1:
                na[key] = add_acc(np.round(U * 65535).astype(np.uint16), 5123, 'VEC2', True)
            else:
                na[key] = add_acc(U.astype(np.float32), 5126, 'VEC2')
        if 'TANGENT' in A and uses_normalmap(p.get('material')):
            T = read(A['TANGENT']); na['TANGENT'] = add_acc(np.round(np.clip(T, -1, 1) * 127).astype(np.int8), 5120, 'VEC4', True)
        p['attributes'] = na
        if 'indices' in p:
            I = read(p['indices']).ravel()
            if I.max() < 65535:
                ib = I.astype(np.uint16); p['indices'] = add_acc(ib.reshape(-1, 1), 5123, 'SCALAR', target=34963)
            else:
                p['indices'] = add_acc(I.astype(np.uint32).reshape(-1, 1), 5125, 'SCALAR', target=34963)
    # fold dequantization into the mesh's node: M' = M * T(c) * S(s)
    node = doc['nodes'][mesh_node[mi_]]
    if any(k in node for k in ('translation', 'rotation', 'scale')):
        tx, ty, tz = node.pop('translation', [0, 0, 0]); qx, qy, qz, qw = node.pop('rotation', [0, 0, 0, 1]); sx_, sy_, sz_ = node.pop('scale', [1, 1, 1])
        R = np.array([[1 - 2 * (qy * qy + qz * qz), 2 * (qx * qy - qz * qw), 2 * (qx * qz + qy * qw)],
                      [2 * (qx * qy + qz * qw), 1 - 2 * (qx * qx + qz * qz), 2 * (qy * qz - qx * qw)],
                      [2 * (qx * qz - qy * qw), 2 * (qy * qz + qx * qw), 1 - 2 * (qx * qx + qy * qy)]])
        M = np.eye(4); M[:3, :3] = R @ np.diag([sx_, sy_, sz_]); M[:3, 3] = [tx, ty, tz]
    else:
        M = np.array(node.get('matrix', np.eye(4).ravel(order='F').tolist())).reshape(4, 4, order='F')
    D = np.eye(4); D[:3, :3] *= s; D[:3, 3] = c
    node['matrix'] = (M @ D).ravel(order='F').tolist()

# textures -> webp
BIG = {'Floor', 'Roof', 'Wall', 'Material.001', 'Material.002', 'Marble', 'Material.020', 'Cabinet_Wood.001', 'Material.003'}
img_role = {}
for m in doc['materials']:
    for k, v in list(m.get('pbrMetallicRoughness', {}).items()) + list(m.items()):
        if isinstance(v, dict) and 'index' in v:
            src_i = doc['textures'][v['index']]['source']
            img_role.setdefault(src_i, set()).add((k, m['name'] in BIG))
new_imgs = []
for i, im in enumerate(doc['images']):
    v = bvs[im['bufferView']]; b = BIN[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
    I = Image.open(io.BytesIO(b)); I = I.convert('RGB')
    roles = img_role.get(i, set()); big = any(r[1] for r in roles); normal = any(r[0] == 'normalTexture' for r in roles)
    lim = 1024 if big else 512
    if max(I.size) > lim:
        f = lim / max(I.size); I = I.resize((max(1, int(I.size[0] * f)), max(1, int(I.size[1] * f))), Image.LANCZOS)
    buf = io.BytesIO(); I.save(buf, 'WEBP', quality=88 if normal else 80, method=6)
    new_imgs.append({'bufferView': add_view(buf.getvalue()), 'mimeType': 'image/webp'})
for t in doc['textures']:
    t['extensions'] = {'EXT_texture_webp': {'source': t.pop('source')}}
doc['images'] = new_imgs
doc['accessors'] = new_acc; doc['bufferViews'] = new_bv
while len(out) % 4: out.append(0)
doc['buffers'] = [{'byteLength': len(out)}]
ext = set(doc.get('extensionsUsed', [])) | {'KHR_mesh_quantization', 'EXT_texture_webp'}
doc['extensionsUsed'] = sorted(ext); doc['extensionsRequired'] = ['EXT_texture_webp', 'KHR_mesh_quantization']
js = json.dumps(doc, separators=(',', ':')).encode()
js += b' ' * ((4 - len(js) % 4) % 4)
glb = struct.pack('<4sII', b'glTF', 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(out), b'BIN\x00') + bytes(out)
open(dst, 'wb').write(glb)
print('wrote', dst, len(glb))
