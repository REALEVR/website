// RealEVR gallery: twinkle lights. A starry ceiling, strings of fairy lights over the hall, their
// soft reflections on the floor and slow golden dust, all drawn as one set of points whose
// twinkle and drift run on the graphics chip, so it costs one draw call and no downloads.
// twinkle({ THREE, scene, L, HW, HH, phone }) -> { tick(now), resize(pixelHeight) }

const WARM = [[1, .78, .42], [1, .86, .6], [1, .7, .3]];
const PARTY = [[1, .74, .36], [1, .36, .34], [.36, .86, 1], [.5, 1, .56], [1, .52, .86], [1, .9, .62]];

export function twinkle({ THREE, scene, L, HW, HH, phone = false }) {
  const pos = [], tint = [], seed = [], kind = []; // kind: size, sway, drift, lowest brightness
  const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
  const dot = (x, y, z, c, size, sway, drift, low, gain = 1) => { pos.push(x, y, z); tint.push(c[0] * gain, c[1] * gain, c[2] * gain); seed.push(rnd() * 6.283, .7 + rnd() * 1.9); kind.push(size, sway, drift, low); };
  const start = 1.6, len = start - L.end;

  // stars in the ceiling
  for (let i = 0, n = Math.round(len * (phone ? 7 : 14)); i < n; i++) dot((rnd() - .5) * (HW - .3), HH - .03, start - rnd() * len, rnd() < .75 ? [.86, .92, 1] : pick(WARM), .05 + rnd() * .07, 0, 0, .1);

  // strings of bulbs zigzagging from wall to wall, kept clear of the doorways
  const doors = L.cats.map(c => c.z0 + 1), span = 1.55, per = phone ? 13 : 22, wire = [];
  for (let i = 0; start - (i + 1) * span > L.end + .3; i++) {
    const za = start - i * span, zb = za - span, s = i % 2 ? 1 : -1; let prev = null;
    if (doors.some(z => z < za + .3 && z > zb - .3)) continue;
    for (let k = 0; k <= per; k++) {
      const u = k / per, x = s * (HW / 2 - .1) * (1 - 2 * u), y = HH - .3 - .42 * 4 * u * (1 - u), z = za - span * u, c = pick(PARTY);
      dot(x, y, z, c, .32, 1, 0, .3);
      if (k % 2) dot(x, .012, z, c, .6, 0, 0, .2, .3); // its reflection on the floor
      if (prev) wire.push(...prev, x, y, z); prev = [x, y, z];
    }
  }
  const wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wire, 3));
  scene.add(new THREE.LineSegments(wg, new THREE.LineBasicMaterial({ color: 0x2a2320, transparent: true, opacity: .55 })));

  // golden dust drifting at eye height
  for (let i = 0, n = Math.round(len * (phone ? 2 : 5)); i < n; i++) dot((rnd() - .5) * (HW - .8), .5 + rnd() * 2.6, start - rnd() * len, pick(WARM), .025 + rnd() * .03, 0, 1, .05, .8);

  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(tint, 3));
  g.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 2)); g.setAttribute('kind', new THREE.Float32BufferAttribute(kind, 4));
  const uni = { t: { value: 0 }, px: { value: 600 } };
  const pts = new THREE.Points(g, new THREE.ShaderMaterial({
    uniforms: uni, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 tint; attribute vec2 seed; attribute vec4 kind; uniform float t, px; varying vec3 vC;
      void main() {
        vec3 p = position;
        p.x += kind.z * sin(t * .23 * seed.y + seed.x) * .35;
        p.y += kind.y * sin(t * .9 + position.z * 1.3) * .012 + kind.z * sin(t * .31 * seed.y + seed.x * 2.) * .3;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        float wave = .5 + .5 * sin(t * seed.y * 1.6 + seed.x), glint = pow(.5 + .5 * sin(t * seed.y * .7 + seed.x * 3.), 14.);
        float far = 1. - smoothstep(16., 44., -mv.z);
        vC = tint * (kind.w + (1. - kind.w) * wave * wave + glint * .7) * far;
        gl_PointSize = clamp(kind.x * (1. + glint * .5) * px / max(.1, -mv.z), 1.5, 90.);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vC;
      void main() {
        float d = length(gl_PointCoord - .5) * 2.; if (d > 1.) discard;
        float halo = pow(1. - d, 2.4), core = 1. - smoothstep(.08, .24, d);
        gl_FragColor = vec4(vC * halo * .85 + mix(vC, vec3(dot(vC, vec3(.34))), .45) * core * 1.3, 1.);
      }`,
  }));
  pts.frustumCulled = false; pts.renderOrder = 5; scene.add(pts);

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, every = phone ? 90 : 45; let last = 0;
  uni.t.value = 3;
  return {
    points: pos.length / 3,
    resize(h, fov) { uni.px.value = h / (2 * Math.tan(fov * Math.PI / 360)); },
    tick(now) { if (still || now - last < every) return false; last = now; uni.t.value = now / 1000; return true; }, // true: redraw
  };
}
