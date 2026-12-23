// Сүзгі, шам жанғандай ашылу, таңдалғандар тізімі
const grid = $('#grid'), cards = [...grid.querySelectorAll('.card')], chips = [...document.querySelectorAll('.chip')];

const seen = new IntersectionObserver(list => {
  let n = 0;
  for (const e of list) if (e.isIntersecting) {
    seen.unobserve(e.target);
    setTimeout(() => e.target.classList.add('lit'), 90 * n++);
  }
}, { rootMargin: '0px 0px -12% 0px' });
cards.forEach(c => seen.observe(c));

const inView = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
const morph = (before, change, after) => {
  if (!document.startViewTransition || calm.matches) { change(); return Promise.resolve(); }
  document.documentElement.classList.add('vt');
  before();
  const t = document.startViewTransition(() => { change(); after(); });
  t.ready.catch(() => {});
  return t.finished.finally(() => document.documentElement.classList.remove('vt'));
};

const apply = chip => {
  const key = chip.dataset.f;
  let n = 0;
  chips.forEach(c => c.setAttribute('aria-pressed', c === chip));
  cards.forEach(c => { const ok = key === 'all' || c.dataset.cat === key || (key === 'sale' && 'sale' in c.dataset) || (c.dataset.room || '').split(' ').includes(key); c.hidden = !ok; n += ok; });
  $('#found').textContent = T.found.replace('#', n);
};
const filter = chip => {
  const name = () => cards.forEach(c => { c.style.viewTransitionName = !c.hidden && inView(c) ? 'k-' + c.id : ''; });
  morph(name, () => {
    apply(chip);
    const top = grid.getBoundingClientRect().top;
    if (top < 0) scrollTo({ top: scrollY + top - $('.top').offsetHeight - $('.chips').offsetHeight, behavior: 'instant' });
    cards.forEach(c => { if (!c.hidden && inView(c)) { seen.unobserve(c); c.classList.add('lit'); } });
  }, name).then(() => cards.forEach(c => { c.style.viewTransitionName = ''; }));
  chip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: calm.matches ? 'auto' : 'smooth' });
};
chips.forEach(c => { c.onclick = () => filter(c); });
// Бөлме есігі: сүзгіні қосып, каталогқа түсіреді
document.querySelectorAll('.door').forEach(d => { d.onclick = () => { const c = chips.find(x => x.dataset.f === d.dataset.f); apply(c); c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); $('#katalog').scrollIntoView(); }; });

let picked = [];
try { picked = JSON.parse(localStorage.moviPicked || '[]').filter(id => byId[id]); } catch { }
const paintPicked = () => {
  document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', picked.includes(b.dataset.id)));
  $('#picked').classList.toggle('on', picked.length > 0);
  document.body.classList.toggle('has-picked', picked.length > 0);
  if (picked.length) $('#picked-n').textContent = T.count.replace('#', picked.length);
  $('#picked-go').href = waLink(picked.map(id => byId[id]));
  const s = $('#sheet-pick');
  if (s) s.textContent = picked.includes(s.dataset.id) ? T.added : T.add;
  try { localStorage.moviPicked = JSON.stringify(picked); } catch { }
};
const togglePick = id => { picked = picked.includes(id) ? picked.filter(x => x !== id) : [...picked, id]; paintPicked(); };
$('#picked-x').onclick = () => { picked = []; paintPicked(); };
grid.addEventListener('click', e => {
  const p = e.target.closest('.pick'), a = e.target.closest('.card a');
  if (p) togglePick(p.dataset.id);
  else if (a && !e.ctrlKey && !e.metaKey && !e.shiftKey) { e.preventDefault(); openSheet(a.closest('.card').id, a.querySelector('.pic')); }
});
