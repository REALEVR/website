// REALEVR HQ: loads the real "Studio Office Interior" model (Arun Babu, Sketchfab, CC BY 4.0)
// and returns a walking path through it for the 12 zones. If anything fails, index.html keeps
// the procedural office.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MODEL_URL = '/office-baked.glb.gz';
const LIGHTMAP_URL = '/office-lightmap.webp';
const LIGHTMAP_SCALE = 9.81;   // set from the bake (encode_lightmap.py writes it)
const CREDIT_HTML = 'Office model: <a href="https://sketchfab.com/3d-models/studio-office-interior-8a43d357b98b4f7aadba6946d812869a" target="_blank" rel="noopener">“Studio Office Interior”</a> by <a href="https://sketchfab.com/arunvallikod" target="_blank" rel="noopener">Arun Babu</a>, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>';

// Camera keyframes [position, look target] in the model's own metres.
// Desk island: x -1.8..1.9, z -2.6..1.2. Walls: x ±4.1, z -5.9..4.5. Ceiling 2.9 m.
const V = (x, y, z) => [x, y, z];
const PATH = [
  { k: [V(3.4, 1.62, 3.7), V(-0.8, 1.2, -4.2)] },                         // arrival
  { k: [V(3.2, 1.65, 1.9), V(-1.0, 1.0, -2.6)], zone: 0 },                // 01 reception: the whole studio
  { k: [V(2.4, 1.5, 0.85), V(0.5, 1.12, 0.45)], zone: 1 },                  // 02 360° tours: the curved monitor
  { k: [V(2.45, 1.48, -1.55), V(0.65, 0.95, -1.9)], zone: 2 },              // 03 scanning: tablets & capture rig
  { k: [V(2.6, 1.62, -3.6), V(-0.4, 0.75, -4.6)], zone: 3 },                // 04 VR & AR: the open play space
  { k: [V(2.3, 1.62, -2.95), V(4.1, 1.8, -1.78)], zone: 4 },                // 05 heritage: the painting on the brick wall
  { k: [V(0.7, 1.62, -4.3), V(0.6, 1.55, -6.2)], zone: 5 },                 // 06 estates: the view over the city
  { k: [V(-2.6, 1.62, -3.7), V(-2.4, 1.4, -1.0)] },
  { k: [V(-2.45, 1.48, -2.15), V(-0.45, 0.95, -1.9)], zone: 6 },            // 07 AI: the laptop station
  { k: [V(-2.75, 1.6, 0.85), V(-4.2, 1.55, 1.1)], zone: 7 },                // 08 art works: framed piece on the side wall
  { k: [V(-2.4, 1.5, 0.55), V(-0.45, 1.15, 0.4)], zone: 8 },                // 09 online stores: the second workstation
  { k: [V(-3.0, 1.65, -0.35), V(-0.3, 1.75, 1.8)], zone: 9 },               // 10 services: the shelf wall
  { k: [V(-3.1, 1.64, 3.3), V(-0.2, 1.3, -5.4)], zone: 10 },               // 11 reviews: looking back down the studio
  { k: [V(-3.3, 1.66, -0.8), V(-3.1, 1.6, -4.0)] },
  { k: [V(-3.35, 1.75, -5.2), V(1.4, 1.0, 1.9)], zone: 11 },                // 12 your project: the whole room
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

// The window walls, glass plane in metres: where the project screens hang (just inside the glass).
const WINDOW_WALLS = [
  { axis: 'z', at: -5.95, from: -3.81, to: 3.78, y0: .76, y1: 2.58, rows: 2, face: 0 },             // back wall
  { axis: 'x', at: -4.15, from: -5.57, to: 0.5, y0: .74, y1: 2.6, rows: 2, face: Math.PI / 2 },     // left, long
  { axis: 'x', at: -4.13, from: 1.8, to: 3.94, y0: .35, y1: 2.55, rows: 3, face: Math.PI / 2 },     // left, by the entrance
  { axis: 'x', at: 4.14, from: -5.56, to: -3.08, y0: .3, y1: 2.6, rows: 3, face: -Math.PI / 2 },    // right
];
const CARD_W = 512, CARD_H = 340, GAP = .06;

function projectCard(THREE, pr) {
  const c = document.createElement('canvas'); c.width = CARD_W; c.height = CARD_H; const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const draw = img => {
    x.fillStyle = '#0d0f13'; x.fillRect(0, 0, CARD_W, CARD_H);
    if (img) x.drawImage(img, 0, 0, CARD_W, 288);
    x.fillStyle = '#0d0f13'; x.fillRect(0, 288, CARD_W, 52);
    x.fillStyle = '#f2a541'; x.fillRect(0, 288, 6, 52);
    x.fillStyle = '#ffffff'; x.font = '600 21px system-ui, sans-serif'; x.textBaseline = 'middle'; x.fillText(pr[1], 18, 306, CARD_W - 120);
    x.fillStyle = 'rgba(255,255,255,.55)'; x.font = '13px system-ui, sans-serif'; x.fillText(pr[3].toUpperCase() + '  ·  360° TOUR', 18, 327);
    x.fillStyle = '#5fe3ff'; x.font = '600 13px system-ui, sans-serif'; x.textAlign = 'right'; x.fillText('OPEN ▸', CARD_W - 16, 316); x.textAlign = 'left';
    tex.needsUpdate = true;
  };
  draw(null);
  const img = new Image(); img.decoding = 'async';
  img.onload = () => draw(img); img.src = '/' + encodeURI(pr[0]) + '/thumbnail.png';
  return tex;
}

function projectWall(THREE) {
  const g = new THREE.Group(); g.name = 'hqProjects'; const panels = [];
  let n = 0;
  for (const w of WINDOW_WALLS) {
    const H = w.y1 - w.y0, W = w.to - w.from;
    const h = (H - (w.rows + 1) * GAP) / w.rows, pw = h * CARD_W / CARD_H;
    const cols = Math.max(1, Math.floor((W - GAP) / (pw + GAP)));
    const used = cols * pw + (cols - 1) * GAP, start = w.from + (W - used) / 2 + pw / 2;
    for (let r = 0; r < w.rows; r++) for (let c = 0; c < cols && n < PROJECTS.length; c++, n++) {
      const pr = PROJECTS[n];
      const m = new THREE.Mesh(new THREE.PlaneGeometry(pw, h), new THREE.MeshBasicMaterial({ map: projectCard(THREE, pr) }));
      const along = start + c * (pw + GAP), y = w.y1 - GAP - h / 2 - r * (h + GAP);
      if (w.axis === 'z') m.position.set(along, y, w.at); else m.position.set(w.at, y, along);
      m.rotation.y = w.face; m.userData = { __fx: true, project: pr };
      g.add(m); panels.push(m);
    }
  }
  return { group: g, panels };
}

// the desk screens cycle through the projects too
function projectScreens(THREE, root) {
  const screens = [];
  root.traverse(o => { if (o.isMesh && /SCREEN|Wallpaper/.test(o.material.name || '')) screens.push(o.material); });
  const cards = PROJECTS.map(pr => null);
  let k = 0;
  const show = () => screens.forEach((m, i) => {
    const j = (k + i * 5) % PROJECTS.length;
    if (!cards[j]) { cards[j] = projectCard(THREE, PROJECTS[j]); cards[j].flipY = false; }
    m.map = cards[j]; m.emissiveMap = cards[j]; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = .9; m.needsUpdate = true;
  });
  show(); setInterval(() => { k = (k + 1) % PROJECTS.length; show(); }, 7000);
}

function clickToOpen(THREE, camera, dom, panels) {
  if (!camera || !dom) return;
  const ray = new THREE.Raycaster(), v = new THREE.Vector2(); let down = null;
  dom.addEventListener('pointerdown', e => { down = [e.clientX, e.clientY, performance.now()]; });
  dom.addEventListener('pointerup', e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6 || performance.now() - down[2] > 450) return;
    const r = dom.getBoundingClientRect(); v.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(v, camera);
    const hit = ray.intersectObjects(panels, false)[0];
    if (hit && hit.distance < 7) window.open('/projects/' + hit.object.userData.project[2], '_blank', 'noopener');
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
      m.color = new THREE.Color(0x07080a); m.transparent = false; m.opacity = 1; m.roughness = .12; m.metalness = 0; m.envMapIntensity = .8;   // blacked-out glass: the project screens are the view
      o.castShadow = false; o.receiveShadow = false; return;
    }
    if (/light_emission|Light_emission/i.test(n)) { m.emissive = new THREE.Color(0xfff1dc); m.emissiveIntensity = 3; }
    if (/SCREEN|Wallpaper/i.test(n) && m.map) { m.emissiveMap = m.map; m.emissive = new THREE.Color(0xffffff); m.emissiveIntensity = .9; }
    if (n === 'Floor') { m.roughness = .78; m.envMapIntensity = .55; }
    if (/Marble|Chrome/.test(n)) m.envMapIntensity = 1.2;
    o.castShadow = true; o.receiveShadow = true;
  });
}


