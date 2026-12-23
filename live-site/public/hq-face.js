// RealEVR HQ: turn a selfie into the visitor's avatar.
// - selfieDialog(): camera (or photo upload) with an oval guide; returns a small JPEG data URL.
// - lookFromPhoto(): picks the closest skin tone and outfit colour from the photo.
// - applyFace(): puts the photo on the front of an avatar's head.
// The photo stays in the browser and, while the visitor is in the office, in the server's memory
// so other visitors can see it. It is never written to disk.

const W = 192, H = 240;              // stored photo size (portrait), about 10-15 KB as JPEG
const OVAL = { cx: .5, cy: .42, rx: .34, ry: .3 };   // face guide, as fractions of the frame

export const SKIN_HEX = ['#3a2118', '#4d2e1e', '#653d27', '#845232', '#a8744b', '#d4a378'];
export const OUTFIT_HEX = ['#2b3a55', '#b8452c', '#2f6b3a', '#e2a52a', '#f1ece2', '#6a3d8c', '#d2462c', '#1f6f8b'];

const hexRGB = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const nearest = (rgb, list) => {
  let best = 0, bd = Infinity;
  list.forEach((h, i) => { const c = hexRGB(h); const d = (c[0] - rgb[0]) ** 2 * .3 + (c[1] - rgb[1]) ** 2 * .59 + (c[2] - rgb[2]) ** 2 * .11; if (d < bd) { bd = d; best = i; } });
  return best;
};
function average(ctx, x0, y0, x1, y1) {
  const d = ctx.getImageData(x0 | 0, y0 | 0, Math.max(1, (x1 - x0) | 0), Math.max(1, (y1 - y0) | 0)).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
  return [r / n, g / n, b / n];
}

// Skin from both cheeks, outfit from the bottom strip of the frame.
export function lookFromPhoto(canvas) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width, h = canvas.height;
  const l = average(ctx, w * .27, h * .46, w * .38, h * .58), r = average(ctx, w * .62, h * .46, w * .73, h * .58);
  const skin = l.map((v, i) => (v + r[i]) / 2);
  const shirt = average(ctx, w * .2, h * .9, w * .8, h * .99);
  return { skin: nearest(skin, SKIN_HEX), outfit: nearest(shirt, OUTFIT_HEX) };
}

// Draw any image/video frame into a W x H portrait canvas, cropped to cover.
function toCanvas(src, sw, sh, mirror) {
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d'); const s = Math.max(W / sw, H / sh);
  g.save(); if (mirror) { g.translate(W, 0); g.scale(-1, 1); }
  g.drawImage(src, (W - sw * s) / 2, (H - sh * s) / 2, sw * s, sh * s); g.restore();
  return c;
}

const CSS = `
.fdlg{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(8,9,12,.86);font:13px var(--mono,monospace);color:#f3efe6}
.fdlg .box{width:min(92vw,360px);text-align:center}
.fdlg .frame{position:relative;width:100%;aspect-ratio:4/5;background:#111;overflow:hidden;border:1px solid rgba(255,255,255,.15)}
.fdlg video,.fdlg canvas.shot{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.fdlg video{transform:scaleX(-1)}
.fdlg .oval{position:absolute;left:${(OVAL.cx - OVAL.rx) * 100}%;top:${(OVAL.cy - OVAL.ry) * 100}%;width:${OVAL.rx * 200}%;height:${OVAL.ry * 200}%;border:2px dashed #f2a541;border-radius:50%;box-shadow:0 0 0 999px rgba(0,0,0,.35);pointer-events:none}
.fdlg .tip{margin:10px 0;color:#bdb6a8;font-size:12px}
.fdlg .row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}
.fdlg button,.fdlg label{background:#f2a541;color:#1a1206;border:0;padding:11px 16px;font:500 11px var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;cursor:pointer}
.fdlg .ghost{background:transparent;color:#f3efe6;outline:1px solid rgba(255,255,255,.25)}
.fdlg .note{margin-top:10px;font-size:10.5px;color:#8f897c;line-height:1.5}
.fdlg input[type=file]{display:none}`;

// Opens the camera dialog. Resolves with { dataURL, look } or null if the visitor cancels.
export function selfieDialog() {
  if (!document.getElementById('fdlgCss')) { const s = document.createElement('style'); s.id = 'fdlgCss'; s.textContent = CSS; document.head.appendChild(s); }
  return new Promise(resolve => {
    const el = document.createElement('div'); el.className = 'fdlg';
    el.innerHTML = `<div class="box"><div class="frame"><video playsinline muted autoplay></video><div class="oval"></div></div>
      <div class="tip">Put your face inside the oval, then take the picture.</div>
      <div class="row"><button type="button" data-a="snap">📸 Take picture</button><label class="ghost">🖼 Upload a photo<input type="file" accept="image/*"></label><button type="button" class="ghost" data-a="cancel">Cancel</button></div>
      <div class="note">Your photo is only used for your character while you are in the office. Other visitors see it on your avatar. It is not saved.</div></div>`;
    document.body.appendChild(el);
    const video = el.querySelector('video'), frame = el.querySelector('.frame'), tip = el.querySelector('.tip'), row = el.querySelector('.row');
    let stream = null, shot = null;
    const stop = () => { stream?.getTracks().forEach(t => t.stop()); stream = null; };
    const close = val => { stop(); el.remove(); resolve(val); };
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'user', width: { ideal: 720 }, height: { ideal: 900 } }, audio: false })
      .then(s => { stream = s; video.srcObject = s; })
      .catch(() => { tip.textContent = 'Camera not available. Upload a photo of your face instead.'; el.querySelector('[data-a=snap]').style.display = 'none'; });
    const review = c => {
      stop(); shot = c; c.className = 'shot'; video.remove(); frame.prepend(c);
      tip.textContent = 'Happy with it?';
      row.innerHTML = '<button type="button" data-a="use">✓ Use this photo</button><button type="button" class="ghost" data-a="again">Retake</button>';
    };
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]')?.dataset.a;
      if (a === 'cancel') close(null);
      if (a === 'snap' && video.videoWidth) review(toCanvas(video, video.videoWidth, video.videoHeight, true));
      if (a === 'again') { close(null); selfieDialog().then(resolve); }
      if (a === 'use' && shot) close({ dataURL: shot.toDataURL('image/jpeg', .82), look: lookFromPhoto(shot) });
    });
    el.querySelector('input[type=file]').addEventListener('change', e => {
      const f = e.target.files?.[0]; if (!f) return;
      const img = new Image(); img.onload = () => { review(toCanvas(img, img.naturalWidth, img.naturalHeight, false)); URL.revokeObjectURL(img.src); };
      img.src = URL.createObjectURL(f);
    });
  });
}

