(() => {
  const { $, $$, calm, clamp, ease, track } = movi, day = $('#day'), night = $('.night-pic'), pics = $$('.day-pic img,.night-pic img'), says = $$('.day-say'); let now = 0;
  /* Күн батады: кешкі сурет ақырын ашылады */
  track(day, p => {
    night.style.opacity = ease(clamp((p - .40) / .3)).toFixed(3);
    const z = `scale(${(1.08 + .10 * ease(p)).toFixed(4)})`; pics.forEach(i => { i.style.transform = z; });
    const k = p < .22 ? 0 : p < .5 ? 1 : 2; if (k !== now) { now = k; says.forEach((s, i) => s.classList.toggle('on', i === k)); }
  });
  let lim = day.offsetHeight - 80, was = null; addEventListener('resize', () => { lim = day.offsetHeight - 80; });
  const past = () => { const v = scrollY > lim; if (v !== was) document.body.classList.toggle('past', was = v); }; addEventListener('scroll', past, { passive: true }); past();

  /* Бөлмелер: төмен скролл көлденең жүріске айналады. Орындары бір рет өлшенеді */
  const walk = $('#walk'), row = $('.walk-row'), rooms = $$('.walk-room').map(r => ({ r, i: $('img', r) })); let W = innerWidth, far = 0;
  const fit = () => { W = innerWidth; far = Math.max(0, row.scrollWidth - W); rooms.forEach(o => { o.x = o.r.offsetLeft + o.r.offsetWidth / 2; }); };
  if (!calm) { fit(); addEventListener('resize', fit); document.fonts && document.fonts.ready.then(fit); track(walk, p => { row.style.transform = `translate3d(${(-far * p).toFixed(1)}px,0,0)`; if (W >= 900) rooms.forEach(o => { const t = clamp((o.x - far * p) / W); if (t !== o.t) { o.t = t; o.i.style.transform = `translate3d(${(-15.2 * t).toFixed(2)}%,0,0)`; } }); }); }

  /* Суреттер экранға жетпей тұрып ашылып қояды: жүріп келе жатқанда кідіріс болмайды */
  const warm = (el, list) => new IntersectionObserver((e, me) => { if (!e[0].isIntersecting) return; me.disconnect(); (async () => { for (const i of list) { i.loading = 'eager'; try { await i.decode(); } catch { } } })(); }, { rootMargin: '150% 0px' }).observe(el);
  warm(walk, $$('.walk-room img')); warm($('#touch'), $$('.t-pic img')); addEventListener('load', () => { const n = $('.night-pic img'); n.decode && n.decode().catch(() => {}); });

  /* Жарықты саусақпен жүргізу */
  const pic = $('.t-pic'), dark = $('.t-dark'), dot = $('.t-dot'); let x = .5, y = .42, tx = .5, ty = .42, held = false, on = false, raf = 0, t0 = 0, box = null, r0 = null;
  const measure = () => { const w = pic.clientWidth, h = pic.clientHeight; box = { w, h, k: 2.3 * Math.hypot(w, h) / 256 }; const R = Math.min(w * .52, 380) / box.k, c = dark.getContext('2d'), g = c.createRadialGradient(128, 128, 0, 128, 128, 128), at = (r, a) => g.addColorStop(Math.min(1, r / 128), `rgba(12,7,5,${a})`); at(0, 0); at(R * .42, .2); at(R, .8); at(R * 1.5, .92); at(128, .92); c.clearRect(0, 0, 256, 256); c.fillStyle = g; c.fillRect(0, 0, 256, 256); };
  const draw = now => { if (!held && !calm) { const t = (now - t0) / 1000; tx = .5 + Math.sin(t * .62) * .3; ty = .40 + Math.sin(t * .93 + 1) * .2; } x += (tx - x) * .14; y += (ty - y) * .14; const m = `translate3d(${(x * box.w).toFixed(1)}px,${(y * box.h).toFixed(1)}px,0)`; dark.style.transform = m + ` scale(${box.k.toFixed(3)})`; dot.style.transform = m; raf = on && (!calm || Math.abs(tx - x) + Math.abs(ty - y) > .001) ? requestAnimationFrame(draw) : 0; };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); }; measure(); addEventListener('resize', measure); wake();
  const move = e => { if (e.type === 'pointerdown' || !r0) r0 = pic.getBoundingClientRect(); held = true; tx = (e.clientX - r0.left) / r0.width; ty = (e.clientY - r0.top) / r0.height - (e.pointerType === 'touch' ? .06 : 0); wake(); };
  addEventListener('scroll', () => { r0 = null; }, { passive: true });
  pic.addEventListener('pointermove', move); pic.addEventListener('pointerdown', move); ['pointerleave', 'pointercancel'].forEach(k => pic.addEventListener(k, () => { setTimeout(() => { held = false; t0 = performance.now(); }, 900); }));
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(pic);
})();
