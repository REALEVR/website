// REALEVR HQ: loads the real "Studio Office Interior" model (Arun Babu, Sketchfab, CC BY 4.0)
// and returns a walking path through it for the 12 zones. If anything fails, index.html keeps
// the procedural office.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URL = '/office-baked.glb.gz';
const LIGHTMAP_URL = '/office-lightmap.webp';
const LIGHTMAP_SCALE = 11.56;
const LIGHTMAP_GAIN = .8;      // natural colours: keep whites off the clip point
const EXPOSURE = .8;   // calmer, more natural exposure
const CREDIT_HTML = 'Office model: <a href="https://sketchfab.com/3d-models/studio-office-interior-8a43d357b98b4f7aadba6946d812869a" target="_blank" rel="noopener">“Studio Office Interior”</a> by <a href="https://sketchfab.com/arunvallikod" target="_blank" rel="noopener">Arun Babu</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>';

// Camera keyframes [position, look target] in the model's own metres.
// Desk island: x -1.8..1.9, z -2.6..1.2. Walls: x ±4.1, z -5.9..4.5. Ceiling 2.9 m.
const V = (x, y, z) => [x, y, z];
const PATH = [
  { k: [V(3.4, 1.62, 3.7), V(-0.8, 1.9, -4.2)] },                         // arrival
  { k: [V(3.2, 1.65, 1.9), V(-1.0, 1.9, -2.6)], zone: 0 },                // 01 reception: the whole studio
  { k: [V(2.4, 1.5, 0.85), V(0.5, 1.12, 0.45)], zone: 1 },                  // 02 360° tours: the curved monitor
  { k: [V(2.45, 1.48, -1.55), V(0.65, 0.95, -1.9)], zone: 2 },              // 03 scanning: tablets & capture rig
  { k: [V(2.55, 1.5, -3.35), V(0.85, 0.82, -2.3)], zone: 3 },               // 04 VR & AR: headset on the desk, play space behind
  { k: [V(2.3, 1.62, -2.95), V(4.1, 1.8, -1.78)], zone: 4 },                // 05 heritage: the painting on the brick wall
  { k: [V(2.75, 1.58, -0.75), V(4.07, 1.5, 0.85)], zone: 5 },               // 06 estates: the wall TV running the tours
  { k: [V(2.6, 1.62, -3.9), V(-1.0, 1.4, -4.6)] },
  { k: [V(-2.6, 1.62, -3.7), V(-2.4, 1.4, -1.0)] },
  { k: [V(-2.45, 1.48, -2.15), V(-0.45, 0.95, -1.9)], zone: 6 },            // 07 AI: the laptop station
  { k: [V(-2.75, 1.6, 0.85), V(-4.2, 1.55, 1.1)], zone: 7 },                // 08 art works: framed piece on the side wall
  { k: [V(-2.4, 1.5, 0.55), V(-0.45, 1.15, 0.4)], zone: 8 },                // 09 online stores: the second workstation
  { k: [V(-3.0, 1.65, -0.35), V(-0.3, 1.75, 1.8)], zone: 9 },               // 10 services: the shelf wall
  { k: [V(-3.1, 1.64, 3.3), V(-0.2, 1.3, -5.4)], zone: 10 },               // 11 reviews: looking back down the studio
  { k: [V(-3.3, 1.66, -0.8), V(-3.1, 1.6, -4.0)] },
  { k: [V(-3.35, 1.75, -5.2), V(1.4, 2.0, 1.9)], zone: 11 },                // 12 your project: the whole room
];


