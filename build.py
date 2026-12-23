"""Сайтты екі тілде жинайды: src/ + data/catalog.json -> index.html, app.js (қазақша), ru/index.html, ru/app.js (орысша)
Іске қосу:  python build.py"""
import hashlib, html, json, re, sys, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SITE = 'https://nurmax04.github.io/movi-light/'
PHONE, PHONE_H = '77001500200', '+7 700 150 02 00'
HOURS = [9, 19]
MAP = ''                        # дүкеннің 2GIS не Google Maps сілтемесі; бос болса, түйме геолокацияны WhatsApp-тан сұрайды
CATS = ['all', 'sale', 'inst', 'crystal', 'ring', 'arm', 'pend', 'living', 'kitchen', 'stairs']
WA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15L2 22l5.2-1.4A10 10 0 1 0 12 2Zm0 18.2c-1.5 0-2.9-.4-4.2-1.1l-.3-.2-3 .8.8-3-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.200-.3.200-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3v-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.9.900-1 2.2-.3 3.6a10.5 10.5 0 0 0 4.9 4.6c1.8.8 2.5.8 3.4.7.5-.1 1.6-.7 1.8-1.3.2-.6.2-1.2.2-1.3-.1-.2-.3-.2-.5-.3Z"/></svg>'
X = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 3l14 14M17 3L3 17" stroke="currentColor" stroke-width="2.6"/></svg>'
esc = lambda s: html.escape(s, quote=True)
num = lambda n: f'{n:,}'.replace(',', '\u00a0')


def price(p, t):
    if not p.get('price'): return t['no_price']
    s = f"{num(p['price'])}\u00a0₸"
    if p.get('from'): s = t['from'].replace('#', s)
    return s + (f" <s>{num(p['old'])}\u00a0₸</s>" if p.get('old') else '')


def widths(i):
    w = sorted(int(f.stem.rsplit('-', 1)[1]) for f in (ROOT / 'img/c').glob(f'{i}-*.avif') if re.fullmatch(re.escape(i) + r'-\d+', f.stem))
    if not w: sys.exit(f'Сурет жоқ: img/c/{i}-*.avif (алдымен python tools/images.py)')
    return w


def card(p, t, base):
    i, wide = p['id'], p.get('wide')
    off = p.get('off') or (round((1 - p['price'] / p['old']) * 100) if p.get('old') else 0)
    tag = f'<span class="tag">{"−%d%%" % off if off else t["tag"]}</span>' if p.get('sale') else ''
    sizes = '(min-width:1000px) 50vw,(min-width:700px) 66vw,calc(100vw - 2px)' if wide else '(min-width:1000px) 25vw,(min-width:700px) 33vw,calc(50vw - 1px)'
    w, h = (1148, 700) if wide else (560, 700)
    src = ','.join(f'{base}img/c/{i}-{n}.avif {n}w' for n in widths(i))
    return (f'<li class="card{" wide" if wide else ""}" id="u-{i}" data-cat="{p["cat"]}"{" data-sale" if p.get("sale") else ""}{' data-room="' + " ".join(p["rooms"]) + '"' if p.get("rooms") else ""}>'
            f'<a href="https://www.instagram.com/p/{p["post"]}/">'
            f'<span class="pic">{tag}<picture><source type="image/avif" srcset="{src}" sizes="{sizes}"><img src="{base}img/c/{i}.webp" width="{w}" height="{h}" loading="lazy" decoding="async" alt=""></picture></span>'
            f'<span class="name">{esc(p["name"])}</span><span class="spec">{esc(p["spec"])}</span><span class="price{"" if p.get("price") else " q"}">{price(p, t)}</span></a>'
            f'<button class="pick" type="button" data-id="{i}" aria-pressed="false" aria-label="{t["add_aria"]}: {esc(p["name"])}">'
            '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2.8" aria-hidden="true"><path class="plus" d="M10 2v16M2 10h16"/><path class="ok" d="M2.5 10.5l5 5L17.5 4.5"/></svg></button></li>')


