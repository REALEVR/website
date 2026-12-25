// RealEVR gallery: the ceiling is a night sky. A deep blue sky with a soft Milky Way, stars that
// twinkle each in their own time, and now and then a shooting star. The stars are one set of points
// that twinkle on the graphics chip: one draw call, nothing to download.
// twinkle({ THREE, scene, L, HW, HH, phone }) -> { tick(now), resize(pixelHeight, fov) }

const TINTS = [[1, 1, 1], [1, 1, 1], [.78, .87, 1], [.66, .8, 1], [1, .9, .72], [1, .8, .62]];

export function twinkle({ THREE, scene, L, HW, HH, phone = false }) {
  const rnd = Math.random, start = 2, len = start - L.end, zc = (start + L.end) / 2;
  // where the Milky Way runs: it wanders from side to side along the hall and joins up at each repeat
  const TILE = 24, band = z => Math.sin(z / TILE * Math.PI * 2) * HW * .22;

  // ----- the sky itself -----
  const c = document.createElement('canvas'); c.width = 256; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#070b24'; x.fillRect(0, 0, 256, 1024);
  const cloud = (cx, cy, r, col) => { for (const dy of [-1024, 0, 1024]) { const g = x.createRadialGradient(cx, cy + dy, 0, cx, cy + dy, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 256, 1024); } };
  for (let i = 0, n = phone ? 60 : 110; i < n; i++) { const v = i / n, cx = 128 + band(-v * TILE) / HW * 256 + (rnd() - .5) * 60; cloud(cx, v * 1024, 30 + rnd() * 60, ['rgba(92,116,214,.13)', 'rgba(140,104,206,.11)', 'rgba(70,140,205,.10)'][i % 3]); }
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(1, len / TILE);
  tex.offset.y = -(len / TILE) + 1 - start / TILE;
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(HW, len), new THREE.MeshBasicMaterial({ map: tex, fog: false, toneMapped: false }));
  sky.rotation.x = Math.PI / 2; sky.position.set(0, HH - .004, zc); scene.add(sky);

  // ----- the stars -----
  const pos = [], tint = [], seed = [], size = [];
  for (let i = 0, n = Math.round(len * (phone ? 34 : 70)); i < n; i++) {
    const z = start - rnd() * len, inBand = rnd() < .45, px = inBand ? band(z) + (rnd() + rnd() + rnd() - 1.5) * 1.3 : (rnd() - .5) * HW;
    if (Math.abs(px) > HW / 2 - .06) continue;
    const big = rnd() < .09, t = TINTS[Math.floor(rnd() * TINTS.length)];
    pos.push(px, HH - .012, z); tint.push(...t); seed.push(rnd() * 6.283, .6 + rnd() * 2.2); size.push(big ? .11 + rnd() * .09 : .022 + rnd() * .04);
  }
  const g = new THREE.BufferGeometry(), attr = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  attr('position', pos, 3); attr('tint', tint, 3); attr('seed', seed, 2); attr('size', size, 1);
  const uni = { t: { value: 3 }, px: { value: 600 } };
  const stars = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 tint; attribute vec2 seed; attribute float size; uniform float t, px; varying vec3 vC; varying float vBig;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.);
        float wave = .5 + .5 * sin(t * seed.y * 1.7 + seed.x) * sin(t * seed.y * .6 + seed.x * 2.3);
        float glint = pow(.5 + .5 * sin(t * seed.y * .8 + seed.x * 3.), 18.);
        vC = tint * (.2 + 1.3 * wave * wave + glint * 1.2) * (1. - .75 * smoothstep(14., 46., -mv.z));
        vBig = smoothstep(.07, .12, size);
        gl_PointSize = clamp(size * (1.5 + glint * .8) * px / max(.1, -mv.z), 1.6, 64.);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vC; varying float vBig;
      void main() {
        vec2 q = abs(gl_PointCoord - .5) * 2.; float d = length(q); if (d > 1.) discard;
        float glow = pow(1. - d, 3.) * .7, core = 1. - smoothstep(.05, mix(.7, .2, vBig), d);
        float rays = vBig * (1. - d) * (exp(-q.x * 26.) + exp(-q.y * 26.)) * .7; // a small cross on the brightest
        gl_FragColor = vec4(vC * (glow + core + rays), 1.);
      }`,
  }));
  stars.frustumCulled = false; stars.renderOrder = 5; scene.add(stars);

  // ----- a shooting star every so often, always a little way ahead of the visitor -----
  const sc = document.createElement('canvas'); sc.width = 128; sc.height = 8; const s2 = sc.getContext('2d'), sg = s2.createLinearGradient(0, 0, 128, 0);
  sg.addColorStop(0, 'rgba(160,190,255,0)'); sg.addColorStop(.9, 'rgba(225,235,255,.9)'); sg.addColorStop(1, '#fff'); s2.fillStyle = sg; s2.fillRect(0, 2, 128, 4);
  const streakM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, opacity: 0, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });
  const streak = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .035), streakM), holder = new THREE.Group(); streak.rotation.x = Math.PI / 2; holder.add(streak); holder.visible = false; scene.add(holder);
  let shot = null, nextShot = 3500;

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, every = phone ? 80 : 40; let last = 0;
  return {
    stars: pos.length / 3,
    resize(h, fov) { uni.px.value = h / (2 * Math.tan(fov * Math.PI / 360)); },
    tick(now, z = 0) { // true: the sky has changed, redraw
      if (still || now - last < every) return false; last = now; uni.t.value = now / 1000;
      if (!shot && now > nextShot) { const dir = rnd() < .5 ? 1 : -1; shot = { t: now, dir, x: -dir * 2, z: Math.max(L.end + 3, z - 5 - rnd() * 7) }; holder.rotation.y = dir > 0 ? .45 : Math.PI - .45; }
      if (shot) {
        const u = (now - shot.t) / 900; holder.visible = u < 1;
        if (u >= 1) { shot = null; nextShot = now + 6000 + rnd() * 8000; }
        else { holder.position.set(shot.x + shot.dir * u * 3.4, HH - .02, shot.z - u * 1.64); streakM.opacity = Math.sin(u * Math.PI); }
      }
      return true;
    },
  };
}
