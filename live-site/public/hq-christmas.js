// RealEVR gallery at Christmas: trees, garlands, wreaths, warm fairy lights and a carol medley.
// Everything is drawn and played by code, so there are no pictures or sound files to download.
// Shows from 1 December to 6 January (visitor's clock), then the gallery is its normal self again.
// Add ?xmas=1 or ?xmas=0 to the address to force it on or off when testing.

export function inSeason(d = new Date()) {
  const q = typeof location !== 'undefined' && /[?&]xmas=([01])/.exec(location.search);
  if (q) return q[1] === '1';
  return d.getMonth() === 11 || (d.getMonth() === 0 && d.getDate() <= 6);
}

// ---------- carols ----------
// All three are long out of copyright: Jingle Bells (J. L. Pierpont, 1857), Silent Night
// (F. X. Gruber, 1818) and We Wish You a Merry Christmas (traditional). Notes are "pitch:beats".
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const midi = p => 12 * (+p.slice(-1) + 1) + N[p[0]];
const CHORD = { C: [48, 64, 67, 72], F: [41, 60, 65, 69], G: [43, 59, 62, 67], D: [50, 62, 66, 69], E: [40, 59, 64, 68], Am: [45, 60, 64, 69] };
const CAROLS = [
  { beat: .42, bar: 4, bells: true, chords: 'C C C C F C D G C C C C F C G C',
    notes: `E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2
      E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1 E5:.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4` },
  { beat: .62, bar: 3, chords: 'C C C C G G C C F F C C F F C C G G C C C G C C',
    notes: `G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3
      A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6` },
  { beat: .4, bar: 3, pickup: 1, bells: true, chords: 'C F D G E Am F C C G D G C G F C',
    notes: `G4:1 C5:1 C5:.5 D5:.5 C5:.5 B4:.5 A4:1 A4:1 A4:1 D5:1 D5:.5 E5:.5 D5:.5 C5:.5 B4:1 G4:1 G4:1 E5:1 E5:.5 F5:.5 E5:.5 D5:.5 C5:1 A4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2
      G4:1 C5:1 C5:1 C5:1 B4:2 B4:1 C5:1 B4:1 A4:1 G4:2 D5:1 E5:1 D5:1 C5:1 G5:1 G4:1 G4:.5 G4:.5 A4:1 D5:1 B4:1 C5:2` },
];
// one carol as a time-ordered list of { at, kind, n, v } in seconds, plus its total length
export function score(c) {
  const ev = []; let b = 0; const pick = c.pickup || 0;
  for (const s of c.notes.trim().split(/\s+/)) { const [p, d] = s.split(':'); ev.push({ at: b, kind: 'bell', n: midi(p) + 12, v: (b - pick) % c.bar === 0 ? 1 : .8 }); b += +d; }
  c.chords.split(' ').forEach((name, i) => {
    const t = pick + i * c.bar, [bass, ...up] = CHORD[name]; ev.push({ at: t, kind: 'bass', n: bass, v: 1, d: c.bar * c.beat });
    for (let k = 1; k < c.bar; k++) ev.push({ at: t + k, kind: 'soft', n: up[(k - 1) % up.length], v: .5 });
    if (c.bells) for (let k = 0; k < c.bar; k++) ev.push({ at: t + k, kind: 'jingle', v: k ? .5 : .9 });
  });
  return { ev: ev.sort((x, y) => x.at - y.at).map(e => ({ ...e, at: e.at * c.beat })), len: (b + 2) * c.beat + 1.2, beats: b };
}
export { CAROLS };

// Plays the medley through the site's own music channel, so the site's sound switch controls it too.
export function makeMusic() {
  const songs = CAROLS.map(score); let s = 0, i = 0, t0 = null, noise = null;
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const tone = (ctx, out, f, t, dur, type, peak, attack) => {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .05);
  };
  const jingle = (ctx, out, t, v) => {
    if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate * .2, ctx.sampleRate); const d = noise.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; }
    const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); n.buffer = noise; f.type = 'bandpass'; f.frequency.value = 8200; f.Q.value = 5;
    g.gain.setValueAtTime(.09 * v, t); g.gain.exponentialRampToValueAtTime(.0001, t + .11); n.connect(f).connect(g).connect(out); n.start(t); n.stop(t + .15);
  };
  return function play(ctx, out) { // called about ten times a second; queues the next half second
    const now = ctx.currentTime; if (t0 === null) t0 = now + 1.2;
    for (;;) {
      const song = songs[s];
      if (i >= song.ev.length) { if (t0 + song.len > now + .5) return; t0 += song.len; s = (s + 1) % songs.length; i = 0; continue; }
      const e = song.ev[i], t = t0 + e.at; if (t > now + .5) return; i++;
      if (t < now - .05) continue; // tab was asleep: skip what was missed
      if (e.kind === 'bell') { const f = hz(e.n); tone(ctx, out, f, t, 1.7, 'sine', .15 * e.v, .003); tone(ctx, out, f * 3.01, t, .5, 'sine', .03 * e.v, .002); tone(ctx, out, f / 2, t, 1.1, 'triangle', .05 * e.v, .004); }
      else if (e.kind === 'bass') { tone(ctx, out, hz(e.n), t, e.d * 1.1, 'triangle', .13, .02); }
      else if (e.kind === 'soft') { tone(ctx, out, hz(e.n), t, .9, 'triangle', .05, .006); }
      else jingle(ctx, out, t, e.v);
    }
  };
}

