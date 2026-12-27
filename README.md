# video-game-collection-inventory

A spreadsheet of my video game and console collection with estimated prices, and a 3D web app to browse it.

## What is here

- `collection.xlsx`: the inventory, with condition, price source and value in USD and TL.
- `app/`: the web app. Pick a console, browse its shelf, open the cases, take out the discs and press power.
- `data.py`: the collection list that the spreadsheet and the app are built from.
- `build_app_data.py`: writes `app/data.js` from `data.py`.
- `build_sheet.py`: writes `collection.xlsx`. Open and save it once in Excel or LibreOffice so the formulas have values.
- `pack_assets.py`: packs downloaded covers and models into `app/covers/` and `app/models/`. The original downloads are not in this repository, only the packed results.
- `tests/app.test.js`: browser checks. Needs Node and Playwright.

## Run the app

```
python3 -m http.server 8000 --directory app
```

Then open http://localhost:8000. It loads three.js from cdn.jsdelivr.net, so it needs an internet connection.

## Rebuild after changing the list

```
python3 build_app_data.py
python3 build_sheet.py
```

## Prices

Estimates from December 2026, mostly PriceCharting figures found through search. Rows marked "Nearest match" or "My estimate" are less certain. Reproduction discs count as zero, and TL is a straight currency conversion.

## Credits

Box art belongs to its publishers. It came from [libretro-thumbnails](https://github.com/libretro-thumbnails), [aldostools/Resources](https://github.com/aldostools/Resources), [x360db](https://github.com/xenia-manager/x360db) and [Wikipedia](https://en.wikipedia.org).

Console models come from Sketchfab through [Objaverse](https://huggingface.co/datasets/allenai/objaverse). They were made smaller, and some are recoloured in the app. Those marked NC may not be used commercially.

| Model | Author | Licence |
|---|---|---|
| [Playstation 3](https://sketchfab.com/3d-models/d3eb52c6cf144601a52c99f9be78dfec) | Smoggybeard | [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| [Playstation 4](https://sketchfab.com/3d-models/d4d72667ee8244a194b2416ff6de84b7) | Smoggybeard | [CC BY-NC-SA](https://creativecommons.org/licenses/by-nc-sa/4.0/) |
| [PlayStation 2 Slim](https://sketchfab.com/3d-models/c9094975e93144ad9507306f2d970451) | Alvaroxidis | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Sony PSP](https://sketchfab.com/3d-models/dca89d10ec304d0cab76837750df7761) | strov | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [XBox 360 (Black)](https://sketchfab.com/3d-models/f65ac4721fd34dd8a8b63adfa712f5b8) | Rob Bryant, Jr | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Xbox 360](https://sketchfab.com/3d-models/016f5e139f0b4115abea6ac20e7da139) | K\_L\_I\_T\_Z\_K\_E | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Xbox One](https://sketchfab.com/3d-models/8866e33768e84b27b69e07abcde8a593) | Darren.Hogan | [CC BY-NC](https://creativecommons.org/licenses/by-nc/4.0/) |
| [Xbox Series S](https://sketchfab.com/3d-models/a4b50904fe8a407fa1c1ed2a652d8c94) | Qwaffi | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Xbox](https://sketchfab.com/3d-models/6ded51a4060d49198bc80ed5403718ff) | rubikreef | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Wii](https://sketchfab.com/3d-models/de002df1771144e2ba2eef5b2f6c1fb9) | lonkreborn | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [nintendo Switch OLED](https://sketchfab.com/3d-models/353d01e89fe04f2f9fc9908359e20ca4) | Amvall.Vall | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Nintendo DS Lite](https://sketchfab.com/3d-models/ca529eb7208746e89b7a28fd2246659d) | Cianon | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Game Boy Color](https://sketchfab.com/3d-models/277998bca398436faaece92470d93372) | pagesm | [CC BY](https://creativecommons.org/licenses/by/4.0/) |
| [Lain Li PC Case](https://sketchfab.com/3d-models/01c658e1f7f34a0b9e99ab45b987206b) | BigBeans1048 | [CC BY-NC](https://creativecommons.org/licenses/by-nc/4.0/) |

The model loader is adapted from [three.js](https://github.com/mrdoob/three.js) (MIT, see `licenses/three.js-LICENSE.txt`).
