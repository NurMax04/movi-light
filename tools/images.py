"""Тауар суреттерін tools/raw ішінен қиып, img/ ішіне AVIF және WebP етіп шығарады.
Іске қосу:  python tools/images.py            (бәрі)
            python tools/images.py gold-80    (біреуі)
"""
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW, OUT = ROOT / 'tools/raw', ROOT / 'img'
TALL, WIDE = 4 / 5, 1.64
AVIF_W, WEBP_W = (360, 560, 900), 560

# аты: (файл, x, y, ен) үлеспен; биіктігі пішіннен шығады. fix: жазуды өшіру
TALLS = {
    'stairs-wave': ('DhPQmctIDLI', 0, .0, 1), 'butterfly': ('DgKZOVoodHe', .1, 0, .89),
    'cubes': ('DhMw5-Box8O', 0, .06, 1),
    'gold-80': ('DhM_8gBorY0', 0, .085, 1), 'oval-120': ('DgZtOcAIe8J', 0, .05, 1),
    'crystal-cloud': ('DgKfznmI84a', .08, .2, .84), 'glass-leaves': ('Dg7LK_wI7Bz', .03, .0, .94),
    'medusa': ('DguIuhAsXDR', 0, .115, 1), 'crystal-drops': ('DgkTHAKsuoo', .04, .285, .77),
    'leaf-2': ('Dg7TBtICH1U_s1', 0, 0, 1),
    'ribbon': ('Dg7TBtICH1U_s2', 0, 0, 1), 'three-rings': ('Dg7TBtICH1U_s3', 0, 0, 1),
    'white-balls': ('DhFylOiI_GN', 0, .13, 1), 'ice-rings': ('DgCoWxiyhj8', 0, .02, 1),
    'white-bells': ('DhNad04IdWS', .1, .015, .8),
    'black-gold-8': ('DgxMGfIiOFu_s0', 0, 0, 1), 'black-gold-8-b': ('DgxMGfIiOFu_s1', 0, 0, 1),
    'black-gold-8-c': ('DgxMGfIiOFu_s2', 0, 0, 1), 'black-gold-8-d': ('DgxMGfIiOFu_s3', 0, 0, 1),
    'kitchen-6': ('DgZsasCCFR0_s0', .16, 0, .72), 'kitchen-wave': ('DgZsasCCFR0_s1', .16, 0, .72),
    'kitchen-black': ('DgpwEm4M7p4', 0, .0, 1),
    'gold-crystal': ('Dg9XxasiIuu_s0', .06, .16, .88), 'curl-6': ('Dg9XxasiIuu_s1', .0, .205, 1),
    'curl-sale': ('Dg7mcVPIIAC', .18, .229, .645), 'disc': ('Dge9aelsp8E', 0, .2, 1),
    'cylinder': ('DgN18DFod9M', 0, .08, 1),
    'chrome-cage': ('Dg9WvYRoZFQ_s0', .345, .215, .37), 'bubbles': ('Dg9WvYRoZFQ_s0', .655, .2, .345),
    'line-black': ('DhNS6fdIIR_', 0, .19, 1),
}
WIDES = {
    'amber': ('DhSmw5pCOWC_s1', 0, .03, 1), 'white-flowers': ('DhSmw5pCOWC_s2', 0, .09, 1),
    'crystal-rain': ('DhSmw5pCOWC_s3', 0, .08, 1), 'crystal-balls': ('DhSmw5pCOWC_s4', 0, .075, 1),
    'teal-stones': ('DhSmw5pCOWC_s0', .14, .245, .72), 'triangle-led': ('DgkTJ0FMDuL', 0, .392, 1),
    'oval-shades': ('Df9t3J5INi0', .03, .262, .94), 'led-pendants': ('Df9ntENoE8A', .27, .262, .7),
}


