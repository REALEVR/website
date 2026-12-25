// RealEVR HQ gallery: a bright white hallway under a twinkling night sky, where every 360° tour hangs as a lit artwork,
// grouped by category like the rooms of an art gallery. Click a work to step inside the tour.
// mountGallery({ THREE, me, others, online, onLeave }) -> { show(), hide(), visible, renderNow() }

// [folder on realevr.com, title, /projects/<slug>, category]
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
// RealEVR's own products: one room each, after the tours. Wording follows the pages they open.
// [room name, full name, page, one line, what it includes]
const PRODUCTS = [
  ['Estates', 'RealEVR Estates', '/estates', 'Kampala homes, apartments and BnBs with virtual tours.', ['Homes for rent', 'Homes for sale', 'Short stays', 'Shortlist from anywhere, visit only the places you love']],
  ['Heritage Tours', 'RealEVR African Heritage Tours', '/projects', 'Virtual access to Uganda’s museums, palaces and cultural sites.', ['Museum walk-throughs', 'Palaces and cultural sites', '3D artifact pages', 'QR posters for collections']],
  ['Art Works', 'RealEVR Art Works', '/art-works', 'VR art, studio production and a gallery for artists.', ['A gallery page for your art', 'Upload your own pieces', 'VR art and studio production', 'A link back to you']],
  ['Online Stores', 'RealEVR Online Stores', '/online-stores', 'Where small businesses show and sell their products.', ['Open your own store', 'Product photos with prices', 'Orders by WhatsApp or phone']],
  ['Immersive & 3D', 'Immersive & 3D', '/services/immersive-3d', 'Let people explore real places and objects from any screen.', ['360° virtual tours', '3D digital twins', '3D object scanning', 'Virtual exhibitions & museums', 'VR experiences', 'AR on visitors’ phones', 'Interactive floor plans', 'Construction progress capture']],
  ['Media & Marketing', 'Media & Marketing', '/services/media-marketing', 'Photography, video and content that stand out online and in print.', ['Property & real-estate photography', 'Billboard & print photography', 'Video production & reels', 'Aerial & drone footage', 'Social media content', 'Google Maps & listings', 'Virtual events & launches', 'Brand storytelling']],
  ['AI & Automation', 'AI & Automation', '/services/ai-automation', 'Practical, responsible AI, always with human review.', ['AI strategy & workshops', 'Custom chatbots & assistants', 'WhatsApp & website AI agents', 'Document & data automation', 'Copywriting & translation', 'AI tour guides & narration', 'Image tagging & search', 'Dashboards & insights']],
  ['Digital Business', 'Digital Business', '/services/digital-business', 'Online tools that turn visitors into customers.', ['Websites & web apps', 'Online stores & catalogues', 'Artist & gallery pages', 'Booking & enquiry systems', 'Property listings (Estates)', 'QR-code experiences', 'Hosting & maintenance', 'Training & support']],
];
const BASE = (typeof window !== 'undefined' && window.HQ_GALLERY_BASE) || '/';
const thumbURL = f => BASE + encodeURI(f) + '/thumbnail.png';
const tourURL = f => BASE + encodeURI(f) + '/index.htm';

// hallway dimensions (metres). The visitor walks down -z.
const HW = 6.4, HH = 4.6, SPACING = 3.1, ENTRY = 7, GAP = 2.6, EYE = 1.62;
const ART_W = 1.6, ART_H = .9, ART_Y = 1.62;

