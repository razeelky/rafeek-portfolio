(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Film-leader loader ---------- */
  const leader = $('#leader'), num = $('#leaderNum'), ring = $('.leader__ring i');
  let n = 3;
  const finish = () => { leader.classList.add('is-done'); document.body.classList.remove('is-loading'); };
  if (reduced) finish();
  else {
    let deg = 0;
    const spin = setInterval(() => { deg = (deg + 12) % 360; ring.style.setProperty('--a', deg + 'deg'); }, 30);
    const tick = setInterval(() => {
      n--;
      if (n < 1) { clearInterval(tick); clearInterval(spin); finish(); } else num.textContent = n;
    }, 520);
  }

  /* ---------- Cursor ---------- */
  const cur = $('#cursor');
  let cx = 0, cy = 0, tx = 0, ty = 0;
  addEventListener('pointermove', e => { tx = e.clientX; ty = e.clientY; });
  (function loop() {
    cx += (tx - cx) * .22; cy += (ty - cy) * .22;
    cur.style.transform = `translate(${cx + 14}px, ${cy + 14}px)`;
    requestAnimationFrame(loop);
  })();
  document.addEventListener('pointerover', e => cur.classList.toggle('is-hover', !!e.target.closest('[data-cursor="hover"]')));

  /* ---------- Work: playable reels, right on the page ---------- */
  const reelsEl = $('#reels');
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // any instagram.com/reel|p|tv/<id>/ link -> { embed url, clean link }
  const ig = u => {
    const x = String(u).match(/instagram\.com\/(reel|reels|p|tv)\/([\w-]+)/i);
    if (!x) return null;
    const kind = x[1].toLowerCase() === 'reels' ? 'reel' : x[1].toLowerCase();
    const base = `https://www.instagram.com/${kind}/${x[2]}/`;
    return { embed: base + 'embed/', link: base };
  };
  reelsEl.innerHTML = (window.WORK || []).map(w => {
    const i = w.instagram ? ig(w.instagram) : null;
    let media, cls = w.portrait ? 'reel--portrait' : w.landscape ? 'reel--land' : '';
    if (i) {
      media = `<iframe src="${esc(i.embed)}" loading="lazy" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen scrolling="no" title="${esc(w.title)}"></iframe>`;
      if (w.landscape) media = `<div class="reel__inner">${media}</div>`;
    }
    else if (w.src) media = `<video src="${esc(w.src)}" controls muted loop playsinline preload="metadata"></video>`;
    else if (w.embed) { cls = 'reel--wide'; media = `<iframe src="${esc(w.embed)}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="${esc(w.title)}"></iframe>`; }
    else return '';
    return `<figure class="reel ${cls}">
      <div class="reel__frame">${media}</div>
      <figcaption><div><h3>${esc(w.title)}</h3><span class="mono">${esc(w.meta || '')}</span></div>
      ${i ? `<a class="mono" href="${esc(i.link)}" target="_blank" rel="noopener" data-cursor="hover">Instagram ↗</a>` : ''}</figcaption>
    </figure>`;
  }).join('');

  /* carousel controls: arrows, progress bar, counter, "See more" link */
  const prevBtn = $('#reelPrev'), nextBtn = $('#reelNext'), bar = $('#reelBar'), countEl = $('#reelCount');
  const nReels = $$('.reel', reelsEl).length;
  const two = v => String(v).padStart(2, '0');
  const step = () => {
    const c = $('.reel', reelsEl);
    return c ? c.getBoundingClientRect().width + (parseFloat(getComputedStyle(reelsEl).columnGap) || 16) : 300;
  };
  const updateCarousel = () => {
    const max = reelsEl.scrollWidth - reelsEl.clientWidth;
    const thumb = Math.min(100, (reelsEl.clientWidth / reelsEl.scrollWidth) * 100);
    bar.style.width = thumb + '%';
    bar.style.left = (max > 0 ? (reelsEl.scrollLeft / max) * (100 - thumb) : 0) + '%';
    const first = Math.min(nReels, Math.round(reelsEl.scrollLeft / step()) + 1);
    const shown = Math.max(1, Math.round(reelsEl.clientWidth / step()));
    const last = Math.min(nReels, first + shown - 1);
    countEl.textContent = (first === last ? two(first) : `${two(first)}–${two(last)}`) + ` / ${two(nReels)}`;
    prevBtn.disabled = reelsEl.scrollLeft < 4;
    nextBtn.disabled = reelsEl.scrollLeft > max - 4;
  };
  prevBtn.addEventListener('click', () => reelsEl.scrollBy({ left: -step(), behavior: 'smooth' }));
  nextBtn.addEventListener('click', () => reelsEl.scrollBy({ left: step(), behavior: 'smooth' }));
  reelsEl.addEventListener('scroll', updateCarousel, { passive: true });
  addEventListener('resize', updateCarousel);
  updateCarousel();
  const seeMore = $('#seeMore');
  if (window.INSTAGRAM_PROFILE) seeMore.href = window.INSTAGRAM_PROFILE; else seeMore.hidden = true;

  // self-hosted videos autoplay (muted, looped) while on screen
  if (!reduced) $$('.reel video', reelsEl).forEach(v => new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) v.play().catch(() => {}); else v.pause();
  }), { threshold: .5 }).observe(v));

  /* ---------- Scroll reveal ---------- */
  const targets = $$('.section__head, .track, .step, .about__photos, .about__body > *, .big-link, .form, .contact__title');
  targets.forEach(t => t.classList.add('reveal'));
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
  }), { threshold: .12, rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach(el => io.observe(el));

  /* ---------- Playhead, timecode, active scene, nav ---------- */
  const tc = $('#tc'), fill = $('#playheadFill'), sceneEl = $('#sceneName'), nav = $('#nav');
  const scenes = $$('[data-scene]');
  const FPS = 24, TOTAL_SEC = 94; // the page is a 1:34 film
  const pad = v => String(v).padStart(2, '0');
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    fill.style.setProperty('--p', p);
    const f = Math.round(p * TOTAL_SEC * FPS);
    tc.textContent = `00:${pad(Math.floor(f / (FPS * 60)))}:${pad(Math.floor(f / FPS) % 60)}:${pad(f % FPS)}`;
    nav.classList.toggle('is-scrolled', scrollY > 40);
    let cur = scenes[0];
    scenes.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * .5) cur = s; });
    sceneEl.textContent = cur.dataset.scene;
  };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = $('#burger');
  const setMenu = on => {
    document.body.classList.toggle('menu-open', on);
    burger.setAttribute('aria-expanded', on);
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
  };
  burger.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
  $$('#navLinks a, .nav__logo').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  matchMedia('(min-width:721px)').addEventListener('change', e => e.matches && setMenu(false));

  /* ---------- Contact form -> mailto ---------- */
  $('#form').addEventListener('submit', e => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const body = `Hi Rafeek,\n\nName: ${d.name}\nProject: ${d.type}\nDate & location: ${d.when || '-'}\n\n${d.msg}`;
    location.href = `mailto:mohdrafee126@gmail.com?subject=${encodeURIComponent('Project enquiry — ' + d.type)}&body=${encodeURIComponent(body)}`;
  });

  $('#year').textContent = new Date().getFullYear();
})();
