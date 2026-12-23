"""Теманы WordPress-ке жүктейтін zip-ке жинайды: movi-light-theme.zip"""
import zipfile
from pathlib import Path
R = Path(__file__).resolve().parent.parent
with zipfile.ZipFile(R / 'movi-light-theme.zip', 'w', zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for f in sorted((R / 'wp-theme/movi-light').rglob('*')):
        if f.is_file(): z.write(f, f.relative_to(R / 'wp-theme').as_posix())
print((R / 'movi-light-theme.zip').stat().st_size // 1024, 'KB')
