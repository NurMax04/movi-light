# MOVI LIGHT

Шымкенттегі люстра дүкенінің сайты. WordPress темасы, ішінде үш дизайн нұсқасы бар.

| | |
| --- | --- |
| Үш нұсқаны салыстыру | https://nurmax04.github.io/movi-light/ |
| 1. Хрусталь | https://nurmax04.github.io/movi-light/1/ |
| 2. Ақ зал | https://nurmax04.github.io/movi-light/2/ |
| 3. Салон | https://nurmax04.github.io/movi-light/3/ |

`1/`, `2/`, `3/`, `media/`, `theme/` папкалары клиентке көрсетуге арналған көшірме. Нағыз сайт `wp-theme/movi-light/` ішінде.

## WordPress-ке қою

1. `movi-light-theme.zip` файлын жүктеп алыңыз.
2. WordPress: Сыртқы түрі → Темалар → Қосу → Теманы жүктеу. Zip-ті таңдап, іске қосыңыз.
3. Сыртқы түрі → **MOVI LIGHT**: дизайн нұсқасын таңдаңыз да, «Люстраларды жүктеу» түймесін басыңыз. 35 үлгі суретімен қосылады.

Керегі: WordPress 6.4+, PHP 7.4+. Қосымша плагин керек емес.

## Күнделікті жұмыс

- **Баға, сипаттама, сурет:** Люстралар → керек люстра. Баға бос болса, «Бағасын сұраңыз» шығады.
- **Жаңа люстра:** Люстралар → Люстра қосу. Басты суреті, түрі, бөлмесі оң жақта.
- **Телефон, мекенжай, жұмыс уақыты, карта, басты тақырып:** Сыртқы түрі → MOVI LIGHT.
- **Орысша:** `/ru/` мекенжайында. Әр люстраның орысша атауы мен сипаттамасы өз бетінде жазылады.

## Кодты өзгерту

| Не | Қайда |
| --- | --- |
| Мәтіндер, екі тілде | `wp-theme/movi-light/inc/text.json` |
| Нұсқаның басты беті | `wp-theme/movi-light/variants/N/home.php`, `home.css`, `home.js` |
| Түсі, қарпі | `wp-theme/movi-light/variants/N/style.css` |
| 3D люстра | `tools/crystal.src.js` (кішірейтілгені `variants/1/crystal.js`) |
| Каталог, люстра беті | `archive-lustra.php`, `single-lustra.php`, `parts/card.php` |

Көшірмені жаңарту: жергілікті WordPress-ті қосып (`tools/dev-variant.php` файлын mu-plugins ішіне салып), `node tools/export.mjs http://127.0.0.1:9400`. Zip: `python tools/zip.py`.
