(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

  /* Сахна: бөлік экранға жабысып тұрғанда 0..1 аралығын береді */
  window.movi = {
    $, $$, calm, clamp: (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease: t => t * t * (3 - 2 * t),
    track(el, fn) {
      let on = false, tick = 0, top = 0, room = 1, was = -1;
      const root = document.documentElement;
      const fit = () => { const r = el.getBoundingClientRect(); top = r.top + scrollY; room = Math.max(1, r.height - root.clientHeight); was = -1; ask(); };
      const run = () => { tick = 0; const p = movi.clamp((scrollY - top) / room); if (p !== was) { was = p; fn(p); } };
      const ask = () => { if (!tick) tick = requestAnimationFrame(run); };
      new IntersectionObserver(e => { on = e[0].isIntersecting; ask(); }, { rootMargin: '20%' }).observe(el);
      addEventListener('scroll', () => on && ask(), { passive: true });
      new ResizeObserver(fit).observe(document.body); fit();
    },
  };

  /* Мәзір */
  const burger = $('.burger'), menu = $('#menu');
  const open = v => { menu.hidden = !v; burger.setAttribute('aria-expanded', v); const a = burger.getAttribute('aria-label'); burger.setAttribute('aria-label', burger.dataset.close); burger.dataset.close = a; document.documentElement.style.overflow = v ? 'hidden' : ''; document.body.classList.toggle('menu-on', v); $('#main').inert = $('.foot').inert = v; };
  burger.onclick = () => open(menu.hidden);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { open(false); burger.focus(); } });

  /* Сүзгі: /katalog/?tur=ring сілтемесі де істейді */
  const chips = $$('.chip'), cards = $$('#grid .card');
  if (chips.length) {
    const apply = (key, first) => {
      const chip = chips.find(c => c.dataset.f === key) || chips[0]; key = chip.dataset.f;
      const go = () => { let n = 0; chips.forEach(c => c.setAttribute('aria-pressed', c === chip)); cards.forEach(c => { c.hidden = !!key && !c.dataset.k.split(' ').includes(key); n += !c.hidden; }); $('#found').textContent = $('.chips').dataset.found.replace('#', n); $('.empty').hidden = n > 0; };
      if (first || calm || !document.startViewTransition) go();
      else { document.startViewTransition(go).ready.catch(() => {}); const y = $('.cat').offsetTop + $('.cat h1').offsetHeight - $('.top').offsetHeight; if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); }
      chip.scrollIntoView({ inline: 'center', block: 'nearest', behavior: first || calm ? 'instant' : 'smooth' });
      if (!first) history.replaceState(null, '', location.pathname + (key ? '?tur=' + key : ''));
    };
    chips.forEach(c => { c.onclick = () => apply(c.dataset.f); });
    const want = new URLSearchParams(location.search).get('tur'); if (want) apply(want, true);
  }
  /* Карточканың суреті люстра бетінің суретіне айналады */
  addEventListener('click', e => { const a = e.target.closest('.card a'); if (a) { $$('.shot').forEach(s => { s.style.viewTransitionName = 'none'; }); $('.pic', a).style.viewTransitionName = 'lustra'; } });

  /* Таңдалғандар: бірнеше люстраның бағасын бір хабармен сұрау */
  const bar = $('#picked'); let list = [];
  try { list = JSON.parse(localStorage.moviList || '[]'); } catch { }
  const paint = () => {
    $$('.pick').forEach(b => { const on = list.some(x => x.id === b.dataset.id); b.setAttribute('aria-pressed', on); if ('text' in b.dataset) b.textContent = on ? bar.dataset.added : bar.dataset.add; });
    bar.classList.toggle('on', list.length > 0); document.body.classList.toggle('has-picked', list.length > 0);
    if (list.length) $('p', bar).textContent = bar.dataset.count.replace('#', list.length);
    $('.btn', bar).href = bar.dataset.wa + '?text=' + encodeURIComponent((list.length > 1 ? bar.dataset.many : bar.dataset.one) + '\n' + list.map(x => '• ' + x.name + ' ' + x.url).join('\n'));
    try { localStorage.moviList = JSON.stringify(list); } catch { }
  };
  addEventListener('click', e => { const b = e.target.closest('.pick'); if (!b) return; const d = b.dataset; list = list.some(x => x.id === d.id) ? list.filter(x => x.id !== d.id) : [...list, { id: d.id, name: d.name, url: d.url }]; paint(); });
  $('.picked-x').onclick = () => { list = []; paint(); }; paint();

  /* Люстра бетіндегі суреттер */
  const row = $('.shots-row'), th = $$('.thumbs button');
  th.forEach((b, i) => { b.onclick = () => row.scrollTo({ left: i * row.clientWidth, behavior: calm ? 'instant' : 'smooth' }); });
  if (th.length) row.addEventListener('scroll', () => { const k = Math.round(row.scrollLeft / row.clientWidth); th.forEach((b, i) => i === k ? b.setAttribute('aria-current', 'true') : b.removeAttribute('aria-current')); }, { passive: true });

  /* Жарық режимі */
  $$('[data-mode]').forEach(m => { const b = $$('[data-set]', m); b.forEach(x => { x.addEventListener('click', () => { m.dataset.mode = x.dataset.set; b.forEach(y => y.setAttribute('aria-pressed', y === x)); m.dispatchEvent(new CustomEvent('mode', { detail: x.dataset.set })); }); }); });

  /* Қазір ашық па (Шымкент уақыты) */
  $$('.now').forEach(n => { const h = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Almaty' }).format(new Date()); n.textContent = h >= +n.dataset.from && h < +n.dataset.to ? n.dataset.on : n.dataset.off; });

  /* Өлшем есептегіш */
  const size = $('.size');
  if (size) {
    const p = $('.size-plan', size), L = $('[name=len]', size), W = $('[name=wid]', size), num = v => String(v).replace('.', ',');
    const calc = () => { const l = +L.value, w = +W.value, d = Math.round((l + w) * 8.3 / 5) * 5, k = Math.min(400, p.clientWidth * .74) / Math.max(l, w, 6); $$('output', size).forEach(o => { o.textContent = p.dataset.m.replace('#', num(o.dataset.o === 'len' ? l : w)); }); const s = Math.max(30, d / 100 * k * 1.25); $('.floor', p).style.cssText = `width:${l * k}px;height:${w * k}px;--pool:${s * 4.2}px`; $('.floor i', p).style.cssText = `width:${s}px;height:${s}px`; $('.size-res', p).textContent = p.dataset.res.replace('#', d); $('.btn', p).href = p.dataset.wa + '?text=' + encodeURIComponent(p.dataset.text.replace('#', num(l) + ' × ' + num(w)).replace('@', d)); };
    L.oninput = W.oninput = calc; calc();
  }
})();
