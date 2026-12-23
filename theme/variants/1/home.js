(() => {
  const { $, $$, calm, clamp, ease, track } = movi, scene = $('#scene'), cv = $('#crystal'), steps = $$('.step', scene), wide = () => innerWidth >= 900;
  /* Әр тоқтаған жердегі камера: телефон және компьютер */
  const M = [{ pitch: -.26, dist: 1.1, cx: 0, cy: .30 }, { pitch: -.10, dist: 1.12, cx: 0, cy: .26 }, { pitch: -.16, dist: 1.42, cx: 0, cy: .28 }, { pitch: -.06, dist: 1.16, cx: 0, cy: .30 }, { pitch: -.44, dist: 1.34, cx: 0, cy: .40 }];
  const D = [{ pitch: -.24, dist: .98, cx: .42, cy: .02 }, { pitch: -.10, dist: .98, cx: .42, cy: 0 }, { pitch: -.16, dist: 1.42, cx: .46, cy: .06 }, { pitch: -.05, dist: 1.0, cx: .42, cy: .06 }, { pitch: -.48, dist: .96, cx: .42, cy: .04 }];
  const FORMS = [0, 1, 2, 3, 4], TEMP = { warm: .12, mid: 1, cold: 2 };
  let want = 0, at = 0, api = null, seen = true, light = 1, lit = 1, temp = TEMP.warm, yaw = .4, spin = 0, drag = null, last = 0, slow = 0, n = 0, raf = 0;
  const cam = s => { const K = wide() ? D : M, i = Math.min(3, Math.floor(s)), t = ease(clamp((s - i - .2) / .6)), a = K[i], b = K[i + 1], o = {}; for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t; return o; };
  const form = s => { const i = Math.min(3, Math.floor(s)); return i + clamp((s - i - .18) / .64); };
  track(scene, p => { want = p * 4; const k = Math.round(want); steps.forEach((s, i) => s.classList.toggle('on', i === k)); wake(); });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; wake(); }).observe(scene);

  const frame = now => {
    raf = 0; if (!api || !seen || document.hidden) { last = 0; return; }
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    at += (want - at) * (1 - Math.exp(-dt * 7)); lit += (light - lit) * (1 - Math.exp(-dt * 6)); temp += (TEMP[scene.dataset.mode] - temp) * (1 - Math.exp(-dt * 5));
    const flat = clamp(1.25 - Math.abs(form(at) - 2) * 2);   // сопақ инсталляция бетімен қарап тұрады
    if (!drag) { spin *= Math.exp(-dt * 1.8); yaw += (spin + (calm ? 0 : .16 * (1 - flat))) * dt; if (flat) yaw += (Math.round(yaw / Math.PI) * Math.PI + (calm ? .2 : Math.sin(api.time * .35) * .3) - yaw) * flat * Math.min(1, dt * 3.4); }
    if (!calm) api.time += dt;
    api.set({ ...cam(at), form: form(at), light: lit, temp: at > 3.2 ? temp : TEMP.warm, yaw });
    api.frame();
    /* Телефон үлгермесе, айқындықты сәл түсіреміз */
    if (dt && ++n > 20) { slow = slow * .95 + dt * .05; if (slow > .024 && api.dpr > .55) { api.dpr -= .12; slow = .016; n = 0; } }
    if (calm && Math.abs(want - at) < .001 && Math.abs(light - lit) < .004 && !drag && Math.abs(spin) < .01) return;
    raf = requestAnimationFrame(frame);
  };
  const wake = () => { if (api && !raf) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', wake);

  const start = () => {
    if (start.done) return; start.done = 1;
    const s = document.createElement('script'); s.src = scene.dataset.src;
    s.onload = () => { try { api = Crystal(cv, { maxDpr: wide() ? 1.6 : 2 }); } catch (e) { api = null; } if (!api) return; api.dpr = 1; at = want; seen = scene.getBoundingClientRect().bottom > 0; api.set({ ...cam(at), form: form(at), light: 1, temp, yaw }); api.frame(); cv.classList.add('on'); scene.classList.add('live'); wake(); };
    document.head.append(s);
  };
  /* 3D бірінші қимылда немесе бет толық тынышталғанда қосылады: оған дейін дәл сол кадрдың суреті тұрады */
  ['pointerdown', 'pointermove', 'touchstart', 'scroll', 'wheel', 'keydown'].forEach(e => addEventListener(e, start, { once: true, passive: true }));
  addEventListener('load', () => setTimeout(start, 3500));

  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: e.timeStamp }; cv.setPointerCapture(e.pointerId); wake(); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const d = (e.clientX - drag.x) * .008; yaw += d; spin = d / Math.max(.008, (e.timeStamp - drag.t) / 1000) * .5; drag = { x: e.clientX, t: e.timeStamp }; wake(); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
  scene.addEventListener('mode', () => { light = 1; $('.power').setAttribute('aria-pressed', 'true'); wake(); });
  $('.power').onclick = e => { light = light ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!light); wake(); };
})();