// ---------- decorations ----------
const WARM = 0xffd48a, RED = 0xb3202c, GOLD = 0xd9a441;
const rng = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

// until: how far down the hall the garlands and wreaths go (phones stop early to stay light)
export function decorate({ THREE, scene, L, HW, HH, phone = false, until = L.end }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), rnd = rng(20261224), o = new THREE.Object3D(), up = V(0, 1, 0);
  const root = new THREE.Group(); root.name = 'christmas'; scene.add(root);
  const needles = [], bulbs = [], baubles = []; // gathered first, drawn as a handful of instanced meshes
  const needle = (p, dir, len, fat = 1) => needles.push([p, dir, len, fat]);
  const M = {
    red: new THREE.MeshStandardMaterial({ color: RED, roughness: .55 }), gold: new THREE.MeshStandardMaterial({ color: GOLD, roughness: .28, metalness: .75 }),
    bark: new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: .9 }), basket: new THREE.MeshStandardMaterial({ color: 0xa57a4e, roughness: .85 }),
  };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const halo = tex(64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,205,120,.9)'); g.addColorStop(.25, 'rgba(255,190,100,.35)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });
  const shade = tex(64, 64, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(60,45,30,.5)'); g.addColorStop(1, 'rgba(60,45,30,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

  // a ribbon bow, facing +z
  const loopG = new THREE.TorusGeometry(.075, .024, 8, 18), knotG = new THREE.SphereGeometry(.034, 12, 10), tailG = new THREE.BoxGeometry(.045, .2, .01);
  const bow = (x, y, z, ry = 0, k = 1) => {
    const g = new THREE.Group();
    for (const s of [-1, 1]) {
      const l = new THREE.Mesh(loopG, M.red); l.scale.set(1.15, .72, 1); l.position.set(s * .085, .015, 0); l.rotation.z = s * .35; g.add(l);
      const t = new THREE.Mesh(tailG, M.red); t.position.set(s * .05, -.12, 0); t.rotation.z = s * .35; g.add(t);
    }
    g.add(new THREE.Mesh(knotG, M.red)); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(k); root.add(g);
  };

  // fir garland through a list of points: short needles all round, with a bulb every so often
  const garland = (pts, fat = 1, bulbEvery = .3) => {
    const curve = new THREE.CatmullRomCurve3(pts), len = curve.getLength(), n = Math.round(len / (phone ? .036 : .019)); let next = .1;
    for (let i = 0; i < n; i++) {
      const u = i / n, p = curve.getPointAt(u), t = curve.getTangentAt(u);
      const side = V(rnd() - .5, rnd() - .5, rnd() - .5).cross(t).normalize();
      needle(p, side.addScaledVector(t, .55 * (rnd() < .5 ? -1 : 1)).normalize(), (.1 + rnd() * .07) * fat, fat * (phone ? 1.4 : 1.1));
      if (u * len >= next) { next += bulbEvery; bulbs.push([p.clone().add(V((rnd() - .5) * .06, -.03 - rnd() * .05, (rnd() - .5) * .06)), .013]); }
    }
  };

  // both walls: garland hung in swags above the pictures, a red bow where it is pinned
  const swag = 3.1, y0 = 3.32, wx = HW / 2 - .09, zs = -.4, count = Math.floor((zs - (until + .4)) / swag);
  const jambs = L.cats.map(c => c.z0 + 1).filter(z => z > until);
  for (const s of [-1, 1]) for (let i = 0; i < count; i++) {
    const a = zs - i * swag, pts = []; for (let k = 0; k <= 8; k++) { const u = k / 8; pts.push(V(s * wx, y0 - .34 * 4 * u * (1 - u), a - u * swag)); }
    garland(pts, .85, .34);
    if (!jambs.some(z => Math.abs(z - a) < .5)) bow(s * (wx - .06), y0, a, -s * Math.PI / 2, 1.1);
  }

  // every doorway: garland along the lintel, a wreath on each side
  for (const z of jambs) {
    const f = z + .3, pts = []; for (let k = 0; k <= 18; k++) { const u = k / 18; pts.push(V((u - .5) * (HW - .7), HH - .42 - .16 * Math.abs(Math.sin(u * Math.PI * 3)), f)); }
    garland(pts, 1.05, .26);
    for (const s of [-1, 1]) {
      const cx = s * (HW / 2 - .29), cy = 2.3, R = .19, n = phone ? 90 : 170;
      for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, r = R + (rnd() - .5) * .05; needle(V(cx + Math.cos(a) * r, cy + Math.sin(a) * r, f - .02 + rnd() * .03), V(Math.cos(a) * (rnd() - .35) - Math.sin(a) * .8, Math.sin(a) * (rnd() - .35) + Math.cos(a) * .8, rnd() * .7).normalize(), .08 + rnd() * .05); }
      for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + .4; baubles.push([V(cx + Math.cos(a) * R, cy + Math.sin(a) * R, f + .05), .02, i % 2]); }
      bow(cx, cy - R, f + .06, 0, .85);
    }
  }

  // fir trees with lights, baubles, a gold star and presents
  const tree = (tx, tz, h) => {
    const base = .42, R = h * .3, layers = Math.round(h * 11), g = new THREE.Group(); g.position.set(tx, 0, tz); root.add(g);
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(.02, .055, h, 10), M.bark); trunk.position.y = h / 2 + .1; g.add(trunk);
    // a dark heart so the trunk does not show between the branches
    const heart = new THREE.Mesh(new THREE.ConeGeometry(R * .62, h - base - .05, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x14261a, roughness: 1, envMapIntensity: .2 })); heart.position.y = base + (h - base) / 2 - .1; g.add(heart);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(.24, .19, .36, 24), M.basket); pot.position.y = .18; g.add(pot);
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(R * 3.2, R * 3.2), new THREE.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .008; g.add(sh);
    for (let l = 0; l < layers; l++) {
      const u = l / (layers - 1), y = base + u * (h - base), r = R * Math.pow(1 - u, .85) + .05, arms = Math.max(5, Math.round((phone ? 11 : 17) * (1 - u) + 5));
      for (let a = 0; a < arms; a++) {
        const th = a / arms * Math.PI * 2 + l * 2.4 + rnd() * .3, out = V(Math.cos(th), 0, Math.sin(th)), reach = r * (.82 + rnd() * .25), steps = Math.max(3, Math.round(reach / (phone ? .075 : .05)));
        for (let k = 1; k <= steps; k++) { // a branch: needles fanned left and right along it, drooping to the tip
          const q = k / steps, p = V(tx, y - q * q * reach * .28, tz).addScaledVector(out, reach * q), sd = V(-out.z, 0, out.x);
          for (const s of [-1, 1]) needle(p, V(0, -.12 + rnd() * .35, 0).addScaledVector(out, .75).addScaledVector(sd, s * (.35 + rnd() * .6)).normalize(), .1 + rnd() * .06, phone ? 1.7 : 1.25);
        }
        const tip = V(tx, y - reach * .28 - .03, tz).addScaledVector(out, reach * 1.02), x = rnd();
        if (x < .5) bulbs.push([tip.add(V(0, .05, 0)), .016]); else if (x < .64) baubles.push([tip.add(V(0, -.03, 0)), .034 + rnd() * .014, rnd() < .55 ? 0 : 1]);
      }
    }
    const pts = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .055 : .13; pts.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r)); }
    const star = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(pts), { depth: .02, bevelSize: .008, bevelThickness: .012, bevelSegments: 1 }), new THREE.MeshStandardMaterial({ color: 0xf2bd55, roughness: .3, metalness: .6, emissive: 0xa86a10, emissiveIntensity: .6 }));
    star.position.y = h + .2; g.add(star);
    const wraps = [[0xb3202c, 0xf3e6cf], [0xf1e8da, 0xb3202c], [0x2f5138, 0xd9a441], [0xd9a441, 0xf7f1e6]];
    [[-.42, .42, .34, .24, .3, 0], [.05, .58, .26, .34, .26, 1], [.46, .4, .3, .2, .34, 2], [-.08, .78, .2, .13, .2, 3]].forEach(([x, z, w, hh, d, c], i) => {
      const b = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: wraps[c][0], roughness: .6 }), rib = new THREE.MeshStandardMaterial({ color: wraps[c][1], roughness: .45 });
      for (const [bw, bh, bd, m] of [[w, hh, d, body], [w + .006, hh + .006, .035, rib], [.035, hh + .006, d + .006, rib]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), m); q.position.y = hh / 2; b.add(q); }
      for (const s of [-1, 1]) { const q = new THREE.Mesh(loopG, rib); q.scale.set(.6, .4, .6); q.position.set(s * .045, hh + .03, 0); q.rotation.z = s * .4; b.add(q); }
      b.position.set(x, 0, z); b.rotation.y = (i - 1.5) * .35; g.add(b);
    });
  };
  // the first tree is in view from the sign-in screen; a tall phone screen sees less to the sides, so there it stands further in
  if (innerWidth < innerHeight) tree(1.95, L.cats[0].z0 - .5, 2.2); else tree(HW / 2 - .95, L.cats[0].z0 + 2.3, 2.5);
  tree(-1.75, L.end + .95, 2.4); // at the far end of the hall

  // greeting hung just under the first room sign, clear of the title bar at the top of the screen
  const greet = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .361), new THREE.MeshBasicMaterial({ transparent: true, map: tex(1440, 200, (x, w, h) => {
    x.textAlign = 'center'; x.fillStyle = '#a81d29'; const t = 'Merry Christmas from RealEVR'; let px = 104;
    do x.font = `italic 600 ${px}px Georgia,"Times New Roman",serif`; while (x.measureText(t).width > w - 60 && (px -= 2) > 40); // fonts differ between computers
    x.lineJoin = 'round'; x.lineWidth = 16; x.strokeStyle = '#fffaf0'; x.strokeText(t, w / 2, h * .64); // readable on the white hall and the dark sky
    x.fillText(t, w / 2, h * .64);
  }) }));
  greet.position.set(0, HH - 1.6, L.cats[0].z0 + .03); root.add(greet);

  // ----- draw everything that was gathered -----
  const cone = new THREE.ConeGeometry(.011, 1, 3, 1, true); cone.translate(0, .5, 0);
  const nm = new THREE.InstancedMesh(cone, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, envMapIntensity: .45, side: THREE.DoubleSide }), needles.length), col = new THREE.Color();
  needles.forEach(([p, d, l, fat], i) => { o.position.copy(p); o.quaternion.setFromUnitVectors(up, d); o.scale.set(fat, l, fat); o.updateMatrix(); nm.setMatrixAt(i, o.matrix); nm.setColorAt(i, col.setHSL(.3 + rnd() * .06, .42 + rnd() * .14, .07 + rnd() * .1)); });
  nm.frustumCulled = false; root.add(nm); o.quaternion.identity();
  const ball = new THREE.SphereGeometry(1, 16, 12);
  for (const k of [0, 1]) { const set = baubles.filter(b => b[2] === k), m = new THREE.InstancedMesh(ball, k ? M.gold : new THREE.MeshStandardMaterial({ color: RED, roughness: .22, metalness: .35 }), set.length); set.forEach(([p, r], i) => { o.position.copy(p); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.frustumCulled = false; root.add(m); }
  // fairy lights in three strands that breathe in turn; the soft halo is what makes them read as lit
  const small = new THREE.SphereGeometry(1, 8, 6), strands = [0, 1, 2].map(k => {
    const set = bulbs.filter((_, i) => i % 3 === k), mat = new THREE.MeshBasicMaterial({ color: WARM, toneMapped: false }), m = new THREE.InstancedMesh(small, mat, set.length), pos = new Float32Array(set.length * 3);
    set.forEach(([p, r], i) => { o.position.copy(p); o.scale.setScalar(r); o.updateMatrix(); m.setMatrixAt(i, o.matrix); p.toArray(pos, i * 3); }); m.frustumCulled = false; root.add(m);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: halo, size: .2, transparent: true, depthWrite: false, opacity: .8 }), pts = new THREE.Points(g, pm); pts.frustumCulled = false; root.add(pts);
    return { mat, pm };
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, every = phone ? 200 : 90, base = new THREE.Color(WARM); let last = 0;
  return {
    root, stats: { needles: needles.length, bulbs: bulbs.length, baubles: baubles.length },
    // true when the lights have changed and the hall should be redrawn (about 11 times a second, 5 on phones)
    tick(now) {
      if (still || now - last < every) return false; last = now;
      strands.forEach((s, k) => { const b = .5 + .5 * Math.sin(now / 850 + k * 2.1); s.mat.color.copy(base).multiplyScalar(.62 + .45 * b); s.pm.opacity = .35 + .6 * b; });
      return true;
    },
  };
}
