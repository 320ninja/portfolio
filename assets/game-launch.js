/* Nepal Highway Rush launch: countdown + screenshot switcher */
(() => {
  const GAME_URL = 'https://game.ninja.com.np/';
  const LAUNCH = new Date('2026-12-23T00:00:00+05:45'); // midnight, Nepal time
  const NE_DIGITS = '०१२३४५६७८९';
  const ne = n => String(n).padStart(2, '0').replace(/\d/g, d => NE_DIGITS[d]);

  const count = document.getElementById('glCount');
  const play = document.getElementById('glPlay');
  const heroPill = document.getElementById('heroLaunch');

  function goLive() {
    count.classList.add('live');
    play.classList.remove('soon');
    play.href = GAME_URL; play.target = '_blank'; play.rel = 'noopener';
    play.removeAttribute('aria-disabled');
    play.innerHTML = 'Play now <span class="ne" lang="ne">· अहिले खेल्नुहोस्</span> <i>→</i>';
    if (heroPill) heroPill.querySelector('[data-when]').textContent = 'Out now';
  }

  function tick() {
    const ms = LAUNCH - Date.now();
    if (ms <= 0) { goLive(); return false; }
    const s = Math.floor(ms / 1000);
    const parts = { d: Math.floor(s / 86400), h: Math.floor(s / 3600) % 24, m: Math.floor(s / 60) % 60, s: s % 60 };
    for (const k in parts) {
      const box = count.querySelector(`[data-u="${k}"]`);
      box.querySelector('b').textContent = String(parts[k]).padStart(2, '0');
      box.querySelector('.ne').textContent = ne(parts[k]);
    }
    return true;
  }
  if (count && play) {
    play.addEventListener('click', e => { if (play.classList.contains('soon')) e.preventDefault(); });
    if (tick()) { const t = setInterval(() => { if (!tick()) clearInterval(t); }, 1000); }
  }

  /* screenshots */
  const imgs = [...document.querySelectorAll('.gl-screen img')];
  const thumbs = [...document.querySelectorAll('.gl-thumbs button')];
  const cap = document.getElementById('glCap');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cur = 0, timer;
  function show(i) {
    cur = (i + imgs.length) % imgs.length;
    imgs.forEach((im, j) => im.classList.toggle('on', j === cur));
    thumbs.forEach((b, j) => { b.classList.toggle('on', j === cur); b.setAttribute('aria-pressed', j === cur); });
    cap.innerHTML = `${imgs[cur].dataset.en} <span class="ne" lang="ne">${imgs[cur].dataset.ne}</span>`;
  }
  function auto() { clearInterval(timer); if (!reduce) timer = setInterval(() => show(cur + 1), 4500); }
  thumbs.forEach((b, j) => b.addEventListener('click', () => { show(j); auto(); }));
  if (imgs.length) { show(0); auto(); }
})();
