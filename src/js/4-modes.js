// Жарық режимі және «қазір ашық па» жазуы (Шымкент уақыты)
const modes = $('.modes'), sets = [...document.querySelectorAll('[data-set]')];
sets.forEach(b => { b.onclick = () => { modes.dataset.mode = b.dataset.set; sets.forEach(x => x.setAttribute('aria-pressed', x === b)); }; });

const hour = +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Almaty' }).format(new Date());
$('#now').textContent = hour >= HOURS[0] && hour < HOURS[1] ? T.open : T.shut;
