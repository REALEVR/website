// RealEVR HQ — realism + motion graphics layer for the 3D office.
// Loaded by index.html after the office is built. It never changes the layout or the
// quest logic: it upgrades lighting, materials, lens and motion, and falls back quietly
// if anything is unsupported. Phones and small screens get a lighter version.
//
//   const FX = await (await import('/hq-realism.js')).install({ THREE, renderer, scene, camera, lowPower, MAT });
//   frame():  FX.render(dt)          resize():  FX.setSize(w, h)

const ADDONS = 'three/addons/';

export async function install({ THREE, renderer, scene, camera, lowPower = false, MAT = {} }) {
  const hi = !lowPower;
  const U = { time: { value: 0 } };              // shared animated uniform
  const tmpV = new THREE.Vector3(), tmpQ = new THREE.Quaternion(), tmpE = new THREE.Euler();

  // ---------- 1. renderer: filmic, physically based ----------
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = hi ? 0.95 : 1.0;
  if (hi) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  }

  // ---------- 2. image-based lighting: soft studio reflections everywhere ----------
  try {
    const { RoomEnvironment } = await import(ADDONS + 'environments/RoomEnvironment.js');
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();
  } catch (e) { /* no reflections, still fine */ }

  // ---------- 3. procedural surface detail (no downloads) ----------
  function noiseCanvas(size, fn) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), img = g.createImageData(size, size);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const v = fn(x, y), i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c;
  }
  // value noise with a few octaves, tileable
  function makeNoise(size, seed = 1) {
    const grid = n => { const a = new Float32Array(n * n); let s = seed * 9301 + 49297; for (let i = 0; i < a.length; i++) { s = (s * 9301 + 49297) % 233280; a[i] = s / 233280; } return a; };
    const oct = [[4, .5], [8, .25], [16, .15], [32, .1]].map(([n, w]) => ({ n, w, g: grid(n) }));
    const sm = t => t * t * (3 - 2 * t);
    return (x, y) => {
      let v = 0;
      for (const o of oct) {
        const fx = x / size * o.n, fy = y / size * o.n, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = sm(fx - x0), ty = sm(fy - y0);
        const at = (i, j) => o.g[((j % o.n + o.n) % o.n) * o.n + ((i % o.n + o.n) % o.n)];
        const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * tx, b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * tx;
        v += (a + (b - a) * ty) * o.w;
      }
      return v;
    };
  }
  function normalFromHeight(size, h, strength) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), img = g.createImageData(size, size);
    const H = new Float32Array(size * size); for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) H[y * size + x] = h(x, y);
    const at = (x, y) => H[((y + size) % size) * size + ((x + size) % size)];
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength, dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const l = Math.hypot(dx, dy, 1), i = (y * size + x) * 4;
      img.data[i] = (-dx / l * .5 + .5) * 255; img.data[i + 1] = (-dy / l * .5 + .5) * 255; img.data[i + 2] = (1 / l * .5 + .5) * 255; img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0); return c;
  }
  const tex = (canvas, rep = 1, color = false) => {
    const t = new THREE.CanvasTexture(canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep, rep);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy(); if (color) t.colorSpace = THREE.SRGBColorSpace; return t;
  };
  const S = hi ? 256 : 128;
  const plasterN = makeNoise(S, 3), concreteN = makeNoise(S, 7), brushedN = makeNoise(S, 11);
  const plasterNormal = tex(normalFromHeight(S, (x, y) => plasterN(x, y) + plasterN(x * 3 % S, y * 3 % S) * .3, 3.2), 3);
  const roughVar = tex(noiseCanvas(S, (x, y) => 150 + concreteN(x, y) * 90), 2);
  const brushedNormal = tex(normalFromHeight(S, (x, y) => brushedN(x, (y * 13) % S) * .6, 1.6), 4);
  const fabricNormal = tex(normalFromHeight(S, (x, y) => ((x % 4 < 2) ^ (y % 4 < 2) ? .55 : .45) + plasterN(x, y) * .1, 2.0), 6);

  // ---------- 4. material upgrade ----------
  const upgraded = new Map();
  function toStandard(m) {
    if (upgraded.has(m)) return upgraded.get(m);
    let out = m;
    if (m.isMeshLambertMaterial) {
      out = new THREE.MeshStandardMaterial({
        color: m.color, map: m.map, side: m.side, transparent: m.transparent, opacity: m.opacity,
        alphaTest: m.alphaTest, depthWrite: m.depthWrite, roughness: .88, metalness: 0, emissive: m.emissive, emissiveMap: m.emissiveMap
      });
      out.name = m.name;
    }
    if (out.isMeshStandardMaterial) tune(out, m);
    upgraded.set(m, out); return out;
  }
  const isLeaf = m => m === MAT.leaf || m === MAT.leaf2;
  function tune(out, src) {
    out.envMapIntensity = .35;
    if (src === MAT.wall) { out.normalMap = plasterNormal; out.normalScale = new THREE.Vector2(.35, .35); out.roughness = .92; }
    else if (src === MAT.wood) { out.roughness = .55; out.roughnessMap = roughVar; out.envMapIntensity = .5; }
    else if (src === MAT.desk) { out.roughness = .38; out.envMapIntensity = .6; }
    else if (src === MAT.metal) { out.normalMap = brushedNormal; out.normalScale = new THREE.Vector2(.25, .25); out.roughness = .28; out.envMapIntensity = 1.1; }
    else if (src === MAT.stone) { out.roughnessMap = roughVar; out.roughness = .8; }
    else if (src === MAT.glass) { out.roughness = .02; out.metalness = .2; out.opacity = .16; out.envMapIntensity = 1.6; }
    else if (src === MAT.dark) { out.roughness = .32; out.envMapIntensity = .7; }
    else if (src === MAT.white) { out.roughness = .45; out.envMapIntensity = .45; }
    else if ([MAT.shirtA, MAT.shirtB, MAT.shirtC].includes(src) || (out.roughness >= .78 && !out.map && src !== MAT.terra && src !== MAT.terraDark)) { out.normalMap = out.normalMap || fabricNormal; out.normalScale = new THREE.Vector2(.2, .2); }
    if (isLeaf(src)) sway(out);
    out.needsUpdate = true;
  }
  // gentle wind in the plants
  function sway(m) {
    m.onBeforeCompile = sh => {
      sh.uniforms.uTime = U.time;
      sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>',
        `#include <begin_vertex>
         vec4 wp = modelMatrix * vec4(position,1.0);
         float k = clamp(position.y, 0.0, 2.0);
         transformed.x += sin(uTime*1.1 + wp.x*1.7 + wp.z*.9) * .025 * k;
         transformed.z += cos(uTime*.9 + wp.z*1.3) * .018 * k;`);
    };
  }

  let sun = null; const shafts = [];
  function sweep(root) {
    root.traverse(o => {
      if (o.userData.__fx) return; o.userData.__fx = true;
      if (o.isDirectionalLight && !sun) sun = o;
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const next = mats.map(toStandard);
      o.material = Array.isArray(o.material) ? next : next[0];
      const m = next[0];
      // the warm light shafts from the windows: make them breathe
      if (m.isMeshBasicMaterial && m.transparent && m.color && m.color.getHex() === 0xffe2a8) {
        m.blending = THREE.AdditiveBlending; m.depthWrite = false; shafts.push({ m, base: m.opacity, seed: Math.random() * 10 });
      }
      if (!hi) return;
      const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere();
      const r = g.boundingSphere ? g.boundingSphere.radius * Math.max(o.scale.x, o.scale.y, o.scale.z) : 0;
      const solid = m.isMeshStandardMaterial && !m.transparent;
      o.receiveShadow = solid;
      o.castShadow = solid && r < 3.5;          // furniture & people, not walls/floor
    });
  }

  // floor: lacquered timber with clear-coat reflections
  scene.traverse(o => {
    if (o.isMesh && o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(o.rotation.x + Math.PI / 2) < 1e-3 &&
        o.geometry.parameters.width >= 12 && o.material.map && !o.userData.__fx) {
      const old = o.material;
      o.material = new THREE.MeshPhysicalMaterial({ map: old.map, roughness: .42, roughnessMap: roughVar, metalness: 0, clearcoat: hi ? .45 : 0, clearcoatRoughness: .22, envMapIntensity: .55 });
      o.receiveShadow = hi; o.userData.__fx = true; upgraded.set(old, o.material);
    }
  });
  sweep(scene);

  // sun follows the visitor so shadows stay crisp along the 130 m floor
  if (sun && hi) {
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: .5, far: 40 });
    sun.shadow.bias = -.0004; sun.shadow.normalBias = .025; sun.shadow.radius = 4;
    sun.shadow.camera.updateProjectionMatrix();
    scene.add(sun.target);
  }
  const sunOffset = sun ? sun.position.clone().normalize().multiplyScalar(14) : null;

  // ---------- 5. dust in the sunlight ----------
  const N = hi ? 1100 : 320, BOX = new THREE.Vector3(12, 3.4, 20);
  const dustPos = new Float32Array(N * 3), dustSeed = new Float32Array(N);
  for (let i = 0; i < N; i++) { dustPos[i * 3] = Math.random() * BOX.x; dustPos[i * 3 + 1] = Math.random() * BOX.y; dustPos[i * 3 + 2] = Math.random() * BOX.z; dustSeed[i] = Math.random(); }
  const dg = new THREE.BufferGeometry();
  dg.setAttribute('position', new THREE.BufferAttribute(dustPos, 3)); dg.setAttribute('seed', new THREE.BufferAttribute(dustSeed, 1));
  const dustU = { uTime: U.time, uCam: { value: new THREE.Vector3() }, uBox: { value: BOX }, uPix: { value: renderer.getPixelRatio() } };
  const dust = new THREE.Points(dg, new THREE.ShaderMaterial({
    uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    vertexShader: `uniform float uTime; uniform vec3 uCam; uniform vec3 uBox; uniform float uPix; attribute float seed; varying float vA;
      void main(){
        vec3 p = position + vec3(sin(uTime*.07+seed*40.)*.6, sin(uTime*.05+seed*17.)*.25 + uTime*.015*(seed-.5), cos(uTime*.06+seed*23.)*.6);
        vec3 o = uCam - uBox*.5; o.y = 0.0;
        p = mod(p - o, uBox) + o;
        vec4 mv = modelViewMatrix * vec4(p,1.0);
        float d = -mv.z; vA = smoothstep(.3, 1.5, d) * (1.0 - smoothstep(6.0, 11.0, d)) * (.35 + .65*seed);
        gl_PointSize = uPix * (.7 + seed*1.3) * (3.2 / max(d, .8));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `varying float vA; void main(){ float r = length(gl_PointCoord-.5); if(r>.5) discard; gl_FragColor = vec4(1.0,.86,.62, vA*.42*(1.0-r*2.0)); }`
  }));
  dust.frustumCulled = false; dust.userData.__fx = true; dust.raycast = () => {}; scene.add(dust);

  // ---------- 6. lens: AO, depth of field, bloom, film grade ----------
  let composer = null, passes = {};
  if (hi) {
    try {
      const [{ EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }, { ShaderPass }, { BokehPass }] = await Promise.all([
        import(ADDONS + 'postprocessing/EffectComposer.js'), import(ADDONS + 'postprocessing/RenderPass.js'),
        import(ADDONS + 'postprocessing/UnrealBloomPass.js'), import(ADDONS + 'postprocessing/OutputPass.js'),
        import(ADDONS + 'postprocessing/ShaderPass.js'), import(ADDONS + 'postprocessing/BokehPass.js')]);
      const w = innerWidth, h = innerHeight;
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(scene, camera));
      try {
        const { GTAOPass } = await import(ADDONS + 'postprocessing/GTAOPass.js');
        passes.ao = new GTAOPass(scene, camera, w, h);
        passes.ao.updateGtaoMaterial({ radius: .45, distanceExponent: 1.4, thickness: 1.2, scale: 1.0, samples: 12 });
        passes.ao.blendIntensity = .85;
        composer.addPass(passes.ao);
      } catch (e) { /* AO not available in this build */ }
      passes.bokeh = new BokehPass(scene, camera, { focus: 4.0, aperture: .00016, maxblur: .0055 });
      composer.addPass(passes.bokeh);
      passes.bloom = new UnrealBloomPass(new THREE.Vector2(w, h), .38, .5, .88);
      composer.addPass(passes.bloom);
      composer.addPass(new OutputPass());
      passes.grade = new ShaderPass({
        uniforms: { tDiffuse: { value: null }, uTime: U.time, uRes: { value: new THREE.Vector2(w, h) } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
        fragmentShader: `uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
          float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
          void main(){
            vec2 c = vUv - .5; float r2 = dot(c,c);
            vec2 ca = c * r2 * .006;                                   // faint lens fringing at the edges
            vec3 col = vec3(texture2D(tDiffuse, vUv+ca).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv-ca).b);
            float l = dot(col, vec3(.2126,.7152,.0722));
            col = mix(col, col*vec3(.96,1.0,1.06), smoothstep(.35,0.,l)*.5);   // cool shadows
            col = mix(col, col*vec3(1.05,1.0,.94), smoothstep(.55,1.,l)*.5);   // warm highlights
            col = col + (col - .5) * .06;                                     // gentle contrast
            col *= 1.0 - smoothstep(.18, .75, r2) * .32;                      // vignette
            col += (h(vUv*uRes + fract(uTime)*91.7) - .5) * .028;             // film grain
            gl_FragColor = vec4(col, 1.0); }`
      });
      passes.grade.uniforms.uTime = U.time;        // ShaderPass clones uniforms; share the clock again
      composer.addPass(passes.grade);
    } catch (e) { composer = null; passes = {}; }
  }

  // ---------- 7. motion graphics: kinetic zone titles ----------
  const css = document.createElement('style');
  css.textContent = `
    #banner .fx-ch{display:inline-block;opacity:0;transform:translateY(.55em) rotateX(-70deg);filter:blur(6px);
      animation:fxIn .7s cubic-bezier(.2,.8,.2,1) forwards;animation-delay:calc(var(--i)*28ms + 120ms)}
    #banner .fx-ch.sp{width:.3em}
    #banner #bannerNum{position:relative;overflow:hidden}
    #banner.on #bannerNum::after{content:"";position:absolute;inset:0;background:currentColor;transform-origin:left;animation:fxWipe .75s cubic-bezier(.7,0,.2,1) forwards}
    @keyframes fxIn{to{opacity:1;transform:none;filter:none}}
    @keyframes fxWipe{0%{transform:scaleX(0)}45%{transform:scaleX(1);transform-origin:left}55%{transform:scaleX(1);transform-origin:right}100%{transform:scaleX(0);transform-origin:right}}
    @media (prefers-reduced-motion:reduce){#banner .fx-ch{animation:none;opacity:1;transform:none;filter:none}#banner.on #bannerNum::after{display:none}}`;
  document.head.appendChild(css);
  const banner = document.getElementById('banner'), bName = document.getElementById('bannerName');
  let punch = 0;
  if (banner && bName) new MutationObserver(() => {
    if (!banner.classList.contains('on') || bName.querySelector('.fx-ch')) return;
    const txt = bName.textContent; bName.setAttribute('aria-label', txt);
    bName.innerHTML = [...txt].map((ch, i) => `<span class="fx-ch${ch === ' ' ? ' sp' : ''}" aria-hidden="true" style="--i:${i}">${ch === ' ' ? '&nbsp;' : ch.replace(/[&<>]/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[s]))}</span>`).join('');
    punch = 1;                                   // gentle push-in as each zone is reached
  }).observe(banner, { attributes: true, attributeFilter: ['class'] });

  // ---------- 8. per-frame ----------
  const ray = new THREE.Raycaster(); ray.far = 25; const center = new THREE.Vector2(0, 0);
  let focus = 4, frameN = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Adaptive quality. 3 = everything, 2 = no AO (start here), 1 = no depth of field,
  // 0 = no shadows and 1x resolution. Measured on wall-clock time, so a slow GPU steps
  // down within a few seconds and a fast one steps up to full ambient occlusion.
  let quality = composer ? 2 : 0, winStart = performance.now(), winFrames = 0, settleUntil = performance.now() + 2500;
  function applyQuality() {
    if (passes.ao) passes.ao.enabled = quality >= 3;
    if (passes.bokeh) passes.bokeh.enabled = quality >= 2;
    const shadows = hi && quality >= 1;
    if (renderer.shadowMap.enabled !== shadows) { renderer.shadowMap.enabled = shadows; upgraded.forEach(m => m.needsUpdate = true); }
    if (sun) sun.castShadow = shadows;
    if (quality === 0 && renderer.getPixelRatio() > 1) { renderer.setPixelRatio(1); if (composer) composer.setPixelRatio(1); }
  }
  applyQuality();
  let lastT = performance.now();
  function adapt() {
    const t = performance.now(), gap = t - lastT; lastT = t; winFrames++;
    // a hidden or throttled tab is not a slow GPU: start a fresh window after any pause
    if (t < settleUntil || gap > 250 || document.hidden) { winStart = t; winFrames = 0; return; }
    if (t - winStart < 2000) return;
    const fps = winFrames * 1000 / (t - winStart); winStart = t; winFrames = 0;
    if (fps < 22 && quality > 0) { quality--; applyQuality(); settleUntil = t + 1500; }
    else if (fps > 50 && quality < (passes.ao ? 3 : 2)) { quality++; applyQuality(); settleUntil = t + 1500; }
  }

  function render(dt = 1 / 60) {
    U.time.value += dt; frameN++;
    const t = U.time.value;
    if (frameN % 90 === 0) sweep(scene);         // new visitors' avatars etc.

    if (composer) adapt();

    // light shafts breathe
    for (const s of shafts) s.m.opacity = s.base * (.78 + .22 * Math.sin(t * .35 + s.seed) * Math.sin(t * .17 + s.seed * 2.3));

    camera.getWorldPosition(tmpV);
    dustU.uCam.value.copy(tmpV);
    if (sun && sun.castShadow) { sun.position.copy(tmpV).add(sunOffset); sun.target.position.copy(tmpV); }

    // auto-focus like a real lens
    if (passes.bokeh && passes.bokeh.enabled && frameN % 8 === 0) {
      ray.setFromCamera(center, camera);
      const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.visible && !h.object.material.transparent);
      focus = hit ? hit.distance : 8;
    }
    if (passes.bokeh) { const u = passes.bokeh.uniforms.focus; u.value += (focus - u.value) * Math.min(1, dt * 3); }

    // camera: subtle gimbal float + push-in on zone arrival (restored after render)
    const baseFov = camera.fov; tmpQ.copy(camera.quaternion);
    if (!reduced) {
      tmpE.set(Math.sin(t * .63) * .0018 + Math.sin(t * 1.7) * .0006, Math.sin(t * .41 + 1.3) * .0022, Math.sin(t * .5) * .0012);
      camera.quaternion.multiply(new THREE.Quaternion().setFromEuler(tmpE));
      punch = Math.max(0, punch - dt * .7);
      const e = punch > 0 ? Math.sin((1 - punch) * Math.PI) : 0;
      if (e) { camera.fov = baseFov - e * 3.2; camera.updateProjectionMatrix(); }
    }
    if (passes.grade) passes.grade.uniforms.uRes.value.set(innerWidth, innerHeight);

    composer ? composer.render(dt) : renderer.render(scene, camera);

    camera.quaternion.copy(tmpQ);
    if (camera.fov !== baseFov) { camera.fov = baseFov; camera.updateProjectionMatrix(); }
  }

  function setSize(w, h) {
    if (composer) composer.setSize(w, h);
    if (passes.ao) passes.ao.setSize(w, h);
    dustU.uPix.value = renderer.getPixelRatio();
  }

  return { render, setSize, composer, get quality() { return quality; } };
}