def build(lang, texts, catalog, css, logo):
    """lang: 'kk' түбірге, 'ru' ru/ папкасына жиналады."""
    t = {k: v[lang] for k, v in texts.items()}
    base, path = ('', '') if lang == 'kk' else ('../', 'ru/')
    items = []
    for p in catalog:
        ru = p.get('ru')
        if lang == 'ru' and not ru: print('Орысшасы жоқ, қазақшасы тұрады:', p['id'])
        items.append({**{k: v for k, v in p.items() if k != 'ru'}, **(ru or {} if lang == 'ru' else {})})
    count = lambda k: len(items) if k == 'all' else sum(bool(p.get('sale')) for p in items) if k == 'sale' else sum(p['cat'] == k or k in p.get('rooms', []) for p in items)
    chips = ''.join(f'<li><button class="chip" type="button" data-f="{k}" aria-pressed="{"true" if k == "all" else "false"}">{t[k]} <small>{count(k)}</small></button></li>' for k in CATS)
    dump = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
    src = {i: widths(i) for p in items for i in p.get('imgs', [p['id']])}
    data = [{k: v for k, v in p.items() if k not in ('spec', 'cat', 'sale', 'off', 'rooms')} for p in items]
    words = {k: t[k] for k in ('no_price', 'from', 'add', 'added', 'found', 'count', 'close', 'photo', 'post', 'order', 'ask_price', 'wa_one', 'wa_many', 'open', 'shut')}
    head = f"""const T={dump(words)},BASE={dump(base)},ITEMS={dump(data)};
const SRC={dump(src)},PHONE={dump(PHONE)},HOURS={dump(HOURS)},X={dump(X)};
const $=s=>document.querySelector(s),byId=Object.fromEntries(ITEMS.map(p=>[p.id,p])),calm=matchMedia('(prefers-reduced-motion:reduce)');
const num=n=>String(n).replace(/\\B(?=(\\d{{3}})+$)/g,'\\u00a0')+'\\u00a0₸';
const priceHtml=p=>p.price?(p.from?T.from.replace('#',num(p.price)):num(p.price))+(p.old?` <s>${{num(p.old)}}</s>`:''):T.no_price;
const waLink=l=>'https://wa.me/'+PHONE+'?text='+encodeURIComponent((l.length>1?T.wa_many:T.wa_one)+'\\n'+l.map(p=>'• '+p.name+' https://www.instagram.com/p/'+p.post+'/').join('\\n'));
"""
    js = '(()=>{' + head + '\n'.join(re.sub(r'^//.*\n', '', f.read_text('utf8'), flags=re.M) for f in sorted((ROOT / 'src/js').glob('*.js'))) + '})();\n'
    # Бұрын орысшаны таңдаған адам басты сілтемені ашса, орысшасына өтеді
    boot = "(d=>{d.className='js';try{if(sessionStorage.moviSwap)d.className+=' swap'" + (";else if(localStorage.moviLang=='ru')location.replace('ru/'+location.hash)" if lang == 'kk' else '') + "}catch(e){}})(document.documentElement)"
    langs = ('<span lang="kk" aria-current="true">Қаз</span><a id="lang" href="ru/" lang="ru" hreflang="ru" aria-label="Рус: открыть на русском">Рус</a>' if lang == 'kk' else
             '<a id="lang" href="../" lang="kk" hreflang="kk" aria-label="Қаз: қазақшасын ашу">Қаз</a><span lang="ru" aria-current="true">Рус</span>')
    ld = {'@context': 'https://schema.org', '@type': 'HomeGoodsStore', 'name': 'MOVI LIGHT', 'url': SITE + path, 'image': SITE + 'img/og.jpg', 'telephone': '+' + PHONE,
          'address': {'@type': 'PostalAddress', 'addressCountry': 'KZ', 'addressLocality': 'Шымкент', 'streetAddress': t['addr'].split(', ', 1)[1]},
          'openingHours': f'Mo-Su {HOURS[0]:02}:00-{HOURS[1]:02}:00', 'sameAs': ['https://www.instagram.com/movi_light/']}
    button = lambda url, text: f'<a class="btn fill" href="{esc(url)}" rel="noopener">{text}</a>'
    q = urllib.parse.quote
    page = (ROOT / 'src/page.html').read_text('utf8')
    for k, v in {'css': re.sub(r'url\((?=fonts/|img/)', f'url({base}', css), 'jsv': hashlib.md5(js.encode()).hexdigest()[:8], 'ld': dump(ld), 'logo': logo, 'wa': WA, 'x': X,
                 'phone_h': PHONE_H, 'phone': PHONE, 'site': SITE, 'path': path, 'base': base, 'lang': lang, 'langs': langs, 'boot': boot, 'chips': chips,
                 'cards': '\n'.join(card(p, t, base) for p in items), 'ask': q(t['ask_wa']),
                 'map': button(MAP, t['map']) if MAP else button(f'https://wa.me/{PHONE}?text={q(t["geo_wa"])}', t['geo']),
                 **{'t.' + k: esc(v) for k, v in t.items()}}.items():
        page = page.replace('{{' + k + '}}', v)
    left = re.findall(r'\{\{[\w.]+\}\}', page)
    if left: sys.exit(f'Толмаған орын: {left}')
    out = ROOT / path; out.mkdir(exist_ok=True)
    (out / 'index.html').write_text(page, 'utf8', newline='\n')
    (out / 'app.js').write_text(js, 'utf8', newline='\n')
    print(f'{lang}: {len(items)} үлгі, index.html {len(page.encode()) // 1024} КБ, app.js {len(js.encode()) // 1024} КБ')


def main():
    texts = json.loads((ROOT / 'src/text.json').read_text('utf8'))
    catalog = json.loads(re.sub(r'(\d) (?=[а-яәғқңөұүһі₸])', '\\1\u00a0', (ROOT / 'data/catalog.json').read_text('utf8')))
    css = '\n'.join(f.read_text('utf8') for f in sorted((ROOT / 'src/css').glob('*.css')))
    css = re.sub(r'\s*\n\s*', '', re.sub(r'/\*.*?\*/', '', css, flags=re.S))
    logo = (ROOT / 'src/logo.svg').read_text('utf8').strip()
    for lang in ('kk', 'ru'): build(lang, texts, catalog, css, logo)


if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    main()
