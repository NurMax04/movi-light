// Тауар терезесі. Мекенжайы бар: сайт/#u-gold-80 сілтемесі сол үлгіні бірден ашады
const sheet = $('#sheet');
let from = null, pushed = false;
const picture = (id, wide, alt, first) =>
  `<img src="${BASE}img/c/${id}.webp" srcset="${SRC[id].map(w => `${BASE}img/c/${id}-${w}.avif ${w}w`).join()}" sizes="(min-width:900px) ${wide ? 1040 : 520}px,100vw" alt="${alt}"${first ? '' : ' loading="lazy"'}>`;

const fillSheet = p => {
  const pics = p.imgs || [p.id];
  sheet.innerHTML = `<button class="sheet-x" type="button" aria-label="${T.close}">${X}</button><div class="sheet-in${p.wide ? ' wide' : ''}"><div>
<div class="sheet-pics${p.wide ? ' wide' : ''}">${pics.map((id, i) => picture(id, p.wide, p.name, !i)).join('')}</div>
${pics.length > 1 ? `<div class="dots">${pics.map((_, i) => `<button type="button" aria-label="${T.photo.replace('#', i + 1)}" aria-current="${!i}"></button>`).join('')}</div>` : ''}</div>
<div class="sheet-body"><h2 id="sheet-name">${p.name}</h2><p class="price${p.price ? '' : ' q'}">${priceHtml(p)}</p><p class="sheet-text">${p.text}</p>
${p.params ? `<dl class="params">${p.params.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
<a class="sheet-link" href="https://www.instagram.com/p/${p.post}/" target="_blank" rel="noopener">${T.post}</a>
<div class="sheet-go"><a class="btn fill" href="${waLink([p])}" target="_blank" rel="noopener">${p.price ? T.order : T.ask_price}</a><button class="btn white" id="sheet-pick" type="button" data-id="${p.id}"></button></div></div></div>`;
  $('.sheet-x').onclick = closeSheet;
  $('#sheet-pick').onclick = () => togglePick(p.id);
  const row = $('.sheet-pics'), dots = [...sheet.querySelectorAll('.dots button')];
  dots.forEach((d, i) => { d.onclick = () => row.scrollTo({ left: i * row.clientWidth, behavior: 'smooth' }); });
  if (dots.length) row.onscroll = () => dots.forEach((d, i) => d.setAttribute('aria-current', i === Math.round(row.scrollLeft / row.clientWidth)));
  paintPicked();
};

const show = p => { fillSheet(p); sheet.showModal(); sheet.scrollTop = 0; document.documentElement.style.overflow = 'hidden'; };
const openSheet = (cardId, pic) => {
  const p = byId[cardId.slice(2)];
  if (!p) return;
  from = pic || null;
  if (location.hash !== '#' + cardId) { history.pushState(null, '', '#' + cardId); pushed = true; }
  morph(() => { if (from) from.style.viewTransitionName = 'shot'; },
    () => { if (from) from.style.viewTransitionName = ''; show(p); },
    () => { $('.sheet-pics').style.viewTransitionName = from ? 'shot' : ''; })
    .then(() => { const s = $('.sheet-pics'); if (s) s.style.viewTransitionName = ''; });
};
const hide = () => {
  if (!sheet.open) return;
  const back = from && inView(from) ? from : null, s = $('.sheet-pics');
  morph(() => { if (back) s.style.viewTransitionName = 'shot'; },
    () => { s.style.viewTransitionName = ''; sheet.close(); document.documentElement.style.overflow = ''; },
    () => { if (back) back.style.viewTransitionName = 'shot'; })
    .then(() => { if (back) back.style.viewTransitionName = ''; });
};
const closeSheet = () => { if (pushed) history.back(); else { history.replaceState(null, '', location.pathname + location.search); hide(); } };
sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
sheet.addEventListener('click', e => { if (e.target === sheet) closeSheet(); });
addEventListener('popstate', () => { pushed = false; if (location.hash.startsWith('#u-')) openSheet(location.hash.slice(1)); else hide(); });
document.querySelectorAll('[data-open]').forEach(b => { b.onclick = () => openSheet('u-' + b.dataset.open); });
if (location.hash.startsWith('#u-')) openSheet(location.hash.slice(1));
paintPicked();
