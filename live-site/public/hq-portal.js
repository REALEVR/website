// RealEVR HQ: the "entering the metaverse" moment between the sign-in screen and the office.
// A full-screen warp tunnel with a short boot sequence: face scan -> avatar build -> connecting -> arrive.
// Runs about 4.5 s; a click or key press skips it. Resolves when the office should be revealed.

const CSS = `
.portal{position:fixed;inset:0;z-index:70;background:#05060a;overflow:hidden;font:12px var(--mono,monospace);color:#e9f6ff;cursor:pointer}
.portal canvas{position:absolute;inset:0;width:100%;height:100%}
.portal .mid{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-align:center;width:min(86vw,420px)}
.portal .ring{width:150px;height:150px;margin:0 auto 22px;border-radius:50%;position:relative;border:2px solid rgba(95,227,255,.7);box-shadow:0 0 40px rgba(95,227,255,.45),inset 0 0 30px rgba(95,227,255,.25);background:#0b1220 center/cover;overflow:hidden}
.portal .ring .scan{position:absolute;left:0;right:0;height:3px;background:#5fe3ff;box-shadow:0 0 14px #5fe3ff;top:0;animation:pscan 1.1s ease-in-out infinite alternate}
.portal .ring .grid{position:absolute;inset:0;background:repeating-linear-gradient(0deg,rgba(95,227,255,.18) 0 1px,transparent 1px 10px),repeating-linear-gradient(90deg,rgba(95,227,255,.18) 0 1px,transparent 1px 10px);mix-blend-mode:screen}
.portal canvas.globe{position:static;display:block;width:300px;height:300px;margin:0 auto 10px;max-width:70vw;max-height:70vw;border-radius:50%;-webkit-mask-image:radial-gradient(closest-side,#000 90%,transparent 100%);mask-image:radial-gradient(closest-side,#000 90%,transparent 100%)}
.portal .who{display:inline-flex;align-items:center;gap:8px}.portal .chip{width:22px;height:22px;border-radius:50%;background:#123 center/cover;border:1px solid #5fe3ff}
.portal .ring .ph{position:absolute;inset:0;display:grid;place-items:center;font-size:46px}
@keyframes pscan{to{top:calc(100% - 3px)}}
.portal .step{letter-spacing:.22em;text-transform:uppercase;font-size:11px;color:#5fe3ff;min-height:16px}
.portal .big{font:600 22px/1.3 var(--disp,system-ui);letter-spacing:.04em;margin-top:8px;min-height:30px}
.portal .bar{height:2px;background:rgba(255,255,255,.12);margin:18px auto 0;width:220px}
.portal .bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#5fe3ff,#f2a541);transition:width .5s}
.portal .skip{position:absolute;bottom:18px;left:0;right:0;text-align:center;color:rgba(233,246,255,.45);font-size:10px;letter-spacing:.18em;text-transform:uppercase}
.portal .flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}
.portal.out{transition:opacity .9s;opacity:0;pointer-events:none}`;