const CSS = `
body.tourmode #game,body.tourmode .vignette,body.tourmode .scan,body.tourmode #hqCredit,
body.tourmode #hud .tl,body.tourmode #hud .cross,body.tourmode #hud .banner,body.tourmode #hud .prompt,
body.tourmode #hud .bl,body.tourmode #hud .progress,body.tourmode #hud .tr,body.tourmode #autoBtn,body.tourmode #hud .pad{display:none!important}
body.tourmode #hud{z-index:3}
.hqGal{position:fixed;inset:0;z-index:2;background:#f4f2ee;touch-action:none;cursor:grab}
.hqGal.drag{cursor:grabbing}.hqGal.hot{cursor:pointer}
.hqGal canvas{display:block;width:100%;height:100%}
.hqGBar{position:fixed;left:14px;top:14px;z-index:4;display:flex;gap:12px;align-items:center;max-width:calc(100vw - 120px);
  background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--line,rgba(255,236,210,.14));border-left:3px solid var(--amber,#f2a541);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:var(--paper,#f4ede2);padding:10px 14px;font:500 11px var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase}
.hqGBar b{font:700 16px var(--display,sans-serif);letter-spacing:.08em;color:var(--paper,#f4ede2)}.hqGBar small{display:block;color:var(--muted,#a59d90);font-size:10px;margin-top:2px}
.hqGBar button,.hqGNav button{all:unset;cursor:pointer;font:500 10px var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;padding:8px 11px;border:1px solid var(--line,rgba(255,236,210,.14));color:var(--paper,#f4ede2);white-space:nowrap;transition:border-color .2s,color .2s}
.hqGBar button:hover,.hqGNav button:hover{border-color:var(--amber,#f2a541);color:var(--amber-2,#ffcf87)}
.hqGNav{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);z-index:4;display:flex;gap:6px;flex-wrap:wrap;justify-content:center;max-width:min(92vw,980px);
  background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--line,rgba(255,236,210,.14));border-top:3px solid var(--amber,#f2a541);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:8px}
.hqGNav button[hidden]{display:none}.hqGNav .tab{border-color:transparent;border-bottom:2px solid transparent;color:var(--muted,#a59d90)}.hqGNav .tab.sel{border-bottom-color:var(--amber,#f2a541);color:var(--amber-2,#ffcf87)}.hqGNav .sep{align-self:stretch;width:1px;background:var(--line,rgba(255,236,210,.14))}
.hqGNav button.on{border-color:var(--amber,#f2a541);background:var(--amber,#f2a541);color:var(--ink,#07080c)}
.hqGHint{position:fixed;left:50%;top:18px;transform:translateX(-50%);z-index:4;font:500 10px var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--paper,#f4ede2);background:var(--panel,rgba(12,14,20,.82));border:1px solid rgba(95,227,255,.4);border-right:3px solid var(--cyan,#5fe3ff);padding:8px 12px;transition:opacity .8s;pointer-events:none}
.hqGLabel{position:fixed;z-index:4;pointer-events:none;transform:translate(-50%,-100%);font:500 10px var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--paper,#f4ede2);background:var(--panel,rgba(12,14,20,.9));border:1px solid var(--amber,#f2a541);padding:7px 10px;white-space:nowrap;opacity:0;transition:opacity .2s}
.hqGBox{position:fixed;inset:0;z-index:60;background:rgba(7,8,12,.85);display:none;place-items:center}
.hqGBox.on{display:grid}
.hqGBox .in{position:relative;width:min(96vw,1400px);height:min(88vh,860px);background:var(--ink,#07080c);border:1px solid var(--line,rgba(255,236,210,.14));border-top:3px solid var(--amber,#f2a541);overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.5)}
.hqGBox iframe{width:100%;height:100%;border:0}
.hqGBox .top{position:absolute;left:0;right:0;top:0;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;background:linear-gradient(rgba(7,8,12,.85),rgba(7,8,12,0));color:var(--paper,#f4ede2);font:700 16px var(--display,sans-serif);letter-spacing:.06em;text-transform:uppercase;pointer-events:none}
.hqGBox .top>*{pointer-events:auto}.hqGBox a,.hqGBox button{all:unset;cursor:pointer;background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--line,rgba(255,236,210,.14));color:var(--paper,#f4ede2);padding:7px 10px;font:500 10px var(--mono,monospace);letter-spacing:.14em;margin-left:6px}
.hqGBox a:hover,.hqGBox button:hover{border-color:var(--amber,#f2a541);color:var(--amber-2,#ffcf87)}
.hqGBox button.big{background:var(--amber,#f2a541);border-color:var(--amber,#f2a541);color:var(--ink,#07080c)}.hqGBox button.big:hover{color:var(--ink,#07080c)}
.hqGMsg{position:absolute;inset:0;display:none;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:70px 24px 24px;text-align:center;background:var(--ink,#07080c);color:var(--paper,#f4ede2);font:500 14px/1.6 var(--mono,monospace)}
.hqGMsg.on{display:flex}.hqGMsg p{margin:0;max-width:44ch}.hqGMsg .acts{display:none;flex-wrap:wrap;gap:8px;justify-content:center}.hqGMsg.fail .acts{display:flex}.hqGMsg.fail i{display:none}
.hqGMsg i{width:34px;height:34px;border-radius:50%;border:3px solid rgba(255,236,210,.18);border-top-color:var(--amber,#f2a541);animation:hqSpin 1s linear infinite}
@keyframes hqSpin{to{transform:rotate(360deg)}}
.hqGCard{position:fixed;left:50%;transform:translateX(-50%);z-index:4;display:none;align-items:stretch;gap:6px;width:max-content;max-width:min(94vw,620px);background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--line,rgba(255,236,210,.14));border-top:3px solid var(--amber,#f2a541);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:8px}
.hqGCard.on{display:flex}
.hqGCard button{all:unset;box-sizing:border-box;cursor:pointer;min-width:44px;min-height:44px;display:grid;place-items:center;text-align:center;padding:0 12px;border:1px solid var(--line,rgba(255,236,210,.14));color:var(--paper,#f4ede2);font:500 11px var(--mono,monospace);letter-spacing:.1em;text-transform:uppercase}
.hqGCard button:hover{border-color:var(--amber,#f2a541)}
.hqGCard .go{background:var(--amber,#f2a541);border-color:var(--amber,#f2a541);color:var(--ink,#07080c)}
.hqGCard .t{align-self:center;min-width:0;padding:0 8px;color:var(--paper,#f4ede2);font:700 16px var(--display,sans-serif);letter-spacing:.04em}
.hqGCard .t small{display:block;color:var(--muted,#a59d90);font:500 10px var(--mono,monospace);letter-spacing:.1em;margin-top:2px}
.hqGCard button:focus-visible,.hqGBox button:focus-visible,.hqGBox a:focus-visible,.hqGNav button:focus-visible{outline:2px solid var(--cyan,#5fe3ff);outline-offset:2px}
.hqBack{all:unset;position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:4;cursor:pointer;background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--amber,#f2a541);color:var(--amber-2,#ffcf87);font:500 10px var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;padding:9px 13px}
.hqFloat{position:fixed;right:16px;top:70px;z-index:4;display:flex;flex-direction:column;gap:14px;align-items:flex-end;pointer-events:none}
.hqP{display:flex;align-items:center;gap:8px;animation:hqBob 3.2s ease-in-out infinite}
.hqP i{font-style:normal;font:500 10px var(--mono,monospace);letter-spacing:.12em;text-transform:uppercase;color:var(--paper,#f4ede2);background:var(--panel,rgba(12,14,20,.82));border:1px solid var(--line,rgba(255,236,210,.14));padding:5px 8px;white-space:nowrap}
.hqP .ph{width:58px;height:58px;border-radius:50%;background:#1a1c22 center/cover no-repeat;border:3px solid var(--c);box-shadow:0 10px 22px rgba(0,0,0,.25),0 0 0 4px rgba(12,14,20,.5);
  display:grid;place-items:center;color:var(--paper,#f4ede2);font:700 20px var(--display,sans-serif)}
.hqP.me .ph{width:66px;height:66px}
@keyframes hqBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@media (max-width:640px){.hqGBar small{display:none}.hqP .ph{width:44px;height:44px}.hqP.me .ph{width:50px;height:50px}.hqP i{display:none}.hqGHint{top:132px;width:max-content;max-width:88vw;box-sizing:border-box;text-align:center}.hqGNav{left:8px;right:8px;bottom:66px;transform:none;max-width:none;flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;scrollbar-width:none;overscroll-behavior-x:contain}.hqGNav::-webkit-scrollbar{display:none}.hqGNav button{flex:none;padding:13px 12px}.hqGCard button{padding:0 9px}.hqGBox .top{gap:8px;font-size:14px}.hqGBox .top>span:last-child{display:flex;flex:none}.hqGBox .top .full{display:none}}
@media (prefers-reduced-motion:reduce){.hqP{animation:none}.hqGMsg i{animation-duration:3s}}
`;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const initials = n => (n || 'Guest').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const loadImg = src => new Promise(res => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

// ---------- layout: categories in order, works alternating left / right ----------
function layout() {
  const cats = []; for (const p of PROJECTS) { let c = cats.find(c => c.name === p[3]); if (!c) cats.push(c = { name: p[3], works: [] }); c.works.push(p); }
  for (const d of PRODUCTS) cats.push({ name: d[0], product: d, works: [[null, d[1], null, d[0]], [null, d[1], null, d[0]]] }); // two posters: what it is, what it includes
  let z = -ENTRY; const works = [];
  for (const c of cats) {
    c.z0 = z + 1.2; // where the hanging sign sits
    c.works.forEach((p, i) => {
      const side = i % 2 ? 1 : -1; if (i % 2 === 0 && i) z -= SPACING;
      works.push({ p, product: c.product, list: !!c.product && i === 1, cat: c.name, side, z: z - (side > 0 ? SPACING / 2 : 0) });
    });
    z -= SPACING + GAP; c.z1 = z + GAP / 2;
  }
  return { cats, works, end: z - 2 };
}

// ---------- canvas helpers ----------
function canvasTex(THREE, w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); draw(x, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function glowTex(THREE, inner = 'rgba(255,248,236,.9)') {
  return canvasTex(THREE, 128, 128, (x, w, h) => { const g = x.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); g.addColorStop(0, inner); g.addColorStop(1, 'rgba(255,248,236,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
}
function cone(THREE) { // picture-light wash: bright at the top, fading down the wall
  return canvasTex(THREE, 128, 256, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, 0, 4, w / 2, h * .1, h * .95); g.addColorStop(0, 'rgba(255,246,228,.95)'); g.addColorStop(.45, 'rgba(255,246,228,.35)'); g.addColorStop(1, 'rgba(255,246,228,0)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    // fade the sides out so no straight edge shows on a coloured wall
    const e = x.createLinearGradient(0, 0, w, 0); e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(.5, '#000'); e.addColorStop(1, 'rgba(0,0,0,0)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = e; x.fillRect(0, 0, w, h);
  });
}

// a printed poster for one of our products, drawn in the site's colours
function poster(THREE, w) {
  const [, name, , line, items] = w.product;
  return canvasTex(THREE, 1024, 576, (x, W, H) => {
    const wrapText = (t, y, lh, max) => { let l = ''; for (const word of t.split(' ')) { if (l && x.measureText(l + ' ' + word).width > max) { x.fillText(l, 64, y); y += lh; l = word; } else l += (l ? ' ' : '') + word; } x.fillText(l, 64, y); return y + lh; };
    x.fillStyle = '#0c0e14'; x.fillRect(0, 0, W, H); x.fillStyle = '#f2a541'; x.fillRect(0, 0, 14, H);
    x.fillStyle = '#f2a541'; x.font = '600 26px system-ui,sans-serif'; x.fillText(w.list ? 'WHAT IT INCLUDES' : 'REALEVR PRODUCT', 64, 84);
    x.fillStyle = '#f4ede2';
    if (!w.list) { x.font = '700 82px system-ui,sans-serif'; const y = wrapText(name, 190, 92, W - 128); x.fillStyle = '#cfc6b8'; x.font = '38px system-ui,sans-serif'; wrapText(line, y + 4, 50, W - 128); return; }
    const two = items.length > 4, lh = two ? 100 : 104, size = two ? 30 : 42;
    items.forEach((t, i) => {
      const cx = 64 + (two && i % 2 ? 470 : 0), y = 172 + (two ? Math.floor(i / 2) : i) * lh, max = two ? 420 : W - 160;
      x.fillStyle = '#f2a541'; x.fillRect(cx, y - size * .55, 12, 12); x.fillStyle = '#f4ede2'; x.font = `500 ${size}px system-ui,sans-serif`; x.fillText(t, cx + 30, y, max);
    });
  });
}

// ---------- the building ----------
function build(THREE, scene, L) {
  const len = -L.end + ENTRY, zc = (L.end + 2) / 2;
  const wallM = new THREE.MeshStandardMaterial({ color: 0xf6f4f0, roughness: .92 });
  const floorTex = canvasTex(THREE, 512, 512, (x, w, h) => { // pale oak planks
    x.fillStyle = '#c9b18c'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) { const y = i * h / 8; x.fillStyle = `hsl(33,${30 + (i * 7) % 10}%,${66 + (i * 13) % 8}%)`; x.fillRect(0, y + 1, w, h / 8 - 2);
      for (let k = 0; k < 40; k++) { x.fillStyle = 'rgba(120,90,60,.05)'; x.fillRect(Math.random() * w, y + Math.random() * h / 8, 60 + Math.random() * 120, 1); }
      x.fillStyle = 'rgba(90,70,50,.18)'; x.fillRect(((i * 197) % w), y, 2, h / 8); }
  });
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping; floorTex.repeat.set(HW / 2.4, len / 2.4);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HW, len), new THREE.MeshStandardMaterial({ map: floorTex, roughness: .38, metalness: 0, envMapIntensity: .9 }));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, 0, zc); scene.add(floor);
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(HW, len), new THREE.MeshBasicMaterial({ color: 0x0a0f2c, fog: false }) /* the sky in hq-twinkle.js sits just under this */);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, HH, zc); scene.add(ceil);
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(len, HH), wallM); w.rotation.y = -s * Math.PI / 2; w.position.set(s * HW / 2, HH / 2, zc); scene.add(w);
    // white skirting and a shadow gap at the floor
    const sk = new THREE.Mesh(new THREE.BoxGeometry(.02, .12, len), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .6 })); sk.position.set(s * (HW / 2 - .01), .06, zc); scene.add(sk);
    // cove light: a glowing reveal where wall meets ceiling
    const cove = new THREE.Mesh(new THREE.PlaneGeometry(len, .05), new THREE.MeshBasicMaterial({ color: 0xfff6e8 })); cove.rotation.y = -s * Math.PI / 2; cove.position.set(s * (HW / 2 - .005), HH - .18, zc); scene.add(cove);
    const wash = new THREE.Mesh(new THREE.PlaneGeometry(len, 1.4), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 4, 128, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(255,246,230,.55)'); g.addColorStop(1, 'rgba(255,246,230,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
    wash.rotation.y = -s * Math.PI / 2; wash.position.set(s * (HW / 2 - .006), HH - .9, zc); scene.add(wash);
    // soft contact shadow along the floor
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(len, .5), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 4, 64, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, 'rgba(60,50,40,.22)'); g.addColorStop(1, 'rgba(60,50,40,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); }), transparent: true, depthWrite: false }));
    sh.rotation.x = -Math.PI / 2; sh.rotation.z = s > 0 ? Math.PI / 2 : -Math.PI / 2; sh.position.set(s * (HW / 2 - .25), .004, zc); scene.add(sh);
  }
  // end walls: entrance (behind you) and a bright far wall with the RealEVR mark
  const back = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), wallM); back.position.set(0, HH / 2, 2); back.rotation.y = Math.PI; scene.add(back);
  const far = new THREE.Mesh(new THREE.PlaneGeometry(HW, HH), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 1024, 736, (x, w, h) => {
    const g = x.createRadialGradient(w / 2, h * .45, 20, w / 2, h * .45, w * .7); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#ebe6de'); x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1d1b18'; x.textAlign = 'center'; x.font = '600 64px system-ui,sans-serif'; x.fillText('RealEVR', w / 2, h * .45);
    x.font = '24px system-ui,sans-serif'; x.fillStyle = '#6b655c'; x.fillText('Want your space here? realevr.com/contact', w / 2, h * .45 + 50);
  }) }));
  far.position.set(0, HH / 2, L.end); scene.add(far);
  // entrance lettering on the first stretch of wall
  const intro = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.1), new THREE.MeshBasicMaterial({ transparent: true, map: canvasTex(THREE, 1040, 440, (x, w, h) => {
    x.fillStyle = '#1d1b18'; x.font = '600 76px system-ui,sans-serif'; x.fillText('The RealEVR Gallery', 0, 110);
    x.font = '30px system-ui,sans-serif'; x.fillStyle = '#6b655c';
    ['Every space we have captured in 360°, hung room by room.', 'Walk the hall and pick any work to step inside it.'].forEach((t, i) => x.fillText(t, 0, 200 + i * 46));
    x.font = '600 24px system-ui,sans-serif'; x.fillStyle = '#d98a26'; x.fillText(`${PROJECTS.length} TOURS · ${PRODUCTS.length} PRODUCTS · KAMPALA, UGANDA`, 0, 340);
  }) }));
  intro.rotation.y = Math.PI / 2; intro.position.set(-HW / 2 + .01, 1.85, -3.2); scene.add(intro);
}

