"""ЗАМКИ И КЛЮЧИ GEMINI ДЛЯ ПРИЛОЖЕНИЯ (владелец 04.12.2026: «повырезай замки и ключи; открытый — дужка поднята, с одной
стороны короче; на плашках — один аккуратный стандартный замок, а там, где открывается с эффектом, — модные; разные
по дням недели; женские и мужские; с черепом — не брать»).

Источник — tools/locks/source.png: лист 4×6 замков с ключами на чёрном фоне (имена клеток r<ряд>c<столбец>).
Делает:
  assets/locks/<часть>/<имя>-shackle.webp, -body.webp, -key.webp — слои одного холста: дужка (в закрытом положении,
      левая нога продлена вниз на dy — уходит в корпус), корпус поверх неё, ключ стоймя (кольцо сверху, бородка внизу);
  assets/locks/<часть>/icon-closed.webp, icon-open.webp — стандартный замок части, собранный целиком (для строк);
  js/locks/look/catalog.js — размеры, на сколько поднимается дужка, где скважина, где ось ключа.
Открытый = дужка поднята на dy: длинная (левая) нога остаётся в корпусе, правая выходит — «с одной стороны короче».
Открытые на листе (щиты) — наоборот: закрытое положение = дужка опущена на зазор правой ноги.
Ажурные сердца без дужки (ряд 2) получают дужку розового ажурного замка r1c2.

Запуск (из корня gsl-woman; нужны Pillow, numpy, scipy): python -I tools/locks.py   затем  npm run files
"""
import json
import math
import os
import shutil

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as ndi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'locks', 'source.png')
OUT = os.path.join(ROOT, 'assets', 'locks')
CATALOG = os.path.join(ROOT, 'js', 'locks', 'look', 'catalog.js')

# fancy — модные замки для анимации «ключ в замке», идут по кругу: каждое открытие — следующий (владелец 04.12.2026:
# «чтобы каждый раз замок был другой; у мужчин — и золотые; для женщин — красивые»). Все — со скважиной.
# Закрытые на листе, открытые на листе (щиты, OPEN_ON_SHEET), корпуса без дужки (NO_SHACKLE + дужка r1c2).
PARTS = {
    'woman': {
        'standard': 'r2c1',  # розовое ажурное сердце со скважиной (в цвет розовой части) — на всех плашках и в строках
        'pendant': 'r3c1',   # ключ у кружка в шапке — золотой, светлый: виден на тёмном
        # крылья, ажурные сердца, золотое сердце с камнем — чередуются золото и розовое золото
        'fancy': ['r3c1', 'r2c1', 'r3c2', 'r2c3', 'r6c2', 'r3c3'],
    },
    'man': {
        'standard': 'r6c3',  # бронзовый щит: открытый вид нарисован самим Gemini — самый чистый
        'pendant': 'r3c4',   # золотой ключ: бронзовый на тёмной шапке не виден
        # золото, бронза, медь, сталь и серебро — чередуются
        'fancy': ['r3c4', 'r4c2', 'r6c4', 'r1c3', 'r5c2', 'r6c1', 'r6c3', 'r5c4'],
    },
}
OPEN_ON_SHEET = {'r1c4', 'r3c4', 'r4c4', 'r6c3', 'r6c4'}
NO_SHACKLE = {'r2c1', 'r2c2', 'r2c3', 'r2c4'}
SHACKLE_DONOR = 'r1c2'
KEYHOLE = {'r5c4': {'x': 73.0, 'y0': 139.0, 'y1': 161.0}}  # скважина в бронзовой втулке — программа её не видит
KEY_FROM = {'r6c1': 'r6c4'}  # стальному замку — серебряный ключ (на листе у него розовый)
LIFT = 0.16  # закрытому замку: на сколько поднять дужку — доля высоты замка
# Значок открытого замка на плашках (30 точек): дужка поднята заметно — доля высоты замка (владелец 04.12.2026: «замки
# открылись, а визуально закрыты» — подъём на зазор ноги, 6 точек из 150, на плашке был меньше точки)
ICON_LIFT = 0.22


