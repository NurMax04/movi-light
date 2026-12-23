"""2 және 3-нұсқаның сахна суреттері: tools/raw -> wp-theme/.../variants/N/*.avif, *.webp"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, str(Path(__file__).parent))
import images as I
V = I.ROOT / 'wp-theme/movi-light/variants'
def out(im, path, widths, q=52):
    for w in widths:
        w = min(w, im.width); im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(V / f'{path}-{w}.avif', quality=q, speed=4)
    w = min(720, im.width); im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(V / f'{path}.webp', quality=72, method=6)
    print(path, im.size)
raw = lambda n: Image.open(I.RAW / f'{n}.jpg').convert('RGB')
# көкжасыл тасты бөлме: жазуы өшіріліп, төбесі созылады
a = np.asarray(raw('DhSmw5pCOWC_s0')).astype(float).copy(); H, W, _ = a.shape
I.fill(a, 96 / H, 345 / H); up = I.smooth(a[:40].mean(0), 301); n = 420
ext = np.repeat(up[None], n, 0) + np.random.default_rng(2).normal(0, 1.2, (n, W, 3)); m = np.linspace(0, 1, 90)[:, None, None]
a[:90] = a[:90] * m + up[None] * (1 - m)
out(Image.fromarray(np.clip(np.concatenate([ext, a]), 0, 255).astype('uint8')), '2/room', (560, 820, 1122))
out(raw('DhM_8gBorY0'), '3/day', (560, 941))
out(raw('DgZsasCCFR0_s0'), '3/kitchen', (560, 1100)); out(raw('Dg7TBtICH1U_s3'), '3/living', (560, 941)); out(raw('DhPQmctIDLI'), '3/stairs', (560, 941))
out(raw('DgxMGfIiOFu_s0'), '3/touch', (560, 1122))

# 3-нұсқа: сол бөлменің кешкі суреті. Жалғыз жарық көзі люстраның өзі
im = raw('DhM_8gBorY0'); a = np.asarray(im).astype(float) / 255; H, W, _ = a.shape
yy, xx = np.mgrid[0:H, 0:W]; t = np.linspace(np.pi, 2 * np.pi, 60)
drum = [(464 + 299 * np.cos(x), 647 + 88 * np.sin(x)) for x in t] + [(764, 672), (763, 828), (742, 862), (680, 902), (590, 930), (465, 944), (350, 937), (260, 907), (198, 874), (166, 840), (164, 672)]
stem = [(423, 234), (517, 234), (502, 280), (486, 300), (484, 510), (488, 562), (446, 562), (448, 510), (454, 300), (438, 280)]
def shape(p, blur):
    m = Image.new('L', (W, H), 0); ImageDraw.Draw(m).polygon(p, fill=255); return np.asarray(m.filter(ImageFilter.GaussianBlur(blur))).astype(float)[..., None] / 255
body = shape(drum, 2.2); rod = shape(stem, 1.6) * np.clip((a[..., :1] - a[..., 2:] - .30) / .12, 0, 1)
r = np.sqrt((xx - 464) ** 2 + ((yy - 720) / 1.1) ** 2) / W
pool = (np.exp(-(r / .40) ** 2) * .95 + np.exp(-(r / .72) ** 2) * .20)[..., None]                       # қабырға мен төбеге түскен жарық
day = np.clip((190 - xx) / 60, 0, 1) * np.clip((yy - 560) / 80, 0, 1)                                    # терезе жағы: сыртта түн
lin = a ** 2.2; lum = lin.mean(2, keepdims=True); lin = lin / (1 + lum * 1.5)                           # күн дағын бәсеңдету
lin = lin * (1 - .86 * day[..., None])
night = lin * (np.array([.040, .037, .056]) + pool * np.array([1.18, .88, .56])) * (1 - body)
night = night * (1 - rod) + (a ** 2.2) * np.array([.62, .50, .32]) * rod
night += (a ** 2.0) * np.array([1.16, 1.0, .78]) * body
glow = np.exp(-(r / .34) ** 2)[..., None] * np.array([.055, .036, .016]) * (1 - body)
out(Image.fromarray((np.clip(night + glow, 0, 1) ** (1 / 2.1) * 255).astype('uint8')), '3/night', (560, 941))