def smooth(row, k=41):
    p = np.pad(row, ((k // 2, k // 2), (0, 0)), 'edge')
    return np.stack([np.convolve(p[:, c], np.ones(k) / k, 'valid') for c in range(3)], 1)


def fill(a, y0, y1, x0=0, x1=1, up=None, down=None):
    """y0..y1 аралығын (үлес) жоғарғы және төменгі таза жолдан тегіс толтырады."""
    H, W, _ = a.shape
    r0, r1, c0, c1 = int(y0 * H), int(y1 * H), int(x0 * W), int(x1 * W)
    top = a[max(r0 - 8, 0):max(r0, 1), c0:c1].mean(0) if up is None else None
    bot = a[r1:r1 + 8, c0:c1].mean(0) if down is None else None
    if top is None: top = bot
    if bot is None: bot = top
    t = np.linspace(0, 1, r1 - r0)[:, None, None]
    keep = smooth(top, 15)[None] * (1 - t) + smooth(bot, 15)[None] * t
    noise = np.random.default_rng(1).normal(0, 1.2, keep.shape)
    m = np.ones((1, c1 - c0, 1))
    if x1 < 1: m[0, -40:, 0] = np.linspace(1, 0, 40)
    a[r0:r1, c0:c1] = a[r0:r1, c0:c1] * (1 - m) + (keep + noise) * m


def load(name, src):
    im = Image.open(RAW / f'{src}.jpg').convert('RGB')
    a = np.asarray(im).astype(float).copy()
    if name == 'gold-crystal': fill(a, 0, .232, up=0); fill(a, .815, .999, down=0)
    if name == 'curl-6': fill(a, 0, .292, up=0); fill(a, .822, .999, down=0)
    if name == 'line-black': fill(a, .598, .815, 0, .54)
    return Image.fromarray(np.clip(a, 0, 255).astype('uint8'))


def one(job):
    name, (src, x, y, w), ratio = job
    im = load(name, src); W, H = im.size
    cw = w * W; ch = cw / ratio; top = min(y * H, H - ch)
    if top < 0: top, ch = 0, H; cw = ch * ratio
    im = im.crop((round(x * W), round(top), round(x * W + cw), round(top + ch)))
    sizes = [s * (2 if ratio > 1 else 1) for s in AVIF_W]
    done = []
    for old in (OUT / 'c').glob(f'{name}-*.avif'):          # бұрынғы қиықтан қалған өлшемдер
        if old.stem[len(name) + 1:].isdigit(): old.unlink()
    for s in sizes:
        s = min(s, im.width)
        if done and s <= done[-1] * 1.15: continue
        im.resize((s, round(s / ratio)), Image.LANCZOS).save(OUT / f'c/{name}-{s}.avif', quality=52, speed=5)
        done.append(s)
    s = min(WEBP_W * (2 if ratio > 1 else 1), im.width)
    im.resize((s, round(s / ratio)), Image.LANCZOS).save(OUT / f'c/{name}.webp', quality=72, method=5)
    return name, done


def hero():
    """Бірінші экран: көкжасыл тасты люстра. Үстіндегі жазу өшіріліп, төбе жоғары созылады."""
    a = np.asarray(Image.open(RAW / 'DhSmw5pCOWC_s0.jpg').convert('RGB')).astype(float).copy()
    H, W, _ = a.shape
    fill(a, 96 / H, 345 / H)
    up = smooth(a[:40].mean(0), 301)
    ext = np.repeat(up[None], 280, 0) + np.random.default_rng(2).normal(0, 1.2, (280, W, 3))
    m = np.linspace(0, 1, 90)[:, None, None]
    a[:90] = a[:90] * m + up[None] * (1 - m)
    im = Image.fromarray(np.clip(np.concatenate([ext, a])[:1402], 0, 255).astype('uint8'))
    for s in (480, 720, 1122): im.resize((s, round(s * 1.25)), Image.LANCZOS).save(OUT / f'hero-{s}.avif', quality=50, speed=4)
    im.resize((720, 900), Image.LANCZOS).save(OUT / 'hero.webp', quality=74)
    og = im.crop((0, 560, 1122, 560 + 589)).resize((1200, 630), Image.LANCZOS); og.save(OUT / 'og.jpg', quality=84)
    b = Image.open(RAW / 'DgfEiHGM47s.jpg').convert('RGB'); W, H = b.size
    b = b.crop((0, round(H * .1), W, round(H * .1 + W * 1.12)))
    for s in (400, 800): b.resize((s, round(s * 1.12)), Image.LANCZOS).save(OUT / f'store-{s}.avif', quality=50, speed=4)
    b.resize((800, 896), Image.LANCZOS).save(OUT / 'store.webp', quality=74)


if __name__ == '__main__':
    pick = sys.argv[1:]
    jobs = [(n, v, TALL) for n, v in TALLS.items()] + [(n, v, WIDE) for n, v in WIDES.items()]
    jobs = [j for j in jobs if not pick or j[0] in pick]
    (OUT / 'c').mkdir(parents=True, exist_ok=True)
    if not pick or 'hero' in pick: hero()
    with ProcessPoolExecutor(4) as ex:
        for name, done in ex.map(one, jobs): print(name, done)
