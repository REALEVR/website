import sys, json, struct, collections
p = sys.argv[1]
with open(p, 'rb') as f:
    magic, ver, length = struct.unpack('<4sII', f.read(12))
    clen, ctype = struct.unpack('<I4s', f.read(8))
    doc = json.loads(f.read(clen))
    blen, btype = struct.unpack('<I4s', f.read(8))
print('glb', magic, ver, length, 'json', clen, 'bin', blen)
print('asset', doc.get('asset'))
print('extensionsUsed', doc.get('extensionsUsed'))
for k in ['scenes','nodes','meshes','materials','textures','images','accessors','bufferViews','animations','cameras']:
    print(k, len(doc.get(k, [])))
bv = doc['bufferViews']
imgs = doc.get('images', [])
tot = 0
for i, im in enumerate(imgs):
    sz = bv[im['bufferView']]['byteLength'] if 'bufferView' in im else 0
    tot += sz
    print('img', i, im.get('name'), im.get('mimeType'), sz)
print('image bytes total', tot)
acc = doc['accessors']
tris = 0; verts = 0
for m in doc['meshes']:
    for pr in m['primitives']:
        verts += acc[pr['attributes']['POSITION']]['count']
        if 'indices' in pr: tris += acc[pr['indices']]['count']//3
print('verts', verts, 'tris', tris)
for i, mat in enumerate(doc.get('materials', [])):
    print('mat', i, mat.get('name'), list(mat.get('pbrMetallicRoughness', {}).keys()), mat.get('alphaMode'), list(mat.get('extensions', {}).keys()))
names = [n.get('name') for n in doc['nodes']]
print('node names sample', names[:200])
# overall bounds from POSITION min/max (local, ignoring transforms)
mn=[1e9]*3; mx=[-1e9]*3
for m in doc['meshes']:
    for pr in m['primitives']:
        a=acc[pr['attributes']['POSITION']]
        for j in range(3):
            mn[j]=min(mn[j],a['min'][j]); mx[j]=max(mx[j],a['max'][j])
print('local bounds', mn, mx)
for n in doc['nodes'][:10]:
    print({k:n[k] for k in n if k in ('name','matrix','translation','rotation','scale','children','mesh')})
