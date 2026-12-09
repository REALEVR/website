// RealEVR HQ: a real 360° office tour as the walk-in space, with everyone online shown as hovering photos.
// mountTour({ src, title, place, me, others, online, onLeave }) -> { show(), hide(), visible }
const CSS = `
body.tourmode #game,body.tourmode .vignette,body.tourmode .scan,body.tourmode #hqCredit,
body.tourmode #hud .tl,body.tourmode #hud .cross,body.tourmode #hud .banner,body.tourmode #hud .prompt,
body.tourmode #hud .bl,body.tourmode #hud .progress,body.tourmode #hud .tr,body.tourmode #autoBtn,body.tourmode #hud .pad{display:none!important}
body.tourmode #hud{z-index:3}
.hqTour{position:fixed;inset:0;z-index:2;background:#0b0c0f}
.hqTour iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.hqTourBar{position:fixed;left:14px;top:14px;z-index:4;display:flex;gap:10px;align-items:center;max-width:calc(100vw - 28px);
  background:rgba(12,13,16,.72);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#f3efe8;border-radius:12px;padding:8px 12px;font:13px system-ui,sans-serif}
.hqTourBar b{font-weight:650}.hqTourBar small{display:block;opacity:.7;font-size:11px}
.hqTourBar button{all:unset;cursor:pointer;font-size:12px;padding:6px 10px;border-radius:8px;background:rgba(255,255,255,.12);white-space:nowrap}
.hqTourBar button:hover{background:rgba(255,255,255,.22)}
.hqBack{all:unset;position:fixed;left:50%;top:14px;transform:translateX(-50%);z-index:4;cursor:pointer;background:rgba(12,13,16,.75);color:#f3efe8;font:600 12px system-ui,sans-serif;padding:8px 12px;border-radius:10px}
.hqFloat{position:fixed;right:16px;top:70px;z-index:4;display:flex;flex-direction:column;gap:14px;align-items:flex-end;pointer-events:none}
.hqP{display:flex;align-items:center;gap:8px;animation:hqBob 3.2s ease-in-out infinite;pointer-events:auto}
.hqP i{font-style:normal;font:600 12px system-ui,sans-serif;color:#fff;background:rgba(12,13,16,.7);padding:4px 8px;border-radius:999px;white-space:nowrap}
.hqP .ph{width:58px;height:58px;border-radius:50%;background:#333 center/cover no-repeat;border:3px solid var(--c);box-shadow:0 8px 18px rgba(0,0,0,.35),0 0 0 4px rgba(255,255,255,.12);
  display:grid;place-items:center;color:#fff;font:700 20px system-ui,sans-serif}
.hqP.me .ph{width:66px;height:66px}
@keyframes hqBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@media (max-width:640px){.hqTourBar small{display:none}.hqP .ph{width:46px;height:46px}.hqP.me .ph{width:52px;height:52px}.hqP i{display:none}}
`;
const initials = n => (n || 'Guest').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function bubble(p, i) {
  const el = document.createElement('div'); el.className = 'hqP' + (p.me ? ' me' : ''); el.style.setProperty('--c', p.color || '#f2a541');
  el.style.animationDelay = (-(i * .7) % 3.2) + 's';
  el.innerHTML = `<i>${esc(p.me ? 'You' : p.name)}</i><div class="ph">${p.face ? '' : esc(initials(p.name))}</div>`;
  if (p.face) el.querySelector('.ph').style.backgroundImage = `url("${p.face}")`;
  el.title = p.me ? 'You' : p.name; return el;
}

export function mountTour({ src, title, place = '', me, others, online, onLeave }) {
  if (!document.getElementById('hqTourCss')) { const s = document.createElement('style'); s.id = 'hqTourCss'; s.textContent = CSS; document.head.appendChild(s); }
  const wrap = document.createElement('div'); wrap.className = 'hqTour';
  const fr = document.createElement('iframe'); fr.src = src; fr.title = title + ' 360° tour';
  fr.allow = 'fullscreen; xr-spatial-tracking; gyroscope; accelerometer; autoplay'; fr.allowFullscreen = true;
  wrap.appendChild(fr);
  const bar = document.createElement('div'); bar.className = 'hqTourBar';
  bar.innerHTML = `<div><b>${esc(title)}</b><small>${esc(place)} · real 360° tour by RealEVR · <span class="n">1</span> online</small></div><button type="button">3D studio</button>`;
  const float = document.createElement('div'); float.className = 'hqFloat';
  const back = document.createElement('button'); back.type = 'button'; back.className = 'hqBack'; back.textContent = '↩ Real office tour'; back.style.display = 'none';
  document.body.append(wrap, bar, float, back);
  let key = '';
  const draw = () => {
    const list = [{ me: true, ...(me() || {}) }, ...(others() || [])];
    const k = list.map(p => (p.id || 'me') + (p.face || '') + p.name).join('|');
    bar.querySelector('.n').textContent = Math.max(online?.() || 1, list.length);
    if (k === key) return; key = k; float.replaceChildren(...list.slice(0, 8).map(bubble));
  };
  draw(); const iv = setInterval(draw, 1000);
  const api = {
    visible: true,
    show() { api.visible = true; document.body.classList.add('tourmode'); wrap.style.display = bar.style.display = float.style.display = ''; back.style.display = 'none'; },
    hide() { api.visible = false; document.body.classList.remove('tourmode'); wrap.style.display = bar.style.display = float.style.display = 'none'; back.style.display = ''; onLeave?.(); },
    destroy() { clearInterval(iv); wrap.remove(); bar.remove(); float.remove(); back.remove(); document.body.classList.remove('tourmode'); },
  };
  bar.querySelector('button').onclick = () => api.hide(); back.onclick = () => api.show();
  api.show(); return api;
}
