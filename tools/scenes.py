"""2 және 3-нұсқаның сахна суреттері: tools/raw -> wp-theme/.../variants/N/*.avif, *.webp"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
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
