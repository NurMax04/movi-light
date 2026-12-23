(() => {
  const { $, $$, calm, track } = movi, scene = $('#scene'), steps = $$('.step', scene), TEMP = { warm: .12, mid: 1, cold: 2 };
  let cv = $('#crystal'), p = 0, now = -1, send = null, seen = true, light = 1, drag = null;
  const size = () => ({ w: cv.clientWidth, h: cv.clientHeight, wide: innerWidth >= 900 });
  track(scene, v => { p = v; const k = Math.round(v * 4); if (k !== now) { now = k; steps.forEach((s, i) => s.classList.toggle('on', i === k)); } send && send({ p }); });
  const see = () => send && send({ seen: seen && !document.hidden });
  new IntersectionObserver(e => { seen = e[0].isIntersecting; see(); }).observe(scene);
  document.addEventListener('visibilitychange', see);

  /* 3D бөлек ағында есептеледі: ол дайындалып жатқанда да бет қатпайды */
  const init = () => ({ ...size(), ratio: devicePixelRatio || 1, p, calm });
  const ready = () => { cv.classList.add('on'); scene.classList.add('live'); send({ p }); see(); };
  const here = () => { const s = document.createElement('script'); s.src = scene.dataset.src; s.onload = () => { try { const go = CrystalStage(cv, init(), () => {}); if (go) { send = go; ready(); } } catch { } }; document.head.append(s); };
  const start = () => {
    if (start.done) return; start.done = 1;
    if (!cv.transferControlToOffscreen || !window.Worker) return here();
    const w = new Worker(scene.dataset.src), off = cv.transferControlToOffscreen();
    w.onmessage = e => { if (e.data === 'ready') { send = m => w.postMessage(m); ready(); } else { w.terminate(); const c = cv.cloneNode(); cv.replaceWith(c); cv = c; hands(); here(); } };
    w.postMessage({ canvas: off, ...init() }, [off]);
  };
  addEventListener('load', () => (window.requestIdleCallback || (f => setTimeout(f, 400)))(start, { timeout: 1500 }));
  let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw) { rw = innerWidth; send && send(size()); } });

  const hands = () => {
    cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, t: e.timeStamp }; send && send({ held: true }); });
    cv.addEventListener('pointermove', e => { if (!drag || !send) return; const d = (e.clientX - drag.x) * .008; send({ turn: d, spin: d / Math.max(.008, (e.timeStamp - drag.t) / 1000) * .5 }); drag = { x: e.clientX, t: e.timeStamp }; });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(t => cv.addEventListener(t, () => { if (drag) { drag = null; send && send({ held: false }); } }));
  };
  hands();
  scene.addEventListener('mode', e => { light = 1; $('.power').setAttribute('aria-pressed', 'true'); send && send({ light, temp: TEMP[e.detail] }); });
  $('.power').onclick = e => { light = light ? 0 : 1; e.currentTarget.setAttribute('aria-pressed', !!light); send && send({ light }); };
})();
