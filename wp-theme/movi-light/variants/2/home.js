(() => {
  const { $, $$, calm, clamp, ease, track } = movi, gate = $('#gate'), room = $('.gate-room'), say = $('.gate-say'), inn = $('.gate-in-say');
  /* Логоның үш терезесі. Бұрыштары сәл дөңгелек, скролл кезінде экранды толтырып бірігеді */
  const round = (p, r) => { let d = ''; p.forEach((c, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], u = Math.hypot(a[0] - c[0], a[1] - c[1]), v = Math.hypot(b[0] - c[0], b[1] - c[1]), k = Math.min(r, u / 2, v / 2), f = q => q.toFixed(1); d += `${i ? 'L' : 'M'}${f(c[0] + (a[0] - c[0]) / u * k)} ${f(c[1] + (a[1] - c[1]) / u * k)}Q${f(c[0])} ${f(c[1])} ${f(c[0] + (b[0] - c[0]) / v * k)} ${f(c[1] + (b[1] - c[1]) / v * k)}`; }); return d + 'Z'; };
  /* Ақ қабырғадағы үш терезе бір рет сызылады, кейін тек үлкейеді: көрермен ортаңғысынан ішке өтеді */
  const pic = $('.gr'), wall = $('.gate-wall'); let far = 9, sig = '';
  const cut = () => {
    const W = room.clientWidth, H = room.clientHeight, vis = document.documentElement.clientHeight, big = W >= 900, key = W + 'x' + H; if (key === sig) return; sig = key;
    const x0 = big ? W * .47 : 16, x1 = big ? W - 56 : W - 16, y0 = big ? vis * .15 : say.offsetTop + say.offsetHeight - Math.min(26, vis * .03), y1 = vis - (big ? 40 : 16), g = big ? 14 : 8, b = (x1 - x0 - g * 2) / 3, s = .62, st = Math.min((y1 - y0) * .2, b * .62);
    const bars = [0, 1, 2].map(i => { const l = x0 + i * (b + g), r = l + b, top = y0 + (2 - i) * st, o = b * .52, k = b * .17;
      return i ? [[l - o, top + st * .5], [l - o + k, top + st * .5 - k * s], [r, top + st * .5 - k * s + (r - (l - o + k)) * s], [r, y1], [l, y1], [l, top + st * .5 + o * s]] : [[l, top + st * .75], [r, top + st * .75 + b * s], [r, y1], [l, y1]]; });
    const d = Math.min(2, devicePixelRatio || 1), c = wall.getContext('2d'), f = c.createLinearGradient(0, 0, 0, H); wall.width = W * d; wall.height = H * d; c.scale(d, d);
    f.addColorStop(0, '#FBFCFC'); f.addColorStop(1, '#EAF2F2'); c.fillStyle = f; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'destination-out'; bars.forEach(q => c.fill(new Path2D(round(q, 12))));
    /* Үлкейту нүктесі: ортаңғы терезенің төменгі кең жері */
    const t = bars[1][2][1], cx = x0 + 1.5 * b + g, cy = (t + y1) / 2 + 6, hw = b / 2 - 4, hh = (y1 - t) / 2 - 6;
    wall.style.transformOrigin = `${cx}px ${cy}px`; far = 1.04 * Math.max(cx / hw, (W - cx) / hw, cy / hh, (H - cy) / hh); gate.classList.add('ready');
  };
  cut(); document.fonts && document.fonts.ready.then(() => { sig = ''; cut(); }); addEventListener('resize', cut);
  track(gate, p => {
    const t = calm ? (p > .4 ? 1 : 0) : clamp(p / .58), z = t < 1 ? Math.exp(Math.log(far) * ease(t)) : far, q = ease(t), a = clamp(1 - p / .18), b = clamp((p - .56) / .16), wide = innerWidth >= 900;
    wall.style.transform = `scale(${z.toFixed(4)})`; wall.style.visibility = t >= 1 ? 'hidden' : '';
    pic.style.transform = `translate3d(${wide ? (24 * (1 - q)).toFixed(2) : 0}%,${((wide ? 9 : 15) * (1 - q)).toFixed(2)}%,0) scale(${(1.12 - .12 * q).toFixed(4)})`;
    say.style.opacity = a; say.style.transform = `translate3d(0,${(-60 * (1 - a)).toFixed(1)}px,0)`; say.style.visibility = a ? '' : 'hidden';
    inn.style.opacity = b; inn.style.transform = `translate3d(0,${(24 * (1 - b)).toFixed(1)}px,0)`; inn.style.visibility = b ? 'visible' : '';
  });
  const edge = () => gate.offsetHeight - 90; let lim = edge(), was = null; addEventListener('resize', () => { lim = edge(); });
  const past = () => { const v = scrollY > lim; if (v !== was) document.body.classList.toggle('past', was = v); }; addEventListener('scroll', past, { passive: true }); past();

  /* 3D дәліз: скролл камераны алға жүргізеді */
  const hall = $('#hall'), world = $('.world'), head = $('h2', hall), items = $$('.frame,.end', hall), n = items.length - 1;
  if (calm) return;
  const gap = 640; let want = 0, at = 0, raf = 0, last = 0, mx = 0, tx = 0, on = false;
  let lead = innerWidth >= 900 ? 120 : 170; addEventListener('resize', () => { lead = innerWidth >= 900 ? 120 : 170; });
  const lights = $$('.lamp,.shine', hall), memo = new Map();
  const set = (el, o) => { o = Math.round(o * 100) / 100; if (memo.get(el) === o) return; memo.set(el, o); el.style.opacity = o; el.style.visibility = o < .02 ? 'hidden' : 'visible'; };
  /* Суреттерді залға жетпей тұрып ашып қоямыз: жүріп келе жатқанда кідіріс болмайды */
  new IntersectionObserver((e, me) => { if (!e[0].isIntersecting) return; me.disconnect(); const im = $$('.frame img', hall); (async () => { for (const x of im) { x.loading = 'eager'; try { await x.decode(); } catch { } } })(); }, { rootMargin: '150% 0px' }).observe(hall);
  const draw = now => {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; at += (want - at) * (1 - Math.exp(-dt * 8)); mx += (tx - mx) * (1 - Math.exp(-dt * 4));
    const z = at * n * gap; world.style.transform = `translateZ(${z.toFixed(1)}px) rotateY(${(mx * 5).toFixed(2)}deg)`;
    items.forEach((el, i) => { const d = i * gap + lead - z, o = i === n ? clamp((gap * 1.2 - d) / 420) : clamp((d + 290) / 170) * clamp((gap * 3 - d) / 700); set(el, o); });
    lights.forEach((el, i) => { const d = (i >> 1) * gap + 60 - z; set(el, d > -520 && d < gap * 4.5 ? 1 : 0); });
    head.style.opacity = clamp(1 - at * 9);
    raf = on && (Math.abs(want - at) > .00004 || Math.abs(tx - mx) > .002) ? requestAnimationFrame(draw) : 0; if (!raf) last = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(hall);
  track(hall, p => { want = p; wake(); });
  hall.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = -(e.clientX / innerWidth - .5) * 2; wake(); } });
  hall.addEventListener('focusin', e => { const i = items.indexOf(e.target.closest('.frame,.end')); if (i >= 0 && e.target.matches(':focus-visible')) scrollTo({ top: hall.offsetTop + (hall.offsetHeight - innerHeight) * i / n, behavior: 'instant' }); });
})();
