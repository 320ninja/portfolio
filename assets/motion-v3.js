/* Motion layer v3: transitions adapted from the Nepal Yatra build. Loaded after main.js. */
(() => {
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
/* piecewise linear map of p (0..1) through [0, .5, 1] stops */
const tri = (p, [a, b, c]) => p < .5 ? lerp(a, b, p / .5) : lerp(b, c, (p - .5) / .5);

/* ---------- prayer flags: one straight string just under the nav ---------- */
(function prayerFlags() {
  const hero = $('header.hero'), nav = $('#nav'); if (!hero) return;
  const colours = ['#2d5bd8', '#e9edf5', '#d01020', '#1f8a4c', '#f2b705'];
  const wrap = document.createElement('div');
  wrap.className = 'prayer-flags'; wrap.setAttribute('aria-hidden', 'true');
  hero.insertBefore(wrap, $('.hero-inner', hero));
  let lastW = 0;
  const build = () => {
    const W = hero.clientWidth; if (W === lastW) return; lastW = W;
    const s = W < 700 ? 0.72 : 1;                       // flag size in px: 28x36 on desktop, ~20x26 on phones
    const top = 3, n = Math.max(8, Math.round(W / (40 * s)));
    let g = '';
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * W / n;
      g += `<g transform="translate(${x.toFixed(1)} ${top}) scale(${s})"><rect x="-14" y="2" width="28" height="36" rx="1.5" fill="${colours[i % 5]}" fill-opacity=".62" style="--fd:${(2.6 + (i % 5) * .35).toFixed(2)}s;--fdl:${((i % 8) * .12).toFixed(2)}s"/></g>`;
    }
    const H = Math.ceil(top + 42 * s);
    wrap.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><line x1="0" y1="${top}" x2="${W}" y2="${top}" stroke="#c9d1e3" stroke-opacity=".4" stroke-width="1.5"/>${g}</svg>`;
  };
  // hang the string right at the bottom edge of the nav
  const place = () => { if (nav) wrap.style.top = (nav.offsetTop + nav.offsetHeight) + 'px'; };   // nav is fixed; the hero starts at the top of the page
  build(); place();
  addEventListener('resize', () => { build(); place(); });
  addEventListener('load', place);
})();

/* ---------- scroll-pinned 3D sliders ----------
   Chrome only lets a page cancel scrolling at the very start of a gesture, so "catching" a continuous
   trackpad or wheel scroll mid-way is impossible. Instead each slider section pins on screen
   (position: sticky) for a stretch of extra scroll, and that scroll drives the cards: you scroll through
   every card first, and only after the last one does the page move on. Works the same for mouse wheel,
   trackpad, touch, scrollbar and keyboard. Buttons / swipe / dots still work and move the scroll with them.
   After 2 s without input the slider steps on by itself (it stops at the last card). */
const autoDeck = () => {};                                   // auto-advance is handled per pinned slider below
let wheelDeckNow = null;                                     // kept for older code paths; no wheel capture any more
const pinned = [];
const wheelDeck = (el, cur, count, go, stepVh) => {
  const section = el.closest('section'); if (!section) return;
  const pin = section.querySelector(':scope > .container'); if (!pin) return;
  const spacer = document.createElement('div'); spacer.className = 'deck-spacer'; spacer.setAttribute('aria-hidden', 'true');
  pin.after(spacer); section.classList.add('deck-pinned'); pin.classList.add('deck-pin');
  pinned.push({ section, pin, spacer, el, cur, count, go, step: stepVh || 45, top: 0, extra: 0, synced: -1, hover: false });
};
let lastInput = 0, selfScrollUntil = 0;
addEventListener('scroll', () => { if (performance.now() > selfScrollUntil) lastInput = performance.now(); }, { passive: true });   // scrollbar / keys count as the visitor too
['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, () => lastInput = performance.now(), { passive: true }));
const pinLayout = () => {
  const vh = innerHeight;
  pinned.forEach(d => {
    const n = d.count(), h = d.pin.offsetHeight;
    d.top = h <= vh - 40 ? Math.round((vh - h) / 2) : Math.round(vh - h - 20);   // centre it, or keep its bottom on screen if taller
    d.extra = Math.max(0, n - 1) * d.step * vh / 100;
    d.pin.style.top = d.top + 'px';
    d.spacer.style.height = d.extra + 'px';
  });
};
// where the scroll says we are inside a pinned slider: 0..1, or null when it is not pinned right now
const pinProgress = d => {
  if (!d.extra) return null;
  const natural = d.spacer.getBoundingClientRect().top - d.pin.offsetHeight;  // where the pin's top would be if it were not stuck
  return Math.max(0, Math.min(1, (d.top - natural) / d.extra));
};
const pinSync = () => {
  pinned.forEach(d => {
    const n = d.count(); if (n < 2) return;
    if (d.lastN !== n) { d.lastN = n; pinLayout(); }
    const r = d.section.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
    const p = pinProgress(d); if (p === null) return;
    const k = Math.round(p * (n - 1));
    if (d.cur() !== d.synced && d.synced !== -1 && d.cur() !== k) {
      // the card was changed by a button, swipe, dot or auto-advance: move the scroll to match it (nothing visible moves)
      const want = d.cur() / (n - 1) * d.extra, now = p * d.extra;
      selfScrollUntil = performance.now() + 120;
      scrollBy({ top: want - now, behavior: 'instant' });
      d.synced = d.cur(); return;
    }
    if (k !== d.cur()) d.go(k);
    d.synced = k;
  });
};
addEventListener('scroll', pinSync, { passive: true });
addEventListener('resize', () => { pinLayout(); pinSync(); });
addEventListener('load', () => { pinLayout(); pinSync(); });
setInterval(() => {                                          // catch button / swipe changes even without scrolling, and auto-advance
  pinSync();
  if (reduce || document.hidden || performance.now() - lastInput < 2000) return;
  pinned.forEach(d => {
    const n = d.count(), p = pinProgress(d);
    const r = d.pin.getBoundingClientRect();
    const stuck = p !== null && Math.abs(r.top - d.top) < 2;
    if (!stuck || d.hover || d.cur() >= n - 1) return;
    if (!d.nextAuto) d.nextAuto = performance.now() + 2000;
    if (performance.now() >= d.nextAuto) { d.go(d.cur() + 1); d.nextAuto = performance.now() + 2000; }
  });
}, 150);
setTimeout(() => pinned.forEach(d => {
  d.el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') d.hover = true; });
  d.el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') d.hover = false; });
}), 0);

/* ---------- skills: swipeable 3D coverflow carousel ---------- */
(function skillsCarousel() {
  const stage = $('#skillsGrid'), box = $('#skCarousel'), dotsBox = $('#skDots'); if (!stage || !box) return;
  const cards = $$('.skill', stage); if (!cards.length) return;
  const n = cards.length;
  // each card gets a slide wrapper that carries the 3D position; the card keeps its own hover/tilt effects
  const slides = cards.map((c, k) => { const w = document.createElement('div'); w.className = 'sk-slide'; w.dataset.k = k; w.setAttribute('role', 'group'); w.setAttribute('aria-roledescription', 'slide'); w.setAttribute('aria-label', `${k + 1} of ${n}`); c.before(w); w.appendChild(c); return w; });
  dotsBox.innerHTML = cards.map((c, k) => `<button type="button" role="tab" aria-label="${(c.querySelector('h3') || {}).textContent || 'Skill ' + (k + 1)}"></button>`).join('');
  const dots = $$('button', dotsBox);
  let cur = 0;
  const fit = () => { stage.style.height = (cards[cur] || cards[0]).offsetHeight + 'px'; };   // hug the front card, so no empty band under it
  const layout = () => {
    slides.forEach((s, k) => {
      let d = k - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const ad = Math.abs(d), v = s.querySelector('video');
      s.style.setProperty('--d', Math.max(-3, Math.min(3, d))); s.style.setProperty('--ad', Math.min(3, ad));
      s.style.zIndex = 20 - ad; s.classList.toggle('on', d === 0); s.setAttribute('aria-hidden', d !== 0);
      s.inert = d !== 0;
      if (v) { if (d === 0 && !reduce) v.play().catch(() => {}); else v.pause(); }
    });
    dots.forEach((d, k) => { d.classList.toggle('on', k === cur); d.setAttribute('aria-selected', k === cur); });
    fit();
  };
  const go = k => { cur = (k + n) % n; layout(); };
  $('.sk-prev', box).onclick = () => go(cur - 1);
  $('.sk-next', box).onclick = () => go(cur + 1);
  dots.forEach((d, k) => d.onclick = () => go(k));
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
  // swipe / drag, and click a side card to bring it to the front
  let x0 = null, moved = false;
  stage.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  stage.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  const end = e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1)); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', () => x0 = null);
  box.addEventListener('click', e => { const s = e.target.closest('.sk-slide'); if (s && !s.classList.contains('on') && !moved) { const d = +getComputedStyle(s).getPropertyValue('--d'); go(cur + Math.sign(d)); } }, true);
  // the cards reveal on scroll individually; inside the carousel reveal them all together
  new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { cards.forEach(c => c.classList.add('in')); o.disconnect(); } }, { threshold: .15 }).observe(box);
  wheelDeck(box, () => cur, () => n, go, 30);
  autoDeck(box, () => go(cur + 1));
  box.classList.add('ready');
  layout(); fit();
  addEventListener('resize', fit); addEventListener('load', fit); document.fonts && document.fonts.ready.then(fit);
})();

/* ---------- selected work: 3D coverflow that follows the category filters ---------- */
(function workCarousel() {
  const stage = $('#workGrid'), box = $('#wkCarousel'), dotsBox = $('#wkDots'), count = $('#wkCount'); if (!stage || !box) return;
  const cards = $$('.work-card', stage); if (!cards.length) return;
  const slides = cards.map(c => { const w = document.createElement('div'); w.className = 'wk-slide'; c.before(w); w.appendChild(c); return w; });
  let list = [], cur = 0, moved = false;
  const visible = () => slides.filter(s => !s.firstElementChild.classList.contains('hidden'));
  const fit = () => { const h = Math.max(...list.map(s => s.firstElementChild.offsetHeight), 300); stage.style.height = h + 'px'; };
  const layout = () => {
    const n = list.length;
    slides.forEach(s => { if (!list.includes(s)) { s.style.display = 'none'; s.classList.remove('on'); } });
    list.forEach((s, k) => {
      let d = k - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      const ad = Math.abs(d), card = s.firstElementChild;
      s.style.display = ''; s.style.setProperty('--d', Math.max(-3, Math.min(3, d))); s.style.setProperty('--ad', Math.min(3, ad));
      s.style.zIndex = 30 - ad; s.classList.toggle('on', d === 0);
      card.tabIndex = d === 0 ? 0 : -1; card.setAttribute('aria-hidden', d !== 0);
      card.classList.add('in');
    });
    dotsBox.innerHTML = list.map((_, k) => `<button type="button" class="${k === cur ? 'on' : ''}" data-k="${k}" tabindex="-1"></button>`).join('');
    const t = list[cur] && list[cur].querySelector('h3');
    count.textContent = n ? `${cur + 1} of ${n}${t ? ' · ' + t.textContent.replace(/^\d+\s*·\s*/, '') : ''}` : '';
  };
  const go = k => { const n = list.length; if (!n) return; cur = (k + n) % n; layout(); };
  const refresh = () => { list = visible(); cur = 0; layout(); fit(); };
  $('.wk-prev', box).onclick = () => go(cur - 1);
  $('.wk-next', box).onclick = () => go(cur + 1);
  dotsBox.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.k); });
  stage.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } });
  let x0 = null;
  stage.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  stage.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  stage.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) go(cur + (dx < 0 ? 1 : -1)); });
  stage.addEventListener('pointercancel', () => x0 = null);
  // a drag must not open the project, and a side card comes to the front instead of opening
  stage.addEventListener('click', e => {
    const s = e.target.closest('.wk-slide'); if (!s) return;
    if (moved || !s.classList.contains('on')) { e.stopPropagation(); e.preventDefault(); if (!moved) go(list.indexOf(s)); }
  }, true);
  // main.js filters toggle .hidden on the cards; rebuild the deck after it has run
  $('#filters') && $('#filters').addEventListener('click', () => setTimeout(refresh, 0));
  addEventListener('resize', fit); addEventListener('load', fit); document.fonts && document.fonts.ready.then(fit);
  wheelDeck(box, () => cur, () => list.length, go, 22);
  autoDeck(box.parentElement, () => go(cur + 1));   // includes the dots and count under the slider
  box.classList.add('ready');
  refresh();
})();

/* ---------- drawn rule under the marquee ---------- */
const marquee = $('.marquee');
if (marquee) { const r = document.createElement('div'); r.className = 'draw-rule'; r.setAttribute('aria-hidden', 'true'); marquee.after(r); }

/* ---------- skill hover wash ---------- */
$$('.skill').forEach(s => s.insertAdjacentHTML('afterbegin', '<span class="wash" aria-hidden="true"></span>'));

/* ---------- one-shot reveals: rule + footer wordmark ---------- */
const footBig = $('.foot-big');
if (footBig && !reduce) footBig.classList.add('spin-wait');
const once = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); e.target.classList.remove('spin-wait'); once.unobserve(e.target);
}), { threshold: .3 });
$$('.draw-rule,.foot-big').forEach(el => once.observe(el));

/* ---------- testimonials: neighbours swing away in 3D ---------- */
(function testimonials3d() {
  // Testimonials as the same 3D coverflow as the skills. main.js still drives which one is active
  // (arrows, dots, autoplay); here we only lay the cards out in depth and add swipe / click-a-side-card.
  const wrap = $('.t-wrap'), track = $('#tTrack'), dots = $('#tDots'); if (!wrap || !track || !dots) return;
  const cards = $$('.t-card', track), n = cards.length; if (!n) return;
  wrap.classList.add('t-cf');
  cards.forEach(c => { if (!c.querySelector('.t-stars')) c.insertAdjacentHTML('afterbegin', '<div class="t-stars" aria-label="5 out of 5 stars">★★★★★</div>'); });
  const active = () => Math.max(0, $$('i', dots).findIndex(d => d.classList.contains('on')));
  const fit = () => { track.style.height = Math.max(...cards.map(c => c.offsetHeight)) + 'px'; };
  const sync = () => {
    const k = active();
    cards.forEach((c, i) => {
      let d = i - k; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
      c.style.setProperty('--d', d); c.style.setProperty('--ad', Math.abs(d)); c.style.zIndex = 20 - Math.abs(d);
      c.classList.toggle('on', d === 0); c.setAttribute('aria-hidden', d !== 0);
    });
  };
  sync(); fit(); new MutationObserver(sync).observe(dots, { attributes: true, subtree: true, attributeFilter: ['class'] });
  addEventListener('resize', fit); addEventListener('load', fit); document.fonts && document.fonts.ready.then(fit);
  const step = dir => (dir > 0 ? $('#tNext') : $('#tPrev')).click();
  let x0 = null, moved = false;
  track.addEventListener('pointerdown', e => { x0 = e.clientX; moved = false; });
  track.addEventListener('pointermove', e => { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  track.addEventListener('pointerup', e => { if (x0 === null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 45) step(dx < 0 ? 1 : -1); });
  autoDeck(wrap.parentElement, () => $('#tNext').click());   // 2 s instead of main.js's 6.5 s (each step resets main.js's own timer)
  wheelDeck(wrap, active, () => n, k => { const d = dots.querySelector(`i[data-i="${k}"]`); d && d.click(); }, 30);
  track.addEventListener('pointercancel', () => x0 = null);
  track.addEventListener('click', e => { const c = e.target.closest('.t-card'); if (c && !c.classList.contains('on') && !moved) step(Math.sign(+c.style.getPropertyValue('--d'))); });
})();

if (reduce) return;

/* ---------- scroll-driven: showreel window + skill shear ---------- */
const reel = $('#reel'), desk = matchMedia('(min-width: 861px)');
const skillsSec = null, skills = [];   // skills are a 3D carousel now (see skillsCarousel below), no scroll shear
const setReelMode = () => reel && reel.classList.toggle('expand', desk.matches);
setReelMode(); desk.addEventListener('change', () => { setReelMode(); tick(); });

function tick() {
  const vh = innerHeight;
  if (reel && reel.classList.contains('expand')) {
    const r = reel.getBoundingClientRect();
    // 0 when the section's top reaches the top of the viewport, 1 when the sticky part ends
    const p = clamp(-r.top / (r.height - vh), 0, 1), k = clamp(p / .6, 0, 1), e = 1 - Math.pow(1 - k, 3);
    const f = r.top > 0 ? 0 : e; // before the pin, stay as a small window
    reel.style.setProperty('--clip', `inset(${lerp(20, 0, f).toFixed(2)}% ${lerp(26, 0, f).toFixed(2)}% ${lerp(20, 0, f).toFixed(2)}% ${lerp(26, 0, f).toFixed(2)}% round ${lerp(28, 0, f).toFixed(1)}px)`);
    reel.style.setProperty('--uy', `${lerp(-24, 0, f).toFixed(1)}vh`);
    reel.style.setProperty('--mo', clamp((k - .55) / .3, 0, 1).toFixed(2));
  }
  if (skillsSec && desk.matches) {
    const r = skillsSec.getBoundingClientRect();
    const p = clamp((vh - r.top) / (vh + r.height), 0, 1);
    skills.forEach((s, i) => {
      const col = i % 2;
      s.style.setProperty('--shear', tri(p, [[90, 30][col], 0, [-30, -70][col]]).toFixed(1) + 'px');
      s.style.setProperty('--shr', tri(p, [[-3, 2.5][col], 0, [1.5, -2][col]]).toFixed(2) + 'deg');
    });
  } else skills.forEach(s => { s.style.removeProperty('--shear'); s.style.removeProperty('--shr'); });
}
/* ---------- cinematic zoom between page sections ----------
   Each container zooms in from 0.92 as it scrolls into view and zooms back out as it leaves.
   Sections that pin with position:sticky (the globe) are left alone, because a transform would break the pin. */
pinLayout(); pinSync();
const zoomers = $$('header.hero, .reel, section.section, .footer, .deck-pin').filter(el => !el.matches('.globe-journey, .deck-pinned'));
zoomers.forEach(el => el.classList.add('zoomer'));
const zoomTick = () => {
  const vh = innerHeight, band = vh * 0.55;
  for (const el of zoomers) {
    const r = el.getBoundingClientRect();
    if (r.bottom < -vh || r.top > vh * 2) continue;
    const enter = clamp((vh - r.top) / band, 0, 1);          // 0 while still below the fold, 1 once well inside
    const leave = clamp(r.bottom / band, 0, 1);              // drops to 0 as the bottom edge scrolls off the top
    const k = Math.min(enter, leave), e = 1 - Math.pow(1 - k, 3);
    el.style.setProperty('--zs', (0.97 + 0.03 * e).toFixed(4));
    el.style.setProperty('--zo', (0.6 + 0.4 * e).toFixed(3));
    el.style.setProperty('--zy', ((1 - e) * (r.top > 0 ? 12 : -12)).toFixed(1) + 'px');
  }
};

let ticking = false;
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { tick(); zoomTick(); ticking = false; }); } }, { passive: true });
addEventListener('resize', zoomTick);
zoomTick();
addEventListener('resize', tick);
tick();
})();