// Oval-feathered texture from the photo, so its edges blend into the avatar's skin.
function faceTexture(THREE, img) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256; const g = c.getContext('2d');
  // crop the face oval out of the portrait photo
  const sx = (OVAL.cx - OVAL.rx) * img.width, sy = (OVAL.cy - OVAL.ry) * img.height;
  const sw = OVAL.rx * 2 * img.width, sh = OVAL.ry * 2 * img.height;
  g.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 256);
  g.globalCompositeOperation = 'destination-in';
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 124);
  grad.addColorStop(0, 'rgba(0,0,0,1)'); grad.addColorStop(.62, 'rgba(0,0,0,1)'); grad.addColorStop(.92, 'rgba(0,0,0,0)'); grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const loadImage = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

// Puts the photo on the front of the avatar's head (root.userData.head) and hides the drawn eyes.
export async function applyFace(THREE, root, src) {
  const head = root.userData.head; if (!head || !src) return;
  let img; try { img = await loadImage(src); } catch { return; }
  head.children.forEach(m => {
    if (m.userData.facePart) m.visible = false;
    else if (m.position.z < 0 && !m.userData.pushedBack) { m.position.z -= .035; m.userData.pushedBack = true; }   // hair sits behind the photo
  });
  head.getObjectByName('photoFace')?.removeFromParent();
  const geo = new THREE.SphereGeometry(.122, 28, 20, Math.PI / 2 - 1.05, 2.1, .5, 1.6);
  const mat = new THREE.MeshBasicMaterial({ map: faceTexture(THREE, img), transparent: true, color: 0xe2ddd6, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const m = new THREE.Mesh(geo, mat); m.name = 'photoFace'; m.scale.set(.9, 1.08, .98); m.renderOrder = 2;
  head.add(m);
}

// ---------- hovering photo: how a visitor appears in the office (no walking body) ----------
function badgeCanvas(img, name, color) {
  const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
  g.save(); g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 14, 0, Math.PI * 2); g.clip();
  if (img) {
    const sx = (OVAL.cx - OVAL.rx) * img.width, sy = (OVAL.cy - OVAL.ry * 1.05) * img.height, sw = OVAL.rx * 2 * img.width, sh = OVAL.ry * 2.1 * img.height;
    g.drawImage(img, sx, sy, sw, sh, 14, 14, S - 28, S - 28);
  } else {
    const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, color); gr.addColorStop(1, '#1b2130');
    g.fillStyle = gr; g.fillRect(0, 0, S, S);
    const ini = (name || '?').trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?';
    g.fillStyle = '#fff'; g.font = '600 96px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ini, S / 2, S / 2 + 4);
  }
  g.restore();
  g.lineWidth = 10; g.strokeStyle = color; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 10, 0, Math.PI * 2); g.stroke();
  g.lineWidth = 2; g.strokeStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 4, 0, Math.PI * 2); g.stroke();
  return c;
}

// Returns { root, update(dt, speed, t), setPhoto(src) }, the same shape the office uses for people.
export function makeHover(THREE, { name = '', color = '#f2a541', photo = null, height = 1.55 } = {}) {
  const root = new THREE.Group();
  const tex = new THREE.CanvasTexture(badgeCanvas(null, name, color)); tex.colorSpace = THREE.SRGBColorSpace;
  const disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  disc.scale.set(.62, .62, 1); disc.position.y = height; root.add(disc);
  // soft light pool on the floor under the photo
  const pc = document.createElement('canvas'); pc.width = pc.height = 64; const pg = pc.getContext('2d');
  const rg = pg.createRadialGradient(32, 32, 0, 32, 32, 32); rg.addColorStop(0, 'rgba(255,255,255,.55)'); rg.addColorStop(1, 'rgba(255,255,255,0)'); pg.fillStyle = rg; pg.fillRect(0, 0, 64, 64);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(.9, .9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(pc), color, transparent: true, depthWrite: false, opacity: .5 }));
  pool.rotation.x = -Math.PI / 2; pool.position.y = .015; root.add(pool);
  const ph = Math.random() * 6;
  const api = {
    root,
    update(dt, speed, t) { disc.position.y = height + Math.sin(t * 1.6 + ph) * .05; pool.material.opacity = .42 + Math.sin(t * 1.6 + ph) * .08; },
    async setPhoto(src) {
      if (!src) return; try { const img = await loadImage(src); tex.image = badgeCanvas(img, name, color); tex.needsUpdate = true; } catch {}
    },
  };
  if (photo) api.setPhoto(photo);
  return api;
}