def load():
    rgb = np.asarray(Image.open(SRC).convert('RGB'))
    mx = rgb.astype(np.int16).max(axis=2)
    lab, _ = ndi.label(mx < 30)
    edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    fg = ndi.binary_opening(~np.isin(lab, list(edge)), iterations=1)
    comp, _ = ndi.label(fg)
    objs = []
    for i, sl in enumerate(ndi.find_objects(comp), 1):
        area = int((comp[sl] == i).sum())
        if area < 150:
            continue
        objs.append({'id': i, 'area': area, 'y0': sl[0].start, 'y1': sl[0].stop, 'x0': sl[1].start, 'x1': sl[1].stop})
    locks = [o for o in objs if o['area'] > 10000]
    keys = [o for o in objs if o['area'] < 3000]
    cells = {}
    for o in locks:
        r = int((o['y0'] + o['y1']) / 2 // 200) + 1
        c = int((o['x0'] + o['x1']) / 2 // 224) + 1
        k = min(keys, key=lambda k: (k['x0'] - (o['x1'] - 60)) ** 2 + (k['y0'] - (o['y1'] - 70)) ** 2)
        cells[f'r{r}c{c}'] = (o, k)
    return rgb, comp, cells


def rgba(rgb, comp, o, pad=2):
    """Вырезка: цвет и прозрачность по маске объекта (край чуть смягчён)."""
    y0, y1, x0, x1 = o['y0'] - pad, o['y1'] + pad, o['x0'] - pad, o['x1'] + pad
    m = (comp[y0:y1, x0:x1] == o['id']).astype(np.float32)
    a = ndi.gaussian_filter(m, 0.6)
    a = np.clip(a * 1.15, 0, 1) * (ndi.binary_dilation(m > 0, iterations=1))
    out = np.dstack([rgb[y0:y1, x0:x1], (a * 255).astype(np.uint8)])
    return out


def clear_shackle_hole(img):
    """Просвет внутри дужки — фон: тёмное пятно в верхней части замка, замкнутое дужкой и корпусом."""
    lum = img[..., :3].astype(np.int16).max(axis=2)
    a = img[..., 3] > 0
    lab, n = ndi.label((lum < 35) & a)
    h = img.shape[0]
    for i in range(1, n + 1):
        yy, xx = np.nonzero(lab == i)
        if len(yy) > 150 and yy.mean() < 0.42 * h:
            hole = ndi.binary_dilation(lab == i, iterations=1)
            img[hole, 3] = 0
    return img


def runs(row):
    out, start = [], None
    for x, v in enumerate(row):
        if v and start is None:
            start = x
        if not v and start is not None:
            out.append((start, x)); start = None
    if start is not None:
        out.append((start, len(row)))
    return out


def legs(img):
    """Дужка по «ярким» точкам (тень в просвете не мешает): ноги — строки ровно с двумя узкими полосами, далеко друг
    от друга; самый длинный такой кусок сверху — [la, lb]. Возвращает la, lb и первую строку корпуса (широкая полоса)."""
    lum = img[..., :3].astype(np.int16).max(axis=2)
    bright = (img[..., 3] > 128) & (lum > 40)
    W = img.shape[1]
    rr = [runs(r) for r in bright]
    ok = [len(r) == 2 and all(b - a < 0.24 * W for a, b in r) and r[1][0] - r[0][1] > 0.22 * W for r in rr]
    # нога кончается, где начинает расширяться (лепесток корпуса подходит к ноге)
    cand = [y for y, v in enumerate(ok) if v]
    if cand:
        base = [rr[y] for y in cand[:12]]
        lw = float(np.median([r[0][1] - r[0][0] for r in base])); rw = float(np.median([r[1][1] - r[1][0] for r in base]))
        ok = [v and (rr[y][0][1] - rr[y][0][0]) <= 1.35 * lw + 1 and (rr[y][1][1] - rr[y][1][0]) <= 1.35 * rw + 1 for y, v in enumerate(ok)]
    best, cur = (0, -1), None
    for y, v in enumerate(ok):
        if v and cur is None:
            cur = y
        if (not v or y == len(ok) - 1) and cur is not None:
            end = y - 1 if not v else y
            if end - cur > best[1] - best[0]:
                best = (cur, end)
            cur = None
    la, lb = best
    wide = next((y for y in range(lb + 1, len(rr)) if any(b - a > 0.5 * W for a, b in rr[y])), lb + 1)
    return la, lb, wide, rr


def split(img, open_on_sheet=False):
    """Слой дужки и слой корпуса; просвет между ногами — прозрачный. Закрытый: корпус — сразу под ногами (там, где
    появилось что-то кроме них: лепестки, крылья). Открытый на листе: корпус — первая широкая строка."""
    la, lb, wide, rr = legs(img)
    yc = wide if open_on_sheet else min(lb + 1, wide)
    img = img.copy()
    for y in range(max(0, la - 1), min(yc, len(rr))):
        r = rr[y]
        if len(r) >= 2:
            img[y, r[0][1]:r[-1][0], 3] = 0
    sh = img.copy(); sh[yc:, :, 3] = 0
    # в дужке — только металл: тёмная тень (у крыльев, в просвете) при подъёме видна полосой
    lum = sh[..., :3].astype(np.int16).max(axis=2)
    keep = ndi.binary_dilation(lum > 40, iterations=1)
    sh[~keep, 3] = 0
    bd = img.copy(); bd[:yc, :, 3] = 0
    return sh, bd, yc, lb, (rr[lb][0] if 0 <= lb < len(rr) and rr[lb] else None)


def extend_left_leg(sh, yc, dy, leg):
    """Левая нога дужки (колонки leg — из найденных ног, не крыло и не лепесток) продлевается вниз на dy: за корпусом
    не видно, а когда дужка поднята — нога остаётся в корпусе."""
    h, w, _ = sh.shape
    out = np.zeros((h + dy, w, 4), np.uint8)
    out[:h] = sh
    if not leg:
        return out
    a, b = leg
    row = sh[yc - 1]
    for y in range(yc, yc + dy):
        out[y, a:b] = row[a:b]
    return out


def keyhole(bd):
    """Скважина: самое крупное тёмное пятно внутри корпуса около середины."""
    a = bd[..., 3] > 128
    ys, xs = np.nonzero(a)
    if not len(ys):
        return None
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    lum = bd[..., :3].astype(np.int16).max(axis=2)
    filled = ndi.binary_fill_holes(a)
    dark = (lum < 26) & filled
    lab, n = ndi.label(dark)
    best = None
    for i in range(1, n + 1):
        yy, xx = np.nonzero(lab == i)
        if len(yy) < 40:
            continue
        cx, cy = xx.mean(), yy.mean()
        bw, bh = xx.max() - xx.min() + 1, yy.max() - yy.min() + 1
        if abs(cx - (x0 + x1) / 2) > 0.18 * (x1 - x0) or not (y0 + 0.25 * (y1 - y0) < cy < y0 + 0.85 * (y1 - y0)):
            continue
        if not (0.03 * (x1 - x0) < bw < 0.3 * (x1 - x0) and 0.06 * (y1 - y0) < bh < 0.4 * (y1 - y0)):
            continue
        if best is None or len(yy) > best[0]:
            best = (len(yy), cx, yy.min(), yy.max())
    if not best:
        return None
    return {'x': float(best[1]), 'y0': float(best[2]), 'y1': float(best[3])}


def upright_key(k):
    """Ключ стоймя: кольцо сверху, бородка внизу (на листе ключи лежат наискосок, кольцо — справа вверху)."""
    a = k[..., 3] > 128
    ys, xs = np.nonzero(a)
    pts = np.stack([xs - xs.mean(), ys - ys.mean()])
    w, v = np.linalg.eigh(np.cov(pts))
    vx, vy = v[:, -1]
    if vx < 0:
        vx, vy = -vx, -vy  # направление к кольцу (вправо-вверх)
    theta = math.degrees(math.atan2(-vy, vx))
    im = Image.fromarray(k, 'RGBA').rotate(90 - theta, resample=Image.BICUBIC, expand=True)
    im = im.crop(im.getbbox())
    arr = np.asarray(im)
    m = arr[..., 3] > 128
    h = m.shape[0]
    mid = m[int(h * 0.45):int(h * 0.7)]
    xs = np.nonzero(mid)[1]
    axis = float(np.median(xs)) if len(xs) else m.shape[1] / 2
    return arr, axis


def shorten_shaft(arr, keep=0.4):
    """Ключ у кружка — со стержнем короче (владелец 04.12.2026: «чуть-чуть укоротить, длину стержня уменьшить»):
    узкие строки между кольцом и бородкой — стержень; из его середины убирается (1 − keep) длины."""
    m = arr[..., 3] > 128
    w = m.sum(axis=1)
    h = len(w)
    mid = w[int(h * 0.35):int(h * 0.65)]
    narrow = float(np.median(mid[mid > 0])) if (mid > 0).any() else 0
    rows = [y for y in range(int(h * 0.2), int(h * 0.85)) if 0 < w[y] <= 1.5 * narrow + 1]
    if len(rows) < 10:
        return arr
    a, b = rows[0], rows[-1]
    cut = int((b - a) * (1 - keep))
    c0 = a + ((b - a) - cut) // 2
    return np.concatenate([arr[:c0], arr[c0 + cut:]])


def despeckle(arr, min_px=60):
    """Соринки — долой: отдельные крошки картинки (неоновая нить вокруг замка их высвечивает точками)."""
    arr = arr.copy()
    lab, n = ndi.label(arr[..., 3] > 20)
    if n > 1:
        sizes = ndi.sum(np.ones_like(lab), lab, range(1, n + 1))
        for i, sz in enumerate(sizes, 1):
            if sz < min_px:
                arr[lab == i, 3] = 0
    return arr


def save(arr, path, q=88):
    arr = despeckle(arr)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    Image.fromarray(arr, 'RGBA').save(path, 'WEBP', quality=q, method=6)


def open_from_layers(sh, bd, body_top, leg, lift):
    """Значок открытого замка из слоёв (замки, нарисованные на листе закрытыми): дужка в закрытом положении поднята на
    lift, левая нога продлена — остаётся в корпусе, правая выходит. Холст растёт вверх на lift."""
    h, w, _ = sh.shape
    ext = extend_left_leg(sh, body_top, lift + 3, leg)[:h + lift]
    canvas = Image.new('RGBA', (w, h + lift))
    canvas.alpha_composite(Image.fromarray(np.ascontiguousarray(ext), 'RGBA'), (0, 0))
    canvas.alpha_composite(Image.fromarray(bd, 'RGBA'), (0, lift))
    return canvas


def open_from_picture(closed, lift_share):
    """Значок открытого замка из готового закрытого (замки, нарисованные на листе открытыми: их слои режутся по первой
    широкой строке, и плечи корпуса уехали бы вместе с дужкой). Корпус — с первой строки, где сплошной кусок ≥ 60 %
    ширины замка (две ноги с просветом — ещё не корпус), выше — дужка; левая нога продлевается вниз."""
    c = np.asarray(closed.crop(closed.getbbox()))
    h, w, _ = c.shape
    a = c[..., 3] > 128
    # ширина строки — самый длинный сплошной кусок: две ноги дужки с просветом между ними — ещё не корпус
    width = np.array([max((e - b for b, e in runs(r)), default=0) for r in a])
    top = int(np.argmax(width >= 0.6 * width.max()))
    lift = max(6, int(lift_share * h))
    sh = c.copy(); sh[top:, :, 3] = 0
    bd = c.copy(); bd[:top, :, 3] = 0
    lr = runs(a[top - 1])
    ext = extend_left_leg(sh, top, lift + 3, lr[0] if lr else None)[:h + lift]
    canvas = Image.new('RGBA', (w, h + lift))
    canvas.alpha_composite(Image.fromarray(np.ascontiguousarray(ext), 'RGBA'), (0, 0))
    canvas.alpha_composite(Image.fromarray(np.ascontiguousarray(bd), 'RGBA'), (0, lift))
    return canvas


def compose(sh, bd, lift):
    """Целый замок: дужка (поднята на lift) под корпусом."""
    h, w, _ = sh.shape
    canvas = Image.new('RGBA', (w, h))
    s = Image.fromarray(sh, 'RGBA')
    canvas.alpha_composite(s, (0, -lift) if lift >= 0 else (0, 0))
    canvas.alpha_composite(Image.fromarray(bd, 'RGBA'))
    return canvas


def build_lock(name, rgb, comp, cells):
    o, k = cells[KEY_FROM.get(name, name)][0], cells[KEY_FROM.get(name, name)][1]
    o = cells[name][0]
    img = clear_shackle_hole(rgba(rgb, comp, o))
    if name in NO_SHACKLE:
        donor = clear_shackle_hole(rgba(rgb, comp, cells[SHACKLE_DONOR][0]))
        dsh, dbd, dyc, _, _ = split(donor)
        dys, dxs = np.nonzero(dbd[..., 3] > 128)
        bys, bxs = np.nonzero(img[..., 3] > 128)
        scale = (bxs.max() - bxs.min()) / (dxs.max() - dxs.min())
        shack = Image.fromarray(dsh[:dyc], 'RGBA')
        shack = shack.resize((max(1, round(shack.width * scale)), max(1, round(shack.height * scale))), Image.LANCZOS)
        sh_arr = np.asarray(shack)
        # дужку — над корпусом, по центру; холст растёт вверх на высоту дужки
        top = sh_arr.shape[0]
        h, w = img.shape[:2]
        W = max(w, sh_arr.shape[1])
        canvas = np.zeros((h + top, W, 4), np.uint8)
        ox = (W - w) // 2
        canvas[top:top + h, ox:ox + w] = img
        cx = int(round((bxs.min() + bxs.max()) / 2 + ox - sh_arr.shape[1] / 2))
        by0 = bys.min() + top
        sh_full = np.zeros_like(canvas)
        y_at = by0 + int(0.04 * h) - sh_arr.shape[0]  # ноги чуть заходят на верх лепестков
        sh_full[y_at:y_at + sh_arr.shape[0], cx:cx + sh_arr.shape[1]] = sh_arr
        bd = canvas.copy()
        sh, yc = sh_full, y_at + sh_arr.shape[0]
        lr = runs(sh[yc - 1, :, 3] > 128)
        leg = lr[0] if lr else None  # левая нога пересаженной дужки
        sh[yc:, :, 3] = 0
    else:
        sh, bd, yc, lb, leg = split(img, name in OPEN_ON_SHEET)
    H = bd.shape[0]
    if name in OPEN_ON_SHEET:
        # открытый на листе: зазор короткой ноги (её низ выше) = на сколько опустить дужку, чтобы закрыть.
        # Холст — как на листе (дужка в открытом положении помещается); закрытая дужка — сдвинута вниз на dy
        dy = max(int(yc - (lb + 1)), 6)  # низ короткой ноги — конец «двух ног»
        pad = np.zeros((dy, bd.shape[1], 4), np.uint8)
        sh_layer = np.concatenate([pad, sh])[:H]  # лишнее снизу уходит под корпус
        bd_layer = bd
    else:
        dy = int(LIFT * H)
        ext = extend_left_leg(sh, yc, dy, leg)  # высота H+dy
        pad = np.zeros((dy, bd.shape[1], 4), np.uint8)
        sh_layer = np.concatenate([pad, ext[:H]])
        bd_layer = np.concatenate([pad, bd])
        # нижние dy строк продления — под корпусом, они уже в ext[:H]? нога продлена в строках yc..yc+dy (внутри H)
    kh = KEYHOLE.get(name) or keyhole(bd_layer)
    key = rgba(rgb, comp, k)
    key_arr, axis = upright_key(key)
    # верх корпуса в слоях (закрытое положение) и левая нога — для значка открытого (open_from_layers)
    body_top = yc if name in OPEN_ON_SHEET else yc + dy
    return sh_layer, bd_layer, dy, kh, key_arr, axis, body_top, leg


def main():
    rgb, comp, cells = load()
    # старые картинки — долой: в папке только то, что сейчас в наборах (заменённое не копится)
    for part in PARTS:
        shutil.rmtree(os.path.join(OUT, part), ignore_errors=True)
    catalog = {}
    for part, spec in PARTS.items():
        catalog[part] = {'fancy': [], 'standard': spec['standard']}
        done = {}
        for name in dict.fromkeys(spec['fancy'] + [spec['standard']]):
            sh, bd, dy, kh, key, axis, body_top, leg = build_lock(name, rgb, comp, cells)
            base = os.path.join(OUT, part, name)
            save(sh, base + '-shackle.webp'); save(bd, base + '-body.webp'); save(key, base + '-key.webp')
            h, w = bd.shape[:2]
            done[name] = {'name': name, 'w': w, 'h': h, 'dy': dy, 'keyhole': kh,
                          'key': {'w': key.shape[1], 'h': key.shape[0], 'axis': axis}}
            if name == spec['standard']:
                for state in ('closed', 'open'):
                    if state == 'closed':
                        im = compose(sh, bd, 0)
                    elif name in OPEN_ON_SHEET:
                        im = open_from_picture(compose(sh, bd, 0), ICON_LIFT)
                    else:
                        im = open_from_layers(sh, bd, body_top, leg, max(dy, int(ICON_LIFT * h)))
                    im = im.crop(im.getbbox())
                    im.thumbnail((96, 96), Image.LANCZOS)
                    im.save(os.path.join(OUT, part, f'icon-{state}.webp'), 'WEBP', quality=90, method=6)
        pk = shorten_shaft(upright_key(rgba(rgb, comp, cells[spec['pendant']][1]))[0])
        k = Image.fromarray(pk, 'RGBA'); k.thumbnail((80, 80), Image.LANCZOS)
        k.save(os.path.join(OUT, part, 'key.webp'), 'WEBP', quality=90, method=6)
        catalog[part]['fancy'] = [done[n] for n in spec['fancy']]
        catalog[part]['standardLock'] = done[spec['standard']]
    js = ('/* ЗАМКИ GEMINI — ПЛАН СЛОЁВ. Пишется командой `python -I tools/locks.py` — руками не править.\n'
          '   Картинки: assets/locks/<часть>/<имя>-shackle|body|key.webp; размеры — в точках холста; dy — на сколько\n'
          '   поднимается дужка; keyhole — скважина (x, верх y0, низ y1); key.axis — ось стержня ключа. */\n'
          f'export const LOCKS = {json.dumps(catalog, ensure_ascii=False, indent=1)};\n')
    open(CATALOG, 'w', encoding='utf-8', newline='\n').write(js)
    for part in PARTS:
        for l in catalog[part]['fancy']:
            print(part, l['name'], l['w'], l['h'], 'dy', l['dy'], 'скважина', l['keyhole'] and {k: round(v) for k, v in l['keyhole'].items()})


if __name__ == '__main__':
    main()