// Every REALEVR tour (folder on realevr.com, title, /projects/<slug>, category). The thumbnails sit at /<folder>/thumbnail.png.
const PROJECTS = [
  ['CADENZA RESIDENCE', 'Cadenza Residence', 'cadenza-residence', 'Apartments'],
  ['LA ROSE ROYAL APARTMENTS', 'La Rose Royal Apartments', 'la-rose-royal-apartments', 'Apartments'],
  ['the OAK TREE APARTMENTS', 'The Oak Tree Apartments', 'the-oak-tree-apartments', 'Apartments'],
  ['YIHAI APARTMENTS', 'Yihai Apartments', 'yihai-apartments', 'Apartments'],
  ['NAGURU PEARL APARTMENTS', 'Naguru Pearl Apartments', 'naguru-pearl-apartments', 'Real estate'],
  ['DIAMONDCOURTS', 'Diamond Courts', 'diamond-courts', 'Real estate'],
  ['lowehomes', 'Lowe Homes', 'lowe-homes', 'Real estate'],
  ['2 BHK KIWATULE', 'Kiwatule 2-Bedroom', 'kiwatule-2-bedroom-home', 'Real estate'],
  ['2 BHK KIWATULE 1', 'Kiwatule 2-Bedroom (1st floor)', 'kiwatule-2-bedroom-1st-floor', 'Real estate'],
  ['MARYANNE BNB', 'Maryanne 2BR BnB', 'maryanne-2br-bnb', 'Real estate'],
  ['MARYANNE RENTAL', 'Maryanne 2BR Rental', 'maryanne-2br-rental', 'Real estate'],
  ['openbookpropertiesshowroom', 'Open Book Properties Showroom', 'open-book-properties-showroom', 'Real estate'],
  ['openbookpropertiesoffplan', 'Open Book Off-Plan Model', 'open-book-properties-off-plan-model', 'Real estate'],
  ['openbookpropertiesland', 'Open Book Properties Land', 'open-book-properties-land', 'Real estate'],
  ['house 1 expo', 'Rentify Expo House 1', 'rentify-expo-house-1', 'Real estate'],
  ['house 2 expo', 'Rentify Expo House 2', 'rentify-expo-house-2', 'Real estate'],
  ['kiwatule land', 'Kiwatule Land', 'kiwatule-land', 'Land & sites'],
  ['Chicken Farm', 'Poultry Farm', 'poultry-farm', 'Land & sites'],
  ['quarry', 'Quarry Site', 'quarry-site', 'Land & sites'],
  ['sitevisit', 'Site Visit', 'virtual-site-visit', 'Land & sites'],
  ['NIIH', 'National ICT Innovation Hub', 'national-ict-innovation-hub', 'Institutions & events'],
  ['MUSEUMFAIR2026', 'ICOM Museum Fair 2026', 'icom-museum-fair-2026', 'Institutions & events'],
  ['ARTECH DECOR', 'Artech Decor', 'artech-decor', 'Commercial'],
  ['MUSEUM OF TECHNOLOGY', 'Museum of Technology (EMOT)', 'museum-of-technology-emot', 'Museums & heritage'],
  ['SSEMAGULU MUSEUM', 'Ssemagulu Museum', 'ssemagulu-museum', 'Museums & heritage'],
  ['MUSEUM FAIR', 'ICOM Uganda Museum Fair 2025', 'icom-uganda-museum-fair-2025', 'Museums & heritage'],
  ['XENSION ART SPACE', 'Xension Art Space', 'xension-art-space', 'Art & galleries'],
];

