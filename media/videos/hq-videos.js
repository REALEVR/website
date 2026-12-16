/* RealEVR videos for realevr.com
 * One script tag adds the eight RealEVR videos to the site and keeps them in step with
 * what the visitor is looking at:
 *   - the 3D office zone they are standing in (Estates, Heritage, 360° tours, Reception ...)
 *   - the gallery room they are walking through (Apartments, Museums & heritage ...)
 *   - the page they are on (/estates, /services, /projects/<slug>, /about ...)
 *   - a link that asks for it: realevr.com/?looking=rent (rent, buy, stay, estates, tours,
 *     heritage, family, about)
 * The visitor can always pick another topic in the panel.
 *
 * Use: <script src="https://realevr-phi.vercel.app/media/videos/hq-videos.js" defer></script>
 * Videos and posters load from the same folder as this script, only when needed.
 * Page mode: put <div id="hqv-page"></div> on a page to show the full library inline.
 */
(function () {
  'use strict';
  if (window.__hqVideos) return;
  window.__hqVideos = true;

  var script = document.currentScript || document.querySelector('script[src*="hq-videos.js"]');
  var BASE = (window.HQ_VIDEOS_BASE || (script && script.src ? script.src.replace(/[^/]*$/, '') : '/media/videos/'));

  // ---------------- the library ----------------
  var VIDEOS = {
    rent: { file: 'short-1-estates-for-rent', shape: 'tall', title: 'Homes for rent in Kampala',
      sub: 'Seven homes in Kyanja, Kyebando, Kiwatule, Kisaasi and Kungu Road.',
      link: ['https://estates.realevr.com', 'See them on RealEVR Estates'] },
    sale: { file: 'short-2-estates-for-sale', shape: 'tall', title: 'Homes for sale in Kampala',
      sub: 'Kisaasi, Nakasero and Kira.',
      link: ['https://estates.realevr.com', 'See prices on RealEVR Estates'] },
    stay: { file: 'short-3-estates-short-stays', shape: 'tall', title: 'Short stays in Kampala',
      sub: 'Furnished homes by the night or the week in Buwate, Muyenga and Najjera.',
      link: ['https://estates.realevr.com', 'Book on RealEVR Estates'] },
    homes: { file: 'long-1-estates-kampala-homes', shape: 'wide', title: 'Homes in Kampala: rent, buy or stay',
      sub: 'A two-minute look at the homes on RealEVR Estates this month.',
      link: ['https://estates.realevr.com', 'See every listing'] },
    tours: { file: 'short-4-realevr-360-tours', shape: 'tall', title: '360° virtual tours',
      sub: 'We shoot your space in 360°, stitch it into one walk-through, and you share one link.',
      link: ['/contact', 'Book a tour shoot'] },
    heritage: { file: 'short-5-african-heritage-tours', shape: 'tall', title: 'Uganda’s heritage in 360°',
      sub: 'RealEVR African Heritage Tours: museums and heritage sites, open to visitors and classrooms anywhere.',
      link: ['/contact', 'Talk to us about your site'] },
    family: { file: 'short-6-familytree', shape: 'tall', title: 'Start your family tree',
      sub: 'Ask the elders, write down the names they remember, and keep them together.',
      link: ['https://familytree.floot.app', 'Start free on FamilyTree'] },
    about: { file: 'long-2-realevr-what-we-do', shape: 'wide', title: 'What RealEVR does',
      sub: '360° tours, heritage, homes and family trees, from Kampala.',
      link: ['/services', 'See our services'] }
  };

  // what the visitor is looking for -> videos, best match first
  var TOPICS = [
    ['rent', 'Rent a home', ['rent', 'homes']],
    ['buy', 'Buy a home', ['sale', 'homes']],
    ['stay', 'Short stay', ['stay', 'homes']],
    ['estates', 'Homes', ['homes', 'rent', 'sale', 'stay']],
    ['tours', '360° tours', ['tours', 'about']],
    ['heritage', 'Heritage', ['heritage', 'tours']],
    ['family', 'Family tree', ['family']],
    ['about', 'About RealEVR', ['about', 'tours', 'heritage', 'homes']]
  ];
  var TOPIC = {}; TOPICS.forEach(function (t) { TOPIC[t[0]] = { label: t[1], list: t[2] }; });
  var ALIAS = { sale: 'buy', buying: 'buy', renting: 'rent', rental: 'rent', rentals: 'rent', bnb: 'stay', stays: 'stay',
    homes: 'estates', property: 'estates', 'real-estate': 'estates', tour: 'tours', '360': 'tours', museums: 'heritage',
    familytree: 'family', 'family-tree': 'family', realevr: 'about' };
  function norm(t) { t = String(t || '').toLowerCase().trim(); t = ALIAS[t] || t; return TOPIC[t] ? t : null; }

  // ---------------- context: what is the visitor looking at? ----------------
  // 3D office zone name (as shown in the HUD) -> topic
  function fromZone(name) {
    var z = name.toLowerCase();
    if (/estate|home|propert/.test(z)) return 'estates';
    if (/herit|museum|culture/.test(z)) return 'heritage';
    if (/famil|tree/.test(z)) return 'family';
    if (/360|tour|scan|vr|ar\b|virtual|art|project|service|stud/.test(z)) return 'tours';
    if (/recep|welcome|about|review|ai\b|store|shop/.test(z)) return 'about';
    return null;
  }
  // gallery room (category) -> topic
  function fromCategory(name) {
    var c = name.toLowerCase();
    if (/apartment|real estate|estate|home/.test(c)) return 'estates';
    if (/land|site/.test(c)) return 'buy';
    if (/museum|herit/.test(c)) return 'heritage';
    if (/institution|event|commercial|art|galler/.test(c)) return 'tours';
    return null;
  }
  // page path -> topic
  var HERITAGE_SLUGS = /museum|heritage|ssemagulu|emot|icom|palace/;
  var ESTATE_SLUGS = /apartment|residence|courts|homes|bedroom|bnb|rental|properties|expo-house|pearl|oak-tree|yihai/;
  function fromPath(p) {
    p = p.toLowerCase().replace(/\/+$/, '') || '/';
    if (/^\/estates/.test(p)) return 'estates';
    if (/^\/(family|familytree|kinweb)/.test(p)) return 'family';
    if (/^\/(heritage|museums?)/.test(p)) return 'heritage';
    if (/^\/projects\/./.test(p)) {
      if (HERITAGE_SLUGS.test(p)) return 'heritage';
      if (/land|site-visit|farm|quarry/.test(p)) return 'buy';
      if (ESTATE_SLUGS.test(p)) return 'estates';
      return 'tours';
    }
    if (/^\/(services|projects|industries|art-works|immersive|virtual-tours)/.test(p)) return 'tours';
    if (/^\/(about|reviews|contact|faq|ai-consulting|online-stores)/.test(p) || p === '/') return 'about';
    return null;
  }
  function fromUrl() {
    var q = new URLSearchParams(location.search);
    var t = norm(q.get('looking') || q.get('watch') || q.get('video'));
    if (t) return t;
    var h = location.hash.match(/^#(?:videos?|watch)-?([a-z-]*)$/i);
    if (h) return norm(h[1]) || 'about';
    return null;
  }

  // The HUD shows e.g. "ZONE 06 —Estates—". Find it without depending on the page's classes.
  var zoneEl = null;
  function readZone() {
    if (!zoneEl || !document.contains(zoneEl)) {
      zoneEl = null;
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
        acceptNode: function (n) { return /^\s*ZONE\s*\d+/i.test(n.nodeValue) ? 1 : 3; } });
      var n = w.nextNode(); if (n) zoneEl = n.parentElement;
    }
    if (!zoneEl || !zoneEl.getClientRects().length) return null;
    var txt = zoneEl.textContent.replace(/^\s*ZONE\s*\d+\s*/i, '').replace(/[—–-]/g, ' ').trim();
    return txt || null;
  }
  function readGalleryRoom() {
    var on = document.querySelector('.hqGNav button.on');
    if (!on) return null;
    var nav = on.closest('.hqGNav');
    if (!on.getClientRects().length) return null;
    return on.textContent.trim();
  }

  // ---------------- styles (black and gold, follows the site's colours when present) ----------------
  var css = '' +
    '.hqv-tab{all:unset;box-sizing:border-box;position:fixed;right:0;top:50%;transform:translateY(-50%);z-index:55;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:8px;' +
      'padding:14px 9px;background:rgba(7,8,12,.88);border:1px solid var(--hqv-gold);border-right:0;color:var(--hqv-gold2);' +
      'font:600 11px/1 var(--mono,ui-monospace,monospace);letter-spacing:.16em;text-transform:uppercase;writing-mode:vertical-rl;' +
      'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 8px 30px rgba(0,0,0,.45)}' +
    '.hqv-tab:hover,.hqv-tab:focus-visible{background:var(--hqv-gold);color:#07080c;outline:none}' +
    '.hqv-tab .pl{font-size:10px}' +
    '.hqv-tab.pulse{animation:hqvPulse 1.6s ease 2}' +
    '@keyframes hqvPulse{0%,100%{box-shadow:0 8px 30px rgba(0,0,0,.45)}50%{box-shadow:0 0 0 6px rgba(224,166,58,.35),0 8px 30px rgba(0,0,0,.45)}}' +
    ':root{--hqv-gold:var(--amber,#e0a63a);--hqv-gold2:var(--amber-2,#f3c77a);--hqv-ink:#07080c;--hqv-paper:#f4ede2;--hqv-muted:#a59d90}' +
    '.hqv-drawer{position:fixed;top:0;right:0;bottom:0;z-index:70;width:min(430px,100vw);background:var(--hqv-ink);color:var(--hqv-paper);' +
      'border-left:1px solid rgba(224,166,58,.45);box-shadow:-20px 0 60px rgba(0,0,0,.55);transform:translateX(105%);transition:transform .35s ease;' +
      'display:flex;flex-direction:column;font:400 14px/1.5 var(--body,Inter,system-ui,sans-serif)}' +
    '.hqv-drawer.on{transform:none}' +
    '.hqv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:16px 18px 8px}' +
    '.hqv-kick{font:600 10px var(--mono,ui-monospace,monospace);letter-spacing:.18em;text-transform:uppercase;color:var(--hqv-gold)}' +
    '.hqv-drawer .hqv-head h2{margin:4px 0 0;font:700 20px/1.2 var(--display,Georgia,serif);color:var(--hqv-paper);letter-spacing:.01em}' +
    '.hqv-x{all:unset;cursor:pointer;width:34px;height:34px;display:grid;place-items:center;border:1px solid rgba(244,237,226,.18);color:var(--hqv-paper);font-size:16px;flex:none}' +
    '.hqv-x:hover,.hqv-x:focus-visible{border-color:var(--hqv-gold);color:var(--hqv-gold2)}' +
    '.hqv-chips{display:flex;flex-wrap:wrap;gap:6px;padding:4px 18px 12px}' +
    '.hqv-chips button{all:unset;cursor:pointer;padding:7px 10px;border:1px solid rgba(244,237,226,.18);font:500 11px var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--hqv-paper)}' +
    '.hqv-chips button:hover,.hqv-chips button:focus-visible{border-color:var(--hqv-gold);color:var(--hqv-gold2)}' +
    '.hqv-chips button[aria-pressed=true]{background:var(--hqv-gold);border-color:var(--hqv-gold);color:var(--hqv-ink)}' +
    '.hqv-body{overflow:auto;padding:0 18px 22px;flex:1}' +
    '.hqv-main video{display:block;width:100%;background:#000;border:1px solid rgba(224,166,58,.35)}' +
    '.hqv-main video.tall{aspect-ratio:9/16;max-height:min(64vh,620px);width:auto;max-width:100%;margin:0 auto}' +
    '.hqv-main video.wide{aspect-ratio:16/9}' +
    '.hqv-main h3{margin:12px 0 2px;font:700 17px/1.25 var(--display,Georgia,serif);color:var(--hqv-paper)}' +
    '.hqv-main p{margin:0 0 8px;color:var(--hqv-muted);font-size:13px}' +
    '.hqv-main a.go{display:inline-block;margin-top:2px;padding:9px 13px;background:var(--hqv-gold);color:var(--hqv-ink);text-decoration:none;font:600 12px var(--mono,ui-monospace,monospace);letter-spacing:.08em;text-transform:uppercase}' +
    '.hqv-more{margin-top:18px}' +
    '.hqv-all{display:inline-block;margin-top:18px;color:var(--hqv-gold2);font:600 11px var(--mono,ui-monospace,monospace);letter-spacing:.1em;text-transform:uppercase}' +
    '.hqv-more h4{margin:0 0 8px;font:600 10px var(--mono,ui-monospace,monospace);letter-spacing:.18em;text-transform:uppercase;color:var(--hqv-gold)}' +
    '.hqv-row{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}' +
    '.hqv-card{all:unset;cursor:pointer;display:block;background:#11131a;border:1px solid rgba(244,237,226,.12)}' +
    '.hqv-card:hover,.hqv-card:focus-visible{border-color:var(--hqv-gold)}' +
    '.hqv-card img{display:block;width:100%;aspect-ratio:9/12;object-fit:cover}' +
    '.hqv-card span{display:block;padding:6px 7px 8px;font:500 11px/1.3 var(--body,system-ui,sans-serif);color:var(--hqv-paper)}' +
    '.hqv-strip{margin:22px 0 26px;padding:16px;border:1px solid rgba(224,166,58,.35);background:rgba(7,8,12,.6);color:var(--hqv-paper)}' +
    '.hqv-strip .hqv-kick{margin-bottom:10px}' +
    '.hqv-strip .hqv-grid{display:flex;gap:14px;overflow-x:auto;padding-bottom:4px}' +
    '.hqv-strip figure{margin:0;flex:none;width:200px}' +
    '.hqv-strip figure.wide{width:min(420px,80vw)}' +
    '.hqv-strip video{display:block;width:100%;background:#000;border:1px solid rgba(224,166,58,.3)}' +
    '.hqv-strip figure:not(.wide) video{aspect-ratio:9/16}.hqv-strip figure.wide video{aspect-ratio:16/9}' +
    '.hqv-strip figcaption{margin-top:6px;font:600 13px/1.3 var(--body,system-ui,sans-serif);color:var(--hqv-paper)}' +
    '.hqv-strip figcaption a{display:block;margin-top:3px;font:500 11px var(--mono,ui-monospace,monospace);letter-spacing:.06em;text-transform:uppercase;color:var(--hqv-gold2)}' +
    '.hqv-strip .all{all:unset;cursor:pointer;margin-top:10px;display:inline-block;font:600 11px var(--mono,ui-monospace,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--hqv-gold2);border-bottom:1px solid currentColor}' +
    '#hqv-page .hqv-drawer{position:static;transform:none;width:auto;box-shadow:none;border:1px solid rgba(224,166,58,.35);min-height:70vh}' +
    '@media (max-width:640px){.hqv-tab{top:auto;bottom:150px;padding:12px 8px}.hqv-strip figure{width:160px}}' +
    '@media (prefers-reduced-motion:reduce){.hqv-drawer{transition:none}.hqv-tab.pulse{animation:none}}';

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function src(v) { return BASE + v.file + '.mp4'; }
  function poster(v) { return BASE + v.file + '.jpg'; }
  function videoTag(v, cls) {
    return '<video class="' + (cls || v.shape) + '" controls playsinline preload="none" poster="' + esc(poster(v)) + '" src="' + esc(src(v)) + '" aria-label="' + esc(v.title) + '"></video>';
  }
  function linkTag(v, cls) {
    var ext = /^https?:/.test(v.link[0]);
    return '<a class="' + cls + '" href="' + esc(v.link[0]) + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + esc(v.link[1]) + '</a>';
  }

  // ---------------- the panel ----------------
  var state = { topic: 'about', auto: true, current: null, lastContext: null };
  var drawer, tab, chips, body;

  function build(inPage) {
    document.head.appendChild(el('style', { id: 'hqv-css' }, css));
    drawer = el('aside', { class: 'hqv-drawer', role: inPage ? 'region' : 'dialog', 'aria-label': 'RealEVR videos', 'aria-hidden': inPage ? 'false' : 'true' });
    drawer.innerHTML = '<div class="hqv-head"><div><div class="hqv-kick">RealEVR videos</div><h2>What are you looking for?</h2></div>' +
      (inPage ? '' : '<button class="hqv-x" type="button" aria-label="Close videos">✕</button>') + '</div>' +
      '<div class="hqv-chips" role="group" aria-label="Pick a topic"></div><div class="hqv-body"></div>';
    chips = drawer.querySelector('.hqv-chips'); body = drawer.querySelector('.hqv-body');
    TOPICS.forEach(function (t) {
      var b = el('button', { type: 'button', 'data-t': t[0], 'aria-pressed': 'false' }); b.textContent = t[1]; chips.appendChild(b);
    });
    chips.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      state.auto = false; setTopic(b.getAttribute('data-t'), true);
    });
    body.addEventListener('click', function (e) {
      var c = e.target.closest('.hqv-card'); if (!c) return;
      play(c.getAttribute('data-v'), true);
    });
    if (inPage) { inPage.appendChild(drawer); return; }
    drawer.querySelector('.hqv-x').onclick = close;
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drawer.classList.contains('on')) close(); });
    document.body.appendChild(drawer);
    tab = el('button', { type: 'button', class: 'hqv-tab', 'aria-label': 'Watch RealEVR videos' }, '<span class="pl">▶</span><span class="tx">Videos</span>');
    tab.onclick = open;
    document.body.appendChild(tab);
  }
  function open() {
    drawer.classList.add('on'); drawer.setAttribute('aria-hidden', 'false');
    if (tab) tab.style.display = 'none';
    var x = drawer.querySelector('.hqv-x'); if (x) x.focus({ preventScroll: true });
  }
  function close() {
    drawer.classList.remove('on'); drawer.setAttribute('aria-hidden', 'true');
    drawer.querySelectorAll('video').forEach(function (v) { v.pause(); });
    if (tab) { tab.style.display = ''; tab.focus({ preventScroll: true }); }
  }
  function render() {
    var t = TOPIC[state.topic];
    chips.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-t') === state.topic)); });
    var main = VIDEOS[state.current] || VIDEOS[t.list[0]];
    var html = '<div class="hqv-main">' + videoTag(main) + '<h3>' + esc(main.title) + '</h3><p>' + esc(main.sub) + '</p>' + linkTag(main, 'go') + '</div>';
    var pageLink = '<a class="hqv-all" href="' + esc(BASE) + '#' + (state.current || t.list[0]) + '">All videos, with details</a>';
    var related = t.list.filter(function (id) { return VIDEOS[id] !== main; });
    var others = Object.keys(VIDEOS).filter(function (id) { return VIDEOS[id] !== main && related.indexOf(id) < 0; });
    function cards(ids) {
      return '<div class="hqv-row">' + ids.map(function (id) {
        var v = VIDEOS[id];
        return '<button type="button" class="hqv-card" data-v="' + id + '"><img loading="lazy" alt="" src="' + esc(poster(v)) + '"><span>' + esc(v.title) + '</span></button>';
      }).join('') + '</div>';
    }
    if (related.length) html += '<div class="hqv-more"><h4>Also for you</h4>' + cards(related) + '</div>';
    if (others.length) html += '<div class="hqv-more"><h4>More from RealEVR</h4>' + cards(others) + '</div>';
    if (!document.getElementById('hqv-page')) html += pageLink;
    body.innerHTML = html;
  }
  function play(id, start) {
    state.current = id; render();
    if (start) { var v = body.querySelector('.hqv-main video'); if (v) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } }
    body.scrollTop = 0;
  }
  function setTopic(t, userPicked) {
    t = norm(t); if (!t) return;
    var changed = t !== state.topic;
    state.topic = t; state.current = TOPIC[t].list[0];
    if (drawer) {
      var playing = drawer.querySelector('.hqv-main video'); playing = playing && !playing.paused && !userPicked;
      if (!playing || userPicked) render(); else state.pending = true;
    }
    if (tab && changed && !userPicked) {
      tab.querySelector('.tx').textContent = 'Videos · ' + TOPIC[t].label;
      tab.classList.remove('pulse'); void tab.offsetWidth; tab.classList.add('pulse');
    }
  }

  // ---------------- inline video strips on the site's pages ----------------
  function strip(topic, heading) {
    var t = TOPIC[topic]; if (!t) return null;
    var ids = t.list.slice(0, topic === 'about' ? 1 : 3);
    ids.forEach(function (id) { shown[id] = 1; });
    var s = el('section', { class: 'hqv-strip', 'aria-label': 'Videos: ' + t.label });
    s.innerHTML = '<div class="hqv-kick">' + esc(heading || 'Watch') + '</div><div class="hqv-grid">' + ids.map(function (id) {
      var v = VIDEOS[id];
      return '<figure class="' + (v.shape === 'wide' ? 'wide' : '') + '">' + videoTag(v, ' ') + '<figcaption>' + esc(v.title) + linkTag(v, '') + '</figcaption></figure>';
    }).join('') + '</div>' + (tab ? '<button type="button" class="all" data-t="' + topic + '">All RealEVR videos</button>' : '');
    var all = s.querySelector('.all'); if (all) all.onclick = function () { state.auto = false; setTopic(topic, true); open(); };
    return s;
  }
  // Subpages: one strip after the page's introduction. The 3D home page's text version: a strip under each matching heading.
  var HEADS = [[/estates|homes|property/i, 'estates', 'Homes on RealEVR Estates'], [/heritage|museum/i, 'heritage', 'Heritage in 360°'],
    [/360|virtual tour/i, 'tours', 'See a 360° tour shoot'], [/famil/i, 'family', 'FamilyTree']];
  // pages that get an inline strip (contact, FAQ and similar pages keep only the side tab)
  var INLINE = /^\/(estates|services|projects|about|industries|art-works|heritage|museums?)(\/|$)/i;
  // Search engines that run scripts read VideoObject data for the videos a page shows.
  var shown = {};
  function addStructuredData() {
    var ids = Object.keys(shown); if (!ids.length || !window.fetch) return;
    fetch(BASE + 'videos-ld.json').then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      if (!d) return;
      var list = ids.map(function (k) { var v = d[k]; if (!v) return null; v = JSON.parse(JSON.stringify(v)); delete v.publisher; v['@context'] = 'https://schema.org'; return v; }).filter(Boolean);
      if (!list.length) return;
      var s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'hqv-ld'; s.textContent = JSON.stringify(list); document.head.appendChild(s);
    }).catch(function () {});
  }
  function inline(pageTopic) {
    var info = document.querySelector('[aria-label^="About RealEVR"]');
    if (info) {
      var used = {};
      info.querySelectorAll('h2').forEach(function (h) {
        HEADS.some(function (m) {
          if (!m[0].test(h.textContent) || used[m[1]]) return false;
          used[m[1]] = 1; var p = h.nextElementSibling; var s = strip(m[1], m[2]);
          (p && p.tagName === 'P' ? p : h).insertAdjacentElement('afterend', s); return true;
        });
      });
      var h1 = info.querySelector('h1'); if (h1 && !used.about) { var p1 = h1.nextElementSibling; (p1 && p1.tagName === 'P' ? p1 : h1).insertAdjacentElement('afterend', strip('about', 'What RealEVR does')); }
      return;
    }
    if (!pageTopic) return;
    var main = document.querySelector('main'); if (!main) return;
    var h = main.querySelector('h1'); if (!h) return;
    var after = h.nextElementSibling && h.nextElementSibling.tagName === 'P' ? h.nextElementSibling : h;
    var label = { rent: 'Homes for rent', buy: 'Homes for sale', stay: 'Short stays', estates: 'Homes on RealEVR Estates', tours: 'See a 360° tour shoot',
      heritage: 'Heritage in 360°', family: 'FamilyTree', about: 'What RealEVR does' }[pageTopic];
    after.insertAdjacentElement('afterend', strip(pageTopic, label));
  }

  // ---------------- keep in step with the visitor ----------------
  function context() {
    return (function () { var z = readZone(); return z && fromZone(z); })() ||
      (function () { var c = readGalleryRoom(); return c && fromCategory(c); })() || fromPath(location.pathname) || 'about';
  }
  function tick() {
    var c = context();
    if (c !== state.lastContext) { state.lastContext = c; state.auto = true; setTopic(c, false); }
    if (state.pending) { var v = drawer.querySelector('.hqv-main video'); if (!v || v.paused) { state.pending = false; render(); } }
  }

  function start() {
    var page = document.getElementById('hqv-page');
    if (page) { build(page); var t0 = fromUrl() || 'about'; state.lastContext = t0; setTopic(t0, true); render(); return; }
    build(null);
    var asked = fromUrl(); state.lastContext = context();
    setTopic(asked || state.lastContext, true); render();
    if (asked) open();
    try { if (document.querySelector('[aria-label^="About RealEVR"]')) inline(null); else if (INLINE.test(location.pathname)) inline(fromPath(location.pathname)); addStructuredData(); } catch (e) { /* never break the page */ }
    setInterval(tick, 1200);
    window.addEventListener('hashchange', function () { var t = fromUrl(); if (t) { setTopic(t, true); open(); } });
  }
  window.HQVideos = { open: function (t) { if (t) { state.auto = false; setTopic(t, true); } open(); }, topics: TOPICS.map(function (t) { return t[0]; }) };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
