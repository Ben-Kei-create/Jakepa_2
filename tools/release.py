#!/usr/bin/env python3
"""リリース用の game フォルダを作る。

使い方：リポジトリの一番上で  python3 tools/release.py
できるもの：release/game/（Xcode に「Create folder references」でドラッグする青いフォルダ）

- 隠し開発モードを切る（game.js の DEV_BUILD を false にする）
- 開発中のファイル（tools・ios・.git など）は入れない
- 必要なファイルがそろっているか、ネットに取りに行く書き方が残っていないかを確かめる
"""
import pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'release' / 'game'
FILES = ['index.html', 'game.js', 'quest.js', 'jan.js', 'mane.js']
DIRS = ['lib', 'fonts']


def fail(msg):
    print('NG:', msg)
    sys.exit(1)


def main():
    for f in FILES:
        if not (ROOT / f).is_file():
            fail(f'{f} がありません')
    for d in DIRS:
        if not (ROOT / d).is_dir():
            fail(f'{d}/ がありません')
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir(parents=True)
    for f in FILES:
        shutil.copy2(ROOT / f, OUT / f)
    for d in DIRS:
        shutil.copytree(ROOT / d, OUT / d)

    g = (OUT / 'game.js').read_text(encoding='utf-8')
    pat = re.compile(r'const DEV_BUILD = true\b')
    if len(pat.findall(g)) != 1:
        fail('game.js に「const DEV_BUILD = true」が1か所だけ、という形になっていません')
    g = pat.sub('const DEV_BUILD = false', g)
    (OUT / 'game.js').write_text(g, encoding='utf-8')

    html = (OUT / 'index.html').read_text(encoding='utf-8')
    for path in re.findall(r'(?:src|href)="\./([^"#?]+)"|"\./(lib/[^"]+)"|url\(([^)]+)\)', html):
        p = next(x for x in path if x).strip('\'"')
        if p.startswith(('data:', 'http')):
            continue
        if not (OUT / p).exists():
            fail(f'index.html が使う {p} がありません')
    web = re.findall(r'https?://[^\s"\')]+', html + g + (OUT / 'quest.js').read_text(encoding='utf-8'))
    web = [u for u in web if 'w3.org' not in u]
    if web:
        print('注意：ネットに取りに行く書き方が残っています（オフラインでは動かない部分があるかも）:')
        for u in sorted(set(web))[:10]:
            print('  ', u)

    size = sum(p.stat().st_size for p in OUT.rglob('*') if p.is_file())
    print(f'OK: {OUT.relative_to(ROOT)} を作りました（{size / 1e6:.1f} MB、開発モードは切ってあります）')


if __name__ == '__main__':
    main()