// a hanging sign across the hall at the start of each category
function catSign(THREE, scene, c) {
  const t = canvasTex(THREE, 1024, 220, (x, w, h) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
    x.fillStyle = '#1d1b18'; x.textAlign = 'center'; x.font = '600 64px system-ui,sans-serif'; x.fillText((c.product ? c.product[1] : c.name).toUpperCase(), w / 2, 112, w - 60); x.fillStyle = '#f2a541'; x.fillRect(w / 2 - 60, 132, 120, 5);
    x.font = '26px system-ui,sans-serif'; x.fillStyle = '#8a8378'; x.fillText(c.product ? 'Our product' : `${c.works.length} ${c.works.length === 1 ? 'tour' : 'tours'}`, w / 2, 168);
  });
  const g = new THREE.Group();
  const panel = new THREE.Mesh(new THREE.BoxGeometry(3.4, .73, .04), [0, 0, 0, 0, 1, 1].map(i => i ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshStandardMaterial({ color: 0xffffff })));
  g.add(panel);
  for (const sx of [-1.4, 1.4]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.004, .004, .6), new THREE.MeshBasicMaterial({ color: 0x9a948b })); w.position.set(sx, .66, 0); g.add(w); }
  g.position.set(0, HH - 1.05, c.z0); scene.add(g);
}