// Real work, shown the way a working studio shows it: a wall TV cycling through every tour,
// framed prints of a few, the desk monitors on live projects, and VR headsets on the desks.
const thumbURL = pr => '/' + encodeURI(pr[0]) + '/thumbnail.png';
const loadImg = src => new Promise(res => { const i = new Image(); i.decoding = 'async'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

function canvasTex(THREE, w, h, flipY = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = flipY; t.anisotropy = 4;
  return { c, x: c.getContext('2d'), t };
}

// 1. wall TV on the brick wall: every project in turn, with a lower-third title
function wallTV(THREE) {
  const g = new THREE.Group(); g.name = 'hqTV';
  const bezel = new THREE.Mesh(new THREE.BoxGeometry(.035, .84, 1.47), new THREE.MeshStandardMaterial({ color: 0x0a0a0b, roughness: .35, metalness: .3 }));
  const T = canvasTex(THREE, 1024, 576);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.43, .805), new THREE.MeshBasicMaterial({ map: T.t, toneMapped: true }));
  screen.rotation.y = -Math.PI / 2; screen.position.x = -.019;
  g.add(bezel, screen); g.position.set(4.075, 1.5, .85);
  let i = 0, img = null;
  const draw = () => {
    const pr = PROJECTS[i], x = T.x;
    x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 576);
    if (img) x.drawImage(img, 0, 0, 1024, 576);
    const grd = x.createLinearGradient(0, 420, 0, 576); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,.75)');
    x.fillStyle = grd; x.fillRect(0, 400, 1024, 176);
    x.fillStyle = '#fff'; x.font = '600 34px system-ui, sans-serif'; x.fillText(pr[1], 40, 512);
    x.fillStyle = 'rgba(255,255,255,.7)'; x.font = '20px system-ui, sans-serif'; x.fillText(pr[3] + '  ·  360° virtual tour by REALEVR', 40, 545);
    x.fillStyle = 'rgba(255,255,255,.5)'; x.font = '18px system-ui, sans-serif'; x.textAlign = 'right'; x.fillText((i + 1) + ' / ' + PROJECTS.length, 990, 545); x.textAlign = 'left';
    T.t.needsUpdate = true;
  };
  const next = async () => { img = await loadImg(thumbURL(PROJECTS[i])); draw(); };
  next(); setInterval(() => { i = (i + 1) % PROJECTS.length; next(); }, 6000);
  screen.userData = { __fx: true, project: () => PROJECTS[i] };
  g.traverse(o => { o.userData.__fx = true; });
  return { group: g, clickable: screen };
}

// 2. framed prints with a small caption plaque, like an agency's portfolio wall
const PRINTS = [
  { p: 'SSEMAGULU MUSEUM', pos: [-4.08, 1.55, 1.1], ry: Math.PI / 2, w: .9 },          // side wall between the windows
  { p: 'NIIH', pos: [-1.975, 1.6, 2.35], ry: -Math.PI / 2, w: .8 },                    // partition, facing the entrance corner
  { p: 'CADENZA RESIDENCE', pos: [-1.975, 1.6, 3.55], ry: -Math.PI / 2, w: .8 },
];
function prints(THREE) {
  const g = new THREE.Group(); g.name = 'hqPrints'; const clickable = [];
  for (const d of PRINTS) {
    const pr = PROJECTS.find(q => q[0] === d.p); const h = d.w * 288 / 512 + .14;
    const T = canvasTex(THREE, 640, Math.round(640 * h / d.w));
    const draw = img => { const x = T.x, W = T.c.width, H = T.c.height, m = 34;
      x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, W, H);
      if (img) x.drawImage(img, m, m, W - 2 * m, (W - 2 * m) * 288 / 512);
      x.fillStyle = '#2b2b2b'; x.font = '600 20px system-ui, sans-serif'; x.fillText(pr[1], m, H - 40);
      x.fillStyle = '#777'; x.font = '15px system-ui, sans-serif'; x.fillText('360° virtual tour · REALEVR', m, H - 18);
      T.t.needsUpdate = true; };
    draw(null); loadImg(thumbURL(pr)).then(draw);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(d.w + .05, h + .05, .03), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .45 }));
    const art = new THREE.Mesh(new THREE.PlaneGeometry(d.w, h), new THREE.MeshStandardMaterial({ map: T.t, roughness: .7, emissive: 0xffffff, emissiveMap: T.t, emissiveIntensity: .45 }));
    art.position.z = .016;
    const f = new THREE.Group(); f.add(frame, art); f.position.set(...d.pos); f.rotation.y = d.ry;
    art.userData = { project: () => pr }; clickable.push(art); g.add(f);
  }
  g.traverse(o => { o.userData.__fx = true; });
  return { group: g, clickable };
}

