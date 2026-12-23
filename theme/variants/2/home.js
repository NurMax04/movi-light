(() => {
  const { $, $$, calm, clamp, ease, track } = movi, gate = $('#gate'), room = $('.gate-room'), say = $('.gate-say'), inn = $('.gate-in-say');
  /* Логоның үш терезесі. Бұрыштары сәл дөңгелек, скролл кезінде экранды толтырып бірігеді */
  const round = (p, r) => { let d = ''; p.forEach((c, i) => { const a = p[(i + p.length - 1) % p.length], b = p[(i + 1) % p.length], u = Math.hypot(a[0] - c[0], a[1] - c[1]), v = Math.hypot(b[0] - c[0], b[1] - c[1]), k = Math.min(r, u / 2, v / 2), f = q => q.toFixed(1); d += `${i ? 'L' : 'M'}${f(c[0] + (a[0] - c[0]) / u * k)} ${f(c[1] + (a[1] - c[1]) / u * k)}Q${f(c[0])} ${f(c[1])} ${f(c[0] + (b[0] - c[0]) / v * k)} ${f(c[1] + (b[1] - c[1]) / v * k)}`; }); return d + 'Z'; };
  const shape = t => {
    const W = innerWidth, H = room.clientHeight, big = W >= 900, vis = Math.min(H, innerHeight);
    const x0 = big ? W * .47 : 16, x1 = big ? W - 56 : W - 16, y0 = big ? vis * .15 : say.offsetTop + say.offsetHeight - (big ? 0 : Math.min(26, vis * .03)), y1 = vis - (big ? 40 : 16), w = x1 - x0, g = big ? 14 : 8, b = (w - g * 2) / 3, s = .62, h = y1 - y0, st = Math.min(h * .2, b * .62);
    /* әр жолақ: сол жағы биік, оңға қарай еңіс; 2 мен 3-тің шатыры солға шығып тұрады */
    const bars = [0, 1, 2].map(i => { const l = x0 + i * (b + g), r = l + b, top = y0 + (2 - i) * st, o = i ? b * .52 : 0, k = b * .17;
      return i ? [[l - o, top + st * .5 - (o - k) * 0], [l - o + k, top + st * .5 - k * s], [r, top + st * .5 - k * s + (r - (l - o + k)) * s], [r, y1], [l, y1], [l, top + st * .5 + o * s]] : [[l, top + st * .75], [l + 1, top + st * .75], [r, top + st * .75 + b * s], [r, y1], [l, y1], [l, y1 - 1]]; });
    const full = [0, 1, 2].map(i => { const l = W * i / 3 - 1, r = W * (i + 1) / 3 + 1; return [[l, -2], [l + 1, -2], [r, -2], [r, H + 2], [l, H + 2], [l, 0]]; });
    return bars.map((p, i) => round(p.map((q, j) => [q[0] + (full[i][j][0] - q[0]) * t, q[1] + (full[i][j][1] - q[1]) * t]), 12 * (1 - t))).join('');
  };
  track(gate, p => {
    const t = calm ? (p > .4 ? 1 : 0) : ease(clamp(p / .56)), a = clamp(1 - p / .2), b = clamp((p - .56) / .16);
    room.style.clipPath = t >= 1 ? 'none' : `path("${shape(t)}")`;
    const wide = innerWidth >= 900; room.style.setProperty('--dy', ((wide ? 9 : 15) * (1 - t)).toFixed(2) + '%'); room.style.setProperty('--dx', ((wide ? 24 : 0) * (1 - t)).toFixed(2) + '%'); room.style.setProperty('--z', (1.12 - .12 * t).toFixed(4)); room.style.setProperty('--dusk', (.62 * Math.sin(clamp((p - .08) / .5) * Math.PI)).toFixed(3));
    say.style.opacity = a; say.style.transform = `translateY(${-60 * (1 - a)}px)`; say.style.visibility = a ? '' : 'hidden';
    inn.style.opacity = b; inn.style.transform = `translateY(${24 * (1 - b)}px)`; inn.style.visibility = b ? 'visible' : '';
  });
  const past = () => document.body.classList.toggle('past', scrollY > gate.offsetHeight - 90); addEventListener('scroll', past, { passive: true }); past();

  /* 3D дәліз: скролл камераны алға жүргізеді */
  const hall = $('#hall'), world = $('.world'), head = $('h2', hall), items = $$('.frame,.end', hall), n = items.length - 1;
  if (calm) return;
  const gap = 640; let want = 0, at = 0, raf = 0, last = 0, mx = 0, tx = 0, on = false;
  const lead = () => innerWidth >= 900 ? 120 : 170;
  const draw = now => {
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now; at += (want - at) * (1 - Math.exp(-dt * 8)); mx += (tx - mx) * (1 - Math.exp(-dt * 4));
    const z = at * n * gap; world.style.transform = `translateZ(${z.toFixed(1)}px) rotateY(${(mx * 5).toFixed(2)}deg)`;
    items.forEach((el, i) => { const d = i * gap + lead() - z, o = i === n ? clamp((gap * 1.2 - d) / 420) : clamp((d + 290) / 170) * clamp((gap * 4.2 - d) / 1100); el.style.opacity = o.toFixed(3); el.style.visibility = o < .02 ? 'hidden' : 'visible'; });
    head.style.opacity = clamp(1 - at * 9);
    raf = on && (Math.abs(want - at) > .00004 || Math.abs(tx - mx) > .002) ? requestAnimationFrame(draw) : 0; if (!raf) last = 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(e => { on = e[0].isIntersecting; if (on) wake(); }).observe(hall);
  track(hall, p => { want = p; wake(); });
  hall.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = -(e.clientX / innerWidth - .5) * 2; wake(); } });
  hall.addEventListener('focusin', e => { const i = items.indexOf(e.target.closest('.frame,.end')); if (i >= 0 && e.target.matches(':focus-visible')) scrollTo({ top: hall.offsetTop + (hall.offsetHeight - innerHeight) * i / n, behavior: 'instant' }); });
})();
