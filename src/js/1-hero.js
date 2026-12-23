// Жіпті тартса немесе басса, бөлменің жарығы сөніп-жанады
const room = $('#room'), cord = $('#cord');
let y0 = null, pulled = 0, done = 0;
const flip = () => cord.setAttribute('aria-pressed', !room.classList.toggle('off'));
cord.onpointerdown = e => { y0 = e.clientY; pulled = 0; cord.classList.add('held'); cord.setPointerCapture(e.pointerId); };
cord.onpointermove = e => {
  if (y0 === null) return;
  pulled = Math.max(0, e.clientY - y0);
  cord.style.setProperty('--pull', 46 * (1 - Math.exp(-pulled / 60)) + 'px');
};
const drop = () => {
  if (y0 === null) return;
  y0 = null;
  if (pulled < 6) cord.style.setProperty('--pull', '22px');
  else if (pulled > 14) { flip(); done = Date.now(); } // тартқанда телефон click жібермейді
  requestAnimationFrame(() => requestAnimationFrame(() => { cord.classList.remove('held'); cord.style.setProperty('--pull', '0px'); }));
};
cord.onpointerup = drop; cord.onpointercancel = drop;
cord.onclick = () => { if (Date.now() - done > 400) flip(); };