function artPiece(THREE) {     // a framed canvas for the Art Works stop (the side wall between the windows)
  const c = document.createElement('canvas'); c.width = 512; c.height = 384; const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, 384); sky.addColorStop(0, '#f6b26b'); sky.addColorStop(.55, '#e06c3c'); sky.addColorStop(1, '#5b2a1d');
  x.fillStyle = sky; x.fillRect(0, 0, 512, 384);
  x.fillStyle = '#ffd98a'; x.beginPath(); x.arc(330, 170, 46, 0, Math.PI * 2); x.fill();
  const hill = (y, a, col) => { x.fillStyle = col; x.beginPath(); x.moveTo(0, 384); for (let i = 0; i <= 512; i += 8) x.lineTo(i, y + Math.sin(i * a) * 22 + Math.sin(i * a * 2.7) * 9); x.lineTo(512, 384); x.fill(); };
  hill(230, .012, '#7a3b26'); hill(275, .017, '#4e2a1e'); hill(320, .022, '#2b1a14');
  x.fillStyle = '#1c120e';                                   // umbrella acacias on the ridge
  for (const [tx, ty, s] of [[90, 262, 1], [150, 270, .7], [420, 300, 1.2]]) {
    x.fillRect(tx - 2 * s, ty - 30 * s, 4 * s, 34 * s); x.beginPath(); x.ellipse(tx, ty - 32 * s, 34 * s, 9 * s, 0, 0, Math.PI * 2); x.fill();
  }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const g = new THREE.Group(); g.name = 'hqArt';
  const frame = new THREE.Mesh(new THREE.BoxGeometry(.05, .86, 1.12), new THREE.MeshStandardMaterial({ color: 0x15110e, roughness: .5 }));
  const canvas = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .75), new THREE.MeshStandardMaterial({ map: tex, roughness: .8, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: .55 }));
  canvas.rotation.y = Math.PI / 2; canvas.position.x = .03;
  g.add(frame, canvas); g.position.set(-4.08, 1.55, 1.1);
  g.traverse(o => { if (o.isMesh) { o.userData.__fx = true; o.castShadow = true; o.receiveShadow = true; } });
  return g;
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
    m.lightMap = o.geometry.attributes.uv2 ? lm2 : lm; m.lightMapIntensity = LIGHTMAP_SCALE * Math.PI; m.envMapIntensity = .35; m.needsUpdate = true;
    o.castShadow = false; o.receiveShadow = false;
  });
}

