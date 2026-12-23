"""Үш нұсқаның қаріптерін шағын woff2 файлдарға айналдырады (wp-theme/movi-light/assets/fonts).
Керегі:  pip install fonttools brotli.  Жаңа таңба керек болса, CHARS-қа қосып, қайта іске қосыңыз."""
import io, re, sys, urllib.parse, urllib.request
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
sys.stdout.reconfigure(encoding='utf-8')
OUT = Path(__file__).resolve().parent.parent / 'wp-theme/movi-light/assets/fonts'
CYR = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ'
LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
CHARS = CYR + CYR.lower() + LAT + LAT.lower() + '0123456789 .,:;!?%+-–—−/()«»"\'№₸×@&_\u00a0'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'}
JOBS = {  # файл: (Google Fonts сұрауы, осьтер)
    'flare': ('Commissioner:FLAR,VOLM,slnt,wght@0..100,0..100,0,100..900', {'FLAR': 100, 'VOLM': 0, 'wght': 330}),
    'comm': ('Commissioner:FLAR,VOLM,slnt,wght@0..100,0..100,0,100..900', {'FLAR': 0, 'VOLM': 0, 'wght': 400}),
    'comm-b': ('Commissioner:FLAR,VOLM,slnt,wght@0..100,0..100,0,100..900', {'FLAR': 0, 'VOLM': 0, 'wght': 600}),
    'onest': ('Onest:wght@100..900', {'wght': 400}), 'onest-b': ('Onest:wght@100..900', {'wght': 600}),
    'serif': ('Noto+Serif+Display:wght@100..900', {'wght': 400}),
}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
cache = {}
for name, (q, want) in JOBS.items():
    if q not in cache:
        css = get(f'https://fonts.googleapis.com/css2?family={q}&text=' + urllib.parse.quote(CHARS)).decode()
        cache[q] = get(re.findall(r'url\((\S+?)\)', css)[0])
    f = TTFont(io.BytesIO(cache[q]))
    if 'fvar' in f: f = instantiateVariableFont(f, {a.axisTag: want.get(a.axisTag, a.defaultValue) for a in f['fvar'].axes})
    o = subset.Options(); o.hinting = False; o.layout_features = ['kern', 'mark', 'ccmp', 'locl', 'liga']
    s = subset.Subsetter(o); s.populate(text=CHARS); s.subset(f); f.flavor = 'woff2'; p = OUT / f'{name}.woff2'; f.save(p)
    print(name, p.stat().st_size, 'жоқ:', [c for c in CHARS if ord(c) not in f.getBestCmap()], round(f['hhea'].ascent / f['head'].unitsPerEm, 3), round(f['hhea'].descent / f['head'].unitsPerEm, 3))
