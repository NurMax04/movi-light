// 3D сахна: изометриялық бағандарға люстраның жарығы түседі.
// Люстраны жанға тартса, теңселеді, жарық та бірге жүреді; бағанды басса, толқын тарайды.
const hero = $('.hero'), cv = $('.hero canvas'), gold = $('.gold'), power = $('.power');
const NIGHT = [4, 36, 42], TEAL = [3, 133, 146], WARM = [255, 214, 146], EDGE = [134, 221, 226];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const rgb = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const rnd = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5; return s - Math.floor(s); };
let g, vw, vh, A, B, cols = [], lamp = {}, frontY, on = true, light = 0, grow = 0, sway = 0, speed = 0, drag = null, waves = [], born = 0, raf = 0, last = 0;

const build = () => {
  const w = hero.clientWidth, h = hero.clientHeight;
  if (w === vw && h === vh) return;
  vw = w; vh = h;
  const wide = w >= 900, d = Math.min(devicePixelRatio, 2), box = gold.getBoundingClientRect(), top = hero.getBoundingClientRect().top;
  cv.width = w * d; cv.height = h * d; g = cv.getContext('2d'); g.scale(d, d); g.lineJoin = 'round';
  A = wide ? Math.max(58, w / 23) : w / 9; B = A * .577;
  const gw = gold.offsetWidth, gh = gold.offsetHeight;
  lamp = { x: gold.offsetLeft, len: gh * .72, rx: gw * (wide ? 1 : .98), ry: gh * (wide ? 1.05 : .95) };
  // Телефонда мәтін тұрған жер жарық түспейтін тегіс қабырға болып, қырмен басталады
  frontY = wide ? h - B * 1.1 : $('.say').offsetTop - B * 1.15;
  const y0 = wide ? h * .5 : gh * .86;
  cols = [];
  for (let r = -2; y0 + r * B < Math.min(frontY, h) + B * 5; r++) for (let k = -1; k * A * 2 < w + A * 2; k++) {
    const x = k * 2 * A + (r & 1 ? A : 0), y = y0 + r * B;
    cols.push({ x, y, n: Math.round(rnd(k * 2 + (r & 1), r) * 4) * B * .62, far: Math.hypot(x - lamp.x, (y - lamp.len) * 1.3) });
  }
};

const face = (fill, p) => { g.fillStyle = fill; g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
const draw = now => {
  const lx = lamp.x - Math.sin(sway) * lamp.len, ly = Math.cos(sway) * lamp.len;
  g.fillStyle = rgb(NIGHT); g.fillRect(0, 0, vw, vh);
  // Артқы екі қабырға люстра тұсында түйіседі
  face(rgb(mix(NIGHT, TEAL, .05 + light * .1)), [0, 0, lamp.x, 0, lamp.x, vh, 0, vh]);
  face(rgb(mix(NIGHT, TEAL, .03 + light * .04)), [lamp.x, 0, vw, 0, vw, vh, lamp.x, vh]);
  for (const c of cols) {
    let z = c.n;
    const up = Math.min(1, Math.max(0, grow * 1.9 - c.far / Math.max(vw, 700)));
    z *= 1 - (1 - up) ** 3;
    for (const v of waves) { const q = (now - v.t) * .55 - Math.hypot(c.x - v.x, (c.y - v.y) * 1.6); if (q > 0 && q < 260) z += Math.sin(q / 260 * Math.PI) * B * 1.1 * v.f; }
    const x = c.x, y = c.y - z, dx = (x - lx) / lamp.rx, dy = (y - ly) / lamp.ry, I = Math.exp(-(dx * dx + dy * dy) * 1.15) * light, left = x < lx;
    const T = mix(mix(NIGHT, TEAL, .2 + I * 1.05), WARM, Math.min(1, Math.max(0, I * 1.5 - .4)));
    const s1 = mix(NIGHT, TEAL, .12 + I * .95), s2 = mix(NIGHT, TEAL, .05 + I * .2), low = y + B * 7;
    face(rgb(left ? s2 : s1), [x - A, y, x, y + B, x, low, x - A, low]);
    face(rgb(left ? s1 : s2), [x + A + .5, y, x, y + B, x, low, x + A + .5, low]);
    face(rgb(T), [x, y - B, x + A, y, x, y + B, x - A, y]);
    g.strokeStyle = rgb(mix(T, EDGE, .22 + I * .2)); g.lineWidth = 1; g.beginPath(); g.moveTo(x - A, y); g.lineTo(x, y + B); g.lineTo(x + A, y); g.stroke();
  }
  // Алдыңғы қыр
  g.fillStyle = rgb(NIGHT); g.strokeStyle = rgb(mix(NIGHT, EDGE, .25 + light * .45)); g.lineWidth = 1.5; g.beginPath(); g.moveTo(-A, vh + 9);
  const zig = Math.min(frontY, vh + B * 3);
  for (let i = -1; i * A <= vw + A; i++) g.lineTo(i * A, zig + (i & 1 ? B : 0));
  g.lineTo(vw + A, vh + 9); g.fill(); g.stroke();
};

// Қосылғанда шам екі рет жыпылықтайды
const flick = t => t < .12 ? t * 5 : t < .2 ? .15 : t < .3 ? .75 : t < .38 ? .3 : Math.min(1, .3 + (t - .38) * 2.4);
const frame = now => {
  const dt = Math.min(40, now - (last || now)) / 1000; last = now;
  grow = calm.matches ? 1 : Math.min(1, (now - born) / 1500);
  const t = (now - turned) / 900;
  light = on ? (calm.matches ? 1 : flick(Math.max(0, t))) : Math.max(0, light - dt * 6);
  hero.classList.toggle('off', light < .4);
  if (!drag) { speed += (-sway * 26 - speed * 1.5) * dt; sway += speed * dt; }
  waves = waves.filter(v => now - v.t < 2200);
  gold.style.setProperty('--sway', (sway * 57.3).toFixed(2) + 'deg');
  draw(now);
  const busy = grow < 1 || (on ? light < 1 : light > 0) || drag || waves.length || Math.abs(sway) > .0008 || Math.abs(speed) > .002;
  raf = busy ? requestAnimationFrame(frame) : 0;
  if (!busy) last = 0;
};
const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
let turned = 0;
const setLight = v => { on = v; turned = performance.now(); power.setAttribute('aria-pressed', v); if (!calm.matches) waves.push({ x: lamp.x, y: lamp.len + 40, t: turned, f: v ? .8 : -.5 }); wake(); };
power.onclick = () => setLight(!on);

let moved = 0;
gold.onpointerdown = e => { drag = { x: e.clientX, s: sway }; moved = 0; gold.setPointerCapture(e.pointerId); wake(); };
gold.onpointermove = e => {
  if (!drag) return;
  const was = sway; moved = Math.max(moved, Math.abs(e.clientX - drag.x));
  sway = Math.max(-.5, Math.min(.5, drag.s - (e.clientX - drag.x) / lamp.len)); speed = (sway - was) * 30;
};
gold.onpointerup = () => { if (drag && moved < 5) setLight(!on); drag = null; };
gold.onpointercancel = () => { drag = null; };
cv.addEventListener('click', e => { if (calm.matches) return; const r = cv.getBoundingClientRect(); waves.push({ x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now(), f: 1 }); wake(); });

const start = () => { build(); born = performance.now(); turned = born + 350; if (document.documentElement.classList.contains('swap')) { born = -1e5; turned = -1e5; } else if (!calm.matches) speed = .22; wake(); };
start();
addEventListener('resize', () => { build(); wake(); });
document.fonts && document.fonts.ready.then(() => { vw = 0; build(); wake(); });