export async function load({ THREE, scene, camera, renderer, onProgress }) {
  const [buf, lm] = await Promise.all([fetchModel(onProgress), loadLightmap(THREE)]);
  const gltf = await new GLTFLoader().parseAsync(buf, '/');

  // retire the procedural building (it stays in memory, out of the render)
  for (const o of [...scene.children]) if (!o.isCamera) scene.remove(o);
  scene.fog = null;
  scene.background = new THREE.Color(0x07080a);

  const root = new THREE.Group(); root.name = 'hqOffice';
  dressMaterials(THREE, gltf.scene);
  if (lm) applyLightmap(THREE, gltf.scene, lm);
  else lights(THREE, root);                          // no bake: fall back to real-time lights
  const wall = projectWall(THREE);
  root.add(gltf.scene, artPiece(THREE), wall.group);
  projectScreens(THREE, gltf.scene);
  clickToOpen(THREE, camera, renderer && renderer.domElement, wall.panels);
  scene.add(root);
  credit();

  const K = PATH.map(s => s.k);
  const STOPS = PATH.map((s, i) => (s.zone !== undefined ? i : -1)).filter(i => i >= 0);
  const anchors = PATH.filter(s => s.zone !== undefined).map(s => [s.k[1][0], s.k[1][2]]);
  let len = 0; for (let i = 1; i < K.length; i++) len += Math.hypot(K[i][0][0] - K[i - 1][0][0], K[i][0][2] - K[i - 1][0][2]);
  return { root, K, STOPS, anchors, W: 9, LEN: 11, L0: 4.8, PATHLEN: len };
}
