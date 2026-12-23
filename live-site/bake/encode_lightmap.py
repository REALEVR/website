# EXR lightmap -> 8-bit sRGB webp (value / SCALE), coverage-aware light blur to clean bake noise.
import sys, json, numpy as np, bpy
from PIL import Image, ImageFilter
exr, out, size = sys.argv[sys.argv.index('--') + 1:][:3]; size = int(size)
im = bpy.data.images.load(exr); w, h = im.size
a = np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4)[::-1, :, :3]
cov = (a.max(2) > 1e-5).astype(np.float32)
def blur(x, r):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(x, r)
try:
    import scipy  # noqa
    num = np.stack([blur(a[..., c] * cov, 1.2) for c in range(3)], -1); den = blur(cov, 1.2)[..., None]
    a = np.where(cov[..., None] > 0, num / np.maximum(den, 1e-4), a)
except ImportError:
    pass
scale = float(np.percentile(a[cov > 0], 99.7))
enc = np.clip(a / scale, 0, 1) ** (1 / 2.2)
img = Image.fromarray((enc * 255 + .5).astype(np.uint8)).resize((size, size), Image.LANCZOS)
img.save(out, 'WEBP', quality=90, method=6)
json.dump({'scale': scale}, open(out + '.json', 'w'))
print('scale', scale)
