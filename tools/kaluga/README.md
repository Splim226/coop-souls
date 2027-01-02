# Модель Калуги

Фігуру виліплено кодом: `head.py` — голова, `body.py` — тулуб, руки, одяг.

1. `pip install numpy scipy scikit-image trimesh fast-simplification xatlas embreex pillow numba`
2. `python asm.py 18` — детальна скульптура й тіні (`hi.pkl`)
3. `python bake.py` — легка модель `kalmesh.js` і малюнок `kaluga.webp`; їх треба покласти в `js/` та `img/`