function tunnel(canvas) {
  const g = canvas.getContext('2d'); let w, h, raf = 0, speed = .4;
  const size = () => { w = canvas.width = innerWidth * devicePixelRatio; h = canvas.height = innerHeight * devicePixelRatio; };
  size(); addEventListener('resize', size);
  const N = 420, stars = Array.from({ length: N }, () => ({ a: Math.random() * Math.PI * 2, r: Math.random(), z: Math.random(), c: Math.random() < .18 }));
  let last = performance.now(), t = 0;
  const frame = now => {
    const dt = Math.min(.05, (now - last) / 1000); last = now; t += dt;
    g.fillStyle = 'rgba(5,6,10,.32)'; g.fillRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2, R = Math.hypot(w, h) / 2;
    // rings rushing outward
    for (let i = 0; i < 7; i++) {
      const k = ((t * speed * .9 + i / 7) % 1), rr = Math.pow(k, 2.2) * R;
      g.strokeStyle = `rgba(95,227,255,${.25 * (1 - k)})`; g.lineWidth = 1 + k * 3 * devicePixelRatio;
      g.beginPath(); g.ellipse(cx, cy, rr, rr * .62, 0, 0, Math.PI * 2); g.stroke();
    }
    // light streaks
    for (const s of stars) {
      const z0 = s.z; s.z -= dt * speed * (.6 + s.r); if (s.z <= .02) { s.z = 1; s.a = Math.random() * Math.PI * 2; }
      const p0 = (1 - z0) ** 2.4, p1 = (1 - s.z) ** 2.4, d0 = p0 * R * (.25 + s.r), d1 = p1 * R * (.25 + s.r);
      g.strokeStyle = s.c ? `rgba(242,165,65,${p1})` : `rgba(200,240,255,${p1 * .9})`; g.lineWidth = (.6 + p1 * 2.2) * devicePixelRatio;
      g.beginPath(); g.moveTo(cx + Math.cos(s.a) * d0, cy + Math.sin(s.a) * d0 * .7); g.lineTo(cx + Math.cos(s.a) * d1, cy + Math.sin(s.a) * d1 * .7); g.stroke();
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return { boost(v) { speed = v; }, stop() { cancelAnimationFrame(raf); removeEventListener('resize', size); } };
}

// A soft rising tone for the jump, using Web Audio (silent if audio is blocked).
function whoosh(sec) {
  try {
    const ac = new (window.AudioContext || window.webkitAudioContext)(), o = ac.createOscillator(), n = ac.createGain(), f = ac.createBiquadFilter();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(70, ac.currentTime); o.frequency.exponentialRampToValueAtTime(420, ac.currentTime + sec);
    f.type = 'lowpass'; f.frequency.setValueAtTime(300, ac.currentTime); f.frequency.exponentialRampToValueAtTime(2400, ac.currentTime + sec);
    n.gain.setValueAtTime(.0001, ac.currentTime); n.gain.exponentialRampToValueAtTime(.06, ac.currentTime + sec * .8); n.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + sec + .4);
    o.connect(f).connect(n).connect(ac.destination); o.start(); o.stop(ac.currentTime + sec + .5); setTimeout(() => ac.close(), (sec + 1) * 1000);
  } catch {}
}

const wait = ms => new Promise(r => setTimeout(r, ms));

// opts: { face: dataURL|null, name: string, online: () => number }
export function enterPortal(opts = {}) {
  if (!document.getElementById('portalCss')) { const s = document.createElement('style'); s.id = 'portalCss'; s.textContent = CSS; document.head.appendChild(s); }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = document.createElement('div'); el.className = 'portal';
  const globeMode = !!opts.THREE;
  el.innerHTML = `<canvas></canvas><div class="mid">${globeMode ? '<canvas class="globe"></canvas>' : `<div class="ring">${opts.face ? '' : '<div class="ph">👤</div>'}<div class="grid"></div><div class="scan"></div></div>`}
    <div class="step"></div><div class="big"></div><div class="bar"><i></i></div></div><div class="skip">Tap to skip</div><div class="flash"></div>`;
  if (opts.face && !globeMode) el.querySelector('.ring').style.backgroundImage = `url(${opts.face})`;
  document.body.appendChild(el);
  let globe = null, gPhase = 0;
  if (globeMode) import('./hq-globe.js?v=1').then(m => { if (!el.dataset.done) globe = m.makeGlobe(opts.THREE, el.querySelector('canvas.globe')); globe.phase(gPhase); }).catch(() => {});
  const tn = tunnel(el.querySelector('canvas:not(.globe)')), step = el.querySelector('.step'), big = el.querySelector('.big'), bar = el.querySelector('.bar i');
  const first = (opts.name || '').split(' ')[0];
  const seq = [
    [opts.face ? 'Scanning your face' : 'Preparing your avatar', opts.face ? 'Mapping your features…' : 'Choosing your look…', 22, .5],
    ['Building your avatar', 'Rendering you in 3D…', 50, .8],
    ['Connecting', () => { const n = opts.online?.() || 1; return n > 1 ? `${n - 1} ${n === 2 ? 'person is' : 'people are'} inside right now` : 'Opening RealEVR HQ…'; }, 78, 1.3],
    ['Entering', first ? `Welcome to RealEVR HQ, ${first}` : 'Welcome to RealEVR HQ', 100, 2.6],
  ];
  if (globeMode) seq.splice(0, seq.length,
    [opts.face ? 'Scanning your face' : 'Preparing your avatar', opts.face ? 'Mapping your features…' : 'Choosing your look…', 22, .5],
    ['Building your avatar', 'Rendering you in 3D…', 45, .8],
    ['Locating RealEVR HQ', 'Kampala, Uganda · 0.35°N 32.58°E', 72, 1.2],
    ['Entering', first ? `Welcome to RealEVR HQ, ${first}` : 'Welcome to RealEVR HQ', 100, 2.6]);
  let skipped = false;
  return new Promise(resolve => {
    const finish = async () => {
      if (el.dataset.done) return; el.dataset.done = 1;
      el.querySelector('.flash').style.opacity = '.85'; await wait(260);
      el.classList.add('out'); resolve(); await wait(950); tn.stop(); globe?.stop(); el.remove();
    };
    el.addEventListener('click', () => { skipped = true; finish(); });
    addEventListener('keydown', () => { skipped = true; finish(); }, { once: true });
    (async () => {
      if (reduce) { big.textContent = 'Welcome to RealEVR HQ'; await wait(900); return finish(); }
      whoosh(4);
      let i = 0;
      for (const [s, b, pct, sp] of seq) {
        if (skipped) return;
        gPhase = i++; globe?.phase(gPhase);
        step.innerHTML = opts.face && globeMode ? `<span class="who"><i class="chip" style="background-image:url(${opts.face})"></i>${s}</span>` : s; big.textContent = typeof b === 'function' ? b() : b; bar.style.width = pct + '%'; tn.boost(sp);
        await wait(globeMode ? 1250 : 1050);
      }
      if (!skipped) finish();
    })();
  });
}

// A column of light that fades out around a newly arrived avatar.
export function spawnBeam(THREE, root) {
  const g = new THREE.CylinderGeometry(.42, .42, 3.2, 32, 1, true);
  const c = document.createElement('canvas'); c.width = 4; c.height = 64; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, 'rgba(95,227,255,0)'); gr.addColorStop(.7, 'rgba(95,227,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,.9)');
  x.fillStyle = gr; x.fillRect(0, 0, 4, 64);
  const m = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const beam = new THREE.Mesh(g, m); beam.position.y = 1.6; root.add(beam);
  const ring = new THREE.Mesh(new THREE.RingGeometry(.3, .5, 48), new THREE.MeshBasicMaterial({ color: 0x5fe3ff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = .02; root.add(ring);
  const t0 = performance.now(), body = root.children.filter(o => o !== beam && o !== ring && !o.isSprite);
  body.forEach(o => o.scale.multiplyScalar(.001));
  const tick = () => {
    const k = Math.min(1, (performance.now() - t0) / 2200);
    const grow = Math.min(1, k * 1.6), e = 1 - (1 - grow) ** 3;
    body.forEach(o => o.scale.setScalar(Math.max(.001, e)));
    m.opacity = k < .6 ? 1 : 1 - (k - .6) / .4; beam.scale.set(1 - k * .5, 1, 1 - k * .5);
    ring.scale.setScalar(1 + k * 2.2); ring.material.opacity = 1 - k;
    if (k < 1) requestAnimationFrame(tick); else { beam.removeFromParent(); ring.removeFromParent(); g.dispose(); m.dispose(); }
  };
  requestAnimationFrame(tick);
}