// a doorway between rooms, a bench and a plant in each room
function room(THREE, scene, c) {
  const white = new THREE.MeshStandardMaterial({ color: 0xf8f6f2, roughness: .9 });
  const z = c.z0 + 1.0;
  for (const s of [-1, 1]) { const jamb = new THREE.Mesh(new THREE.BoxGeometry(.55, HH, .5), white); jamb.position.set(s * (HW / 2 - .275), HH / 2, z); scene.add(jamb); }
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(HW, .5, .5), white); lintel.position.set(0, HH - .25, z); scene.add(lintel);
  const bench = new THREE.Group(); const oak = new THREE.MeshStandardMaterial({ color: 0xa57a4e, roughness: .55 }), blk = new THREE.MeshStandardMaterial({ color: 0x24211d, roughness: .5 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.7, .07, .5), oak); top.position.y = .44; bench.add(top);
  for (const sx of [-.7, .7]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(.05, .42, .42), blk); leg.position.set(sx, .21, 0); bench.add(leg); }
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, .9), new THREE.MeshBasicMaterial({ map: glowTex(THREE, 'rgba(70,55,40,.35)'), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .003; bench.add(sh);
  bench.rotation.y = Math.PI / 2; bench.position.set(0, 0, c.z0 - 3.6); if (c.works.length > 2) scene.add(bench);
  const pot = new THREE.Group(); const potM = new THREE.MeshStandardMaterial({ color: 0xece8e1, roughness: .7 });
  const p = new THREE.Mesh(new THREE.CylinderGeometry(.24, .19, .5, 24), potM); p.position.y = .25; pot.add(p);
  const leafM = new THREE.MeshStandardMaterial({ color: 0x4f6b3a, roughness: .8, side: THREE.DoubleSide });
  for (let i = 0; i < 9; i++) { const l = new THREE.Mesh(new THREE.SphereGeometry(.16, 10, 8), leafM); const a = i * 2.4, r = .1 + (i % 3) * .07; l.scale.set(.6, 1.5, .25); l.position.set(Math.cos(a) * r, .7 + (i % 4) * .14, Math.sin(a) * r); l.rotation.set(Math.cos(a) * .5, a, Math.sin(a) * .5); pot.add(l); }
  pot.position.set((c.works.length % 2 ? 1 : -1) * (HW / 2 - .45), 0, c.z0 + .25); scene.add(pot);
}

// ---------- picture frames: a mitred moulding with a gilded edge and slip, a bevelled mount and a brass picture light ----------
// Everything here is made once and shared by every work, so a frame costs no more to draw than a plain box did.
const MAT = .13, FRAME = .14; // width of the white mount, width of the moulding
function frameKit(THREE) {
  const a = ART_W / 2 + MAT, b = ART_H / 2 + MAT;
  // bands: [from, to] pairs of [distance out from the opening, height off the wall], swept round the four sides and mitred
  const moulding = (bands, extra = []) => {
    const pos = [], nor = [], uv = [], v = (p, n, u) => { pos.push(...p); nor.push(...n); uv.push(...u); };
    for (const [[d0, h0], [d1, h1]] of bands) {
      const l = Math.hypot(d1 - d0, h1 - h0) || 1, nd = -(h1 - h0) / l, nh = (d1 - d0) / l;
      for (let k = 0; k < 4; k++) {
        const flat = k % 2 === 0, sg = k < 2 ? 1 : -1; // top, right, bottom, left
        const P = (d, h, e) => flat ? [sg * e * (a + d), sg * (b + d), h] : [sg * (a + d), -sg * e * (b + d), h];
        const n = flat ? [0, sg * nd, nh] : [sg * nd, 0, nh], U = (d, e) => [e * ((flat ? a : b) + d) * .8 + k * .37, d / FRAME];
        const A = P(d0, h0, -1), B = P(d0, h0, 1), C = P(d1, h1, 1), D = P(d1, h1, -1);
        v(A, n, U(d0, -1)); v(B, n, U(d0, 1)); v(C, n, U(d1, 1)); v(A, n, U(d0, -1)); v(C, n, U(d1, 1)); v(D, n, U(d1, -1));
      }
    }
    for (const g0 of extra) { const g = g0.index ? g0.toNonIndexed() : g0; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); uv.push(...g.attributes.uv.array); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); return g;
  };
  const line = p => p.slice(1).map((q, i) => [p[i], q]);
  const F = FRAME, top = ART_H / 2 + MAT + FRAME;
  // wood: a scooped cove rising from the gilded slip to the outer edge, then the side back to the wall
  const wood = moulding([...line([[.024, .046], [.036, .047], [.05, .053], [.064, .065], [.076, .08], [.084, .092]]), ...line([[F, .082], [F, -.03]])]);
  // gilding: the slip round the mount, the rounded outer edge, and the picture light with its two arms
  const at = (g, x, y, z, rz = 0, rx = 0) => { g.rotateX(rx); g.rotateZ(rz); g.translate(x, y, z); return g; };
  const lampY = top + .13;
  const gilt = moulding([...line([[0, .027], [.004, .042], [.012, .049], [.02, .049], [.024, .046]]), ...line([[.084, .092], [.092, .101], [.104, .106], [.122, .106], [.133, .099], [F, .082]])], [
    at(new THREE.CylinderGeometry(.024, .024, .86, 12), 0, lampY, .2, Math.PI / 2),
    at(new THREE.SphereGeometry(.027, 10, 6), -.43, lampY, .2), at(new THREE.SphereGeometry(.027, 10, 6), .43, lampY, .2),
    ...[-.22, .22].map(x => at(new THREE.CylinderGeometry(.007, .007, .24, 6), x, lampY - .012, .085, 0, Math.PI / 2 - .1)),
  ]);
  const grain = canvasTex(THREE, 512, 64, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 90; i++) { const y = Math.random() * h, m = 1 + Math.round(Math.random() * 2); x.strokeStyle = `rgba(40,18,6,${.06 + Math.random() * .2})`; x.lineWidth = .5 + Math.random() * 1.4; x.beginPath(); for (let u = 0; u <= w; u += 16) x.lineTo(u, y + Math.sin(u / w * Math.PI * 2 * m + i) * 1.6); x.stroke(); }
  }); grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  // the mount: off-white card with a bevelled window and the soft shadow the frame throws on it
  const mw = ART_W + MAT * 2, mh = ART_H + MAT * 2;
  const mount = canvasTex(THREE, 1024, Math.round(1024 * mh / mw), (x, w, h) => {
    const k = w / mw, m = MAT * k; x.fillStyle = '#fbf9f4'; x.fillRect(0, 0, w, h);
    const edge = (x0, y0, x1, y1, o) => { const g = x.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, `rgba(70,52,34,${o})`); g.addColorStop(1, 'rgba(70,52,34,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); };
    edge(0, 0, 0, m * .8, .42); edge(0, 0, m * .45, 0, .2); edge(w, 0, w - m * .45, 0, .2); edge(0, h, 0, h - m * .3, .1);
    x.strokeStyle = 'rgba(196,150,74,.75)'; x.lineWidth = 2; x.strokeRect(m * .58, m * .58, w - m * 1.16, h - m * 1.16); // a fine gold ruled line
    const c = 7, q = (col, ...p) => { x.fillStyle = col; x.beginPath(); p.forEach(([X, Y]) => x.lineTo(X, Y)); x.fill(); }, X = w - m, Y = h - m;
    q('#cfc6b6', [m - c, m - c], [X + c, m - c], [X, m], [m, m]); q('#ded6c8', [m - c, m - c], [m, m], [m, Y], [m - c, Y + c]);
    q('#ffffff', [m - c, Y + c], [m, Y], [X, Y], [X + c, Y + c]); q('#efe9de', [X + c, m - c], [X, m], [X, Y], [X + c, Y + c]);
  });
  // the shadow of the whole frame on the wall, falling a little downwards
  const sw = mw + F * 2 + .5, sh = mh + F * 2 + .5;
  const shade = canvasTex(THREE, 256, Math.round(256 * sh / sw), (x, w, h) => { const p = .25 / sw * w; x.shadowColor = 'rgba(58,42,28,.62)'; x.shadowBlur = p * .85; x.shadowOffsetX = w * 2; x.fillStyle = '#000'; x.fillRect(p - w * 2, p, w - p * 2, h - p * 2); });
  const std = o => new THREE.MeshStandardMaterial(o);
  return {
    top, wood, gilt, goldM: std({ color: 0xe8b765, metalness: .8, roughness: .34, emissive: 0x5a3a10, emissiveIntensity: .55 }),
    walnutM: std({ color: 0x7d4b2b, map: grain, roughness: .42 }), ebonyM: std({ color: 0x17161b, roughness: .28 }), // tours in walnut, products in black lacquer
    mountG: new THREE.PlaneGeometry(mw, mh), mountM: new THREE.MeshBasicMaterial({ map: mount, toneMapped: false }),
    shadeG: new THREE.PlaneGeometry(sw, sh), shadeM: new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false }),
  };
}

