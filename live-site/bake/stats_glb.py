import sys, json, struct, io, collections, gzip
from PIL import Image
p=sys.argv[1]
d=open(p,'rb').read()
clen=struct.unpack_from('<I',d,12)[0]
doc=json.loads(d[20:20+clen]); bin_=d[20+clen+8:]
bv=doc['bufferViews']; acc=doc['accessors']
by=collections.Counter()
for m in doc['meshes']:
    for pr in m['primitives']:
        for k,a in pr['attributes'].items():
            A=acc[a]; by[k]+=A['count']*{'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[A['type']]*{5126:4,5123:2,5125:4,5121:1}[A['componentType']]
        if 'indices' in pr:
            A=acc[pr['indices']]; by['IDX%d'%A['componentType']]+=A['count']*{5123:2,5125:4}[A['componentType']]
print(by)
for i,im in enumerate(doc['images']):
    v=bv[im['bufferView']]; b=bin_[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    I=Image.open(io.BytesIO(b)); 
    alpha = I.mode in ('RGBA','LA') and I.getchannel('A').getextrema()[0]<255
    users=[ (mi,mat['name'],k) for mi,mat in enumerate(doc['materials']) for k,t in list(mat.get('pbrMetallicRoughness',{}).items())+[(kk,vv) for kk,vv in mat.items() if kk.endswith('Texture')] if isinstance(t,dict) and 'index' in t and doc['textures'][t['index']]['source']==i]
    print(i, I.size, I.mode, 'alpha' if alpha else '', users)
print('gzip whole', len(gzip.compress(d,6)))
