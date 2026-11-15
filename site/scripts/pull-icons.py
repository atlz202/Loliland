"""Достаёт картинки заданий из файлов клиента игры.

    python3 scripts/pull-icons.py <папка с jar модов> [ещё папки или jar]
    python3 scripts/pull-icons.py <папка> --find entropy      # показать текстуры, в пути которых есть «entropy»
    python3 scripts/pull-icons.py <папка> --sheet лист.png    # ещё и сложить все картинки на один лист для проверки глазами

Какой предмет у какого задания, записано в src/data/hitech/icons.ts. Какую текстуру брать для предмета,
записано в scripts/icon-textures.json: идентификатор предмета → конец пути текстуры внутри jar.

После «#» в пути можно указать номер кадра, считая с нуля. У мехов в стиле IC2 в одном файле лентой лежат
шесть сторон блока в выключенном виде и шесть во включённом, лицевая сторона четвёртая (#3).
У анимированных текстур кадры идут столбиком, без «#» берётся первый.

Картинки пишутся в src/assets/icons под именем из iconFile (двоеточия заменены на «__») в родном размере,
обычно 16 или 32 пикселя: сайт растягивает их без сглаживания. Для предметов, которым текстура ещё
не записана, скрипт показывает похожие по имени файлы из jar.

Нужен Python 3 с библиотекой Pillow. Файлы клиента скрипт только читает.
"""
import io
import json
import os
import re
import sys
import zipfile

from PIL import Image, ImageDraw

SITE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TEXTURES = os.path.join(SITE, 'scripts', 'icon-textures.json')
TASK_ICONS = os.path.join(SITE, 'src', 'data', 'hitech', 'icons.ts')
OUT = os.path.join(SITE, 'src', 'assets', 'icons')


def icon_file(item):
    return item.replace(':', '__') + '.png'


def jars(paths):
    out = []
    for p in paths:
        if os.path.isdir(p):
            for root, _, files in os.walk(p):
                out += [os.path.join(root, f) for f in files if f.lower().endswith(('.jar', '.zip'))]
        else:
            out.append(p)
    return sorted(out)


def index_textures(paths):
    """Путь текстуры внутри jar → jar, где она лежит. При повторе остаётся первый jar по алфавиту."""
    index = {}
    for jar in jars(paths):
        try:
            with zipfile.ZipFile(jar) as z:
                for name in z.namelist():
                    if name.lower().endswith('.png') and '/textures/' in name:
                        index.setdefault(name, jar)
        except zipfile.BadZipFile:
            print(f'не открывается как архив: {jar}', file=sys.stderr)
    return index


def task_items():
    """Предметы заданий из icons.ts: [(номер задания, идентификатор, название)]."""
    text = open(TASK_ICONS, encoding='utf-8').read()
    return [(int(n), item, name) for n, item, name in re.findall(r"^\s*(\d+): \['([^']+)', '([^']+)'\]", text, re.M)]


def frame(img, number):
    """Кадр из ленты квадратных кадров: лента идёт вдоль длинной стороны картинки."""
    w, h = img.size
    side = min(w, h)
    if number >= max(w, h) // side:
        raise ValueError(f'кадра {number} нет: в ленте {max(w, h) // side}')
    return img.crop((number * side, 0, (number + 1) * side, side) if w > h else (0, number * side, side, (number + 1) * side))


def squash(s):
    return re.sub(r'[^a-z0-9]', '', s.lower())


def candidates(item, index):
    """Текстуры, в имени которых есть имя предмета. Сначала те, что лежат в папке его мода."""
    mod, name = item.split(':')[:2]
    key = squash(re.sub(r'^(tile|item)\.', '', name))
    key = re.sub(r'^(block|item)(?=.{4})', '', key)
    hits = [n for n in index if key in squash(os.path.basename(n)[:-4])]
    return sorted(hits, key=lambda n: (squash(mod) not in squash(n), len(n), n))


def main():
    args = sys.argv[1:]
    find = args.pop(args.index('--find') + 1) if '--find' in args else None
    sheet = args.pop(args.index('--sheet') + 1) if '--sheet' in args else None
    paths = [a for a in args if not a.startswith('--')]
    if not paths:
        sys.exit(__doc__)

    index = index_textures(paths)
    print(f'текстур в jar: {len(index)}')
    if find is not None:
        for name in sorted(n for n in index if find.lower() in n.lower()):
            print(' ', name, f'[{os.path.basename(index[name])}]')
        return

    textures = json.load(open(TEXTURES, encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    done, missing = {}, []
    for item, spec in textures.items():
        tail, _, number = spec.partition('#')
        hits = sorted(n for n in index if n.endswith('/' + tail))
        if not hits:
            missing.append((item, spec))
            continue
        with zipfile.ZipFile(index[hits[0]]) as z:
            img = Image.open(io.BytesIO(z.read(hits[0]))).convert('RGBA')
        img = frame(img, int(number or 0))
        # Из файла игры берутся только сами пиксели: цветовой профиль и прочие служебные вставки на сайт не идут.
        img = Image.frombytes('RGBA', img.size, img.tobytes())
        img.save(os.path.join(OUT, icon_file(item)), 'PNG', optimize=True)
        done[item] = img

    tasks = task_items()
    todo = [(n, item, name) for n, item, name in tasks if item not in textures]
    print(f'записано картинок: {len(done)} из {len(tasks)} заданий')
    for item, spec in missing:
        print(f'нет такой текстуры в jar: {item} → {spec}')
    for n, item, name in todo:
        print(f'текстура не записана: №{n} {item} «{name}»')
        for c in candidates(item, index)[:8]:
            print('    ', c)

    if sheet:
        cols, cell = 12, 56
        board = Image.new('RGBA', (cols * cell, (len(tasks) + cols - 1) // cols * cell), (40, 44, 52, 255))
        draw = ImageDraw.Draw(board)
        for i, (n, item, _) in enumerate(tasks):
            x, y = i % cols * cell, i // cols * cell
            if item in done:
                board.alpha_composite(done[item].resize((32, 32), Image.NEAREST), (x + 12, y + 4))
            draw.text((x + 4, y + 40), f'#{n}', fill=(230, 230, 230, 255) if item in done else (230, 120, 120, 255))
        board.save(sheet)
        print(f'лист для проверки: {sheet}')


if __name__ == '__main__':
    main()