// a framed, lit work with a small plaque
function artwork(THREE, scene, w, glow, coneT, K) {
  const g = new THREE.Group(); const s = w.side;
  const frame = new THREE.Mesh(K.wood, w.product ? K.ebonyM : K.walnutM), gilt = new THREE.Mesh(K.gilt, K.goldM);
  const mat = new THREE.Mesh(K.mountG, K.mountM); mat.position.z = .026;
  const shade = new THREE.Mesh(K.shadeG, K.shadeM); shade.position.set(0, -.05, -.02); shade.renderOrder = 1;
  const imgM = new THREE.MeshBasicMaterial({ color: 0xd8d4cc, toneMapped: false }); // photos keep their own colours
  const img = new THREE.Mesh(new THREE.PlaneGeometry(ART_W, ART_H), imgM); img.position.z = .028;
  const plaque = new THREE.Mesh(new THREE.PlaneGeometry(.5, .2), new THREE.MeshBasicMaterial({ map: canvasTex(THREE, 500, 200, (x, cw, ch) => {
    x.fillStyle = '#ffffff'; x.fillRect(0, 0, cw, ch); x.fillStyle = '#c9984a'; x.fillRect(0, 0, 6, ch); x.fillStyle = '#1d1b18'; x.font = '600 30px system-ui,sans-serif';
    let t = w.p[1]; while (x.measureText(t).width > cw - 40 && t.length > 4) t = t.slice(0, -2); if (t !== w.p[1]) t += '…';
    x.fillText(t, 20, 58); x.font = '22px system-ui,sans-serif'; x.fillStyle = '#8a8378'; x.fillText(w.product ? 'RealEVR product' : w.cat + ' · 360° tour', 20, 100);
    x.fillStyle = '#d98a26'; x.font = '600 22px system-ui,sans-serif'; x.fillText(w.product ? 'See details →' : 'Step inside →', 20, 160);
  }) }));
  plaque.position.set(ART_W / 2 + MAT + FRAME + .36, -ART_H / 2 + .02, .006);
  const wash = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.2), new THREE.MeshBasicMaterial({ map: coneT, transparent: true, depthWrite: false, opacity: 1 }));
  wash.position.set(0, .55, -.022);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.1), new THREE.MeshBasicMaterial({ map: glow, transparent: true, depthWrite: false, opacity: .55 }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(0, -ART_Y + .006, .55);
  g.add(wash, shade, frame, gilt, mat, img, plaque, pool);
  g.position.set(s * (HW / 2 - .03), ART_Y, w.z); g.rotation.y = -s * Math.PI / 2;
  scene.add(g);
  img.userData.work = w; frame.userData.work = w; gilt.userData.work = w; mat.userData.work = w;
  w.group = g; w.img = img; w.imgM = imgM; w.loaded = false;
  return [img, frame, gilt, mat];
}

