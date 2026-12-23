"""Geologica қарпінен сайтқа керек үш шағын файл жасайды (fonts/*.woff2).
Керегі:  pip install fonttools brotli
Жаңа таңба керек болса, CHARS-қа қосып, қайта іске қосыңыз:  python tools/fonts.py"""
import io, re, sys, urllib.parse, urllib.request
from pathlib import Path
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools import subset
sys.stdout.reconfigure(encoding='utf-8')
OUT = Path(__file__).resolve().parent.parent / 'fonts'
CYR = 'АӘБВГҒДЕЁЖЗИЙКҚЛМНҢОӨПРСТУҰҮФХҺЦЧШЩЪЫІЬЭЮЯ'
LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
CHARS = CYR + CYR.lower() + LAT + LAT.lower() + '0123456789 .,:;!?%+-–—−/()«»"\'№₸×@&_\u00a0'
UA = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140 Safari/537.36'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
css = get('https://fonts.googleapis.com/css2?family=Geologica:CRSV,SHRP,slnt,wght@0,0..100,0,100..900&text=' + urllib.parse.quote(CHARS)).decode()
src = get(re.findall(r'url\((\S+?)\)', css)[0])
print({a.axisTag: (a.minValue, a.maxValue) for a in TTFont(io.BytesIO(src))['fvar'].axes})
# SHRP: әріп ұшының қиықтығы (0 жұмсақ, 100 қырлы)
for name, shrp, wght in (('display', 100, 500), ('text', 0, 360), ('text-bold', 0, 550)):
    f = TTFont(io.BytesIO(src))
    want = {'SHRP': shrp, 'wght': wght}
    f = instantiateVariableFont(f, {a.axisTag: want.get(a.axisTag, a.defaultValue) for a in f['fvar'].axes})
    o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = ['kern', 'mark', 'ccmp', 'locl', 'liga']
    s = subset.Subsetter(o); s.populate(text=CHARS); s.subset(f)
    f.flavor = 'woff2'; p = OUT / f'{name}.woff2'; f.save(p)
    miss = [c for c in CHARS if ord(c) not in f.getBestCmap()]
    print(name, p.stat().st_size, 'жоқ таңбалар:', miss, 'upem', f['head'].unitsPerEm, 'asc', f['hhea'].ascent, f['hhea'].descent)