// 2b. large VR art posters on the upper walls (the double-height space), each opens its tour
const POSTERS = [
  { p: 'XENSION ART SPACE', pos: [4.085, 3.75, -4.5], ry: -Math.PI / 2 },
  { p: 'ARTECH DECOR', pos: [4.085, 3.75, -2.4], ry: -Math.PI / 2 },
  { p: 'SSEMAGULU MUSEUM', pos: [4.085, 3.75, -0.3], ry: -Math.PI / 2 },
  { p: 'MUSEUM OF TECHNOLOGY', pos: [4.085, 3.75, 1.8], ry: -Math.PI / 2 },
  { p: 'MUSEUMFAIR2026', pos: [4.085, 3.75, 3.75], ry: -Math.PI / 2 },
  { p: 'MUSEUM FAIR', pos: [0, 3.75, 4.515], ry: Math.PI },
];
function posters(THREE) {
  const g = new THREE.Group(); g.name = 'hqPosters'; const clickable = []; const W = 1.15, H = 1.6;
  for (const d of POSTERS) {
    const pr = PROJECTS.find(q => q[0] === d.p); if (!pr) continue;
    const T = canvasTex(THREE, 575, 800);
    const draw = img => { const x = T.x, cw = T.c.width, ch = T.c.height;
      x.fillStyle = '#141414'; x.fillRect(0, 0, cw, ch);
      if (img) { const s = Math.max(cw / img.width, ch * .78 / img.height); x.drawImage(img, (cw - img.width * s) / 2, (ch * .78 - img.height * s) / 2, img.width * s, img.height * s); }
      const gr = x.createLinearGradient(0, ch * .55, 0, ch); gr.addColorStop(0, 'rgba(20,20,20,0)'); gr.addColorStop(.42, 'rgba(20,20,20,1)'); x.fillStyle = gr; x.fillRect(0, ch * .55, cw, ch * .45);
      x.fillStyle = '#e3a04a'; x.font = '600 20px system-ui, sans-serif'; x.fillText('V R   A R T   E X P E R I E N C E', 38, ch - 150);
      x.fillStyle = '#f5f1ea'; x.font = '700 40px system-ui, sans-serif';
      const words = pr[1].split(' '); let line = '', y = ch - 102; const lines = [];
      for (const w of words) { const t = (line + ' ' + w).trim(); if (x.measureText(t).width > cw - 76 && line) { lines.push(line); line = w; } else line = t; } lines.push(line);
      lines.slice(-2).forEach((l, i, a) => x.fillText(l, 38, y + (i - a.length + 1) * 46 + 46 * (a.length - 1) * 0));
      x.fillStyle = '#bdb6aa'; x.font = '18px system-ui, sans-serif'; x.fillText('Step inside in 360° / VR  →  realevr.com', 38, ch - 40);
      T.t.needsUpdate = true; };
    draw(null); loadImg(thumbURL(pr)).then(draw);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(W + .06, H + .06, .03), new THREE.MeshStandardMaterial({ color: 0x1b1712, roughness: .5 }));
    const art = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: T.t, color: 0xd9d6d0 }));
    art.position.z = .017;
    const f = new THREE.Group(); f.add(frame, art); f.position.set(...d.pos); f.rotation.y = d.ry;
    art.userData = { project: () => pr }; clickable.push(art); g.add(f);
  }
  g.traverse(o => { o.userData.__fx = true; });
  return { group: g, clickable };
}

// 3. VR headsets (Quest-style) resting on the desks
function headset(THREE) {
  const g = new THREE.Group();
  const shell = new THREE.MeshStandardMaterial({ color: 0xeeeeec, roughness: .55 });
  const face = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, roughness: .25, metalness: .2 });
  const strapM = new THREE.MeshStandardMaterial({ color: 0x2a2a2c, roughness: .8 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(.19, .1, .085), shell);
  const front = new THREE.Mesh(new THREE.BoxGeometry(.175, .085, .01), face); front.position.z = .046;
  const pad = new THREE.Mesh(new THREE.BoxGeometry(.17, .08, .03), strapM); pad.position.z = -.055;
  const strap = new THREE.Mesh(new THREE.TorusGeometry(.1, .008, 6, 24, Math.PI), strapM);
  strap.rotation.x = Math.PI / 2; strap.rotation.z = Math.PI; strap.position.z = -.06; strap.scale.set(1, 1.35, 1);
  for (const sx of [-1, 1]) { const cam = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .004, 12), face); cam.rotation.x = Math.PI / 2; cam.position.set(sx * .06, -.025, .052); g.add(cam); }
  g.add(body, front, pad, strap);
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(.14, 24), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -.049; shadow.scale.set(1.2, .8, 1); g.add(shadow);
  g.traverse(o => { o.userData.__fx = true; });
  return g;
}
function headsets(THREE) {
  const g = new THREE.Group(); g.name = 'hqHeadsets';
  for (const [x, z, ry] of [[.85, -2.3, -2.4], [-.95, -.35, .5], [-.7, -1.15, 2.6]]) {
    const h = headset(THREE); h.position.set(x, .812, z); h.rotation.y = ry; g.add(h);
  }
  return g;
}

