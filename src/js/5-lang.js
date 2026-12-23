// Тіл ауысқанда қараған жері, сүзгі мен бөлменің жарығы сақталады
const lang = $('#lang');
lang.onclick = e => {
  if (e.ctrlKey || e.metaKey || e.shiftKey) return;
  e.preventDefault();
  const at = [...document.querySelectorAll('.card:not([hidden]),section[id]')].find(x => { const t = x.getBoundingClientRect().top; return t > 60 && t < innerHeight; });
  try {
    localStorage.moviLang = lang.hreflang;
    sessionStorage.moviSwap = JSON.stringify({ y: scrollY, id: at && at.id, top: at && at.getBoundingClientRect().top, f: chips.find(c => c.getAttribute('aria-pressed') === 'true').dataset.f, off: room.classList.contains('off'), mode: modes.dataset.mode });
  } catch { }
  location.replace(lang.href);
};
let swap = null;
try { swap = JSON.parse(sessionStorage.moviSwap || 'null'); sessionStorage.removeItem('moviSwap'); } catch { }
if (swap) {
  if (swap.f !== 'all') { const c = chips.find(x => x.dataset.f === swap.f); apply(c); c.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); }
  if (swap.off) flip();
  $(`[data-set=${swap.mode}]`).click();
  scrollTo({ top: swap.y, behavior: 'instant' });
  const at = swap.id && swap.y > 0 && document.getElementById(swap.id);
  if (at) scrollBy({ top: at.getBoundingClientRect().top - swap.top, behavior: 'instant' });
  cards.forEach(c => { if (!c.hidden && inView(c)) { seen.unobserve(c); c.classList.add('lit', 'still'); } });
}
