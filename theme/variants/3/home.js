(() => {
  const { $, $$, calm, clamp, ease, track } = movi, day = $('#day'), box = $('.day-in'), says = $$('.day-say');
  /* Күн батады: бөлме қараяды, люстра жанған күйі қалады */
  track(day, p => {
    const n = ease(clamp((p - .42) / .3)); box.style.setProperty('--n', n.toFixed(3)); box.style.setProperty('--z', (1.08 + .10 * ease(p)).toFixed(4));
    const k = p < .22 ? 0 : p < .5 ? 1 : 2; says.forEach((s, i) => s.classList.toggle('on', i === k));
  });
  /* Жарық люстраның дәл тұсында тұруы үшін суреттің қиылуын есепке аламыз */
  const spot = () => { const b = $('.day-pic'), w = b.clientWidth, big = innerWidth >= 900, h = b.clientHeight, H = big ? h : h * 1.12, s = Math.max(w / 941, H / 1672), oy = (H - 1672 * s) * (big ? .26 : .3) - (big ? 0 : h * .09); box.style.setProperty('--cy', ((oy + 1672 * .40 * s) / h * 100).toFixed(1) + '%'); }; spot(); addEventListener('resize', spot);
  const past = () => document.body.classList.toggle('past', scrollY > day.offsetHeight - 80); addEventListener('scroll', past, { passive: true }); past();

  /* Бөлмелер: төмен скролл көлденең жүріске айналады */
  const walk = $('#walk'), row = $('.walk-row'), rooms = $$('.walk-room');
  if (!calm) track(walk, p => { const d = Math.max(0, row.scrollWidth - innerWidth); row.style.transform = `translateX(${(-d * p).toFixed(1)}px)`; rooms.forEach(r => { const b = r.getBoundingClientRect(), t = clamp((b.left + b.width / 2) / innerWidth, -.5, 1.5); r.style.setProperty('--px', (-15.2 * clamp(t)).toFixed(2) + '%'); }); });

  /* Жарықты саусақпен жүргізу */
  const pic = $('.t-pic'); let x = .5, y = .42, tx = .5, ty = .42, held = false, on = false, raf = 0, t0 = 0;
  const draw = now => { if (!held && !calm) { const t = (now - t0) / 1000; tx = .5 + Math.sin(t * .62) * .3; ty = .40 + Math.sin(t * .93 + 1) * .2; } x += (tx - x) * .12; y += (ty - y) * .12; pic.style.setProperty('--x', (x * 100).toFixed(2) + '%'); pic.style.setProperty('--y', (y * 100).toFixed(2) + '%'); raf = on && (!calm || Math.abs(tx - x) + Math.abs(ty - y) > .001) ? requestAnimationFrame(draw) : 0; };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const move = e => { const r = pic.getBoundingClientRect(); held = true; tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height - (e.pointerType === 'touch' ? .06 : 0); wake(); };
  pic.addEventListener('pointermove', move); pic.addEventListener('pointerdown', move); ['pointerleave', 'pointercancel'].forEach(k => pic.addEventListener(k, () => { setTimeout(() => { held = false; t0 = performance.now(); }, 900); }));
  const rad = () => pic.style.setProperty('--rad', Math.min(innerWidth * .52, 380) + 'px'); rad(); addEventListener('resize', rad);
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(pic);
})();