function bubble(p, i) {
  const el = document.createElement('div'); el.className = 'hqP' + (p.me ? ' me' : ''); el.style.setProperty('--c', p.color || '#f2a541');
  el.style.animationDelay = (-(i * .7) % 3.2) + 's';
  el.innerHTML = `<i>${esc(p.me ? 'You' : p.name)}</i><div class="ph">${p.face ? '' : esc(initials(p.name))}</div>`;
  if (p.face) el.querySelector('.ph').style.backgroundImage = `url("${p.face}")`;
  return el;
}

export function mountGallery({ THREE, me = () => ({}), others = () => [], online = () => 1, onLeave }) {
  if (!document.getElementById('hqGalCss')) { const s = document.createElement('style'); s.id = 'hqGalCss'; s.textContent = CSS; document.head.appendChild(s); }
  const L = layout();
  const wrap = document.createElement('div'); wrap.className = 'hqGal';
  // phones: lighter renderer (no MSAA, lower resolution, no kept frame buffer)
  const PHONE = matchMedia('(pointer: coarse), (max-width: 820px)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: !PHONE, powerPreference: PHONE ? 'low-power' : 'high-performance', preserveDrawingBuffer: !PHONE });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, PHONE ? 1.25 : 1.75)); renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  wrap.appendChild(renderer.domElement);
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0xf4f2ee);
  scene.fog = new THREE.Fog(0xf4f2ee, 18, 46);
  const camera = new THREE.PerspectiveCamera(62, 1, .05, PHONE ? 48 : 80);
  // bright, soft, gallery-white light: a studio environment plus a warm fill
  import('three/addons/environments/RoomEnvironment.js').then(({ RoomEnvironment }) => {
    const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), .03).texture; scene.environmentIntensity = .9; dirty = 3;
  }).catch(() => {});
  scene.add(new THREE.HemisphereLight(0xfffaf2, 0xd9cbb4, 1.6));
  const dl = new THREE.DirectionalLight(0xfff3e2, .6); dl.position.set(.5, 4, 1); scene.add(dl);
  build(THREE, scene, L);
  L.cats.forEach(c => { catSign(THREE, scene, c); room(THREE, scene, c); });
  const glow = glowTex(THREE), coneT = cone(THREE), K = frameKit(THREE);
  const pickables = L.works.flatMap(w => artwork(THREE, scene, w, glow, coneT, K));

  // ----- the night-sky ceiling, all year round: see hq-twinkle.js -----
  let lights = null;
  import('/hq-twinkle.js?v=1').then(m => { lights = m.twinkle({ THREE, scene, L, HW, HH, phone: PHONE }); resize(); }).catch(e => console.warn('Night sky off', e));

  // ----- Christmas (1 Dec to 6 Jan): decorations and carols, see hq-christmas.js -----
  let xmas = null;
  const today = new Date(), forced = /[?&]xmas=([01])/.exec(location.search);
  if (forced ? forced[1] === '1' : today.getMonth() === 11 || (today.getMonth() === 0 && today.getDate() <= 6)) import('/hq-christmas.js?v=4').then(m => {
    window.HQXMAS = { play: m.makeMusic() };
    xmas = m.decorate({ THREE, scene, L, HW, HH, phone: PHONE, until: PHONE ? L.cats.find(c => c.product).z0 : L.end }); api.xmas = xmas; dirty = 3;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'snd'; bar.append(b);
    const paint = () => { const on = window.HQSOUND?.on; b.textContent = on ? '♪ Music on' : '♪ Music off'; b.setAttribute('aria-pressed', String(!!on)); };
    b.onclick = () => { window.HQSOUND?.toggle(); paint(); }; addEventListener('keyup', e => { if (e.key.toLowerCase() === 'm') paint(); }); addEventListener('click', () => setTimeout(paint)); paint();
  }).catch(e => console.warn('Christmas layer off', e));

  // ----- UI -----
  const bar = document.createElement('div'); bar.className = 'hqGBar';
  bar.innerHTML = `<div><b>The RealEVR Gallery</b><small>${PROJECTS.length} real 360° tours · <span class="n">1</span> online</small></div>`;
  const TOUCH = matchMedia('(pointer: coarse)').matches;
  let shown = null; // the work whose card is showing
  const nav = document.createElement('div'); nav.className = 'hqGNav';
  nav.innerHTML = '<button type="button" class="tab" data-g="0">Tours</button><button type="button" class="tab" data-g="1">Products</button><span class="sep"></span>' + L.cats.map((c, i) => `<button type="button" data-i="${i}">${esc(c.name)}</button>`).join('');
  const rooms = [...nav.querySelectorAll('[data-i]')], tabs = [...nav.querySelectorAll('.tab')];
  const setGroup = g => { rooms.forEach((b, i) => { b.hidden = !!L.cats[i].product !== !!g; }); tabs.forEach((b, i) => { b.classList.toggle('sel', i === +g); b.setAttribute('aria-pressed', String(i === +g)); }); if (shown) placeCard(); };
  const hint = document.createElement('div'); hint.className = 'hqGHint'; hint.textContent = TOUCH ? 'Tap the floor to walk · drag to look · tap a work' : 'Scroll or W/S to walk · drag to look · click a work';
  const label = document.createElement('div'); label.className = 'hqGLabel';
  const float = document.createElement('div'); float.className = 'hqFloat';
  const box = document.createElement('div'); box.className = 'hqGBox';
  box.innerHTML = `<div class="in"><iframe allow="fullscreen; xr-spatial-tracking; gyroscope; accelerometer; autoplay" allowfullscreen></iframe><div class="hqGMsg" role="status"><i></i><p></p><div class="acts"><button type="button" class="big again">Try again</button><a class="proj" target="_blank" rel="noopener">See the project page</a></div></div><div class="top"><span class="t"></span><span><a class="full" target="_blank" rel="noopener">Open full page</a><button type="button" class="close">✕ Back to the gallery</button></span></div></div>`;
  const card = document.createElement('div'); card.className = 'hqGCard';
  card.innerHTML = '<button type="button" class="prev" aria-label="Previous work">‹</button><div class="t"></div><button type="button" class="go">Step inside</button><button type="button" class="next" aria-label="Next work">›</button>';
  const back = document.createElement('button'); back.type = 'button'; back.className = 'hqBack'; back.textContent = '↩ The RealEVR Gallery'; back.style.display = 'none';
  document.body.append(wrap, bar, nav, card, hint, label, float, box, back);
  setTimeout(() => { hint.style.opacity = 0; }, 9000);

  // The host sometimes answers a tour with an error or a "Bot Verification" page. Tours are on our own
  // domain, so the frame can be read: say what happened and try again rather than show a bare 403.
  const frame = box.querySelector('iframe'), msg = box.querySelector('.hqGMsg');
  let open = null, tries = 0, timer = 0;
  const say = (text, fail = false) => { msg.querySelector('p').textContent = text; msg.classList.add('on'); msg.classList.toggle('fail', fail); };
  const load = () => { clearTimeout(timer); frame.src = 'about:blank'; frame.src = open.product ? open.product[2] : tourURL(open.p[0]); timer = setTimeout(() => say('This is taking a while. Your connection may be slow.', true), 45000); };
  const frameState = () => {
    try {
      const d = frame.contentDocument; if (!d || d.URL === 'about:blank') return 'blank';
      if (/bot verification/i.test(d.title)) return 'check';
      return /^\s*(40[34]|429|50\d)\b/.test(d.title) ? 'error' : 'ok';
    } catch { return 'ok'; } // another origin: nothing to read, so leave it alone
  };
  frame.addEventListener('load', () => {
    if (!open) return; const s = frameState(); if (s === 'blank') return; clearTimeout(timer);
    if (s === 'ok' || s === 'check') { msg.classList.remove('on'); return; } // the visitor has to see the check to pass it
    if (tries++ < 1) { say('It did not open. Trying once more…'); timer = setTimeout(load, 4000); }
    else say((open.product ? 'This page' : 'This tour') + ' is not opening right now. Please try again in a minute.', true);
  });
  const openWork = w => { open = w; tries = 0; box.querySelector('.t').textContent = w.p[1]; for (const a of box.querySelectorAll('a')) a.href = w.product ? w.product[2] : '/projects/' + w.p[2]; box.querySelector('.proj').textContent = w.product ? 'Open it in a new tab' : 'See the project page'; say('Opening ' + w.p[1] + '…'); box.classList.add('on'); load(); window.HQSOUND?.duck(true); box.querySelector('.close').focus({ preventScroll: true }); };
  const closeWork = () => { open = null; clearTimeout(timer); box.classList.remove('on'); msg.classList.remove('on'); frame.src = 'about:blank'; window.HQSOUND?.duck(false); };
  box.querySelector('.close').onclick = closeWork;
  box.querySelector('.again').onclick = () => { tries = 0; say('Opening ' + open.p[1] + '…'); load(); };
  box.onclick = e => { if (e.target === box) closeWork(); };
  const onEsc = e => { if (e.key === 'Escape' && open) { e.stopPropagation(); closeWork(); } };
  addEventListener('keydown', onEsc, true);

  // ----- walking -----
  const st = { z: 0, x: 0, yaw: 0, pitch: -.02, tz: 0, tx: 0, tyaw: 0, tpitch: -.02 };
  const zMax = 0.6, zMin = L.end + 3;
  const clampZ = z => Math.max(zMin, Math.min(zMax, z));
  const goTo = (z, x = 0, yaw = 0) => { st.tz = clampZ(z); st.tx = x; st.tyaw = yaw; st.tpitch = -.02; };
  const viewWork = w => goTo(w.z, -w.side * .55, w.side > 0 ? -Math.PI / 2 : Math.PI / 2);
  // the work in front of you: its name, a clear way in, and the works on either side
  const facing = () => L.works.find(w => Math.abs(w.z - st.z) < 1.1 && Math.abs(st.x + w.side * .55) < .8 && -Math.sin(st.yaw) * w.side > .75) || null;
  const placeCard = () => { card.style.bottom = Math.round(innerHeight - nav.getBoundingClientRect().top + 8) + 'px'; };
  const paintCard = () => {
    const w = open ? null : facing(); if (w === shown) return; shown = w; card.classList.toggle('on', !!w); if (!w) return;
    const i = L.works.indexOf(w); card.querySelector('.t').innerHTML = `${esc(w.p[1])}<small>${w.product ? `Product ${PRODUCTS.indexOf(w.product) + 1} of ${PRODUCTS.length}` : `${i + 1} of ${PROJECTS.length}`}</small>`; card.querySelector('.go').textContent = w.product ? 'See details' : 'Step inside'; placeCard();
  };
  const stepWork = d => { if (shown) viewWork(L.works[(L.works.indexOf(shown) + d + L.works.length) % L.works.length]); };
  card.querySelector('.go').onclick = () => { if (shown) openWork(shown); };
  card.querySelector('.prev').onclick = () => stepWork(-1); card.querySelector('.next').onclick = () => stepWork(1);
  nav.onclick = e => { const b = e.target.closest('button'); if (!b) return; const g = b.dataset.g, c = g ? L.cats.find(c => !!c.product === (g === '1')) : L.cats[+b.dataset.i]; if (g) setGroup(+g); goTo(c.z0 + 3.2, 0, 0); };
  const keys = new Set();
  const onKey = e => { if (!api.visible || open || /INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) return; const k = e.key.toLowerCase(); if (e.type === 'keydown') keys.add(k); else keys.delete(k); };
  addEventListener('keydown', onKey); addEventListener('keyup', onKey);
  wrap.addEventListener('wheel', e => { e.preventDefault(); const f = new THREE.Vector3(-Math.sin(st.tyaw), 0, -Math.cos(st.tyaw)); st.tz = clampZ(st.tz + f.z * e.deltaY * .006); st.tx = Math.max(-1.6, Math.min(1.6, st.tx + f.x * e.deltaY * .006)); }, { passive: false });
  let drag = null; const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const pick = (cx, cy) => { const r = renderer.domElement.getBoundingClientRect(); ndc.set((cx - r.left) / r.width * 2 - 1, -(cy - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, camera); const h = ray.intersectObjects(pickables, false)[0]; return h && h.distance < 14 ? h.object.userData.work : null; };
  wrap.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: st.tyaw, pitch: st.tpitch, moved: 0, t: performance.now() }; wrap.setPointerCapture(e.pointerId); });
  wrap.addEventListener('pointermove', e => {
    if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); if (drag.moved > 4) { wrap.classList.add('drag'); st.tyaw = drag.yaw + dx * .005; st.tpitch = Math.max(-.6, Math.min(.5, drag.pitch + dy * .004)); } return; }
    const w = pick(e.clientX, e.clientY); wrap.classList.toggle('hot', !!w);
    if (w) { label.textContent = w.p[1] + (w === shown ? (w.product ? ' · click for details' : ' · click to step inside') : ' · click for a closer look'); label.style.left = e.clientX + 'px'; label.style.top = (e.clientY - 14) + 'px'; label.style.opacity = 1; } else label.style.opacity = 0;
  });
  wrap.addEventListener('pointerup', e => {
    wrap.classList.remove('drag'); const d = drag; drag = null; if (!d || d.moved > 6) return;
    const w = pick(e.clientX, e.clientY); if (!w) { // tap on the floor ahead: walk a few steps
      goTo(st.tz - 3 * Math.cos(st.tyaw), Math.max(-1.6, Math.min(1.6, st.tx - 3 * Math.sin(st.tyaw))), st.tyaw); return; }
    const near = Math.abs(w.z - st.z) < 2.2 && Math.abs(st.x + w.side * .55) < 1.2;
    if (near) openWork(w); else viewWork(w);
  });

  // ----- presence -----
  let pkey = '';
  const drawPeople = () => {
    const list = [{ me: true, ...(me() || {}) }, ...(others() || [])];
    bar.querySelector('.n').textContent = Math.max(online?.() || 1, list.length);
    const k = list.map(p => (p.id || 'me') + (p.face || '') + p.name).join('|'); if (k === pkey) return; pkey = k;
    float.replaceChildren(...list.slice(0, 8).map(bubble));
  };
  drawPeople(); const piv = setInterval(drawPeople, 1000);

  // ----- loop -----
  let active = -2, dirty = 3, raf = 0, last = performance.now();
  const resize = () => { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < h ? 74 : 62; camera.updateProjectionMatrix(); lights?.resize(renderer.domElement.height, camera.fov); if (shown) placeCard(); dirty = 3; };
  addEventListener('resize', resize); resize();
  const step = dt => {
    const f = (keys.has('w') || keys.has('arrowup') ? 1 : 0) - (keys.has('s') || keys.has('arrowdown') ? 1 : 0);
    const tr = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
    if (f) { st.tz = clampZ(st.tz - Math.cos(st.tyaw) * f * dt * 2.6); st.tx = Math.max(-1.6, Math.min(1.6, st.tx - Math.sin(st.tyaw) * f * dt * 2.6)); }
    if (tr) st.tyaw -= tr * dt * 1.6;
    const k = 1 - Math.exp(-dt * 3.2);
    const before = st.z + st.x + st.yaw + st.pitch;
    st.z += (st.tz - st.z) * k; st.x += (st.tx - st.x) * k; st.yaw += (st.tyaw - st.yaw) * k; st.pitch += (st.tpitch - st.pitch) * k;
    camera.position.set(st.x, EYE + Math.sin(performance.now() / 900) * .004, st.z);
    camera.rotation.set(st.pitch, st.yaw, 0, 'YXZ');
    // lazy-load the works close to you (slow connections first see the nearest)
    for (const w of L.works) if (!w.loaded && Math.abs(w.z - st.z) < (PHONE ? 9 : 16)) { w.loaded = true; if (w.product) { w.imgM.map = poster(THREE, w); w.imgM.color.set(0xffffff); w.imgM.needsUpdate = true; dirty = 3; continue; } loadImg(thumbURL(w.p[0])).then(img => { if (!img) return; const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; w.imgM.map = t; w.imgM.color.set(0xffffff); w.imgM.needsUpdate = true; dirty = 3; }); }
    paintCard();
    // highlight the active category in the nav
    let ci = shown ? L.cats.findIndex(c => c.name === shown.cat) : L.cats.length - 1;
    if (!shown) while (ci >= 0 && st.z > L.cats[ci].z0 + 3.5) ci--; // the room you stand in, or the one whose doorway you face
    if (ci !== active && Math.abs(st.tz - st.z) < 4) { // not while gliding past other rooms
      // on phones the menu is one swipeable row, so keep the current room in view
      active = ci; setGroup(ci >= 0 && L.cats[ci].product ? 1 : 0); rooms.forEach((b, i) => { b.classList.toggle('on', i === ci); if (i === ci) nav.scrollTo({ left: b.offsetLeft - (nav.clientWidth - b.offsetWidth) / 2, behavior: 'smooth' }); });
    }
    if (Math.abs(st.z + st.x + st.yaw + st.pitch - before) > 1e-5) dirty = 3;
  };
  const renderNow = () => { step(1 / 60); renderer.render(scene, camera); };
  const loop = now => { raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; step(dt); if (!open && [lights?.tick(now, st.z), xmas?.tick(now)].includes(true)) dirty = Math.max(dirty, 1); if (dirty > 0) { renderer.render(scene, camera); dirty--; } };

  const api = {
    visible: false, renderNow, state: st, works: L.works, cats: L.cats, goTo, viewWork,
    show() { api.visible = true; document.body.classList.add('tourmode'); for (const el of [wrap, bar, nav, card, float]) el.style.display = ''; back.style.display = 'none'; resize(); last = performance.now(); cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); },
    hide() { api.visible = false; document.body.classList.remove('tourmode'); for (const el of [wrap, bar, nav, card, float, label]) el.style.display = 'none'; back.style.display = ''; cancelAnimationFrame(raf); onLeave?.(); },
    destroy() { api.hide(); clearInterval(piv); removeEventListener('keydown', onKey); removeEventListener('keyup', onKey); removeEventListener('keydown', onEsc, true); clearTimeout(timer); removeEventListener('resize', resize); for (const el of [wrap, bar, nav, card, hint, label, float, box, back]) el.remove(); renderer.dispose(); },
  };
  back.onclick = () => api.show();
  api.show(); return api;
}