// 4. desk monitors, laptops and tablets show live projects, changing now and then
function projectScreens(THREE, root) {
  const screens = [];
  root.traverse(o => { if (o.isMesh && /SCREEN|Wallpaper/.test(o.material.name || '')) screens.push(o.material); });
  let k = 3;
  const show = () => screens.forEach(async (m, i) => {
    const img = await loadImg(thumbURL(PROJECTS[(k + i * 5) % PROJECTS.length])); if (!img) return;
    const T = canvasTex(THREE, 512, 288, false); T.x.drawImage(img, 0, 0, 512, 288);
    m.map = T.t; m.emissiveMap = T.t; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = .85; m.needsUpdate = true;
  });
  show(); setInterval(() => { k = (k + 1) % PROJECTS.length; show(); }, 20000);
}

function clickToOpen(THREE, camera, dom, targets) {
  if (!camera || !dom) return;
  const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
  dom.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  dom.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || performance.now() - down[2] > 450) return;
    const r = dom.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(v, camera);
    const hit = ray.intersectObjects(targets, false)[0];
    if (hit && hit.distance < 7) window.open('/projects/' + hit.object.userData.project()[2], '_blank', 'noopener');
  });
}

function credit() {
  if (document.getElementById('hqCredit')) return;
  const d = document.createElement('div');
  d.id = 'hqCredit';
  d.innerHTML = CREDIT_HTML;
  d.style.cssText = 'position:fixed;left:8px;bottom:6px;z-index:5;font:10px/1.3 system-ui,sans-serif;color:rgba(255,255,255,.55);pointer-events:auto;max-width:60vw';
  d.querySelectorAll('a').forEach(a => { a.style.color = 'inherit'; });
  document.body.appendChild(d);
}

async function fetchModel(onProgress) {
  const res = await fetch(MODEL_URL);
  if (!res.ok) throw new Error('office model ' + res.status);
  const total = +res.headers.get('content-length') || 4.3e6;
  const reader = res.body.getReader(); const parts = []; let got = 0;
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    parts.push(value); got += value.length; onProgress && onProgress(Math.min(1, got / total));
  }
  const raw = new Blob(parts);
  const head = new Uint8Array(await raw.slice(0, 2).arrayBuffer());
  if (head[0] !== 0x1f || head[1] !== 0x8b) return raw.arrayBuffer();   // server already un-gzipped it
  return new Response(raw.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}

function dressMaterials(THREE, root) {
  root.traverse(o => {
    if (!o.isMesh) return;
    o.userData.__fx = true;                 // the realism layer leaves these materials alone
    const m = o.material; const n = m.name || '';
    if (/Window_Glass/.test(n)) {
      m.color = new THREE.Color(0xd9dee0); m.emissive = new THREE.Color(0xeee8dc); m.emissiveIntensity = .3; m.transparent = false; m.opacity = 1; m.roughness = 1; m.metalness = 0;   // frosted glass: soft daylight, no outside view
      o.castShadow = false; o.receiveShadow = false; return;
    }
    if (/light_emission|Light_emission/i.test(n)) { m.emissive = new THREE.Color(0xfff1dc); m.emissiveIntensity = 3; }
    if (/SCREEN|Wallpaper/i.test(n) && m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = .9; }
    if (n === 'Floor') { m.roughness = .78; m.envMapIntensity = .55; }
    if (/Marble|Chrome/.test(n)) m.envMapIntensity = 1.2;
    o.castShadow = true; o.receiveShadow = true;
  });
}


