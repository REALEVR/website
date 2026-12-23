// Patch for index.html / office-preview.html (2026-12-09):
// start screen leads with the gallery, selfie + character look removed,
// Google + phone visible, brochure offered on sign-in and on WhatsApp.
// Usage (in the DirectAdmin tab): window.__patchStart(htmlText) -> {out, missing}
window.__patchStart = function (t) {
  const R = [
    // ---- markup ----
    ['<span class="hq">HQ</span>', '<span class="hq">The Gallery</span>'],
    ['<p>Step inside our studio. Walk the floor, meet other visitors, chat live and see how we put places online — <em>in 3D.</em></p>',
     `<p>Walk our virtual gallery: <b>27 real places</b> we’ve put online, from homes and land to museums and art spaces, hung by category. Click any work to <em>step inside.</em></p>
    <div class="gstrip" aria-hidden="true">
      <figure><img src="/MUSEUM%20OF%20TECHNOLOGY/thumbnail.png" alt=""><figcaption>Museums</figcaption></figure>
      <figure><img src="/CADENZA%20RESIDENCE/thumbnail.png" alt=""><figcaption>Apartments</figcaption></figure>
      <figure><img src="/XENSION%20ART%20SPACE/thumbnail.png" alt=""><figcaption>Art</figcaption></figure>
      <figure><img src="/kiwatule%20land/thumbnail.png" alt=""><figcaption>Land</figcaption></figure>
      <figure><img src="/NIIH/thumbnail.png" alt=""><figcaption>Institutions</figcaption></figure>
    </div>`],
    [/\s*<button type="button" id="faceBtn"[^\n]*<\/button>/, ''],
    [/<input id="nameInput"[^>]*>\s*<details class="more"><summary>Keep in touch \(optional\)<\/summary>\s*<div id="gBtnStart" class="gbtn-wrap"><\/div>\s*<div class="two">.*?<\/div>\s*<\/details>/s,
     `<div id="gBtnStart" class="gbtn-wrap"></div>
        <div class="or" id="gOr">or</div>
        <input id="nameInput" maxlength="40" placeholder="Your name" autocomplete="name">
        <div class="two"><input id="emailInput" type="email" maxlength="120" placeholder="Gmail or email" autocomplete="email"><input id="phoneInput" type="tel" maxlength="20" placeholder="Phone / WhatsApp +256…" autocomplete="tel"></div>
        <small class="bnote">Sign in and we’ll hand you our brochure straight away.</small>`],
    ['<details class="more"><summary>Change your character’s look</summary>', '<details class="more" style="display:none"><summary>Change your character’s look</summary>'],
    ['<button id="startBtn">▶ Enter the HQ</button>', '<button id="startBtn">▶ Enter the gallery</button>'],
    ['<section id="info" aria-label=', `<div class="brochip" id="broChip"><button type="button" id="broBtn">📄 Our brochure</button><a id="waChip" target="_blank" rel="noopener" style="display:none">WhatsApp us</a></div>\n\n<section id="info" aria-label=`],
    // ---- css ----
    ['  /* ---------- Start screen ---------- */', `  /* ---------- Start screen ---------- */
  .gstrip{display:flex;gap:10px;justify-content:center;margin:18px auto 0;max-width:600px}
  .gstrip figure{margin:0;flex:1;background:#f7f4ee;padding:4px 4px 0;box-shadow:0 10px 26px rgba(0,0,0,.45),0 0 0 1px rgba(242,165,65,.25)}
  .gstrip img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;background:#ddd}
  .gstrip figcaption{font:500 9px var(--mono);color:#d98a26;letter-spacing:.14em;text-transform:uppercase;padding:4px 0 5px}
  @media (max-width:560px){ .gstrip figure:nth-child(n+4){display:none} }
  #gOr{display:none} .gbtn-wrap:not(:empty)+#gOr{display:flex}
  .bnote{display:block;color:var(--muted);font-size:11px;margin-top:2px}
  .brochip{position:fixed;right:14px;top:14px;z-index:5;display:none;gap:6px}
  body.tourmode .brochip{display:flex}
  .brochip button,.brochip a{all:unset;cursor:pointer;font:500 10px var(--mono);letter-spacing:.14em;text-transform:uppercase;padding:9px 12px;background:var(--panel);border:1px solid var(--amber);color:var(--amber-2);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
  .brochip a{background:#1f8f4e;border-color:#25d366;color:#fff}
  .broc{display:flex;gap:14px;align-items:center;padding:10px;margin:6px 0 14px;border:1px solid var(--line);text-decoration:none;color:var(--paper);background:rgba(255,255,255,.03)}
  .broc img{width:120px;aspect-ratio:16/10;object-fit:cover;flex:none} .broc b{display:block;font:700 18px var(--display);letter-spacing:.06em;text-transform:uppercase} .broc small{color:var(--muted);font-size:11px}`],
    ['.start h1 .logo{display:block;margin:0 auto;height:clamp(140px,26vh,260px)', '.start h1 .logo{display:block;margin:0 auto;height:clamp(96px,17vh,190px)'],
    // ---- js ----
    ["$('faceBtn').onclick=async()=>{", "if($('faceBtn')) $('faceBtn').onclick=async()=>{"],
    ["startBtn.textContent='▶ Enter the HQ'; }", "startBtn.textContent='▶ Enter the gallery'; }"],
    ["if(ME && ME.help) toast('Reception',`Welcome back, ${ME.name.split(' ')[0]}!`); else panelHelp(); } },2600+ENTER_MS); }",
     "if(ME) panelBrochure(true); else panelHelp(); } },2600+ENTER_MS); }"],
    ['// ---------------- start ----------------', `// ---------------- brochure ----------------
const BROCHURE='https://realevr.com/brochure.html';
function waChatLink(){ const who=(ME&&ME.name)||LOOK.name||''; return waLink(PUB.settings.whatsappNumber,\`Hello RealEVR\${who?', this is '+who:''}. I'd like your brochure and to chat about a project: \${BROCHURE}\`); }
function panelBrochure(first){ const n=PUB.settings.whatsappNumber; const nm=ME&&ME.name?esc(ME.name.split(' ')[0]):'';
  openSheet(\`<div class="kick">RealEVR Technologies · Brochure</div><h2>\${first?'Welcome'+(nm?', '+nm:'')+'! Here’s what we do':'What we do'}</h2>
    <p>Our services, how a project works and some of the places we’ve put online. Keep it, save it as a PDF or share it.</p>
    <a class="broc" href="/brochure.html" target="_blank" rel="noopener"><img src="/MUSEUM%20OF%20TECHNOLOGY/thumbnail.png" alt=""><span><b>RealEVR brochure</b><small>360° tours · 3D scanning · VR/AR · Heritage · Real estate</small></span></a>
    <div class="acts"><a class="cta solid" href="/brochure.html" target="_blank" rel="noopener">Open the brochure</a>\${n?\`<a class="cta" id="bWa" target="_blank" rel="noopener" href="\${esc(waChatLink())}">Chat on WhatsApp</a>\`:''}<button class="cta" id="bOk">Back to the gallery</button></div>\`);
  $('bOk').onclick=closeSheet; if($('bWa')) $('bWa').onclick=()=>track('zone','WhatsApp chat (brochure)'); track('zone','Brochure shown'); }
function paintChip(){ const c=$('waChip'); if(!c) return; const n=PUB.settings.whatsappNumber; c.style.display=n?'':'none';
  if(n){ c.href=waChatLink(); c.onclick=()=>{ track('zone','WhatsApp chat'); setTimeout(()=>panelBrochure(false),400); }; } }
$('broBtn').onclick=()=>panelBrochure(false);

// ---------------- start ----------------`],
    ["function paintWhatsApp(){ const a=$('waBtn'); if(Net.whatsapp){ a.href=Net.whatsapp; a.style.display=''; } else a.style.display='none'; }",
     "function paintWhatsApp(){ const a=$('waBtn'), n=PUB.settings.whatsappNumber; if(n){ a.href=waChatLink(); a.textContent='WhatsApp us'; a.style.display=''; a.onclick=()=>{ track('zone','WhatsApp chat'); setTimeout(()=>panelBrochure(false),400); }; } else if(Net.whatsapp){ a.href=Net.whatsapp; a.style.display=''; } else a.style.display='none'; paintChip(); }"],
  ];
  const missing = []; let out = t;
  for (const [a, b] of R) {
    if (a instanceof RegExp) { if (!a.test(out)) missing.push(String(a).slice(0, 60)); else out = out.replace(a, () => b); }
    else { const i = out.indexOf(a); if (i < 0 || out.indexOf(a, i + 1) >= 0) missing.push(a.slice(0, 60) + (i >= 0 ? ' (dup)' : '')); else out = out.slice(0, i) + b + out.slice(i + a.length); }
  }
  return { out, missing };
};
