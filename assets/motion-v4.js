/* Motion layer v4: page transitions, project iris, process timeline, nav indicator,
   back-to-top ring, hero aurora, film grain and footer entrance. Loaded after motion-v3.js. */
(function () {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---------- ambient layers ---------- */
  const hero = $('header.hero');
  if (hero && !reduce) {
    const au = document.createElement('div');
    au.className = 'hero-aurora'; au.setAttribute('aria-hidden', 'true');
    au.innerHTML = '<i></i><i></i><i></i>';
    hero.prepend(au);
  }
  if (!reduce) {
    const g = document.createElement('div');
    g.className = 'nj-grain'; g.setAttribute('aria-hidden', 'true');
    document.body.append(g);
  }

  /* ---------- nav: gliding indicator ---------- */
  const links = $('#navLinks');
  if (links && matchMedia('(min-width:861px)').matches) {
    const ind = document.createElement('span');
    ind.className = 'nav-ind'; links.prepend(ind); links.classList.add('has-ind');
    const moveTo = a => {
      if (!a) { ind.style.opacity = 0; return; }
      ind.style.opacity = 1;
      ind.style.width = a.offsetWidth + 'px';
      ind.style.transform = `translateX(${a.offsetLeft}px)`;
    };
    const active = () => $('a.active', links);
    links.addEventListener('pointerover', e => { const a = e.target.closest('a'); if (a) moveTo(a); });
    links.addEventListener('pointerleave', () => moveTo(active()));
    new MutationObserver(() => { if (!links.matches(':hover')) moveTo(active()); })
      .observe(links, { subtree: true, attributes: true, attributeFilter: ['class'] });
    addEventListener('resize', () => moveTo(active()));
  }

  /* ---------- page transition curtain for in-page links ---------- */
  const NAMES = { top: 'Home', about: 'About <em>me</em>', skills: 'What I <em>do</em>', work: 'Selected <em>work</em>', process: 'How I <em>work</em>', contact: 'Let\'s <em>talk</em>' };
  const curtain = document.createElement('div');
  curtain.className = 'pt-curtain'; curtain.setAttribute('aria-hidden', 'true');
  curtain.innerHTML = '<div class="pc-a"></div><div class="pc-b"><div class="pc-label"><span></span></div></div>';
  document.body.append(curtain);
  const label = $('.pc-label span', curtain);
  let busy = false;

  const jumpTo = (target, id) => {
    const root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto';
    const y = id === 'top' ? 0 : target.getBoundingClientRect().top + scrollY - 80;
    scrollTo(0, Math.max(0, y));
    root.style.scrollBehavior = prev;
    history.replaceState(null, '', '#' + id);
  };

  const transitionTo = id => {
    const target = id === 'top' ? document.body : document.getElementById(id);
    if (!target || busy) return false;
    if (reduce) { jumpTo(target, id); return true; }
    busy = true;
    label.innerHTML = NAMES[id] || id;
    curtain.classList.remove('out'); void curtain.offsetWidth; curtain.classList.add('go');
    setTimeout(() => {
      jumpTo(target, id);
      setTimeout(() => {
        curtain.classList.add('out');
        setTimeout(() => { curtain.classList.remove('go', 'out'); busy = false; }, 750);
      }, 260);
    }, 760);
    return true;
  };

  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.closest('.modal')) return;
    const id = a.getAttribute('href').slice(1);
    if (!id || id.includes('/')) return;
    if (transitionTo(id)) e.preventDefault();
  });

  /* ---------- project modal: iris open and close from the clicked card ---------- */
  const modal = $('#modal');
  if (modal && !reduce) {
    const box = $('.modal-box', modal);
    let px = innerWidth / 2, py = innerHeight / 2, closing = false, allow = false;
    document.addEventListener('pointerdown', e => { if (e.target.closest('.work-card')) { px = e.clientX; py = e.clientY; } }, true);
    const setOrigin = () => {
      const r = box.getBoundingClientRect();
      modal.style.setProperty('--ox', clamp(px - r.left, 0, r.width) + 'px');
      modal.style.setProperty('--oy', clamp(py - r.top, 0, r.height) + 'px');
    };
    new MutationObserver(() => {
      if (!modal.hidden && !modal.classList.contains('iris')) {
        modal.classList.remove('iris-out');
        setOrigin(); modal.classList.add('iris');
      } else if (modal.hidden) modal.classList.remove('iris', 'iris-out');
    }).observe(modal, { attributes: true, attributeFilter: ['hidden'] });

    const animateClose = done => {
      if (closing) return;
      closing = true;
      modal.classList.remove('iris'); modal.classList.add('iris-out');
      setTimeout(() => { closing = false; allow = true; done(); allow = false; }, 480);
    };
    modal.addEventListener('click', e => {
      const c = e.target.closest('[data-close]');
      if (!c || allow) return;
      e.stopPropagation();
      animateClose(() => c.click());
    }, true);
    addEventListener('keydown', e => {
      if (e.key !== 'Escape' || modal.hidden || allow) return;
      e.stopPropagation();
      animateClose(() => dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    }, true);
  }

  /* ---------- process: scroll-linked track with a comet and lit steps ---------- */
  const proc = $('#processList');
  const steps = proc ? $$('.step', proc) : [];
  let marks = [];
  if (proc && steps.length) {
    const track = document.createElement('div');
    track.className = 'proc-track'; track.setAttribute('aria-hidden', 'true');
    track.innerHTML = '<i></i>' + steps.map(() => '<s></s>').join('') + '<b></b>';
    proc.prepend(track); proc.classList.add('tracking');
    marks = $$('s', track);
    const placeMarks = () => {
      const vertical = matchMedia('(max-width:640px)').matches;
      /* offsetLeft/Top ignore the entrance transforms, so the marks land where the steps settle */
      steps.forEach((s, i) => {
        marks[i].style.left = vertical ? '' : (s.offsetLeft + 22) / proc.offsetWidth * 100 + '%';
        marks[i].style.top = vertical ? (s.offsetTop + 40) / proc.offsetHeight * 100 + '%' : '';
      });
    };
    placeMarks(); addEventListener('resize', placeMarks);
  }
  const procTick = () => {
    if (!proc || !marks.length) return;
    const r = proc.getBoundingClientRect(), vh = innerHeight;
    if (r.bottom < -vh || r.top > vh * 1.5) return;
    const vertical = matchMedia('(max-width:640px)').matches;
    const p = vertical ? clamp((vh * 0.7 - r.top) / r.height, 0, 1) : clamp((vh * 0.85 - r.top) / (vh * 0.55), 0, 1);
    proc.style.setProperty('--pp', p.toFixed(4));
    marks.forEach((m, i) => {
      const at = vertical ? parseFloat(m.style.top) / 100 : parseFloat(m.style.left) / 100;
      const lit = p >= at - 0.01;
      m.classList.toggle('lit', lit); steps[i].classList.toggle('lit', lit);
    });
  };

  /* ---------- back-to-top ring ---------- */
  const tt = document.createElement('a');
  tt.href = '#top'; tt.className = 'to-top'; tt.setAttribute('aria-label', 'Back to top');
  tt.innerHTML = '<svg class="ring" viewBox="0 0 54 54" aria-hidden="true"><defs><linearGradient id="ttGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5b2e"/><stop offset="1" stop-color="#ff2e7e"/></linearGradient></defs><circle cx="27" cy="27" r="25"/></svg><svg class="arr" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  document.body.append(tt);
  const ttTick = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    tt.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    tt.classList.toggle('show', scrollY > innerHeight * 0.9);
  };

  /* ---------- footer entrance ---------- */
  const footer = $('.footer');
  if (footer) {
    new IntersectionObserver((es, o) => es.forEach(en => { if (en.isIntersecting) { footer.classList.add('f-in'); o.disconnect(); } }), { threshold: 0.05 }).observe(footer);
  }

  /* ---------- section transitions: each section unrolls up from below and folds back as it leaves ---------- */
  const folds = $$('.zoomer');
  const foldTick = () => {
    if (reduce) return;
    const vh = innerHeight, band = vh * 0.6;
    for (const el of folds) {
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const enter = clamp((vh - r.top) / band, 0, 1), leave = clamp(r.bottom / band, 0, 1);
      const ein = 1 - Math.pow(1 - enter, 3), eout = 1 - Math.pow(1 - leave, 3);
      let rot = 0, oy = '50%';
      if (enter < 1) { rot = (1 - ein) * 18; oy = '0%'; }            // hinge at the top: the page lifts up towards you
      else if (leave < 1) { rot = -(1 - eout) * 14; oy = '100%'; }  // hinge at the bottom: the page folds away
      el.style.setProperty('--zr', rot.toFixed(2) + 'deg');
      el.style.setProperty('--zoy', oy);
      el.style.setProperty('--zsh', (Math.abs(rot) / 18).toFixed(3));
    }
  };

  /* ---------- paragraphs and headings: masked wipe-in, headings drift and tighten into place ---------- */
  const paras = $$('.section p, .footer p').filter(p => p.textContent.trim().length > 40 && !p.closest('.skill, .work-card, .step, .t-card, .modal, .form, .sk-slide, .wk-slide'));
  paras.forEach(p => p.classList.add('p-rev'));
  const heads = $$('.section-head .h2, .about-copy .h2, .contact .h2');
  heads.forEach(h => h.classList.add('h-drift'));
  if (reduce) paras.forEach(p => p.classList.add('p-in'));
  // checked by position on scroll: an IntersectionObserver never fires here because the clip-path hides the target
  let waiting = paras.slice();
  const headTick = () => {
    if (reduce) return;
    const vh = innerHeight;
    if (waiting.length) waiting = waiting.filter(p => { const r = p.getBoundingClientRect(); if (r.top < vh * 0.9 && r.bottom > 0) { p.classList.add('p-in'); return false; } return true; });
    heads.forEach(h => {
      const r = h.getBoundingClientRect(); if (r.bottom < -100 || r.top > vh + 100) return;
      const k = clamp((vh * 0.95 - r.top) / (vh * 0.55), 0, 1), e = 1 - Math.pow(1 - k, 3);
      h.style.setProperty('--hx', ((1 - e) * -36).toFixed(1) + 'px');
      h.style.setProperty('--hs', ((1 - e) * 0.06).toFixed(3) + 'em');
    });
  };

  let ticking = false;
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { procTick(); ttTick(); foldTick(); headTick(); ticking = false; }); } };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();
})();