function lights(THREE, root) {
  const g = new THREE.Group(); g.name = 'hqLights';
  const sun = new THREE.DirectionalLight(0xfff0d8, 2.6);       // late-morning sun through the back and side windows
  sun.position.set(-7, 9, -11); sun.target.position.set(0, 0, 0);
  g.add(sun, sun.target);
  g.add(new THREE.HemisphereLight(0xdfeaf5, 0x5a4636, .9));
  for (const z of [-2.3, -0.6, 1.0]) {             // the track spots over the desk island
    const p = new THREE.PointLight(0xffe4c4, 2.2, 6, 2); p.position.set(0, 2.55, z); g.add(p);
  }
  const fill = new THREE.PointLight(0xfff3e6, 1.4, 7, 2); fill.position.set(2.6, 2.6, 3.4); g.add(fill);
  root.add(g);
  return sun;
}

function loadLightmap(THREE) {
  return new Promise(res => new THREE.TextureLoader().load(LIGHTMAP_URL, t => { t.channel = 1; t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; res(t); }, undefined, () => res(null)));
}

// Path-traced (Cycles) light, baked: every surface gets the sun, sky bounce and lamp light it
// would get in a full render. Real-time lights are then only needed for things that move.
function applyLightmap(THREE, root, lm) {
  const lm2 = lm.clone(); lm2.channel = 2;              // meshes that already use a 2nd UV set keep the lightmap on the 3rd
  root.traverse(o => {
    if (!o.isMesh || !o.geometry.attributes.uv1) return;
    const m = o.material;
    if (/Window_Glass/.test(m.name || '')) return;
    m.lightMap = o.geometry.attributes.uv2 ? lm2 : lm; m.lightMapIntensity = LIGHTMAP_SCALE * Math.PI * LIGHTMAP_GAIN; m.envMapIntensity = .35; m.needsUpdate = true;
    o.castShadow = false; o.receiveShadow = false;
  });
}

export async function load({ THREE, scene, camera, renderer, onProgress }) {
  const [buf, lm] = await Promise.all([fetchModel(onProgress), loadLightmap(THREE)]);
  const gltf = await new GLTFLoader().parseAsync(buf, '/');

  // retire the procedural building (it stays in memory, out of the render)
  for (const o of [...scene.children]) if (!o.isCamera) scene.remove(o);
  scene.fog = null;
  scene.background = new THREE.Color(0xd8d4cc);

  const root = new THREE.Group(); root.name = 'hqOffice';
  dressMaterials(THREE, gltf.scene);
  if (lm) applyLightmap(THREE, gltf.scene, lm);
  else lights(THREE, root);                          // no bake: fall back to real-time lights
  const tv = wallTV(THREE), pr = prints(THREE), po = posters(THREE);
  root.add(gltf.scene, tv.group, pr.group, po.group, headsets(THREE));
  projectScreens(THREE, gltf.scene);
  clickToOpen(THREE, camera, renderer && renderer.domElement, [tv.clickable, ...pr.clickable, ...po.clickable]);
  if (renderer) { const ex = () => { renderer.toneMappingExposure = EXPOSURE; }; ex(); [800, 3000, 8000].forEach(ms => setTimeout(ex, ms)); }
  scene.add(root);
  credit();

  const K = PATH.map(s => s.k);
  const STOPS = PATH.map((s, i) => (s.zone !== undefined ? i : -1)).filter(i => i >= 0);
  const anchors = PATH.filter(s => s.zone !== undefined).map(s => [s.k[1][0], s.k[1][2]]);
  let len = 0; for (let i = 1; i < K.length; i++) len += Math.hypot(K[i][0][0] - K[i - 1][0][0], K[i][0][2] - K[i - 1][0][2]);
  return { root, K, STOPS, anchors, W: 9, LEN: 11, L0: 4.8, PATHLEN: len };
}
